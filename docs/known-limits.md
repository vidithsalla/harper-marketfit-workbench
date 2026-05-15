# Known Limits

## Product Scope Limits

- Synthetic data only
- No real carrier APIs
- No pricing or quote generation
- No binding decisions
- No automated eligibility decisions
- No live voice or telephony
- No PDF export
- No multi-tenant auth

## Pipeline Limits

- Deterministic extraction is the default and only implemented extraction path in this build.
- Contradiction handling is explicit for the seeded adversarial patterns, but it is still rule-based and narrow.
- Packet validation is conservative and rule-based rather than model-assisted.
- PostgreSQL support is best-effort through `DATABASE_URL`; the demo is intentionally SQLite-first.

## Review And Regression Limits

- Reviewer labels are regression signals, not retraining.
- Reviewer overrides do not automatically update extraction rules or eval fixtures.
- `npm run eval:reviewer-labels` can surface an open regression signal after `verify` if the reseeded deterministic pipeline returns to the original extracted value.
- That behavior is intentional. The demo preserves the reviewer correction without pretending the extractor learned it automatically.

## Eval Limits

- The eval suite is intentionally small.
- Metrics are useful for workflow proof, not for benchmarking production-grade extraction quality.
- The contradictory/adversarial bucket is separated because it is intentionally harder than the clean and incomplete flows.
