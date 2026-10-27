# Security headers and delete-account (27 Oct 2026)

## Content Security Policy
- `scripts/write-csp-headers.js` runs at the end of `npm run build:web` (before the service worker is generated). It hashes the two inline scripts in `dist/index.html` and appends one `Content-Security-Policy` rule to `dist/_headers`.
- Allowed: same origin; Razorpay (`*.razorpay.com`: checkout script, risk-detection script, payment frame, API); MSG91 / phone91 (OTP widget); Google reCAPTCHA (only used if the OTP widget has captcha on); the Supabase project (https + wss, read from `EXPO_PUBLIC_SUPABASE_URL`); audio origins (any https origin in `data/meditations.ts`); Cloudflare Web Analytics (`static.cloudflareinsights.com` script, `cloudflareinsights.com` report endpoint). Images may come from any https origin. Styles allow inline (React Native Web injects them). No eval, no inline scripts other than the two hashed ones, no plugins, no framing.
- `CSP_MODE=report-only` writes the report-only header instead, to watch before enforcing.
- Check locally: `npm run build:web`, then `node scripts/serve-dist-with-headers.mjs 4174` and `node scripts/csp-check.mjs`. The check loads Razorpay checkout and the OTP script under the policy and confirms an outside script and `eval` are blocked.
- If a new third-party script or API is added, add its origin in `write-csp-headers.js` or it will be blocked.

## Delete account
- Edge function `delete-account` (JWT required, body `{ "confirm": "DELETE" }`). The app calls it only when `EXPO_PUBLIC_DELETE_ACCOUNT_FN=true` and the member is signed in; otherwise "Ask us to delete my account" stays an email.
- Removes: saved app state, practice history, reminders (push subscriptions), profile, org-email tokens, onboarding leads, OTP challenges and support PIN-reset rows for the mobile, and the member account row. Error logs are detached from the user.
- Keeps (legal): payment and invoice records, and any Stripe subscription row. When any exist, the login is renamed to `deleted-<id>@deleted.invalid`, given a random password, banned and signed out everywhere, instead of being deleted. Finished claims (delivered or cancelled) have name, mobile and address blanked.
- A claim that is pending, packed or shipped blocks deletion (HTTP 409) so the parcel can still be delivered; support can delete after delivery.
- With no payment, claim or subscription the login is deleted outright.
- Does not touch Razorpay, the payment functions or the member-auth (OTP) function.

## Web bundle
- `components/skia/SkiaBreathOrb.web.tsx` keeps react-native-skia (about 350 KB) out of the web bundle. The native file used `require('./SkiaBreathOrb.native')`, which the web bundler followed even though it never runs on web.
- Side effect: the entry bundle is now under the service worker's 5 MiB precache limit, so the app shell is precached for offline use again.
