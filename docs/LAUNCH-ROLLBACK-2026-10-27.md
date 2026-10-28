# Launch rollback record, 2026-10-27

## How praani.app is deployed
- Host: **Cloudflare Pages**, project `wellness` (account 7f168557163d1336deefd10fd97bf5d8), Git-connected to **`bb109098/wellness`** (not `Praani-from-wellness`).
- Evidence: the Cloudflare Pages check run is attached to commits in `bb109098/wellness` (for example `639db88`, "Deploy successful"), and no check run exists on `Praani-from-wellness`.
- Build: `npm run build:web`, output `dist`, Node 20. Production env vars are set in the Cloudflare Pages dashboard (not in git).
- Both repos had the same `main` before this deploy: `639db888ad3b856fa62489fbd428675b36bf79cd`.

## What was live before this deploy (rollback point)
- Commit: `639db888ad3b856fa62489fbd428675b36bf79cd` ("Serve Inter and Fraunces as app-owned WOFF2 so they survive the Cloudflare upload (#3)", 2026-09-28), branch `main`.
- Matching evidence on the live site (checked 2026-10-27): the Pre-announcement meta description, `/fonts/Inter_400Regular.woff2` served as `font/woff2`, entry bundle `AppEntry-de011e8faadb76586620507dfafd96ed.js`, billing build flag `false`, live Razorpay key and the live Supabase project baked in.
- Tag: `live-backup-2026-10-27` (pushed to both `bb109098/wellness` and `bb109098/Praani-from-wellness`).

## Rollback steps (fastest first)
1. **Cloudflare Pages, one click:** Dashboard > Workers & Pages > `wellness` > Deployments > pick the deployment for commit `639db88` > "Rollback to this deployment" (or "Promote"). Instant, no rebuild.
2. **Git revert on `bb109098/wellness` main:** `git revert -m 1 <merge commit>` and push; Cloudflare rebuilds.
3. **Reset to the tag** (only if the owner approves a force push): `git push --force-with-lease origin live-backup-2026-10-27^{commit}:main`.
4. Returning visitors: the service worker is served `no-cache`, so the old build comes back on their next open or reload after step 1 or 2.

## Backend state at this deploy
The Supabase project (`dmjipukyyobvtyuwxowx`) was NOT changed. These are not deployed yet:
- migrations `20261015120000_claim_fulfilment_states.sql`, `20261015130000_invoice_fy_series_and_records.sql`
- edge function `update-welcome-kit-claim`, and the new versions of `submit-welcome-kit-claim` and `get-payment-receipt`

So this web build ships with `EXPO_PUBLIC_BACKEND_V2` unset (off), see `services/billing/backendCompat.ts`:
- claim submit also sends the combined address the older function needs, so the Welcome Kit claim keeps working;
- the claim read uses only older columns;
- "Edit address" and "Email me the receipt" are hidden;
- payment (`create-razorpay-order`, `verify-razorpay-payment`, webhook) is unchanged and untouched.

When the migrations and functions are deployed: set `EXPO_PUBLIC_BACKEND_V2=true` in Cloudflare Pages Production variables and redeploy.

## Still pending (ships later, already hidden or gated)
Yoga voice clips (107 pending), batch-4 resets (13 scripts), invoice business details (`INVOICE_*`, so documents stay "Payment receipt"), the Physiological sigh Breathe cue, native apps.

