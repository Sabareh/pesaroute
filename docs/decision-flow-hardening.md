# Decision-flow corrections

## Behaviour

- Calculator inputs are validated without replacement assumptions. Zero is allowed for starting balances, coupon rates, savings growth, and inflation assumptions. Periods, group sizes, payment counts, and divisors have explicit limits. Invalid or numerically unsupported calculations cannot be kept.
- Markets Verify and simulator Compare use the same comparison-field model for missing facts. Source freshness, source category, missing facts, and the user's own checks are separate concepts. A populated record is not independently verified.
- `pesaroute_simulator_workspace_v1` is the shared browser-session record. Its `compareSlugs` array is the authoritative shortlist across Markets and Simulate; `compareIds` is retained for existing simulator components and legacy migration. Markets preserves saved calculator scenarios when updating selections or plans. Simulator preserves products absent from its current catalog and directs the user to Markets.
- The money brief displays this working record separately from an explicitly saved, device-local comparison snapshot. Session data is not automatically sent to account APIs.
- Named homepage tracks lead to their published track URLs. The learning-route action leads to Money Foundations, not the product finder.
- Pricing describes the demo and identifies paid plans, payments, and professional bookings as unavailable. No payment integration was added.
- `/check` submits a redacted claim to the existing deterministic `POST /api/risk/scam-check/` endpoint only after an explicit consent checkbox and submission. The API stores submitted checks; the form discloses this. No-match responses are not safety verdicts. Network failures clear results without losing editable text.
- Mobile comparisons group each fact across the selected products. Simulator tabs remain visible across the phone width; Markets controls appear before long descriptive material.

## Regression checks

With the local web app on port 3000 and the catalog API on port 8000:

```powershell
node scripts/verify-decision-fixes.cjs
```

Requires Playwright on the Node resolution path and installed Microsoft Edge. The script uses an isolated browser context, exercises the real catalog, and stubs only claim-check responses to avoid storing test pitches. It covers valid and invalid inputs, legitimate zeroes, selection continuity, clearing, shared records, track destinations, evidence labels, service boundaries, claim-check failure states, and 320/390/768/1440px layouts. Screenshots and results are written under `artifacts/hardening/2026-09-06-decision-fixes` (generated locally, not kept in Git).

Standard web checks remain `npm run lint`, `npm run typecheck`, and `npm run build` in `apps/web`. Stop Next development before building against the same `.next` directory, then restart it after the build finishes.
