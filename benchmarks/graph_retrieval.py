#!/usr/bin/env python3
"""Read-only offline search/graph ablation against an explicitly labeled snapshot.

No production writes, model-generated labels, content embeddings, or answer generation.
Private snapshots, queries, vector caches and detailed output belong under .data/.
"""

import argparse
import hashlib
import json
import math
import random
import statistics
import time
from collections import Counter
from pathlib import Path

import numpy as np

from vibe_memory.embeddings import Embedder
from vibe_memory.security import record_is_retrievable

MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"


def fingerprint(value):
    raw = json.dumps(value, ensure_ascii=False, sort_keys=True).encode()
    return hashlib.sha256(raw).hexdigest()


def read_snapshot(snapshot):
    records = {
        r["id"]: r for r in snapshot["records"]
        if record_is_retrievable(r) and not r.get("archived_at")
    }
    if len({r["id"] for r in snapshot["records"]}) != len(snapshot["records"]):
        raise ValueError("Duplicate record IDs in snapshot")
    adjacency = {id: set() for id in records}
    used_edges = 0
    for edge in snapshot["relations"]:
        a, b = edge["source_id"], edge["target_id"]
        if edge.get("status", "active") != "active" or a not in records or b not in records:
            continue
        if a != b:
            adjacency[a].add(b)
            adjacency[b].add(a)
            used_edges += 1
    return records, adjacency, used_edges


def keyword_scores(records, queries, embedder, cache_dir, match_mode="hybrid"):
    """Same max-per-query-keyword, then mean aggregation as production retrieve()."""
    words = sorted({w for r in records.values() for w in r["keywords"]}
                   | {w for q in queries for w in q["keywords"]})
    cache_dir.mkdir(parents=True, exist_ok=True)
    key = fingerprint({"model": embedder.model_name, "keywords": words})
    cache = cache_dir / f"{key}.npz"
    if cache.exists():
        vectors = np.load(cache)["vectors"]
    else:
        vectors = np.asarray(embedder.keywords(words), dtype=np.float64)
        np.savez_compressed(cache, vectors=vectors)
    if vectors.shape[0] != len(words):
        raise ValueError("Embedding cache shape does not match vocabulary")
    norms = np.linalg.norm(vectors, axis=1, keepdims=True)
    vectors = vectors / np.where(norms == 0, 1, norms)
    positions = {word: i for i, word in enumerate(words)}
    indexed = {id: [positions[w] for w in r["keywords"]] for id, r in records.items()}
    scores = []
    for query in queries:
        qwords = query["keywords"]
        sims = vectors[[positions[w] for w in qwords]] @ vectors.T
        result = {}
        for id, indices in indexed.items():
            if not indices:
                continue
            matches = sims[:, indices].copy()
            if match_mode == "hybrid":
                for i, word in enumerate(qwords):
                    for j, stored in enumerate(records[id]["keywords"]):
                        if word.casefold() == stored.casefold():
                            matches[i, j] = 1.0
            result[id] = float(matches.max(axis=1).mean())
        scores.append(result)
    return scores, {"model": embedder.model_name, "vocabulary_size": len(words),
                    "cache_key": key, "dimension": vectors.shape[1]}


def rank_scores(scores):
    return sorted(scores, key=lambda id: (-scores[id], id))


def expand(ranked, scores, adjacency, *, k, seeds, depth, max_neighbors, hop_decay):
    """Bidirectional bounded traversal, with degree-normalized path support.

    Keep the best path per node. Pick capped neighbors by keyword similarity,
    using no labels, text bodies, relation reasons, or answer information.
    """
    selected_seeds = ranked[:seeds]
    support = {id: 1 / (i + 1) for i, id in enumerate(selected_seeds)}
    frontier = dict(support)
    candidates = set(ranked[:k])
    candidates.update(selected_seeds)
    for _ in range(depth):
        following = {}
        for source, mass in sorted(frontier.items()):
            neighbors = sorted(adjacency[source], key=lambda id: (-scores[id], id))
            neighbors = neighbors[:max_neighbors]
            for target in neighbors:
                candidates.add(target)
                strength = mass * hop_decay / math.sqrt(max(1, len(adjacency[source])))
                if strength > support.get(target, 0):
                    support[target] = strength
                    following[target] = max(following.get(target, 0), strength)
        frontier = following
    return candidates, support


