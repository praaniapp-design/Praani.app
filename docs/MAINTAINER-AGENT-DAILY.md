# Praani — Daily Maintainer Agent Playbook

**Audience:** a solo operator who develops and maintains Praani **only with Cursor Agent**.  
**How to use:** open a new Cursor chat each day (or resume), attach/paste this file, and say:

> Follow `docs/MAINTAINER-AGENT-DAILY.md`. Run today’s maintenance. Report what you checked, what failed, and what you fixed. Do not invent secrets. Ask before destructive DB or force-push actions.

**Product:** Praani wellness PWA (`praani.app`)  
**Repo root for commands:** `wellness-main/`  
**Primary live Supabase project:** `Wellness` → `dmjipukyyobvtyuwxowx`  
**Dashboard:** https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx

---

## 0. Agent operating rules (always)

1. **Read before write.** Inspect current code/docs/SQL before changing anything.
2. **Small diffs.** Prefer the smallest safe fix. No drive-by refactors.
3. **No secret printing.** Never echo `.env`, service role keys, Razorpay secrets, tokens, or full JWT values into chat or commits.
4. **No fake “done”.** If you cannot verify live, say so and give the exact next human click.
5. **Ask before:**
   - deleting rows / dropping tables
   - refunds or Razorpay capture overrides
   - `git push --force`
   - changing live Edge Function secrets
   - mass-messaging users
6. **Commit only when asked.** Never commit `.env`, keys, or sample receipt PDFs with real user data.
7. **Billing is live.** Treat `kit_payments`, `member_accounts`, and Razorpay as production money systems.
8. **Prefer existing scripts/docs** in this repo over inventing new tooling.

### Daily chat starter (copy/paste)

```text
You are the Praani maintainer agent.
Follow docs/MAINTAINER-AGENT-DAILY.md for today.
1) Run the Daily Checklist
2) Fix only blockers you can verify
3) End with a short status report:
   - Checked
   - Issues found
   - Fixed
   - Needs human
   - Suggested tomorrow
```

---

## 1. System map (what “maintaining” means)

Praani has **no in-app admin UI**. Maintenance = these surfaces:

| Surface | Purpose |
|---------|---------|
| **Supabase Table Editor + SQL** | Members, payments, claims, leads, PIN support |
| **Supabase Edge Functions + Logs** | Auth, Razorpay, receipts, claims, email verify |
| **Razorpay Dashboard** | Settlements, failed payments, webhooks |
| **Cloudflare Pages** (or current host) | PWA deploy / env |
| **GitHub repo + Cursor** | Code, tests, PRs |
| **Resend** (if used) | Transactional email delivery |

### Critical tables

| Table / view | Meaning |
|--------------|---------|
| `member_accounts` | Mobile (`username`), name, org, PIN hash, work email, billing fields |
| `kit_payments` | Orders/payments, invoice numbers, membership period |
| `welcome_kit_claims` | Shipping claims after corporate membership (renamed from headphone_claims) |
| `app_error_logs` | Client crash/API reports for solo-maintainer debugging |
| `onboarding_leads` | Free name/mobile before pay |
| `support_pin_resets` | Forgot-PIN support queue |
| `member_practice_daily` | Practice minutes/sessions rollup |
| `v_onboarding_leads_open` | Open sales leads (not yet paid members) |
| `v_practice_weekly` / `v_practice_monthly` | Usage aggregates |

### Critical Edge Functions

| Function | Role |
|----------|------|
| `member-auth` | Register / unlock / PIN / billing details |
| `create-razorpay-order` | Start checkout |
| `verify-razorpay-payment` | Confirm payment from client |
| `razorpay-webhook` | Server-side capture safety net |
| `get-payment-receipt` | Receipt JSON/HTML for PDF |
| `submit-welcome-kit-claim` | Claim Welcome Kit |
| `log-client-error` | Store client crash/API errors in app_error_logs |
| `verify-org-email` | Work-email magic link |
| `capture-onboarding-lead` | Free onboarding lead capture |

Deploy helpers:

