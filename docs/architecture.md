# Architecture

## Pipeline

```mermaid
flowchart LR
    A[Structured intake] --> E[Deterministic extraction]
    B[Document text] --> E
    C[Optional transcript] --> E
    E --> V[Evidence validation]
    V --> R[Readiness and blocker detection]
    R --> H[Hard appetite filters]
    H --> S[Soft market ranking]
    S --> P[Packet generation]
    P --> U[Review actions]
    E --> T[Trace events]
    V --> T
    R --> T
    H --> T
    S --> T
    P --> T
    U --> T
    U --> L[Reviewer labels]
    E --> X[Eval harness]
    R --> X
    S --> X
    P --> X
    L --> G[Reviewer regression checks]
```

## Modules And Responsibilities

- `lib/services/extraction.ts`
  Deterministic field extraction from intake, document text, and transcript text. Produces typed fields, confidence, evidence spans, and contradiction markers.
- `lib/services/evidence.ts`
  Validates evidence spans and keeps unsupported fields from being presented as supported facts.
- `lib/services/readiness.ts`
  Produces submission readiness status, blockers, and follow-up questions.
- `lib/services/matcher.ts`
  Applies hard synthetic appetite filters first, then soft ranking.
- `lib/services/packet.ts`
  Builds the underwriter-facing packet from supported facts only and keeps unsupported sections conservative.
- `lib/services/review.ts`
  Persists field overrides, packet approvals, and escalations.
- `lib/services/trace.ts`
  Writes pipeline and review events to the trace log.
- `lib/services/eval-runner.ts`
  Runs the seeded eval suite against the same services used by the UI.
- `lib/services/reviewer-labels.ts`
  Converts reviewer overrides into replayable regression checks.

## Data Model Summary

- `organizations`
  Basic insured identity record.
- `submissions`
  Structured intake, state list, requested coverages, readiness snapshot.
- `documents`
  Raw document-like text artifacts and transcript text.
- `document_chunks`
  Chunked text with offsets for evidence linking.
- `extracted_fields`
  Field key, value, status, confidence, and evidence JSON.
- `missing_items`
  Global or market-specific blockers plus follow-up prompts.
- `markets`
  Synthetic appetite cards and market metadata.
- `market_rules`
  Hard rules and soft preference rules.
- `market_matches`
  Eligibility outcome, reasons, and ranking results.
- `packets`
  Persisted underwriter packet plus validation metadata.
- `review_events`
  Reviewer overrides, approvals, escalations. Also the source of reviewer labels.
- `trace_events`
  Ordered stage-by-stage execution log.
- `eval_runs`
  Persisted eval summaries for `/evals`.

## Where Traces, Review, And Evals Live

- Traces live in `trace_events` and are rendered in:
  - `/submissions/[id]`
  - `/submissions/[id]/trace`
  - `/submissions/[id]/review`
- Review actions live in `review_events` and are triggered from:
  - `/submissions/[id]/review`
- Evals live in `eval_runs` and are rendered at:
  - `/evals`
- Reviewer regression checks are derived from `review_events` and replayed by:
  - `npm run eval:reviewer-labels`

## Why Deterministic Extraction Is Default

- The demo must run without `OPENAI_API_KEY`.
- Seeded hero flows and evals need reproducible outputs across resets and local runs.
- Contradictions, missingness, and unsupported claims need stable behavior for review and packet validation.
- The goal of this build is workflow reliability, not model experimentation.
- An OpenAI-compatible adapter can be added later, but the current product proof depends on deterministic behavior first.
