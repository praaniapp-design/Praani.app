# Overnight ship — 2026-10-01 (CEO morning check)

**Branch:** `preview/ceo-launch-p0`  
**Remote:** `bb109098/Praani-from-wellness` only (never wellness / live praani.app)  
**Head (at write):** see `git log -1 --oneline` on branch  
**Local Expo:** `http://127.0.0.1:8082`  
**Tunnel:** `https://street-deposits-validity-instructions.trycloudflare.com`  
**TZ notes:** Box/user Asia/Calcutta. After midnight IST the Home day chip rolls (Thu Focus etc.). Wednesday Open was verified earlier same night.

---

## Hard locks — status

| Lock | Status |
| --- | --- |
| Home = OLD Wednesday Open studio (no sphere on Home) | **PASS** — `HomeConceptStudio` + Daily Flow; Moment sphere only via green FAB → `/moment` |
| Center FAB = Moment (green) → MomentHome → time-based sessions | **PASS** |
| Walk on Home card/chip, not center FAB | **PASS** |
| No [banned wording] / [banned wording] language; Corporate free Praani earbuds OK | **PASS** — plan card shows `Free Praani earbuds` |

---

## What shipped overnight

### 1. First-open clarity
- Helper under Daily Flow: *Your morning stack — full Daily Flow. Need 1–2 min between calls? Tap the green Moment button.*
- Dismissible `FirstOpenCoachHint`: Daily Flow vs green Moment FAB; Walk stays on Home.
- FAB a11y: “Open Moment — 1 to 2 minute desk reset”.

### 2. Desk-first Moment pack polish
- **Settle In** (90s), **Between Calls** (90s), **Eye Ease** (90s), **Clear Head** (2 min) — desk copy tightened.
- **Wind Down** trimmed **3 min → 2 min** (finishable under ~2 min).
- **Soft Listening** kit copy mentions Welcome Kit earbuds; still 3 min (audio session).

### 3. Meditate essentials → 14 + extended library fallback
- `data/listen-essentials.json` / `catalog/essentials.json` → **14** desk-framed sessions (Slack spike, before 1:1, post-lunch, commute, open-office, …) over the 3 licensed Listen CDN tracks already in product.
- Listen API/auth unreachable → **local extended fallback** (`services/listen/localExtendedLibrary.ts`) so hub no longer shows “temporarily unavailable”.
- Explore falls back to local desk packs when remote packs empty.

### 4. Soft Listening audio (kitTied)
- Ambient resolve via **Expo Asset URI** on web; volume 0.42; begin() kicks play.
- If autoplay blocks: **captions stay**; “Audio couldn't load” + **Try again** recovers after gesture (verified in self-test).
- Close / finish still stops ambient (no stuck player).

### 5. Daily Flow yoga weekday rotation (desk/chair-safe studio ids)
| Day | Yoga course | Label |
| --- | --- | --- |
| Mon | `calm-breath-10` | Desk calm |
| Tue | `decompress-8` | Decompress |
| Wed | `easy-stretch-10` | Easy stretch |
| Thu | `focus-balance-10` | Focus balance |
| Fri | `lunch-standing-10` | Lunch standing |
| Sat | `morning-flow` | Morning flow |
| Sun | `evening-unwind` | Evening unwind |

Only `studio-library` ids (resolve via `getYogaCourseById`).

### 6. Membership free Praani earbuds on plan card
- Corporate card note: **Free Praani earbuds** (`PlanSelector` + `ProductCopy`).

### 7. Reliability
- Back/close from Moment stops ambient.
- Soft Listening captions if audio fails; Try again path works.
- Extended library no longer a dead end.

---

## How to demo (morning)

1. Open tunnel or `http://127.0.0.1:8082` — dismiss guest gates if shown.
2. **Home:** Daily Flow title for today + helper line + “Two ways to begin” tip; chips include rotated yoga label; **no** Yes/sphere prompt on Home scroll.
3. Tap **green Moment** FAB → sphere → **Yes** → ~90s–2 min desk session; Close returns clean.
4. Deep link Soft Listening: `/moment/session/listen-kit-soft` — captions always; tap **Try again** if web blocks autoplay.
5. **Meditate** (`/listen`): Start here shows many desk sessions; Library/Featured should not say unavailable.
6. **Membership** (`/membership`): Corporate ₹1,999 + **Free Praani earbuds**; no [banned wording] copy.

### Shots
```
shots/overnight-2026-10-01-home.png
shots/overnight-2026-10-01-moment-sphere.png
shots/overnight-2026-10-01-moment-player.png
shots/overnight-2026-10-01-soft-listening.png
shots/overnight-2026-10-01-meditate.png
shots/overnight-2026-10-01-membership.png
```

---

## Self-test summary (IST overnight)

| Check | Result |
| --- | --- |
| Old Home + Daily Flow (no sphere on Home) | PASS |
| First-open clarity lines | PASS |
| Moment FAB → sphere | PASS |
| Soft Listening captions + Try again clears fail | PASS |
| Meditate essentials expanded; extended not “unavailable” | PASS |
| free Praani earbuds on plan card | PASS |
| No [banned wording]/[banned wording] | PASS |
| Yoga rotation chip on Home (e.g. Focus balance Thu) | PASS |

---

## Remaining gaps

1. **Essentials audio diversity** — 14 titles still map onto **3** Listen CDN files. Real new guided tracks need R2 upload (`docs/listen-library-r2.md`) when Bala is awake.
2. **Soft Listening web autoplay** — first paint may show captions until user taps Try again / interacts (browser policy). Native should play more readily.
3. **Listen remote library** — auth/API host unreachable from this environment; local fallback is intentional, not a full Listen browse.
4. **Corporate chair flagship courses** (`corporate-desk-8`, `chair-*`) are **not** in `YOGA_COURSES` (studio-library only) — Daily Flow uses safe studio ids; wiring flagship into catalog is a follow-up if wanted.
5. **First-open tip** persists dismiss in AsyncStorage — clear storage to re-see coach hint.
6. Keep Expo `:8082` + cloudflared alive; if tunnel dies, re-run cloudflared to `127.0.0.1:8082` and update URL here.

---

## Commits to skim

```
git log --oneline origin/preview/ceo-launch-p0 ^d5e263a
```

Expect overnight P0 clarity/desk/meditate/kit commit(s) plus Soft Listening audio resolve follow-up.

---

## Guardrails reconfirmed

- Preview branch only; remote `bb109098/Praani-from-wellness`.
- No push to wellness / live praani.app.
- No [banned wording] / [banned wording] product copy.
