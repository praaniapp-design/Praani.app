# Content audit — 2026-09-30

**Branch:** `preview/ceo-launch-p0` (OLD studio Home + premium breathe orb)  
**Served:** `http://127.0.0.1:8082`  
**Scope:** Inventory + light spot-test. **No Home UX changes.** Live wellness untouched.  
**Audience lens:** India corporate desk user (~₹ membership + free Praani earbuds). Never [banned wording]/[banned wording] in product.

---

## Executive summary

Studio shelves are **deep** (yoga courses, video playlists, sounds, mind situations). The **first-session conviction path is thin** on this Home: Moment/Soft Listening (desk-native, kit-tied) lives in-repo but is **not on Home**. Meditate essentials are only **3** sessions and the extended library shows **unavailable**. Membership framing is correct (Corporate ₹1,999 + Welcome Kit; no [banned wording] pitch), but the plan card under-sells the the free earbuds kit value vs the Home strip.

Spot-tests: **8/8 pass** (Home, daily flow → premium breathe, yoga, meditate, sounds, walk, membership kit framing, no [banned wording]/[banned wording]).

---

## 1. Inventory

### Home (old studio — `HomeConceptStudio`)

| Block | What exists |
| --- | --- |
| Daily Flow | Mon–Sun titles (e.g. **Wednesday Open**). Steps always **Breathe → Yoga → Workout video → Walk** |
| First Week | Challenge strip (~2 min/day) — Box breathing Day 1 |
| Mood | Feeling okay / Low energy / Feeling stressed / Need focus / Ready for sleep + detailed check-in |
| Practice row (primary) | Yoga · Breathe · Meditate · Habits |
| Mind tools | “Clear your head” → MindGuideHub |
| Video library link | Yoga / stretch / workout / meditation |
| Membership strip | `Corporate · free Praani earbuds` |
| Tabs | Home · Sounds · Walk · Progress · Profile |
| **Moment / Soft Listening** | **Not on this Home** (Moment code + `listen-kit-soft` remain in `moment/`) |

### Daily Flow steps (all 7 days)

| Day | Title | Steps | Breathe rotation | Yoga | Workout | Walk |
| --- | --- | --- | --- | --- | --- | --- |
| Mon | Monday Reset | 4 | box | morning-flow | daily_workout_monday | 10 min |
| Tue | Tuesday Lift | 4 | physiological-sigh | morning-flow | …tuesday | 10 min |
| Wed | Wednesday Open | 4 | coherent | morning-flow | …wednesday | 10 min |
| Thu | Thursday Focus | 4 | box | morning-flow | …thursday | 10 min |
| Fri | Friday Strength | 4 | physiological-sigh | morning-flow | …friday | 10 min |
| Sat | Saturday Full | 4 | coherent | morning-flow | …saturday | 10 min |
| Sun | Sunday Ease | 4 | box | morning-flow | …sunday | 10 min |

Templates (composer, not Home default): `praani-morning`, `gentle-start`, `desk-day`, `wind-down`.

**Gap:** Yoga course is **always** `morning-flow` — no desk/chair/corporate rotation despite flagship corporate courses existing.

### Breathe

| Bucket | Count | Notes |
| --- | --- | --- |
| Technique defs | 13 | + quick presets `coherent-60`, `box-120`, `deep-calm-120` |
| **Hidden** (hub) | 6 | kapalabhati, pursed-lip, sama-vritti, sitali, alternate-nostril, lions-breath |
| **Visible hub** | **8** | box, coherent, physiological-sigh (**free**); deep-calm/4-7-8, ujjayi, diaphragmatic, bhramari, long-exhale (**pro**) |
| Programs/stacks | 3 | morning-clarity, deep-calm-stack, focus-sprint |
| Session UX | Premium orb | Dark atmosphere + INHALE/EXHALE (confirmed on daily flow step 1) |

### Yoga

| Source | Count |
| --- | --- |
| Flagship courses | 20 (incl. 12 `corporate-*`) |
| Office-chair courses | 3 |
| Studio library courses (playable cards) | ~17 (+ filter chips) |
| Editorial collections | 6 |
| Taxonomy collections | 13 |
| Local programs | 1 (`starter-5`) |

Home yoga hub shows time-of-day pick, beginner trio, 5-day path, filterable classes — **content-rich**.

### Walk

