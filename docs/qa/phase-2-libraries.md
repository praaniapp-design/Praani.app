# Phase 2 — Library & session depth

Run after Phase 1 P0 = 0 on the target platform.

**Web build:** post–`3a4bd2f` + Phase 2 fixes (BreatheTheme.phase, Yoga Explore entry, Medito soundscapes card, GuidedVideo safe leave).  
**Android / iOS:** ☐

Columns: `entry | content id | open OK | play OK | back stops | wrong content | notes`

---

## Breathe

| Entry | Content id | Open | Play | Back stops | Wrong content | Notes |
|-------|------------|------|------|------------|---------------|-------|
| Hub quick Box | `box` | Pass | Pass | Pass | Pass | Abandon mid-session → hub |
| Detail `/breathe/technique/coherent` | `coherent` | Pass | Pass | Pass | Pass | Was **P0 crash** (F-015) — fixed; duration chip 3 min → `durationSec=180` |
| Duration chips 1/2/3/5 | — | Pass | — | — | — | Detail picker |
| Hidden ID deep link | e.g. `kapalabhati` | Expect not found | — | — | — | ☐ not re-checked |

**Happy + abandon signed (web):** Yes

---

## Yoga

| Entry | Content id | Open | Play | Back stops | Notes |
|-------|------------|------|------|------------|-------|
| YogaHome deep `/yoga` | hub | Pass | — | — | |
| Browse all courses | → YogaExplore | Pass (implemented) | — | — | Was deep-link only (F-016) |
| Journey starter-5 Day 1 | `calm-breath-10` | ☐ | ☐ | ☐ | Smoke deferred if time |
| Studio chip → GuidedSession | course id | ☐ | ☐ | ☐ | |

**Happy + abandon signed (web):** Partial (entry + Explore wired)

---

## Meditate

| Entry | Content id | Open | Play | Back stops | Notes |
|-------|------------|------|------|------------|-------|
| Essentials Power of Love | legacy-power-of-love | Pass | Pass | Pass | Phase 1 |
| Soundscapes card → backgrounds | MeditoBackgroundSounds | Pass (wired) | — | — | Was unused component (F-017) |
| Ambient on player | hasBackgroundSound | ☐ | ☐ | ☐ | |
| CDN fail | — | ☐ | ☐ | ☐ | Needs network block |

**Happy + abandon signed (web):** Partial

---

## Walk

| Entry | Content id | Open | Play | Back stops | Notes |
|-------|------------|------|------|------------|-------|
| `/walk` → session | durations 5–30 | Pass | — | Pass | Phase 1 idle back |
| Permission deny | — | N/A web | — | — | Device |

**Happy + abandon signed (web):** Pass (idle path)

---

## Sounds

| Entry | Content id | Open | Play | Back stops | Notes |
|-------|------------|------|------|------------|-------|
| Play Rain | rain | Pass | Pass | Pass | Phase 1 |
| Switch track while playing | waves | Pass | Pass | — | Rain → Waves (stop then play) |
| Leave tab | — | Pass | — | Pass | |

**Happy + abandon signed (web):** Partial

---

## Guided video

| Entry | Content id | Open | Play | Back stops | Notes |
|-------|------------|------|------|------------|-------|
| `/video?library=meditation` | bk course | Pass | Pass | Pass | Phase 1 |
| Playlist next last (course wrap:false) | health_at_work | Unit Pass | — | — | Jest |
| Deep player leave empty stack | — | — | — | Pass | F-018 leavePlayer → Main |

**Happy + abandon signed (web):** Partial

---

## Habits

| Entry | Content id | Open | Play | Back stops | Notes |
|-------|------------|------|------|------------|-------|
| AddHabit → back | — | Pass | — | Pass | Phase 1 |
| Toggle complete today | breathe | ☐ | — | — | |
| Empty checklist | — | ☐ | — | — | |

**Happy + abandon signed (web):** Partial

---

## Sign-off

| Library | Web happy | Web abandon | Device |
|---------|-----------|-------------|--------|
| Breathe | Pass | Pass | ☐ |
| Yoga | Partial | ☐ | ☐ |
| Meditate | Partial | Pass (player) | ☐ |
| Walk | Pass | Pass | ☐ |
| Sounds | Partial | Pass | ☐ |
| Guided video | Partial | Pass | ☐ |
| Habits | Partial | Pass (add back) | ☐ |

Phase 2 **not fully signed** until remaining ☐ rows + device. P0 on web for this pass: **0** after F-015.