def graph_rank(ranked, scores, adjacency, config, depth):
    started = time.perf_counter()
    candidates, support = expand(
        ranked, scores, adjacency, k=config["k"], seeds=config["seeds"], depth=depth,
        max_neighbors=config["max_neighbors"], hop_decay=config["hop_decay"],
    )
    # With no traversable edges there is no graph information to add.
    has_edges = any(adjacency[id] for id in ranked[:config["seeds"]])
    weight = config["graph_weight"] if has_edges else 0
    combined = {id: (1 - weight) * scores[id] + weight * support.get(id, 0)
                for id in candidates}
    result = rank_scores(combined)[:config["k"]]
    return result, candidates, (time.perf_counter() - started) * 1000


def metrics(ranked, expected):
    expected = set(expected)
    found = len(set(ranked) & expected)
    dcg = sum(1 / math.log2(i + 2) for i, id in enumerate(ranked) if id in expected)
    ideal = sum(1 / math.log2(i + 2) for i in range(min(len(ranked), len(expected))))
    return {
        "evidence_recall": found / len(expected),
        "labeled_precision": found / len(ranked) if ranked else 0,
        "hit": float(found > 0),
        "all_evidence": float(found == len(expected)),
        "ndcg": dcg / ideal if ideal else 0,
        "mrr": next((1 / (i + 1) for i, id in enumerate(ranked) if id in expected), 0),
    }


def average(rows):
    return {key: statistics.mean(row[key] for row in rows) for key in rows[0]}


def record_bytes(records, ids):
    # Fixed representation, same fields for all arms; not HTTP bytes or LLM tokens.
    fields = ("id", "kind", "title", "keywords", "content")
    return len(json.dumps([{f: records[id].get(f) for f in fields} for id in sorted(ids)],
                          ensure_ascii=False, separators=(",", ":")).encode())


def shuffled_graph(adjacency, rng):
    """Double-edge swaps preserve each node's degree, without self/parallel edges."""
    result = {id: set(neighbors) for id, neighbors in adjacency.items()}
    edges = sorted((a, b) for a in result for b in result[a] if a < b)
    if len(edges) < 2:
        return result
    for _ in range(10 * len(edges)):
        i, j = rng.sample(range(len(edges)), 2)
        a, b = edges[i]
        c, d = edges[j]
        if rng.random() < 0.5:
            c, d = d, c
        if len({a, b, c, d}) != 4 or d in result[a] or b in result[c]:
            continue
        for u, v in ((a, b), (c, d)):
            result[u].remove(v)
            result[v].remove(u)
        for u, v in ((a, d), (c, b)):
            result[u].add(v)
            result[v].add(u)
        edges[i], edges[j] = (a, d), (c, b)
    return result


def validate_queries(queries, records):
    seen = set()
    for query in queries:
        if query["id"] in seen:
            raise ValueError("Duplicate query IDs")
        seen.add(query["id"])
        if not query["keywords"] or not query["expected_ids"]:
            raise ValueError("Every query needs keywords and nonempty expected_ids")
        if not set(query["expected_ids"]).issubset(records):
            raise ValueError(f"Gold IDs outside retrievable snapshot: {query['id']}")