- `scripts/deploy-payment-functions.ps1`
- `scripts/deploy-supabase-kit.sh`
- `deploy/PRODUCTION_DEPLOY.md`
- `docs/PAYMENT-SETUP-FOR-YOU.md`
- `docs/cloudflare-pages-deploy.md`

---

## 2. Daily Checklist (do this every day)

Work top → bottom. Mark each item Done / Skip / Blocked.

### A. Health (10–15 min)

1. **App opens**
   - Open production URL (`praani.app` or current Pages URL).
   - Home loads; no blank screen / infinite spinner.
2. **Auth smoke**
   - Sign-in path with a known test mobile works (or confirm unlock screen appears).
   - Do **not** reset live user PINs unless asked.
3. **Billing env sanity (local + docs)**
   - Confirm `EXPO_PUBLIC_BILLING_DISABLED` is not accidentally `true` on production host.
   - See `scripts/check-billing-env.js` and `docs/cloudflare-pages-deploy.md`.
4. **Supabase project reachable**
   - https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx
   - Project status healthy.

### B. Money & membership (10–20 min)

Run in **SQL Editor**:

```sql
-- Last 24h payments
select status, plan, amount_paise, invoice_number, razorpay_payment_id,
       created_at, updated_at, user_id
from public.kit_payments
where created_at > now() - interval '24 hours'
order by created_at desc;
```

```sql
-- Stuck "created" orders older than 2 hours (possible paid-but-not-captured)
select id, user_id, razorpay_order_id, amount_paise, created_at
from public.kit_payments
where status = 'created'
  and created_at < now() - interval '2 hours'
order by created_at asc
limit 50;
```

**If stuck `created` rows exist:**

1. Check Razorpay dashboard for that `razorpay_order_id` / payment.
2. Check Edge Function logs for `verify-razorpay-payment` and `razorpay-webhook`.
3. Prefer webhook/reconcile path; do **not** manually mark `captured` unless human confirms payment succeeded in Razorpay.

Also skim:

```sql
-- Active members (period still valid)
select count(*) as active_members
from public.kit_payments
where status = 'captured'
  and (period_end is null or period_end > now());
```

### C. Ops queues (10 min)

```sql
-- Pending Welcome Kit claims
select id, full_name, mobile, ec_no, organization_email, status, created_at
from public.welcome_kit_claims
where status = 'pending'
order by created_at asc;
```

```sql
-- Pending PIN support
select id, full_name, mobile, organization_name, organization_email, note, created_at
from public.support_pin_resets
where status = 'pending'
order by created_at asc;
```

```sql
-- Open onboarding leads (sales follow-up)
select *
from public.v_onboarding_leads_open
order by created_at desc
limit 100;
```

**Agent action:** list counts + oldest waiting item. Do not mark shipped/resolved without human confirmation of real-world action.

### D. Function logs (5–10 min)

In Supabase → Edge Functions → Logs, scan last 24h for errors in:

1. `member-auth`
2. `create-razorpay-order`
3. `verify-razorpay-payment`
4. `razorpay-webhook`
5. `get-payment-receipt`
6. `submit-welcome-kit-claim`
7. `verify-org-email`

Known risk to watch: webhook misconfig (`RAZORPAY_WEBHOOK_SECRET`) — see `docs/qa/risk-register.md`.

### E. Codebase hygiene (when code changed today)

From `wellness-main/`:

```sh
npm test -- --watchAll=false
npm run typecheck
```

If billing/receipt/auth touched, also run focused tests:

```sh
npx jest __tests__/paymentReceipt.test.ts __tests__/paymentCapture.test.ts --watchAll=false
```

### F. End-of-day report template

```markdown
## Praani daily status — YYYY-MM-DD

### Checked
- App:
- Payments 24h:
- Stuck created:
- Pending claims:
- Pending PIN resets:
- Open leads:
- Function errors:

### Issues found
- ...

### Fixed
- ...

### Needs human
- ...

### Tomorrow
- ...
```

---

## 3. Weekly Checklist (once per week)

