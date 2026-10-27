# Praani production-ready status — 1 Oct 2026 (IST)

**Branch:** `preview/prod-ready-cto` (from `preview/sub-fit-90s-kit` @ `b7f3da0`)  
**Remote only:** `bb109098/Praani-from-wellness` — never `wellness` / live praani.app  
**Local Expo:** `http://127.0.0.1:8082`  
**Shareable tunnel:** `https://investigate-inline-independence-pdas.trycloudflare.com`  
**Tunnel restart:** `scripts/restart-preview-tunnel.sh` (rewrites `/tmp/praani-8082-tunnel.url`)  
**Out of scope (locked):** Listen audio / new R2 tracks · Razorpay / payment keys  

---

## Hard locks — status

| Lock | Status |
| --- | --- |
| Home = Wednesday Open / Daily Flow (no Moment sphere on Home) | **PASS** |
| Center green FAB → Moment → time-based sessions · label **Moment** | **PASS** |
| Dock: Home · Sounds · Moment · Progress · **You** | **PASS** |
| Walk on Home (not center FAB) | **PASS** |
| Corporate free Praani earbuds · no [banned wording] / [banned wording] | **PASS** |
| Soft invite after ≥1 complete · not auto-open · not cold Home commerce | **PASS** |
| Razorpay / Listen | **OUT OF SCOPE** — honest deferral UI only |

---

## Conviction gaps (Wellness top-5) — done

1. **First 90s** — Promise `One Moment for right now.` · green FAB primary · Daily Flow demoted (shorter hero, quieter CTA `Open today's plan`, helper: plan supports the day / not a second catalogue).
2. **Finish quality** — Settle In, Between Calls, Eye Ease steps rewritten with concrete desk cues (jaw, feet/chair, blink/gaze, between-calls handoff).
3. **Membership = continuity** — Kill “Unlock…” / Phase-1-preview framing · lead `Keep your desk-day resets.` · prices visible (Corporate ₹1,999 · Public ₹3,999) · Kit supports, does not outrank.
4. **Daily Flow vs Moment** — One clear helper line; coach tip points to green Moment first.
5. **Kit/corporate path** — Plan cards + soft invite + strip after ≥1 · billing-disabled Continue saves plan intent and shows honest non-broken deferral (no `/build/undefined`, no dead Razorpay).

---

## QA failure modes — status

| # | Mode | Status |
| --- | --- | --- |
| 1 | Cold Home commerce interrupt | **FIXED** — strip only after `completedSessions ≥ 1` |
| 2 | Start ≠ one-tap pick | **PASS** — Start · ~90 sec / duration → same pickMoment session |
| 3 | Complete auto-opens membership | **PASS** — soft done first; invite only after Done / deferred Home |
| 4 | Not now → membership / dead end | **PASS** — clears invite; Moment Not now → lighter/later |
| 5 | Membership back / return | **PASS** — KitJoin `goBack` / `canGoBack` / Home fallback |
| 6 | free Praani earbuds + interest CTA | **PASS** — above-fold plan note; Continue → deferred honest state |
| 7 | Error/offline/audio-fail upsell | **PASS** — captions / Try again / Exit only |
| 8–10 | Daily Flow band / ids / dock | **PASS** — desk yoga rotation; dock rules held |
| 11–13 | Soft Listening force / kit early | **PASS** — never quiet primary; zero-history → Settle In |
| 14–18 | Guest gates / dead checkout / PREVIEW TIME | **PASS** for this build — billing disabled path honest; no PREVIEW TIME chrome found |

**Min green path:** Guest Skip → Home (no commerce) → green Moment → Start → soft done (no auto-mem) → Done → soft invite once → Not now stays · or See membership → plan/prices → Continue → saved intent / Back to Home.

---

## Production-grade now

- First-90s Moment spine + soft done + one soft invite  
- Home free of cold membership interrupt  
- Continuity-led membership copy + visible INR prices + free Praani earbuds  
- Honest payment deferral when `EXPO_PUBLIC_BILLING_DISABLED=true`  
- Dock IA (Moment FAB labeled; You; Sounds ≠ Progress glyph)  
- Settle In / Eye Ease / Between Calls cue quality  
- Preview tunnel + restart script  

---

## Still lagging — **Bala only**

1. **Razorpay live keys + go-live** — flip `EXPO_PUBLIC_BILLING_DISABLED=false` after test payment works; wire real checkout (this build intentionally defers).  
2. **Listen / new guided audio on R2** — essentials still map to existing 3 CDN tracks (out of scope).  
3. **Cloudflare Pages / durable public deploy credentials** — preview uses Expo `:8082` + trycloudflare; Pages/wrangler tokens not available to agents (do not use live praani.app).  
4. **SMS / MSG91 production OTP** — if guest→member verify must work outside preview soft gates.  
5. **Supabase production anon/service alignment** — `.env` URL/key empty in this workspace; sync works only when Bala provides configured project.

No other founder decisions required to keep shipping preview conviction.

---

## Restart cheat-sheet

```bash
cd /workspace/repos/praani-from-wellness
# Expo (if down):
npx expo start --web --port 8082
# Tunnel:
./scripts/restart-preview-tunnel.sh
# URL file:
cat /tmp/praani-8082-tunnel.url
```