def evaluate(snapshot, fixture, scores, config):
    records, adjacency, used_edges = read_snapshot(snapshot)
    queries = fixture["queries"]
    validate_queries(queries, records)
    rows = []
    for query, similarity in zip(queries, scores, strict=True):
        ranked = rank_scores(similarity)
        baseline = ranked[:config["k"]]
        arms = {"search": {"ids": baseline, **metrics(baseline, query["expected_ids"]),
                           "final_bytes": record_bytes(records, baseline)}}
        for depth in config["depths"]:
            result, candidates, elapsed = graph_rank(ranked, similarity, adjacency, config, depth)
            wider = ranked[:len(candidates)]
            arms[f"graph_{depth}hop"] = {
                "ids": result, **metrics(result, query["expected_ids"]),
                "candidate_count": len(candidates),
                "candidate_evidence_recall": len(candidates & set(query["expected_ids"]))
                                             / len(set(query["expected_ids"])),
                "matched_budget_search_recall": metrics(wider, query["expected_ids"])
                                               ["evidence_recall"],
                "candidate_bytes": record_bytes(records, candidates),
                "final_bytes": record_bytes(records, result),
                "traversal_rerank_ms": elapsed,
            }
        rows.append({"id": query["id"], "group": query["group"],
                     "expected_ids": query["expected_ids"], "arms": arms})
    summary = {}
    for arm in rows[0]["arms"]:
        keys = [key for key in rows[0]["arms"][arm] if key != "ids"]
        summary[arm] = average([{key: row["arms"][arm][key] for key in keys} for row in rows])
        summary[arm]["by_group"] = {
            group: average([{key: row["arms"][arm][key] for key in keys}
                            for row in rows if row["group"] == group])
            for group in sorted({q["group"] for q in queries})
        }
        if arm != "search":
            deltas = [row["arms"][arm]["evidence_recall"]
                      - row["arms"]["search"]["evidence_recall"] for row in rows]
            summary[arm]["query_changes"] = {
                "improved": sum(d > 0 for d in deltas),
                "unchanged": sum(d == 0 for d in deltas),
                "worse": sum(d < 0 for d in deltas),
            }
    rng = random.Random(config["random_seed"])
    nulls = []
    for _ in range(config["shuffle_repeats"]):
        shuffled = shuffled_graph(adjacency, rng)
        null_rows = []
        for query, similarity in zip(queries, scores, strict=True):
            result, _, _ = graph_rank(rank_scores(similarity), similarity, shuffled,
                                      config, max(config["depths"]))
            null_rows.append(metrics(result, query["expected_ids"]))
        nulls.append(average(null_rows))
    return {
        "profile": "offline-graph-retrieval-v1", "snapshot_hash": fingerprint(snapshot),
        "fixture_hash": fingerprint(fixture), "config": config,
        "corpus": {"records": len(records), "active_relation_claims": used_edges,
                   "unique_undirected_edges": sum(map(len, adjacency.values())) // 2,
                   "orphans": sum(not v for v in adjacency.values()),
                   "max_degree": max(map(len, adjacency.values()), default=0),
                   "record_kinds": dict(Counter(r["kind"] for r in records.values()))},
        "summary": summary,
        "shuffled_control": {"repeats": len(nulls), "depth": max(config["depths"]),
                             "mean": average(nulls) if nulls else {},
                             "recall_range": [min(n["evidence_recall"] for n in nulls),
                                              max(n["evidence_recall"] for n in nulls)]
                                             if nulls else []},
        "queries": rows,
        "limitations": [
            fixture["labeling"],
            "Exploratory single-account sample; no held-out tuning or causal/general claim.",
            "Known-evidence recall/precision are not exhaustive semantic relevance or answer quality.",
            "Offline scoring uses all snapshot keyword vectors, not production ANN or network calls.",
            "All relation types are traversed bidirectionally; claims are not treated as truth.",
            "Graph parameters are fixed before inspecting rankings; no parameter sweep.",
            "Candidate recall has a larger budget; compare matched_budget_search_recall as well.",
            "Byte counts use fixed JSON fields; no tokenizer or end-to-end API latency measured.",
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--snapshot", type=Path, required=True)
    parser.add_argument("--queries", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--cache-dir", type=Path, default=Path(".data/graph-retrieval-cache"))
    parser.add_argument("--model-cache", type=Path, default=Path(".data/models"))
    parser.add_argument("--model", default=MODEL)
    parser.add_argument("--match-mode", choices=("semantic", "hybrid"), default="hybrid")
    args = parser.parse_args()
    snapshot = json.loads(args.snapshot.read_text())
    fixture = json.loads(args.queries.read_text())
    records, _, _ = read_snapshot(snapshot)
    validate_queries(fixture["queries"], records)
    started = time.perf_counter()
    scores, embedding_info = keyword_scores(records, fixture["queries"],
                                             Embedder(args.model, args.model_cache),
                                             args.cache_dir, args.match_mode)
    scoring_ms = (time.perf_counter() - started) * 1000
    report = evaluate(snapshot, fixture, scores, fixture["config"])
    report["embedding"] = {**embedding_info, "match_mode": args.match_mode,
                           "index_and_all_queries_ms": scoring_ms}
    report["generated_at"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({key: report[key] for key in ("corpus", "summary", "shuffled_control")},
                     ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
