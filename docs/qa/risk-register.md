# Praani QA — Risk Register (Wave 0 audit)

**Companion:** [test-strategy.md](./test-strategy.md) · [traceability.md](./traceability.md) · [findings-log.md](./findings-log.md)

Findings from the production-readiness security/payment audit. IDs **R-001…R-012** are stable; status updates go here (and cross-link findings-log when a shipping defect is opened).

| ID | Sev | Status | File | Fix / Mitigation |
|----|-----|--------|------|------------------|
| **R-001** | P0 | **FIXED** | `supabase/functions/create-razorpay-order/index.ts`, `supabase/functions/_shared/pricing.ts` | Price derived only from `member_accounts.member_type` via `planFromMemberType`; request body `memberType` ignored; `TEST_PAISE` / test tier removed so spoofed `'test'` pays full price. Guarded by `wave0_security_regressions_test.ts`. |
| **R-002** | P0 | **FIXED** | `supabase/functions/member-auth/index.ts`, migration `20260907160000_security_hardening_wave0.sql` | PIN unlock uses `MAX_PIN_ATTEMPTS` + `pin_failed_attempts` / `pin_locked_until` lockout columns. |
| **R-003** | P0 | **FIXED** | `supabase/functions/member-auth/index.ts` | Re-register blocked when account has `kit_payments` in `captured` or `created` (PIN-less paid takeover closed). |
| **R-004** | P0 | **FIXED** | `supabase/functions/create-razorpay-order/index.ts`, migration status check | Open `created` orders cancelled before new order; `cancelled` allowed on `kit_payments`. |
| **R-005** | P0 | **FIXED** | `supabase/functions/send-web-push/index.ts` | Fail-closed: `if (!sendSecret)` returns 503; Bearer secret required in every environment. |
| **R-006** | P0 | **FIXED** | `supabase/migrations/20260907160000_security_hardening_wave0.sql`, `submit-headphone-claim` | Dropped RLS policy `headphone_claims_insert_own`; claims only via edge function. Guarded by `rls_policy_regressions_test.ts`. |
| **R-007** | P0 | **FIXED** | `supabase/functions/verify-razorpay-payment/index.ts` | Idempotent path when `existing.status === 'captured'` (no period extension on replay). |
| **R-008** | P1 | **OPEN** | Client checkout verify + `razorpay-webhook` | Paid but UI shows failure if network drops between Razorpay success and `verify-razorpay-payment` (webhook may still capture). Mitigate with webhook reconciliation UX + L4 chaos (drop network post-pay). Owner: Billing. |
| **R-009** | P1 | **ACCEPTED** | `services/billing/contentAccess.ts`, client Redux `billing.isPro` | Client-only paywall: tampering local state can unlock UI; server still owns money paths. Documented residual risk; L4 storage-tamper test documents behaviour. Revisit server-enforced media URLs in a later wave. Owner: Product / Billing. |
| **R-010** | P1 | **OPEN** | `member-auth` / check-phone style flows | Phone enumeration via membership/check-phone responses. Needs rate limit + uniform responses. Owner: Backend / Security. |
| **R-011** | P2 | **OPEN** | UI copy / paywall / Progress / `Medito*` routes | Terminology drift: Meditate vs Listen vs Medito. Scheduled **Wave 6** (L7 content/UX) + L0 copy lint. Owner: Product / UX. |
| **R-012** | P1 | **FIXED** | Former Cypress gate → Playwright | Dead Cypress port/copy gate replaced by Playwright against real `dist` (`e2e/`). CI must not depend on Cypress for ship. |
| **R-013** | P0 | **FIXED** | Supabase project secrets, `razorpay-webhook` | `RAZORPAY_WEBHOOK_SECRET` set 17 Sep 2026 (Razorpay dashboard webhook for `…/functions/v1/razorpay-webhook`). Confirm a test delivery returns 200, then reconcile any stuck `created` orders if needed. Owner: Billing. |
| **R-015** | P0 | **FIXED** | `capture-onboarding-lead` | Anonymous lead upsert no longer rebinds `install_id` / `phone_verified_at` on an existing mobile (attestation hijack closed). Guarded by `wave0_security_regressions_test.ts`. |
| **R-016** | P0 | **FIXED** | `member-auth` register | OTP/attestation fail-closed by default (`msg91OtpRequired`); only explicit `MSG91_REQUIRE_OTP=false` disables. |
| **R-017** | P1 | **FIXED** | `razorpay-webhook` | Duplicate active membership path aligned with verify via `planCapture` (record capture, do not extend `period_end`, log refundSuggested). |
| **R-018** | P1 | **FIXED** | migration `20260917153000_revoke_onboarding_leads_open_view.sql` | `v_onboarding_leads_open` revoked from `anon`/`authenticated`. |
| **R-014** | P1 | **FIXED** | `.github/workflows/ci.yaml`, `package.json`, `scripts/check-web-budget.js` | Gates that could not fail: Playwright ran `--project=chromium` only (webkit + mobile never ran), the perf step was `continue-on-error` around a script that always exited 0, the Jest coverage floor was 10%/5%, and `deno check` covered 4 `_shared` files instead of the handlers. All four tightened; budget gate proven to fail on a regression. |

### Status legend

| Status | Meaning |
|--------|---------|
| **FIXED** | Code/migration landed; regression test or doc gate exists where applicable |
| **OPEN** | Still ship-risk; needs owner work before or with waiver |
| **ACCEPTED** | Consciously retained with documented residual risk and owner |

### Related automated guards

- `supabase/functions/_tests/wave0_security_regressions_test.ts` — R-001, R-002, R-003, R-005, R-007, R-015, R-016
- `supabase/functions/_tests/rls_policy_regressions_test.ts` — R-006 (+ PIN columns for R-002), R-018
- `__tests__/paymentCapture.test.ts` — R-004, R-007: runs `_shared/capture.ts` against a fake PostgREST client (cancelled order not captured; duplicate capture recorded without extending `period_end`)
- `services/billing/__tests__/clearMemberLocalState.test.ts` — cross-member data leakage on logout
- `hooks/__tests__/useUserStateSync.test.tsx` — push stays disabled until the first pull completes
- `components/breathing/__tests__/breathProgress.test.ts` — pause/resume keeps breath progress
- `supabase/functions/_tests/razorpay_webhook_test.ts` — structural: no handler may write a capture inline, bypassing the shared `status='created'` guard; R-017 duplicate-active via `planCapture`
Every guard above was verified by reverting its fix and confirming the test goes red.
