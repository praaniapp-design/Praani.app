# Payment setup — your click-by-click guide

**Your computer is already configured.** The agent set your local `.env` file.

You only need to do **3 things in the browser** (about 15 minutes total).

---

## ✅ Already done (nothing for you)

On your PC, these are set in `wellness-main/.env`:

| Setting | Value |
|---------|--------|
| Supabase URL | `https://dmjipukyyobvtyuwxowx.supabase.co` |
| Supabase publishable key | `sb_publishable_g-0WHj44GsHCiHTnjaaEmw_xk9yu9aP` |
| Razorpay test key (public) | `rzp_test_TX8Sq7RtjZG3k8` |
| Billing | **ON** (`EXPO_PUBLIC_BILLING_DISABLED=false`) |

---

## Step 1 — Supabase: paste 3 secrets (5 min)

1. Open: **https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/settings/functions**
2. Click **“Manage secrets”** or **“Add new secret”**
3. Add these **one at a time** (Name → Value → Save):

| Name (copy exactly) | Value (paste) |
|---------------------|---------------|
| `RAZORPAY_KEY_ID` | `rzp_test_TX8Sq7RtjZG3k8` |
| `RAZORPAY_KEY_SECRET` | `7Dq6TBBYx4RMRzlO40jq4lCG` |

> **Do not add `SUPABASE_SERVICE_ROLE_KEY`** — Supabase injects that automatically. Names starting with `SUPABASE_` are blocked.

> ⚠️ Never put `RAZORPAY_KEY_SECRET` in Netlify or GitHub. Only in Supabase secrets.

---

## Step 2 — Supabase: run database setup (5 min)

1. Open: **https://supabase.com/dashboard/project/dmjipukyyobvtyuwxowx/sql/new**
2. Open this file on your computer in Notepad:
   - `wellness-main/supabase/migrations/20260813150000_kit_payments_claims_push.sql`
3. Copy **all** text → paste into SQL editor → click **Run**
4. Repeat for:
   - `20260813180000_membership_accounts.sql`
   - `20260813190000_phone_otp_members.sql` (if present)

If you see “already exists” errors, that’s OK — tables are already there.

---

## Step 3 — Supabase: deploy payment functions (5 min)

**Option A — ask the agent again** (in Agent mode):  
Say: *“Deploy Supabase payment functions — I’m logged into Supabase CLI now.”*

**Option B — you deploy from terminal** (one-time):

```powershell
cd D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main
npx supabase login
npx supabase link --project-ref dmjipukyyobvtyuwxowx
npx supabase functions deploy create-razorpay-order
npx supabase functions deploy verify-razorpay-payment
npx supabase functions deploy member-auth
npx supabase functions deploy get-payment-receipt
npx supabase functions deploy submit-welcome-kit-claim
npx supabase functions deploy update-welcome-kit-claim
```

`supabase login` opens your browser — sign in, then come back to the terminal.

---

## Step 4 — Netlify (live site praani.app) (5 min)

1. Open: **https://app.netlify.com** → your Praani site → **Site configuration** → **Environment variables**
2. Add or update these (then **Save** and **Trigger deploy**):

| Variable name | Value |
|---------------|--------|
| `EXPO_PUBLIC_SUPABASE_URL` | `https://dmjipukyyobvtyuwxowx.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_g-0WHj44GsHCiHTnjaaEmw_xk9yu9aP` |
| `EXPO_PUBLIC_RAZORPAY_KEY_ID` | `rzp_test_TX8Sq7RtjZG3k8` |
| `EXPO_PUBLIC_BILLING_DISABLED` | `false` |
| `EXPO_PUBLIC_SITE_URL` | `https://praani.app` |

Do **not** add Razorpay secret or Supabase secret key here.

---

## Test on your computer

```powershell
cd D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main
npm run web
```

1. Open the URL shown (usually http://localhost:8081)
2. Go to **Profile** → **Unlock membership**
3. Fill name, mobile, organization → choose plan → **Pay**
4. Razorpay test window should open

**Test card:** Razorpay docs → “Test card UPI details” (any valid test card from their page).

---

## If something fails

| Error | Fix |
|-------|-----|
| “Razorpay keys not configured” | Complete **Step 1** secrets |
| “Sign in before paying” | Complete **Step 2** migrations + **Step 3** deploy `member-auth` |
| Pay button does nothing on praani.app | Complete **Step 4** Netlify vars + redeploy |
| “Invalid API key” | Check publishable key in `.env` matches Supabase dashboard |

---

## Need help?

Reply in Agent mode: *“I finished Step 1 and 2 — deploy functions for me”* or *“Payment failed with error: …”*
