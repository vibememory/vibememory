# Graph retrieval: exploratory private-corpus experiment

Graph expansion recovered additional designated evidence for multi-record
questions, but the fixed graph ranker did not improve overall top-5 evidence
recall. These results support further experiments with selective expansion;
they do not justify enabling this heuristic for every search.

## Setup

- Date: 2026-11-09 UTC; repository version 0.39.0.
- Read-only, paginated MCP snapshot from one account: 410 visible records
  (379 memories, 6 documents, 25 entities), 641 fetched active relation claims.
  Filtering to visible distinct endpoints retained 640 claims / 634 unique
  undirected edges; 10 isolated nodes; maximum degree 101.
- 24 agent-authored questions: 8 direct keyword queries, 8 paraphrases, and 8
  questions requiring multiple designated evidence records. There are 32
  query/evidence pairs. Labels and parameters were saved before inspecting
  retrieval rankings or graph topology. Labels were derived from record content,
  not generated from graph paths. They are not exhaustive relevance judgments.
- Same keyword-only multilingual MiniLM model as production. Hybrid scoring uses
  the mean of each query keyword's best stored-keyword match, with exact matches
  scoring 1. No record-body or full-question embeddings; no LLM reranking.
- All final arms return 5 records. Graph arms seed from search top 3, traverse
  1 or 2 hops bidirectionally, cap expansion at 40 neighbors per node selected by
  keyword score, and blend keyword score with degree-normalized path support
  (weight 0.15, hop decay 0.5). All relation types are included. See the runner
  README for the exact scoring formula. No parameter sweep was performed.
- A null control runs 20 degree-preserving edge shuffles, seed 20261109.

Private snapshot, labels, live checks, vector cache, and detailed report remain
under ignored `.data/`; this file contains aggregate results only. Production
search and stored account records were not modified by the experiment.

## Results at a fixed five-record output budget

Recall below is averaged per question, so a two-evidence question has the same
weight as a one-evidence question.

| Question group | Search | Graph 1 hop | Graph 2 hops |
| --- | ---: | ---: | ---: |
| Direct keywords (8) | 100.0% | 100.0% | 100.0% |
| Paraphrases (8) | 50.0% | 25.0% | 25.0% |
| Multiple evidence records (8) | 43.8% | 56.2% | 62.5% |
| **All questions (24)** | **64.6%** | **60.4%** | **62.5%** |

| Additional measure | Search | Graph 1 hop | Graph 2 hops |
| --- | ---: | ---: | ---: |
| Designated evidence pairs recovered, out of 32 | 19 | 19 | 20 |
| Questions with at least one designated record | 17/24 | 15/24 | 15/24 |
| Questions with all designated records | 14/24 | 14/24 | 15/24 |
| nDCG@5 (binary designated IDs) | 0.5961 | 0.5859 | 0.5958 |
| Labeled precision@5 | 15.8% | 15.8% | 16.7% |
| Mean final JSON bytes | 7,094 | 6,584 | 6,630 |

Two-hop ranking improved 3 questions, left 19 unchanged, and worsened 2.
The three gains were all multi-evidence questions: retrieving both a latency
diagnosis and a subsequent model transition, finding two UI-selection/rendering
changes, and combining search architecture with a product-boundary record.
The two regressions lost designated records previously ranked fifth, displaced
by connected records. That is evidence of a ranking tradeoff, not proof that
the displaced/added records are semantically false or irrelevant.

Pooled recovery rose from 19/32 to 20/32 while per-question average recall fell.
The extra three recovered pairs occurred in two-evidence questions, while the
two lost pairs each removed the only designated record for a question. Both
views are reported to avoid selecting whichever aggregate looks better.

## Expansion budget and null control

| Candidate measure | Graph 1 hop | Graph 2 hops |
| --- | ---: | ---: |
| Mean candidates per question | 10.2 | 53.4 |
| Designated evidence recall before top-5 selection | 68.8% | 87.5% |
| Plain search recall returning the same number of candidates per question | 70.8% | 93.8% |
| Mean candidate JSON bytes | 12,432 | 73,506 |

Expansion does bring designated evidence outside the original top 5 into the
candidate pool. However, simply returning more search results found more of the
designated evidence at the same candidate-count budget in this sample. The
87.5% candidate recall is an upper bound, not achieved top-5 retrieval quality.

The shuffled two-hop graphs averaged 60.5% top-5 evidence recall, ranging from
56.2% to 64.6%. The actual graph's 62.5% falls inside that range. This small
diagnostic control does not establish a reliable semantic-graph advantage.

Candidate and final bytes use the same compact JSON fields:
`id/kind/title/keywords/content`. They are not API response bytes or token
counts. Candidate bytes describe the cost of materializing all candidate bodies;
an implementation that ranks metadata first can defer those body fetches.
Offline scoring already has all keyword vectors available, so neither these
figures nor local traversal timings establish production latency or cost.

## Verification and limits

- Four sampled offline baseline top-5 ID orders matched the live hybrid-search
  API exactly (20/20 positions). A live two-hop graph sample matched the snapshot
  node set exactly (19 nodes).
- Eight focused benchmark tests cover metric arithmetic, score aggregation,
  visibility and lifecycle filters, two-hop expansion, zero-weight/no-edge
  fallback, query-based hub caps, degree-preserving randomization, and invalid
  evidence labels.
- This is an exploratory, single-account, agent-labeled sample. There is no
  independently human-labeled held-out test, exhaustive relevance judgment,
  answer-quality evaluation, or statistical generalization claim.
- The paginated snapshot is not a transactionally atomic service export.
  Exact snapshot and fixture hashes below identify the data used in this run.
- A graph path is a recorded relationship claim. Traversing all types ignores
  direction, correction scope, contradictory claims, and temporal intent; the
  ranker must not be used to select factual truth.

Snapshot SHA-256:
`4a5ef4ac56713f3016815b136daf078c9e29fe6030e3905386467d8c5a6f66bf`

Query fixture SHA-256:
`fd71ad00dc2d81fd0cce473f31a9523d9838d6686df329fa14c50d87b5655eb6`

## Next hypothesis

Keep ordinary keyword/vector search as the baseline. On a separate held-out set,
test graph expansion only for questions that need multiple pieces of evidence,
and evaluate a query-aware reranker with equal candidate and body-fetch budgets.
The current run suggests that direction; it has not validated the routing rule
or a better ranker.
