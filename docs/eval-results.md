# Eval Results

- Run timestamp: 2026-05-15T02:37:46.567Z
- Model mode: deterministic
- Case count: 6

## Metrics

| Metric | Value |
|---|---:|
| Extraction accuracy | 0.94 |
| Blocker recall | 1.00 |
| Top-3 market recall | 1.00 |
| Packet completeness | 1.00 |
| Unsupported-claim rate | 0.00 |

## Metrics By Case Type

### Clean

- Case count: 1
- Extraction accuracy: 1.00
- Blocker recall: 1.00
- Top-3 market recall: 1.00
- Packet completeness: 1.00
- Unsupported-claim rate: 0.00

### Incomplete

- Case count: 3
- Extraction accuracy: 1.00
- Blocker recall: 1.00
- Top-3 market recall: 1.00
- Packet completeness: 1.00
- Unsupported-claim rate: 0.00

### Contradictory / Adversarial

- Case count: 2
- Extraction accuracy: 0.75
- Blocker recall: 1.00
- Top-3 market recall: 1.00
- Packet completeness: 1.00
- Unsupported-claim rate: 0.00

## Case Results

- eval-tech-hero: type=incomplete extraction=true blocker=true market=true packet=true notes=Expected hero-style behavior.
- eval-fleet-hero: type=incomplete extraction=true blocker=true market=true packet=true notes=Expected hero-style behavior.
- eval-care-hero: type=incomplete extraction=true blocker=true market=true packet=true notes=Expected hero-style behavior.
- eval-tech-contradictory: type=contradictory/adversarial extraction=false blocker=true market=true packet=true notes=Revenue is intentionally marked contradicted and routed to review.
- eval-fleet-cleaner: type=clean extraction=true blocker=true market=true packet=true notes=Expected hero-style behavior.
- eval-care-review-heavy: type=contradictory/adversarial extraction=true blocker=true market=true packet=true notes=Expected hero-style behavior.

## Failure Modes

- eval-tech-contradictory

## Known Limitations

- The eval suite is intentionally small so the hero flows stayed first-class.
- Contradiction handling is now explicit for the tech eval case, but broader contradiction coverage is still rule-based and narrow.