- Intentional session (not all-day step count)
- Duration presets: **5 / 10 / 15 / 20 / 30** min
- Daily Flow uses **10 min**
- No scripted “corridor / between meetings” packs on Walk hub (those live in Moment heroes)

### Mind (Clear your head)

| Item | Count |
| --- | --- |
| Situations | 24 (work/life stress scenarios) |
| Guidance cards | 46 |

### Sounds

| Item | Count |
| --- | --- |
| Sounds tab loops (live) | **13** (Rain, Waves, River, Fireplace, Wind chimes, … French cafe) |
| Listen essentials ambient | 13 (same family) |

### Meditate / Listen

| Item | Count | Status |
| --- | --- | --- |
| Essentials sessions | **3** | Body scan 3m, Breathing 6m, Complete 19m |
| Quick tools | 8 tiles | Emergency, Timer, Sleep, Challenges, Course, Downloads, Favorites, + sounds link |
| Extended library | — | **UI: “temporarily unavailable”** |

### Video shelves (guided)

| Shelf | Approx. items |
| --- | --- |
| Desk yoga | 11 |
| Stretch & mobility | 19 |
| Daily workout (Mon–Sun) | 7 |
| PsychHub workplace | 25 |
| Yoga playlist family (30-day, stress, hips, chair, …) | ~260 across files |
| BK meditation videos | 3 |
| Guided playlists registered | ~22 unique playlist ids |

### Moment sessions (in repo, **not on this Home**)

| Tier | Count | Notes |
| --- | --- | --- |
| Heroes | ~20 | Desk breathe, eyes, walk, clear head, transitions, Soft Listening |
| Micros | ~8–9 | Jaw, blink, sip, shoulder, feet, stand, … |
| Soft Listening | 1 (`listen-kit-soft`) | **kitTied**, 3 min, `soft-listening-bed.mp3` present |
| Stubs flagged | 0 | |

Moment copy locks: **NEVER [banned wording] · [banned wording] · [banned wording].** Welcome Kit = free Praani earbuds with Corporate.

### Soft Listening / Welcome Kit copy (product)

- **Membership pricing:** Corporate **₹1,999** / financial year; Public **₹3,999** / 12 months; kit shown as a free gift (no amount)
- **ProductCopy:** Welcome Kit included; free Praani earbuds on benefits / home strip / gift lines
- **Live membership plan card (spot):** “Welcome Kit included” — **no earbud amount is shown anywhere (by design)**
- **Legacy:** `constants/KitPricing.ts` still names `Wellness kit + Bluetooth headphones` (not user-facing path for current membership copy)
- **docs/employee-kit.md** still mentions [banned wording] email domains (docs only — not product UI)

---

## 2. Spot-tests (2026-09-30 IST)

| # | Test | Result | Notes |
| --- | --- | --- | --- |
| 1 | Home loads (old studio) | **PASS** | Wednesday Open; Start daily flow; modalities; Moment **absent** |
| 2 | Start daily flow → Breathe | **PASS** | `/breathe/coherent?durationSec=120&resetFlowId=daily-2&resetStepIndex=0` |
| 3 | Premium orb INHALE | **PASS** | Coherent breath, chimes ON, duration chips |
| 4 | Yoga hub content | **PASS** | Evening unwind + beginner path + classes |
| 5 | Meditate hub | **PASS** | Essentials + tools; extended library unavailable |
| 6 | Sounds tab | **PASS** | 13 loops, Tap to play |
| 7 | Walk screen | **PASS** | Intentional walk CTA |
| 8 | Membership Corporate + kit; no [banned wording]/[banned wording] | **PASS** | ₹1,999 + Welcome Kit included; no [banned wording] copy |

Broken / empty / stub notes:

- **Not broken:** daily flow breathe, yoga, walk, sounds, membership.
- **Stub/thin:** Meditate extended library unavailable; essentials only 3.
- **Orphaned (repo yes / Home no):** full Moment set + Soft Listening.
- **Repetitive:** Daily Flow yoga always `morning-flow`.

### Shot paths

```
shots/audit-2026-09-30-home.png
shots/audit-2026-09-30-daily-flow-breathe.png
shots/audit-2026-09-30-breathe-inhale.png
shots/audit-2026-09-30-yoga.png
shots/audit-2026-09-30-meditate.png
shots/audit-2026-09-30-sounds.png
shots/audit-2026-09-30-walk.png
shots/audit-2026-09-30-membership.png
```

---

## 3. Conviction gaps (India corporate desk)

### First session (0→1 wow)