1. Run `docs/sql/onboarding-leads-report.sql` (counts + follow-up list).
2. Run `docs/sql/corporate-unverified-recon.sql` (corporate paid, work email not verified).
3. Razorpay vs Supabase reconcile sample (last 20 captured payments).
4. Confirm production deploy is on latest intended `main` commit.
5. Review `docs/qa/risk-register.md` open P0/P1 items.
6. Backup awareness: Supabase automatic backups enabled; note any schema drift (`supabase db push` status).
7. Receipt smoke: generate sample via `npx tsx scripts/renderSampleReceipt.ts tmp/receipt-preview/sample-receipt.pdf` after receipt code changes.

---

## 4. Common maintainer jobs (recipes)

### 4.1 Look up a member by mobile

```sql
select user_id, username, full_name, organization_name, member_type,
       work_email, work_email_verified_at,
       billing_address, billing_mobile, billing_employee_id,
       pin_hash is not null as has_pin,
       created_at, updated_at
from public.member_accounts
where username = '9994276939';  -- replace
```

```sql
select id, status, plan, amount_paise, invoice_number, period_end,
       razorpay_payment_id, razorpay_order_id, created_at
from public.kit_payments
where user_id = (
  select user_id from public.member_accounts where username = '9994276939'
)
order by created_at desc;
```

### 4.2 Headphone claim status update (after real shipping)

```sql
update public.welcome_kit_claims
set status = 'shipped',  -- or delivered
    updated_at = now()
where id = 'CLAIM_UUID';
```

Only after human confirms courier handoff.

### 4.3 Mark PIN support request resolved

```sql
update public.support_pin_resets
set status = 'resolved', updated_at = now()
where id = 'REQUEST_UUID';
```

PIN reset itself must go through `member-auth` / approved admin script — never store raw PINs in SQL notes.

### 4.4 Mark onboarding lead contacted

```sql
update public.onboarding_leads
set status = 'contacted', updated_at = now()
where id = 'LEAD_UUID';
```

### 4.5 Deploy payment Edge Functions (Windows)

```powershell
cd wellness-main
.\scripts\deploy-payment-functions.ps1
```

Or individually:

```powershell
npx supabase functions deploy member-auth
npx supabase functions deploy create-razorpay-order
npx supabase functions deploy verify-razorpay-payment
npx supabase functions deploy get-payment-receipt
npx supabase functions deploy submit-welcome-kit-claim
npx supabase functions deploy log-client-error
npx supabase functions deploy razorpay-webhook
```

Require linked project (`supabase link`) and access token in env when using CLI.

### 4.6 Apply DB migrations

```powershell
cd wellness-main
npx supabase db push
```

Verify in dashboard after push. Never hand-edit production schema without a migration file in `supabase/migrations/`.

### 4.7 Receipt / invoice changes

Touch points:

- `services/billing/receiptPdf.ts` (client PDF)
- `supabase/functions/get-payment-receipt/index.ts` (HTML/JSON fields)
- `services/billing/memberAuth.ts` + `member-auth` `save-billing-details`
- Tests: `__tests__/paymentReceipt.test.ts`

After change:

1. Update tests
2. Regenerate sample PDF
3. Deploy `get-payment-receipt` if HTML path used
4. Deploy `member-auth` if billing save changed

### 4.8 Create / reset a **test-only** member

Only for numbers explicitly owned for testing (e.g. lab mobiles).  
Use the same PIN hashing scheme as `supabase/functions/_shared/pinHash.ts` (`pbkdf2$80000$...`).  
Do **not** put real customer PINs in chat logs.

### 4.9 Production app deploy

Follow current host docs:

- `docs/cloudflare-pages-deploy.md`
- `deploy/PRODUCTION_DEPLOY.md`

Typical flow:

1. Tests green
2. Commit (if asked)
3. Push `main`
4. Confirm Pages build success
5. Hard-refresh production and smoke Home + Membership

---

## 5. Incident playbooks

### Payment succeeded in Razorpay, app still locked

