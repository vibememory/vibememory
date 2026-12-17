# Deterministic handoff benchmark

The fixture is synthetic and contains no personal data. Agent A stores decisions, failures, corrections and todos; Agent B searches with supplied keywords and checks stable evidence IDs. The deterministic runner measures fixture recall, HTTP latency, and response bytes. Model-generated keyword/query evaluation, stale-claim adjudication, and quality scoring are separate opt-in profiles and never run in the deterministic benchmark.

Run it only with a disposable account:

```sh
python3 benchmarks/run.py --base-url http://localhost:8000 --token DISPOSABLE_TOKEN
```

The runner reports deterministic recall, mean/p95 HTTP latency and response bytes. It deliberately does not call an LLM or claim to measure model-side keyword extraction.

## Offline graph retrieval experiment

`graph_retrieval.py` compares keyword-vector search with bounded graph expansion
and reranking. It only reads a supplied snapshot and runs the same local embedding
model as the service. It never writes benchmark records to an account or changes
production retrieval.

Keep personal snapshots, query labels, caches, and detailed results under ignored
`.data/`. Run from the repository root with the project environment:

```sh
.venv/bin/python benchmarks/graph_retrieval.py \
  --snapshot .data/experiments/graph-retrieval-2026-11-09/snapshot.json \
  --queries .data/experiments/graph-retrieval-2026-11-09/queries.json \
  --output .data/experiments/graph-retrieval-2026-11-09/report.json
```

Snapshot input has `records` (each with `id`, `kind`, `title`, `content`,
`keywords`, and optional trust/lifecycle fields) and `relations` (each with
`source_id`, `target_id`, `status`). Query input has `labeling` (how judgments were
made), `config`, and `queries`:

```json
{
  "labeling": "Human or agent-selected evidence; state coverage and limitations",
  "config": {
    "k": 5, "seeds": 3, "depths": [1, 2], "max_neighbors": 40,
    "graph_weight": 0.15, "hop_decay": 0.5,
    "shuffle_repeats": 20, "random_seed": 20261109
  },
  "queries": [{
    "id": "q01", "group": "direct", "question": "A question for reviewers",
    "keywords": ["project", "topic"], "expected_ids": ["evidence-record-id"]
  }]
}
```

Freeze labels and configuration before examining rankings. The question text and
record bodies are never embedded or used to rank results. The default is hybrid
keyword search (exact case-insensitive matches score 1; other matches use cosine
similarity), averaging each query keyword's best stored-keyword match. Use
`--match-mode semantic` to measure semantic-only search instead.

Each graph arm keeps the original top-k candidates, starts from the top seeds,
and traverses visible active edges bidirectionally. Each node expands at most
`max_neighbors` neighbors, selected by keyword score. Seed support is 1/rank;
each hop multiplies it by `hop_decay / sqrt(source degree)`. The best path support
is retained. Final score is `(1 - graph_weight) * keyword_score + graph_weight *
support`. This is a fixed experimental heuristic, not an optimized production
ranker. It uses every relation type without interpreting its truth or direction.

Report interpretation:

- `evidence_recall`: fraction of designated evidence found, **averaged per
  question**. It differs from pooled recall when questions have different numbers
  of evidence records.
- `labeled_precision`, MRR, nDCG, hit and all-evidence rates: calculated against
  designated IDs. Unlabeled results are not proven irrelevant; these are not
  exhaustive relevance judgments or measures of generated answer quality.
- Graph candidate recall: an upper bound before selecting top-k. Compare its
  `matched_budget_search_recall`, which simply returns as many search hits as
  graph candidates. Larger candidate sets must not be credited as top-k gains.
- The shuffled control uses double-edge swaps to preserve each individual node's
  degree while disrupting graph connections. It reports 20 runs, with fixed
  random seed; this is a diagnostic control, not a significance test.
- `candidate_bytes` and `final_bytes` use the same compact JSON projection of
  ID/kind/title/keywords/content. They are neither token counts nor HTTP bytes.
  Offline traversal timing excludes embedding, fetching, network, and agent
  processing; it cannot establish production speed.

The evaluator stores corpus/fixture hashes for reruns. See
[the initial exploratory results](results/graph-retrieval-2026-11-09.md).
