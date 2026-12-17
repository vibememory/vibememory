"""Check benchmark measurements and graph controls independently of personal data."""

import math
import random

import pytest

from benchmarks.graph_retrieval import (
    expand,
    graph_rank,
    keyword_scores,
    metrics,
    read_snapshot,
    shuffled_graph,
    validate_queries,
)

CONFIG = {"k": 2, "seeds": 1, "max_neighbors": 40, "hop_decay": 0.5, "graph_weight": 0.8}


def test_metrics_count_evidence_and_rank_discount():
    result = metrics(["irrelevant", "a", "b"], ["a", "b"])
    assert result["evidence_recall"] == 1
    assert result["labeled_precision"] == pytest.approx(2 / 3)
    assert result["all_evidence"] == 1
    assert result["mrr"] == 0.5
    assert result["ndcg"] == pytest.approx(
        (1 / math.log2(3) + 0.5) / (1 + 1 / math.log2(3))
    )
    assert metrics([], ["a"])["evidence_recall"] == 0


def test_scoring_averages_keyword_maxima_and_hybrid_overrides_case_match(tmp_path):
    class Vectors:
        model_name = "explicit-test-vectors"

        def keywords(self, words):
            mapping = {"tea": [1, 0], "Tea": [0, 1], "coffee": [1, 1], "code": [0, 1]}
            return [mapping[word] for word in words]

    records = {"a": {"keywords": ["Tea"]}, "b": {"keywords": ["coffee"]},
               "c": {"keywords": ["tea", "code"]}}
    queries = [{"keywords": ["tea", "code"]}]
    scores, _ = keyword_scores(records, queries, Vectors(), tmp_path)
    assert scores[0] == pytest.approx({"a": 1, "b": 1 / math.sqrt(2), "c": 1})
    semantic, _ = keyword_scores(records, queries, Vectors(), tmp_path, "semantic")
    assert semantic[0]["a"] == pytest.approx(0.5)


def test_snapshot_excludes_hidden_archived_and_retracted_endpoints():
    records = [{"id": "a"}, {"id": "b"}, {"id": "untrusted", "trust_level": "untrusted"},
               {"id": "quarantined", "security_state": "quarantined"},
               {"id": "archived", "archived_at": "2026-11-09"}]
    edges = [{"source_id": "a", "target_id": target, "status": "active"}
             for target in ("b", "untrusted", "quarantined", "archived", "missing")]
    edges.append({"source_id": "a", "target_id": "b", "status": "retracted"})
    allowed, adjacency, used = read_snapshot({"records": records, "relations": edges})
    assert set(allowed) == {"a", "b"}
    assert adjacency == {"a": {"b"}, "b": {"a"}}
    assert used == 1


def test_two_hops_add_connected_evidence_but_keep_original_candidates():
    scores = {"seed": 1.0, "direct": 0.9, "bridge": 0.2, "evidence": 0.1}
    ranked = ["seed", "direct", "bridge", "evidence"]
    adjacency = {"seed": {"bridge"}, "bridge": {"seed", "evidence"},
                 "direct": set(), "evidence": {"bridge"}}
    config = {key: value for key, value in CONFIG.items() if key != "graph_weight"}
    one, _ = expand(ranked, scores, adjacency, depth=1, **config)
    two, _ = expand(ranked, scores, adjacency, depth=2, **config)
    assert one == {"seed", "direct", "bridge"}
    assert two == set(scores)


def test_graph_weight_can_promote_neighbor_and_zero_weight_preserves_search():
    scores = {"seed": 1.0, "distractor": 0.6, "evidence": 0.5}
    ranked = list(scores)
    adjacency = {"seed": {"evidence"}, "distractor": set(), "evidence": {"seed"}}
    assert graph_rank(ranked, scores, adjacency, CONFIG, 1)[0] == ["seed", "evidence"]
    assert graph_rank(ranked, scores, adjacency, {**CONFIG, "graph_weight": 0}, 1)[0] == [
        "seed", "distractor"
    ]
    empty = {id: set() for id in scores}
    assert graph_rank(ranked, scores, empty, CONFIG, 2)[0] == ["seed", "distractor"]


def test_hub_cap_selects_by_query_score_and_is_deterministic():
    scores = {"seed": 1.0, "a": 0.1, "b": 0.9, "c": 0.8}
    adjacency = {"seed": {"a", "b", "c"}, "a": {"seed"}, "b": {"seed"}, "c": {"seed"}}
    candidates, _ = expand(["seed", "b", "c", "a"], scores, adjacency, k=1, seeds=1,
                           depth=1, max_neighbors=1, hop_decay=0.5)
    assert candidates == {"seed", "b"}


def test_shuffled_null_preserves_every_node_degree_and_removes_topic_structure():
    adjacency = {str(i): {str((i + delta) % 12) for delta in (-2, -1, 1, 2)}
                 for i in range(12)}
    shuffled = shuffled_graph(adjacency, random.Random(42))
    assert {id: len(n) for id, n in shuffled.items()} == {id: len(n) for id, n in adjacency.items()}
    assert shuffled != adjacency
    assert all(id not in neighbors for id, neighbors in shuffled.items())
    assert all(a in shuffled[b] for a in shuffled for b in shuffled[a])
    assert shuffled == shuffled_graph(adjacency, random.Random(42))


def test_gold_outside_visible_snapshot_is_rejected():
    with pytest.raises(ValueError, match="outside retrievable snapshot"):
        validate_queries([{"id": "q", "keywords": ["topic"], "expected_ids": ["hidden"]}],
                         {"visible": {}})