## Addendum: what was deployed (2026-10-27, ~4:10 PM IST)
- Cloudflare Pages project `wellness`: production branch `main` of `bb109098/wellness`; domains `praani.app` and `rent-32c.pages.dev`.
- Previous production deployment (rollback target): `f27ebfd6-9ca9-4405-97d0-80fc6d00658a`, commit `639db88`.
- New production deployment: `06e2f94d-462d-44ff-bd94-c0f86cf53f8b`, commit `3af399d` (PR #4, merge commit, in `bb109098/wellness`). It contains `preview/content-v2` at `afb6c0f`.
- Verified preview before merge: `fe1222fc.rent-32c.pages.dev`.
- Rollback via API (needs a Pages-edit token): `POST /accounts/7f168557163d1336deefd10fd97bf5d8/pages/projects/wellness/deployments/f27ebfd6-9ca9-4405-97d0-80fc6d00658a/rollback`.
- Note: `praani.app` serves `sw.js` and other static files with `Cache-Control: max-age=14400` (a Cloudflare zone setting, not from `_headers`). Browsers still re-check the service worker script on each load, so updates arrive; just do not rely on `_headers` for these files.

## Addendum 2: Supabase v2 backend live (2026-10-27, ~5:00 PM IST)

### Backups (box only, not in git, contain member data): `/workspace/backups/supabase-2026-10-27/`
Schema (columns, constraints, functions, policies, triggers, RLS), data of `welcome_kit_claims`, `kit_payments`, `invoice_counters`, function list, and the deployed bundles of `submit-welcome-kit-claim`, `get-payment-receipt` and `submit-headphone-claim` (`fn_before/`).

### Applied to project `dmjipukyyobvtyuwxowx`
- Migrations `20261015120000_claim_fulfilment_states` and `20261015130000_invoice_fy_series_and_records` (run in one transaction each, recorded in `supabase_migrations.schema_migrations`). Verified: new claim columns, status check now `pending/packed/shipped/delivered/cancelled`, stamp trigger, `invoice_counters_fy` table, new `kit_payments.invoice_*` columns. Existing data was not changed (1 pending claim, 13 payments).
- Edge functions deployed: `update-welcome-kit-claim` (new, v1), `submit-welcome-kit-claim` (v4 to v5), `get-payment-receipt` (v28 to v29, kept `verify_jwt=false` as before; it checks the user itself; `config.toml` now says so too).
- Razorpay functions and secrets were NOT touched (create-razorpay-order v26, verify-razorpay-payment v23, razorpay-webhook v23 unchanged). Neither was OTP login (`member-auth` v51).
- Smoke test: no 5xx. Without auth, or with only the public key, all three return 401; CORS preflight returns 200.

### Cloudflare Pages `wellness`
- Production variable `EXPO_PUBLIC_BACKEND_V2=true` added.
- Redeploy 1 `7ecb47a4-eb45-4386-9587-ef0b7ed5b02c` (retry of `3af399d`): the flag did NOT take effect, because `backendCompat.ts` read `process.env` as a whole object and Expo web only inlines `process.env.EXPO_PUBLIC_X` written literally. Harmless (behaves as flag off).
- Fix committed in this repo (`backendCompat.ts`); a local build with the flag shows the value inlined.
- Rollback: set the variable to `false` or delete it and retry a deployment, or roll back to a prior deployment: `f27ebfd6-9ca9-4405-97d0-80fc6d00658a` (639db88) or `06e2f94d-462d-44ff-bd94-c0f86cf53f8b` (3af399d, flag off).
- Database rollback: the migrations only add columns/objects, except the status constraint (old `dispatched` rows, if any, became `shipped`; there were none). To undo: drop the new columns and `invoice_counters_fy`, restore the old check from `schema_constraints.json`.

### Removed (owner approved cleanup; everything for OTP login and Razorpay kept)
- Edge function `submit-headphone-claim` (legacy, replaced by `submit-welcome-kit-claim`; the app no longer calls it, guarded by `__tests__/claimBackendConsistency.test.ts`). Bundle backup: `fn_before/submit-headphone-claim.body`. Re-deploy needs the old source from git history (`supabase/functions/submit-headphone-claim`, no longer in the tree).
- `deploy/PRODUCTION_DEPLOY.md` now deploys the two welcome-kit claim functions instead.
- Not removed on purpose: all tables (each is used by code or is OTP/payment related; no storage buckets exist), Stripe functions and tables (payments).

### Final live state (2026-10-27, ~5:25 PM IST)
- `bb109098/wellness` main = `765a737` (PR #5 merge of the flag fix). Live production deployment: `a1587121-1d7c-48a5-85ca-113ab20c99c2` (retry of `0a4faf82-8f6e-4e1c-9268-a15935d096e5`, which sat in Cloudflare's queue for 50+ minutes). Entry bundle `AppEntry-70479f2699c6ff7f81da8cc0f8f5b76c.js` has `EXPO_PUBLIC_BACKEND_V2:"true"` inlined.
- Previous deployments for rollback: `7ecb47a4-eb45-4386-9587-ef0b7ed5b02c` (3af399d, flag effectively off), `f27ebfd6-9ca9-4405-97d0-80fc6d00658a` (639db88).
- Verified: praani.app `/`, `/home`, `/library`, `/membership`, `/membership/headphones`, `/welcome`, `/claim`, `/sw.js`, `/manifest.json` return 200; membership (sign-in / OTP entry) renders in headless Chrome. The claim submit path with a real paid member and OTP code was not exercised (needs a real phone and a paid account).
- Note: a stray preview deployment `ba01e360` (branch `preview/content-v2-v2flag`) was also queued; it is harmless.

### Home v3 live (2026-10-27, ~6:30 PM IST)
- Owner approved go-live. Rollback tag on the previous main (`765a737`): `live-backup-2026-10-27-home` (pushed to `bb109098/wellness`).
- PR #6 (`release/home-v3`, 2 commits: rollback doc and Home v3, tree identical to `preview/content-v2` 3ee9b93) merged into `bb109098/wellness` main as `ed2835a`. Only Home files, tests and docs changed; payments, OTP and the BACKEND_V2 code were not touched.
- Production deployment `f841bdf4-7dce-406c-afa6-11be14df9355` stuck in the queue; retried as **`71d3caff-ec73-4916-858a-52517ecc8fb4`** (commit `ed2835a`), deploy success. Entry bundle `AppEntry-64202a599085ef75d8939a881648cb8f.js` contains Home v3 text and `EXPO_PUBLIC_BACKEND_V2:"true"`.
- Checked 200: `/`, `/home`, `/membership`, `/claim`, `/sw.js`, `/manifest.json`. No live screenshot taken (owner said not needed).
- Rollback: Cloudflare Pages > Deployments > `a1587121-1d7c-48a5-85ca-113ab20c99c2` > Rollback, or API `POST /accounts/7f168557163d1336deefd10fd97bf5d8/pages/projects/wellness/deployments/a1587121-1d7c-48a5-85ca-113ab20c99c2/rollback`. Git: revert merge `ed2835a` on `bb109098/wellness` main.

### Gaps release: delete-account, CSP report-only, Skia web trim (2026-10-27)
- Owner approved go-live. Rollback tag on the previous main (`ed2835a`): `live-backup-2026-10-27-gaps` (pushed to `bb109098/wellness`). Previous production deployment: `71d3caff-ec73-4916-858a-52517ecc8fb4`.
- Cloudflare Pages `wellness` production variables added: `EXPO_PUBLIC_DELETE_ACCOUNT_FN=true`, `CSP_MODE=report-only` (log only, nothing blocked, for the first day; then remove `CSP_MODE` to enforce). Payments, OTP and `EXPO_PUBLIC_BACKEND_V2` unchanged.
- Edge function `delete-account` (v1) was already deployed to Supabase `dmjipukyyobvtyuwxowx`.
- Rollback: Cloudflare Pages > Deployments > `71d3caff-ec73-4916-858a-52517ecc8fb4` > Rollback, or API `POST /accounts/7f168557163d1336deefd10fd97bf5d8/pages/projects/wellness/deployments/71d3caff-ec73-4916-858a-52517ecc8fb4/rollback`. Quick off switches: delete variable `EXPO_PUBLIC_DELETE_ACCOUNT_FN` (or set `false`) and retry the deployment; CSP can be removed by reverting the `write-csp-headers.js` step in `build:web`.
- Result: PR #7 merged into `bb109098/wellness` main as `1dca10c` (merge of `preview/content-v2` b7cfe6a; the only conflict was this doc). Production deployment `ba9a9301-c1a9-4345-a6b7-587b952889d4` stuck in the queue; retried as **`96d366e2-edfc-4c32-b1cd-79189cc10d68`**, deploy success. Entry bundle `AppEntry-11326fc3584da83b20f4c560769f1133.js` has `EXPO_PUBLIC_DELETE_ACCOUNT_FN:"true"` and `EXPO_PUBLIC_BACKEND_V2:"true"`.
- Verified live: `/`, `/home`, `/membership`, `/claim`, `/sw.js`, `/manifest.json` return 200; response has `content-security-policy-report-only` and no enforcing CSP header; Razorpay checkout script and frame load, MSG91 script loads. Report-only logged two items to fix before enforcing: allow `https://static.cloudflareinsights.com` (Cloudflare analytics beacon) in `script-src`, and the CSP checker's own eval probe. The CSP also lists two audio hosts in `media-src`/`connect-src` (one named like the locked word list); review before enforcing.
- Pending: after the first day with no unexpected reports, remove production variable `CSP_MODE` and redeploy to enforce.
- Rollback target: `71d3caff-ec73-4916-858a-52517ecc8fb4`.

### Phase-next release (2026-10-28)
- Owner approved go-live. Rollback tag on the previous main (`1dca10c`): `live-backup-2026-10-28-phase-next`. Previous production deployment: `96d366e2-edfc-4c32-b1cd-79189cc10d68`.
- Content: e0fd54d (old external listen CDN removed from config, SW and CSP; Cloudflare analytics allowed in CSP) and phase-next features (Moment button, day bookends, desk timer, Park the thought, meeting coach, recap, pranayama, life tracks) from `preview/content-v2` 0afd1ac.
- Cloudflare production: added `EXPO_PUBLIC_PARK_AI=true`; deleted `EXPO_PUBLIC_LISTEN_CDN_URL` (production and preview). `CSP_MODE=report-only`, payments, OTP, `EXPO_PUBLIC_BACKEND_V2`, `EXPO_PUBLIC_DELETE_ACCOUNT_FN` unchanged.
- Rollback: Cloudflare Pages deployment `96d366e2-edfc-4c32-b1cd-79189cc10d68` > Rollback (API `POST .../pages/projects/wellness/deployments/96d366e2-edfc-4c32-b1cd-79189cc10d68/rollback`). Quick off switch for AI replies: set `EXPO_PUBLIC_PARK_AI=false` and retry.
- Result: PR #8 merged into `bb109098/wellness` main as `ff36135`. Production deployment `e9c81afd-2f1c-4d54-b96f-d62696bafc7d` stuck in the queue; retried as **`c896cedc-1da0-4542-bc45-ac7c4a724ab1`**, deploy success. Entry bundle `AppEntry-78bdae5e1864aae0d6e47850c0d8e324.js` has phase-next text, PARK_AI, BACKEND_V2 and DELETE_ACCOUNT_FN inlined as `"true"`; no old CDN host in bundle, `_headers` or `sw.js`.
- Verified live: `/`, `/home`, `/welcome`, `/membership`, `/claim`, `/sw.js`, `/manifest.json` 200; `content-security-policy-report-only` only, includes cloudflareinsights; Razorpay and MSG91 scripts 200; one `park-thought` call with Origin praani.app returned 200 with a calm line; test usage rows deleted.
- Rollback target: `96d366e2-edfc-4c32-b1cd-79189cc10d68`.

### Premium release (2026-10-28)
- Owner approved go-live with a strict rule: no "founder", no personal name anywhere user-facing. Trust page founder note replaced by a brand promise (no person); comments in shipped source cleaned; guard test `__tests__/noPersonalNames.test.ts`.
- Content: audio stop-on-leave guard, voice-only guided sessions, You/Sounds/Progress rebuild, streak counts all completions, Sounds v2, five kits (Work words, Sleep, Focus, Check-in, Trust), premium Home art. From `preview/content-v2` 6c5ad98.
- Rollback tag on the previous main (`ff36135`): `live-backup-2026-10-28-premium`. Previous production deployment: `c896cedc-1da0-4542-bc45-ac7c4a724ab1`.
- Cloudflare variables unchanged (payments, OTP, BACKEND_V2, DELETE_ACCOUNT_FN, PARK_AI; `CSP_MODE=report-only`).
- Rollback: Cloudflare Pages deployment `c896cedc-1da0-4542-bc45-ac7c4a724ab1` > Rollback (API `POST .../pages/projects/wellness/deployments/c896cedc-1da0-4542-bc45-ac7c4a724ab1/rollback`).
- Result: PR #9 merged into `bb109098/wellness` main as `db2503e`. Production deployment `18716d05-a720-4b5b-bbdb-786b6ed8c23e` stuck in the queue; retried as **`b717bf15-6c89-4c66-9990-26d606248b9e`**, deploy success. Entry bundle `AppEntry-bb1486dacc8082bf85c2d491cfe455cb.js` has "Why Praani exists", BACKEND_V2 and DELETE_ACCOUNT_FN `"true"`, park-thought client present.
- Verified live: `/`, `/home`, `/welcome`, `/membership`, `/claim`, `/trust`, `/words`, `/sleep`, `/focus`, `/check-in`, `/sw.js`, `/manifest.json` 200; zero "founder"/"Bala"/"Murugan" in HTML, all served JS chunks, manifest and sw.js; CSP report-only only; Razorpay and MSG91 scripts 200.
- Rollback target: `c896cedc-1da0-4542-bc45-ac7c4a724ab1`.

### Enterprise + Content-9 + onboarding release (2026-10-28, ~6:45 PM IST)
- Owner approved go-live. Rollback tag on the previous main (`db2503e`): `live-backup-2026-10-28-enterprise` (pushed to `bb109098/wellness`). Previous production deployment (rollback target): **`b717bf15-6c89-4c66-9990-26d606248b9e`**.
- Content: Enterprise 8 (trust centre, security, data export/delete, safety net, check-in trend, self-check, stretches, web push reminders, recap), Content-9 (life shelves, First Week course, new voiced resets), onboarding follow-up consent + lead fields. From `preview/content-v2` 59803e0.
- Cloudflare production: added `EXPO_PUBLIC_VAPID_PUBLIC_KEY` (public key only). Payments, OTP, `BACKEND_V2`, `DELETE_ACCOUNT_FN`, `PARK_AI`, `CSP_MODE=report-only` unchanged.
- Supabase: migration `20261028180000_lead_followup_consent` (additive columns on `onboarding_leads`, unique partial index on mobile, view `signed_up_not_paid`, no anon access). Function `capture-onboarding-lead` redeployed. `member-auth` and Razorpay functions NOT touched. Data backup: `/workspace/backups/supabase-2026-10-28-onboarding/` (box only).
- Result: PR #10 merged into `bb109098/wellness` main as `ded6578`. Production deployment `e1bfe293-35c3-44b2-866b-c66c0d399091` stuck in the queue (two preview builds ahead of it were removed); retried as **`9a2bca16-aadd-420f-acae-aaa81da0b4ca`**, deploy success. Entry bundle `AppEntry-8834aa3298432f1b4328c906693cadf5.js` has the consent text, VAPID key and BACKEND_V2.
- Verified live: `/`, `/trust`, `/security`, `/self-check`, `/stretches`, `/check-in`, `/reminders`, `/recap`, `/profile/data`, `/explore`, `/library`, `/membership`, `/sw.js`, `/manifest.json` 200; Explore shows the new shelves; a new reset (`stuck-in-traffic`) plays in headless Chrome; Razorpay (`window.Razorpay` loaded on /membership) and MSG91 scripts 200; zero banned-word hits in HTML and entry bundle; CSP report-only only.
- Rollback: Cloudflare Pages deployment `b717bf15-6c89-4c66-9990-26d606248b9e` > Rollback (API `POST .../pages/projects/wellness/deployments/b717bf15-6c89-4c66-9990-26d606248b9e/rollback`). Git: revert merge `ded6578`. DB changes are additive and can stay.