1. **Home does not lead with a 60–90s desk Moment** — user lands on a full Daily Flow (Breathe+Yoga+30m workout+Walk) that feels like a gym plan, not a between-meetings reset.
2. **Soft Listening + kit story is invisible** on this Home — strongest “free Praani earbuds” emotional bridge sits unused in `moment/`.
3. **Meditate shelf too thin** for “I tried Calm/Headspace” comparison (3 essentials + library down).
4. **Daily Flow step 3 (30 min workout)** may scare desk users who only had 2 minutes — risk of abandon after breathe.

### Return (day 2–7)

5. First Week challenge is good, but **Daily Flow yoga never rotates** to chair/desk/corporate recipes — return feels samey.
6. PsychHub / workplace videos are **buried** under Video library — not framed as “after a hard call / before review.”
7. Walk has no return narrative (streak of intentional 5–10 min walks) tied to desk culture.

### Membership (₹1,999 + kit)

8. Plan card says “Welcome Kit included” but **doesn’t show the amount on-card** (Home strip does) — weaken value anchoring at pay decision.
9. No in-product “what’s in the kit” visual/spec beyond copy (earbuds worth framing exists in Moment copy, not studio membership chrome).
10. Extended meditate library unavailable undermines “full studio” bullet at paywall.
11. **PASS:** no [banned wording] / [banned wording] / employer-claim language in product UI (payment “confirming with the [banned wording]” is payment-processor status only — OK).

---

## 4. Recommended next content builds (priority)

| P | Build | Why | Effort |
| --- | --- | --- | --- |
| **P0** | **Desk-first first session pack** (content only; wire later without redesigning Home chrome) — 5–7 scripts: Settle In, Between Calls, Eyes/Gaze, Jaw, Soft Listening. Reuse Moment heroes. | Converts “open app once” → felt calm in under 2 min | Low (content already drafted in `moment/content/sessions.ts`) |
| **P0** | **Meditate essentials → 12–15** short India-desk sessions (2–6 min): after Slack spike, before 1:1, post-lunch slump, commute wind-down. Fix or replace extended library fetch. | Paywall “full studio” must feel true | Med |
| **P0** | **Membership kit value on plan card** — show “Free Praani earbuds” + one line what’s in kit (earbuds). Still never [banned wording]/[banned wording]. | Closes pay-decision gap | Low (copy/constants only) |
| **P1** | **Daily Flow yoga rotation** — map weekdays to chair/corporate/desk courses (`corporate-desk-8`, `chair-*`, `stress-relief-15`, …) instead of always `morning-flow`. | Return variety without Home UX change | Low |
| **P1** | **Workplace video “moments” shelf copy** — curate 8–10 PsychHub/HAW clips with desk labels (“After hard feedback”, “Before boardroom”) as a guided playlist. | Corporate relevance without new video shoot | Low–Med |
| **P1** | **Soft Listening audio quality pass** — confirm bed loudness + alternate bed for noisy open offices; optional second kit-tied listen. | Makes kit story experiential | Med |
| **P2** | Expand visible breathe with 2 desk-safe techniques (keep hidden list honest) + one “meeting gap 90s” preset in daily flow breathe rotation. | Depth without clutter | Low |
| **P2** | Walk “corridor cards” (3–5 copy-led intentional walks) for return streak. | Completes modality story | Low |
| **P2** | Welcome Kit claim microsite/content: photo, ship SLA (15 days already in copy), what’s included. | Post-pay conviction / referral | Med |

**Out of scope here:** Home UX redesign, Moment Home merge, live wellness deploy.

---

## 5. Counts cheat-sheet

| Area | Count |
| --- | --- |
| Daily Flow days × steps | 7 × 4 |
| Breathe visible / hidden / programs | 8 / 6 / 3 |
| Yoga flagship + chair | 20 + 3 |
| Mind situations / cards | 24 / 46 |
| Sounds loops | 13 |
| Meditate essentials | 3 (extended down) |
| Moment heroes+micros (repo) | ~28–29 |
| Soft Listening | 1 kit-tied |
| Video shelf items (sum of yoga/stretch/workout/psych/bk files) | ~280+ |
| Membership | ₹1,999 Corporate · ₹3,999 Public · free Praani earbuds |

---

## 6. Guardrails reconfirmed

- No Home UX changes in this audit.
- Product copy: **no** [banned wording] / [banned wording] framing.
- Preview branch only for doc + audit shots.
