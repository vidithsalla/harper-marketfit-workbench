# Reviewer Label Regression Loop

## What It Proves

- A reviewer override is not thrown away after the human review step.
- Override events become lightweight reviewer labels that can be replayed as future regression checks.
- A replay failure is an honest signal that the current deterministic pipeline has not incorporated the reviewer correction yet.
- This is not model training or active learning. The demo keeps the boundary explicit.

## How To Create A Label

1. Open `/submissions/submission_tech_redwood/review`
2. Override a field such as `contractual_gl_limit`
3. Save the override with a reviewer comment
4. The override is stored as a review event and exposed as a reviewer label

## How To Run The Replay

```bash
npm run eval:reviewer-labels
```

If there are no reviewer labels yet, the script exits cleanly and says so.

## How To Interpret Results

- `PASS`
  The current field output either matches the reviewer-corrected value or still remains review-required instead of silently disagreeing.

- `OPEN REGRESSION SIGNAL`
  A stored reviewer correction exists, but the current deterministic pipeline output does not yet match it.
  This is a regression signal, not a training failure.

## Typical Demo Sequence

1. Override a field on the Redwood review page
2. Run `npm run eval:reviewer-labels`
3. See `PASS` while the live field remains overridden
4. Run `npm run verify`
5. Run `npm run eval:reviewer-labels` again
6. See `OPEN REGRESSION SIGNAL` if the reseeded deterministic pipeline goes back to the original extracted value

That last step is expected. The demo does not pretend the extractor learned from the reviewer automatically.
