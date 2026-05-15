# Demo Script

## 90-Second Demo

1. Open `/dashboard`.
   Say: "This is the queue view. The demo ships with three seeded submissions and a persisted eval snapshot."
2. Open `/submissions/submission_tech_redwood`.
   Say: "The core loop starts here: intake plus documents produce evidence-linked fields, blockers, and market routing. Redwood is intentionally missing security-controls support, so the case stays operationally incomplete instead of pretending certainty."
3. Open `/submissions/submission_tech_redwood/packet`.
   Say: "The packet is underwriter-facing, but it only uses supported facts. Missing support stays visible as 'Needs confirmation.'"
4. Open `/submissions/submission_tech_redwood/review`.
   Say: "A reviewer can override a field, approve, or escalate. That override is stored and later replayed as a regression signal."
5. Open `/evals`.
   Say: "The eval dashboard runs the same pipeline services. The contradictory bucket is separated so the lower extraction score is clearly driven by intentionally hard cases."

## 3-Minute Demo

1. `/dashboard`
   Say: "The system is SQLite-first for local reliability. The queue is small on purpose: three hero cases, latest eval snapshot, no fake breadth."
2. `/submissions/submission_tech_redwood`
   Say: "This tech case proves evidence-linked extraction, blocker detection, and soft market ranking. Security controls are missing, so the case is not silently upgraded to market-ready."
3. `/submissions/submission_fleet_bluehaul`
   Say: "This fleet case proves operational blockers. Missing radius and driver schedule data hold back routing, and excluded markets still stay visible with reasons."
4. `/submissions/submission_care_littlesprout`
   Say: "This care case proves sensitive review pressure. Staff-screening evidence and prior incident detail stay explicit, which pushes the packet toward review."
5. `/submissions/submission_tech_redwood/packet`
   Say: "Packet generation is conservative. Unsupported sections do not turn into confident prose, and the evidence appendix shows where the facts came from."
6. `/submissions/submission_tech_redwood/trace`
   Say: "The trace page replays extraction, evidence validation, readiness, hard filters, soft ranking, packet generation, and review actions."
7. `/evals`
   Say: "The eval suite is small but real. Clean and incomplete cases are strong. The contradictory case is intentionally difficult and routed to review rather than resolved by guesswork."

## 8-Minute Technical Walkthrough

1. `/dashboard`
   Say: "The entry point is a queue plus an eval summary. There is no auth or multi-tenant layer here because the goal is the operator workflow itself."
2. `/submissions/submission_tech_redwood`
   Say: "The operator console is split into source material, extracted risk profile, and routing state. The deterministic extractor persists fields, evidence spans, statuses, and confidences."
   Say: "This case is useful because it shows partial completeness. Business profile data is supported, but cyber controls stay missing. That missingness propagates into blockers, packet wording, and market routing."
3. `/submissions/submission_fleet_bluehaul`
   Say: "Fleet is the hard-filter case. Radius and scheduling matter enough to affect market appetite directly. Excluded markets are shown as first-class outputs rather than disappearing."
4. `/submissions/submission_care_littlesprout`
   Say: "Care is the review-pressure case. Screening and incident detail are both operationally sensitive, so the system keeps them explicit and leans conservative."
5. `/submissions/submission_tech_redwood/packet`
   Say: "The packet module is not a freeform summary layer. It assembles supported facts, relevant exposures, blockers, recommended markets, and an evidence appendix. Unsupported claims stay marked for confirmation."
6. `/submissions/submission_tech_redwood/review`
   Say: "Review actions are persisted. Override events change the visible field state, write trace events, and also become structured reviewer labels."
7. `/submissions/submission_tech_redwood/trace`
   Say: "Traces are UI-visible, not buried. The summary is human-readable first, with compact JSON details second."
8. `/submissions/new`
   Say: "This is not seeded-only. A manual intake can be created with structured fields, freeform documents, and transcript text, then sent through the same deterministic pipeline."
9. `/evals`
   Say: "The eval harness uses the same services as the UI. Metrics cover extraction, blocker recall, top-3 market recall, packet completeness, and unsupported-claim rate. The contradictory bucket is separated so the failure story is understandable."

## Hero Case Talk Tracks

### Redwood Tech

Say:
"Redwood proves the default path: evidence-linked extraction, visible missingness, ranked synthetic markets, and packet output that stays conservative when cyber support is incomplete."

### BlueHaul Fleet

Say:
"BlueHaul proves hard operational blockers. The system surfaces missing radius and driver-schedule detail, shows excluded markets, and still ranks the best available fleet fit."

### LittleSprout Care

Say:
"LittleSprout proves review pressure for sensitive care risks. Screening and incident detail stay explicit, which makes the escalation path feel justified rather than arbitrary."

## Contradictory Eval Case

Say:
"The contradictory tech eval case is intentionally hard. Revenue conflicts across sources are marked as contradicted, both evidence spans are preserved, a `contradiction_detected` trace is written, and the case routes to review instead of choosing one value silently."

## Reviewer-Label Regression

Say:
"A reviewer override does not retrain the extractor. It becomes a stored reviewer label that can be replayed with `npm run eval:reviewer-labels`. If that replay later opens a regression signal, that means the deterministic pipeline still has not incorporated the reviewer correction. The demo is explicit about that boundary."

## Optional 2-Minute Manual Intake Walkthrough

1. Open `/submissions/new`.
   Say: "This optional step proves the app is not limited to seeded demo records. We can create a new submission with operator-entered intake, freeform document text, and a call transcript."
2. Enter the Dex Freight values from the README.
   Say: "Dex Freight is a regional refrigerated trucking account. The structured intake is simple on purpose, and the supporting detail comes from document-like text artifacts."
3. Add `vehicle_schedule.txt`, `loss_run.txt`, and `prior_policy.txt`, plus the optional `intake_call.txt` transcript.
   Say: "These are plain text artifacts, not fake PDFs. The goal is to prove the workflow works with user-created content."
4. Submit the form, then open the new submission and click `Rerun analysis`.
   Say: "The same deterministic pipeline runs here: extraction, evidence validation, readiness, hard and soft matching, and packet generation."
5. Point out the result.
   Say: "Vehicle count resolves to 14 from `vehicle_schedule.txt`, trailer count resolves to 19 from the same source, and loss severity resolves to minor from `loss_run.txt`."
   Say: "Operating radius and driver schedule stay missing because the transcript only says those details are still being compiled. The app keeps that uncertainty explicit instead of guessing."
6. Open the packet or trace view if time allows.
   Say: "The packet is generated with conservative wording, and the trace confirms the pipeline stages were recorded for this manual submission too."
