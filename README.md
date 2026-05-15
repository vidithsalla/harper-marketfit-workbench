# MarketFit Submission Workbench

Unofficial commercial-insurance submission workbench prototype with evidence-backed extraction, market routing, review traces, and evals.
MarketFit Submission Workbench is a narrow internal workflow for commercial insurance submissions.
It converts intake, document text, and optional transcript text into evidence-linked fields, blockers, market routing, packet output, review actions, traces, and evals.
The demo is SQLite-first and runs without `OPENAI_API_KEY`.
All data, markets, and eval cases are synthetic.
The goal is reliability and reviewability, not breadth.

## What This Proves

- Evidence-linked extraction can drive a real submission workflow instead of a generic chat surface.
- Missing information, contradictions, and reviewer overrides can stay explicit throughout routing and packet generation.
- Hard and soft synthetic appetite matching can be separated cleanly and surfaced to an operator.
- The same service pipeline can power the UI, traces, packets, and eval harness.
- Reviewer overrides can be preserved as regression checks without pretending the deterministic extractor retrains itself.

## Quickstart

```bash
npm install
npm run db:push
npm run db:seed
npm run dev
```

Validation:

```bash
npm run typecheck
npm run build
npm run eval
npm run verify
```

## Exact Demo URLs

Assuming the app is running on `http://localhost:3000`:

- `http://localhost:3000/dashboard`
- `http://localhost:3000/submissions/submission_tech_redwood`
- `http://localhost:3000/submissions/submission_fleet_bluehaul`
- `http://localhost:3000/submissions/submission_care_littlesprout`
- `http://localhost:3000/submissions/submission_tech_redwood/packet`
- `http://localhost:3000/submissions/submission_tech_redwood/review`
- `http://localhost:3000/submissions/submission_tech_redwood/trace`
- `http://localhost:3000/submissions/new`
- `http://localhost:3000/evals`

If Next starts on a different port, replace `3000` with the printed port.

## Current Eval Metrics

Latest deterministic run:

- Extraction accuracy: `0.94`
- Blocker recall: `1.00`
- Top-3 market recall: `1.00`
- Packet completeness: `1.00`
- Unsupported-claim rate: `0.00`

By case type:

- `clean`: extraction `1.00`, blocker recall `1.00`, top-3 recall `1.00`
- `incomplete`: extraction `1.00`, blocker recall `1.00`, top-3 recall `1.00`
- `contradictory/adversarial`: extraction `0.75`, blocker recall `1.00`, top-3 recall `1.00`

The generated report lives in [docs/eval-results.md](/Users/vidithreddy/harper-project/docs/eval-results.md).

## Demo Flow

1. Open `/dashboard` and show the three seeded hero submissions plus the latest eval snapshot.
2. Open `submission_tech_redwood` and show evidence-linked fields, the missing security-controls blocker, ranked markets, packet preview, and rerun analysis.
3. Open `submission_fleet_bluehaul` and show radius and driver-schedule blockers plus at least one excluded market.
4. Open `submission_care_littlesprout` and show screening and incident blockers plus review pressure.
5. Open the Redwood packet page and show conservative wording plus the evidence appendix.
6. Open the Redwood review page and override a field to create a reviewer label.
7. Open the Redwood trace page and show the readable pipeline replay with JSON kept secondary.
8. Open `/evals` and show the contradictory bucket plus reviewer regression signals.

Longer talk tracks are in [docs/demo-script.md](/Users/vidithreddy/harper-project/docs/demo-script.md).

## Manual Intake Example: Dex Freight Services LLC

This is optional and not required for the main seeded demo.
It proves the app is not only seeded data: a user can create a submission, paste document-like text artifacts, rerun analysis, and inspect evidence-backed extraction, blockers, packet output, and traces.

Create the submission in `/submissions/new` with these exact values:

- Business name: `Dex Freight Services LLC`
- Entity type: `Virginia LLC`
- States: `VA, NC, MD`
- Revenue band: `$2M-$5M`
- Employee count: `18`
- Industry class: `trucking`
- Requested lines: `Commercial Auto, General Liability, Umbrella`
- Operations summary: `Regional trucking company hauling refrigerated and dry goods for grocery and retail suppliers across Virginia, North Carolina, and Maryland.`
- Prior coverage status: `Currently insured; shopping renewal because the fleet added new power units this year.`
- Loss history summary: `Two minor auto losses in the last three years; no catastrophic or open bodily injury claims reported.`

Add these document-like text artifacts:

- Document 1
  Name: `vehicle_schedule.txt`
  Type: `vehicle_schedule`
  Body: `Dex Freight Services LLC vehicle schedule for renewal review. The fleet currently includes 14 power units and 19 refrigerated trailers. Vehicles are primarily garaged in Richmond, Virginia, with regular routes into North Carolina and Maryland. The insured added 3 power units during the current policy term.`
- Document 2
  Name: `loss_run.txt`
  Type: `loss_run`
  Body: `Loss run summary for Dex Freight Services LLC. 2024 backing incident paid $4,800. 2025 windshield claim paid $950. No catastrophic auto losses, no open bodily injury claims, and no cargo theft losses are reported for the prior three policy years.`
- Document 3
  Name: `prior_policy.txt`
  Type: `prior_policy`
  Body: `Prior policy summary for Dex Freight Services LLC. Current package includes Commercial Auto, General Liability, and Umbrella coverage. Renewal review requested due to fleet growth and expanded regional operations.`

Add this optional transcript:

- Transcript
  Name: `intake_call.txt`
  Body: `Broker: What is the current operating radius?
Client: We usually stay regional, but I do not have the exact maximum mileage summary in front of me.

Broker: Can you send the current driver schedule with driver count, MVR status, and tenure?
Client: Yes, that is still being compiled by operations.

Broker: Any severe losses or open claims?
Client: No severe losses. Just two minor incidents from the loss run.`

After creating the submission, open it and click `Rerun analysis`.

Expected result:

- Source panel shows all three documents and the transcript.
- Vehicle count = `14` with evidence from `vehicle_schedule.txt`.
- Trailer count = `19` with evidence from `vehicle_schedule.txt`.
- Loss severity = `minor` with evidence from `loss_run.txt`.
- Operating radius remains `missing`.
- Driver schedule remains `missing` with transcript evidence.
- Packet is generated but needs reviewer sign-off.
- Trace timeline records extraction, evidence validation, readiness, matching, and packet generation.

## Limitations

- Synthetic data only
- No real carrier APIs
- No pricing or quote generation
- No binding or eligibility decisions
- Deterministic extraction is the default path
- Reviewer labels are regression signals, not retraining
- SQLite-first local demo persistence; `DATABASE_URL` support is best-effort

See [docs/known-limits.md](/Users/vidithreddy/harper-project/docs/known-limits.md) for the full list.

## Additional Docs

- [docs/demo-script.md](/Users/vidithreddy/harper-project/docs/demo-script.md)
- [docs/architecture.md](/Users/vidithreddy/harper-project/docs/architecture.md)
- [docs/eval-results.md](/Users/vidithreddy/harper-project/docs/eval-results.md)
- [docs/known-limits.md](/Users/vidithreddy/harper-project/docs/known-limits.md)
- [docs/reviewer-label-regression.md](/Users/vidithreddy/harper-project/docs/reviewer-label-regression.md)