1. Find payment in Razorpay → copy payment/order ids.
2. SQL search `kit_payments` by `razorpay_order_id` / `razorpay_payment_id`.
3. If row `created`: check verify + webhook logs.
4. If webhook secret missing/wrong: fix secret, replay webhook from Razorpay.
5. Only as last resort (human-approved): run controlled reconcile using existing capture helpers — never invent SQL that sets `captured` without signature verification context.

### User cannot unlock (PIN)

1. Confirm `member_accounts.username` exists.
2. Check lockout columns if present (`pin_failed_attempts`, `pin_locked_until`).
3. Prefer DOB reset or support queue over manual hash edits.
4. If account has paid status, do **not** allow re-register takeover (security rule).

### Receipt download fails

1. Confirm captured payment exists for user.
2. Invoke/logs for `get-payment-receipt`.
3. Confirm invoice allocation RPC / `invoice_number`.
4. Client PDF path: `services/billing/paymentReceipt.ts` → `buildReceiptPdfBytes`.

### Headphones claim rejected

1. Membership `captured` + active `period_end`.
2. Work email verified (`work_email_verified_at`).
3. No existing claim for that `payment_id`.
4. Check `submit-welcome-kit-claim` logs.

---

## 6. Security & privacy (non-negotiable)

- Never commit secrets.
- Never disable RLS “temporarily” on production.
- Never expose service role key to the frontend.
- Client may read only own rows; ops use Dashboard/service role carefully.
- Do not scrape or export full member dumps into chat.
- When sharing screenshots, blur mobiles/emails if sending outside the operator.

Open risks live in `docs/qa/risk-register.md` — re-read weekly.

---

## 7. Folder cheat sheet

| Path | Why it matters |
|------|----------------|
| `screens/KitJoinScreen.tsx` | Join / pay / billing details / PIN flows |
| `screens/HeadphoneClaimScreen.tsx` | Shipping claim UX |
| `services/billing/*` | Checkout, auth client, receipts |
| `supabase/functions/*` | Server truth for money/auth |
| `supabase/migrations/*` | Schema history |
| `docs/sql/*` | Ops report queries |
| `constants/ProductCopy.ts` | User-facing strings |
| `deploy/PRODUCTION_DEPLOY.md` | Release checklist |

---

## 8. Definition of “healthy day”

A day is healthy when:

- Production app loads
- No unexplained spike of Edge Function 5xx
- No stuck paid-but-uncaptured orders without a tracked incident
- Pending claims/PIN resets are listed (even if not all closed)
- If code shipped: tests passed and deploy verified

---

## 9. What the agent should refuse / escalate

Escalate to human (do not autodestroy):

- Refunds, chargebacks, legal requests
- Deleting a paid member
- Changing Razorpay mode (test ↔ live)
- Domain DNS changes
- Mass lead outreach content approval
- Anything involving minors / abuse reports

---

## 10. One-week starter plan for a new solo Cursor maintainer

| Day | Focus |
|-----|--------|
| Mon | Full Daily Checklist + Weeklies (SQL reports) |
| Tue | Payments + webhook log review |
| Wed | Claims + shipping queue |
| Thu | Leads follow-up list + copy/UX bugs from feedback |
| Fri | Deploy hygiene, risk register, dependency/security glance |
| Sat/Sun | On-call light: only money/auth incidents |

Attach this file every session until muscle memory exists.

---

## 11. Quick links

- Supabase project: https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx
- SQL editor: https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/sql/new
- Edge Functions: https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/functions
- Function secrets: https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/settings/functions
- Payment setup guide: `docs/PAYMENT-SETUP-FOR-YOU.md`
- Production deploy: `deploy/PRODUCTION_DEPLOY.md`
- Risk register: `docs/qa/risk-register.md`
- Leads SQL: `docs/sql/onboarding-leads-report.sql`
- Corporate recon SQL: `docs/sql/corporate-unverified-recon.sql`
- PIN/support ops: `docs/MEMBER-PIN-DOB.md`

---

**Owner note:** This playbook is the source of truth for agent-led maintenance. When process changes (new host, new table, new payment provider), update **this file in the same PR** so tomorrow’s agent stays accurate.
