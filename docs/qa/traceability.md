# Praani QA — Traceability (journeys → tests)

**Companion:** [test-strategy.md](./test-strategy.md) · [risk-register.md](./risk-register.md)

Maps critical user journeys to the automated or manual tests that guard them. Coverage is a fact only when each row has a green run on the release candidate SHA.

| Journey | Description | Test ID(s) / evidence |
|---------|-------------|------------------------|
| **J1** | First-run → first completed session (guest / onboarding) | `e2e/journeys/onboarding-guest.spec.ts` |
| **J2** | Guest hits locked content (all modalities) | `contentAccess.test.ts` (entitlement truth table over `services/billing/contentAccess.ts` / `useContentAccess`) |
| **J3** | Full checkout (Razorpay test mode) | `supabase/functions/_tests/wave0_security_regressions_test.ts` + **manual** Razorpay test-mode checkout |
| **J4** | Headphone claim (incl. work-email return) | **Manual** claim flow + `supabase/functions/_tests/rls_policy_regressions_test.ts` (no client insert RLS) |
| **J5** | Payment receipt download | **Manual** receipt path (`get-payment-receipt` / in-app receipt) |
| **J6** | PIN unlock on fresh browser profile | `member-auth` lockout regression in `wave0_security_regressions_test.ts` (`MAX_PIN_ATTEMPTS`, `pin_locked_until`) + manual unlock smoke |
| **J7** | Forgot PIN / support path | **Manual** |
| **J8** | Sign out and re-entry | **Manual** |
| **J9** | Daily Flow multi-step chaining | Existing `__tests__/sessionWalkthrough.test.ts` + `utils/__tests__/resetFlowNavigation.walk.test.ts` |
| **Deep links** | Full linking table → screen (not NotFound) | `e2e/deep-links.spec.ts` |

### Notes

- **J3** automation proves server invariants (no ₹1 bypass, ignore body `memberType`, verify idempotency). End-to-end money still needs a human or scripted Razorpay **test mode** pass until a full L2 live-stack suite lands.
- **J2** file may live under `__tests__/` or `services/billing/__tests__/` as Wave 2 lands; keep this row’s logical ID `contentAccess.test.ts`.
- Playwright journeys (Wave 4) should absorb J1 and deep-links first; expand J3–J8 as fixtures allow.
- Risk links: J3 ↔ R-001/R-004/R-007/R-008; J4 ↔ R-006; J6 ↔ R-002/R-003; deep-links ↔ R-012 (Playwright replaces Cypress).
