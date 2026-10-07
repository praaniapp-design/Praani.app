# Reset Routing Architecture — 2026-10-07
Branch: `preview/journey-elevate` (tip 262472e). Plan only; no app code changed. Live praani.app / bb109098/wellness untouched.

## Plain-English summary (for the founder)
1. **The 11 "built" tracks are not audio tracks yet.** The repo has 12 *silent/text-guided* Moments (`moment/logic/pickMoment.ts` FINAL_12); 11 can be a hero (Soft Listening is never auto-picked). None of the 6 hero titles ("Let Tomorrow Wait" etc.) exist anywhere in the repo. Only one guided-audio bed ships (`soft-listening-bed.mp3`); the rest of `assets/audio` is breath cues/bells.
2. **Take Route A (time → one hero).** It already exists as `pickMoment` band seeds; we rename/extend it to the 6 heroes.
3. **Take Route B, but shrink it.** 19 chips + free text is too much for 11 tracks. Launch with ~8 chips that have a real fit; the rest unlock automatically as tracks land.
4. **"What's on your mind?" belongs on the Moment screen, not Home.** Home stays calm (greeting + one hero sphere). Tapping the green FAB/sphere opens Moment, where "Tell Praani" sits *under* the sphere as a quiet line, not a form.
5. **Honest fallback beats a wrong match.** If no track fits well, Praani says so ("No track for this yet — here's a 60-second reset that helps most people steady") instead of pretending.
6. **No chatbot, no AI on day one.** Free text is matched on-device to the same chip list by keywords; nothing typed is stored. Crisis words open a helpline screen.
7. **Adding a track = drop the file + add one row.** The new track then appears in Explore, can become a hero, and unlocks its chips.
8. **Next to record (biggest gaps):** Worried/anxious, Made a mistake, Overwhelmed/too much to do, Important meeting (confidence), Someone upset me / letting go.

---

## 1. What exists today (code-grounded)

### 1.1 The "11 tracks"
No 11 audio tracks, no CSV/sheet of reset tracks (only `pose-mapping.csv` for yoga). What exists is `FINAL_12` in `moment/logic/pickMoment.ts`, mirrored as `P1_POOL_IDS` in `moment/content/sessions.ts`:

| # | id | Title | Rail | Dur | Audio | Hero-eligible |
|---|----|-------|------|-----|-------|---|
| 1 | demo-dawn-breathe | Settle In | reset | 90s | silent | yes (zero-history default) |
| 2 | dy-eyes-gaze | Eye Ease | reset | 90s | silent | yes |
| 3 | br-between-calls | Between Calls | reset | 90s | silent | yes |
| 4 | ch-after-hard-call | After the Call | reset | 2m | soft-optional | yes |
| 5 | ch-soft-focus-return | Back to Focus | reset | 90s | silent | yes |
| 6 | dy-wrist-hand | Wrists & Neck | body | 2m | silent | yes |
| 7 | demo-afternoon-walk | Take a Walk | body | 3m | silent | yes (not deskOnly) |
| 8 | dy-soft-stretch-stand | Rise & Open | body | 2m | silent | yes |
| 9 | demo-clear-head | Clear Head | mind | 2m | soft-optional | yes |
| 10 | ch-goodnight-desk | Kind Exit | mind | 2m | soft-preferred | yes |
| 11 | demo-night-breathe | Wind Down | kit | 2m | audio-preferred | yes |
| – | listen-kit-soft | Soft Listening | kit | 3m | audio-required (only real bed) | never auto-hero (−500) |
| – | demo-lighter-60s | Sixty Seconds | — | 60s | — | decline glue only |

Existing metadata: id, title, rail, durationSec, audio mode, kitTied, tag, personal, sub, momentLine (+ `SessionKind` in sessions.ts). **Missing:** state, need, situation, intensity, related/next track. `sessions.ts` also holds ~25 non-pool demos and micro-moments (Jaw Drop, Name One, Before Unmute…) usable as Breathe/Walk-style fallbacks.
**Action for founder:** confirm whether the 11 "built" tracks are separate audio files outside this repo. If so, they must be uploaded before the coverage matrix in §5 is final; the matrix below uses the 11 in-repo Moments.

### 1.2 Current architecture
- **Moment flow:** `moment/screens/MomentHomeScreen.tsx` → `navigateMomentSession.ts` → `MomentSessionScreen.tsx` (player, Soft Done / done dots). Green center FAB = `components/navigation/WalkCenterButton.tsx` via `navigation/MainNavigator.tsx`.
- **pickMoment** (pure): zero history → Settle In; need chip (`NeedId`: eyes, walks, clear, focus, between, unwind, sleep in `moment/content/home.ts`) → fixed 1:1 map; otherwise `BAND_SEED[band]` + dawn/evening/quiet boosts, deskOnly walk penalty, tie → shorter. **No recency, no outcome feedback, no intent.**
- **ranker.ts:** a second, richer ranker (prefs, sessionLog, lastDeclineAt, mutedKinds). Two pickers = drift risk; unify.
- **Progress storage:** `moment/state/sessionStore.ts` is an **in-memory** store (sessionLog, completedCount, doneDots, homeMode). Nothing persists across reloads → anti-repeat and feedback learning are impossible until it persists (AsyncStorage/localStorage).
- **Meditate library:** separate legacy world (`data/meditations.ts`, `MeditoPlayerScreen`, `catalog/essentials.json` streaming Medito CDN, `MeditateStudio`). Do not merge into reset routing; Explore can link to it as "Longer practices".
- Home: Daily Flow home (`DailyFlowComposerScreen` etc.), no sphere; FAB opens Moment.

## 2. Verdict on the founder proposal (blunt)
**Take:**
- One hero, not a grid. Correct; already the product's spine.
- 6 time heroes. Good framing — but they are *time slots*, not tracks. Each slot needs ≥2 tracks or the hero repeats daily.
- "Resets, not meditations", 60–90s. Right; matches current durations.
- Post-track check-in (Better / Same / Something else). Highest-value addition: the only honest signal we get.
- Metadata + scoring engine first, NLU later. Correct order.

**Change:**
1. **Too many chips for the catalog.** 19 chips over 11 tracks ⇒ ~half the chips land on Clear Head or Back to Focus. Users notice by the 3rd tap and trust dies. Ship only chips with fit ≥0.6 (≈8 today), auto-unlock the rest.
2. **Three chip groups is a form, not a moment.** "Feeling / Happened / Need" asks the user to self-classify three ways. Show **one row of 6–8 mixed chips** (ordered by time of day) + "More". The taxonomy stays three groups internally.
3. **"What's on your mind?" on Home competes with the sphere.** Put it on the Moment screen under the sphere. Home keeps one hero and a single text link "Tell Praani what's going on".
4. **"You might also need" 2–3 cards** quickly becomes a grid of the same 11. Max 2, only if score ≥ threshold and not in last 24h; else hide.
5. **Free text before the taxonomy is proven is premature.** Ship chips first; free text in P1b with on-device keyword rules. A text box also raises user expectation of a reply → feels like a chatbot. Placeholder must say "A few words is enough".
6. **Duration 60–90s vs repo 2–3 min:** decide one rule ("about a minute or two") rather than retrofitting.
7. **Name collision:** heroes are named like tracks ("Let Tomorrow Wait"). Keep hero = slot headline; track = what plays. Otherwise renaming a track breaks the hero.

## 3. Target IA
```
Home (Daily Flow, no sphere)
 ├ Greeting + "For right now": ONE hero line (slot headline + track title, 1 tap → Moment)
 ├ "Tell Praani what's going on" (text link → Moment, chips open)
 ├ ≤2 "You might also need" (only when strong + not recent)
 └ Explore (link)
FAB (green) → Moment screen
 ├ Sphere (premium, unchanged craft) = Route A pick. Tap = play.
 ├ Below sphere, quiet: "Not this? What's on your mind?" → chip row slides up (Route B)
 │    chip → one specific line + sphere morphs to new pick (no list, no chat bubbles)
 └ "Explore" small link (Route C)
Session → Soft Done → "How do you feel now?" Better / About the same / Something else
   Better → done dots, home.  Same → offer next_track or 60s reset.  Something else → chips.
Explore: Work / Mind / Life (body lives under Work "At the desk") — every manifest track, grouped.
```
Sphere stays the only hero visual; chips are text-only pills below the fold of the sphere.

## 4. Data model
```ts
// moment/content/manifest.ts
export type Slot = 'morning'|'late_morning'|'midday'|'afternoon'|'evening'|'night';
export type IntentGroup = 'feeling'|'happened'|'need';
export type Intervention = 'breath'|'body'|'eyes'|'walk'|'cognitive_offload'|'transition'|'grounding'|'self_compassion'|'prep';
export interface TrackManifest {
  id: string; title: string; status: 'live'|'draft';
  durationSec: number; audio: 'silent'|'soft-optional'|'soft-preferred'|'audio-preferred'|'audio-required';
  audioSrc?: string;               // require() key or URL
  intervention: Intervention;
  slots: Partial<Record<Slot, number>>;     // 0..1 time fit
  intents: Partial<Record<IntentId, number>>; // 0..1 fit, authored by founder
  intensity: 1|2|3;                // 1 light … 3 heavy state
  workplace: ('desk'|'calls'|'commute'|'home')[];
  deskSafe: boolean;
  group: 'work'|'mind'|'life';
  related?: string[]; next?: string;
  lines?: Partial<Record<IntentId, string>>; // optional per-intent reply override
}
```
**Intent taxonomy (20):**
- feeling: overwhelmed, mentally_tired, worried, frustrated, unfocused, stuck, drained
- happened: too_much_to_do, hard_conversation, made_mistake, someone_upset_me, big_meeting, cant_switch_off
- need: focus, clarity, confidence, fresh_start, help_responding, letting_go, rest (rest = night/sleep, added)

Each intent has: label, group, `replyLine` (specific, always shown even if track is shared), `fallbackKind` ('reset60'|'breathe'|'walk'), keywords[] for free text, `minFit` (default 0.6).

**Crisis handling:** on-device regex list (self-harm, suicide, "want to die", "hurt myself", "no reason to live", Hindi/Hinglish equivalents) checked *before* intent matching → full-screen `SupportScreen` with India helplines (Tele-MANAS 14416, KIRAN 1800-599-0019) + "Praani is not a crisis service". No track plays, no log of the text; only event `crisis_screen_shown` (no content). Copy reviewed by a clinician before launch. No therapy claims anywhere.

## 5. Scoring algorithm
```
pick(ctx, intent?):
  pool = live tracks, eligible(quiet, deskOnly)
  for t in pool:
    s  = 0.35*slotFit(t, ctx.slot)
    s += intent ? 0.45*t.intents[intent] : 0
    s += 0.10*intensityMatch(t.intensity, intent?.intensity)
    s -= recencyPenalty(t)   // last played: 1.0 ; played today: 0.4 ; this week: 0.1
    s += 0.10*outcome(t,intent) // Bayesian: (better+1)/(better+same+else+2) - 0.5, per user, local
    if t.id == ctx.lastDeclined: s -= 1
  best = argmax
  if intent and t.intents[intent] < intent.minFit: -> fallback ladder
  return best
fallback ladder (intent path):
  1. best track with fit ≥0.4 + honest frame ("Closest we have: …")
  2. Sixty Seconds reset (demo-lighter-60s) with intent's replyLine
  3. non-audio Breathe / Walk Moment (fallbackKind)
  never: a fit <0.4 track presented as a match
"Explicit ask" (user taps same track in Explore) bypasses recency.
```
Merge `ranker.ts` and `pickMoment.ts` into one `routeReset()`; keep pickMoment signature as a thin wrapper so tests don't break. Requires persisting `sessionLog` + outcomes.

## 6. Coverage matrix (11 in-repo Moments)
Fit 0–1, authored judgement. Gap = no track ≥0.6.

| Intent | Best track | Fit | Gap? |
|---|---|---|---|
| overwhelmed | Clear Head | 0.6 | weak |
| mentally_tired | Eye Ease / Take a Walk | 0.7 | — |
| worried | Settle In | 0.4 | **GAP** |
| frustrated | Take a Walk / Wrists&Neck | 0.5 | **GAP** |
| unfocused | Back to Focus | 0.9 | — |
| stuck | Rise & Open / Walk | 0.5 | **GAP** |
| drained | Wind Down / Settle In | 0.5 | **GAP** |
| too_much_to_do | Clear Head | 0.65 | weak |
| hard_conversation | After the Call | 0.9 | — |
| made_mistake | After the Call | 0.35 | **GAP** |
| someone_upset_me | After the Call | 0.5 | **GAP** |
| big_meeting | Between Calls | 0.5 | **GAP** |
| cant_switch_off | Kind Exit | 0.85 | — |
| focus | Back to Focus | 0.9 | — |
| clarity | Clear Head | 0.8 | — |
| confidence | — | 0.2 | **GAP** |
| fresh_start | Settle In / Between Calls | 0.65 | — |
| help_responding | — | 0.2 | **GAP** (and borderline-coaching; defer) |
| letting_go | After the Call / Kind Exit | 0.5 | **GAP** |
| rest | Wind Down | 0.85 | — |

**Launch chips (fit ≥0.6, 9):** Mentally tired, Unable to focus, Too much to do, Difficult conversation, Can't switch off, Focus, Clarity, Fresh start, Overwhelmed. Others hidden ("More" absent) until a track lands.

Hero slots today: Morning=Settle In/Rise&Open ✓; Late morning=Back to Focus ✓; Midday=Eye Ease/Between Calls ✓; Afternoon "When the Day Feels Heavy"= Walk (body, not emotional) ✗ partial; Evening=Kind Exit ✓; Night=Wind Down ✓ (one track only → repeats).

**Next tracks to build (rank = frequency × org impact × uniqueness):**
1. **Worry Down / "When your mind races"** (worried, overwhelmed, cant_switch_off) — afternoon hero. Very high frequency; no current coverage.
2. **After a Mistake** (made_mistake, letting_go, self-compassion) — high org impact (psych safety), unique.
3. **Before It Matters** (big_meeting, confidence) — late-morning hero #2; high workplace pull.
4. **Too Much at Once** (overwhelmed, too_much_to_do: offload-and-pick-one) — midday hero #2; Clear Head currently overstretched.
5. **Let It Go (someone upset me / frustrated)** — afternoon "Feels Heavy" #2.
6. Drained/Recharge (drained, stuck) — afternoon.
7. Let Tomorrow Wait #2 (night, second track so night doesn't repeat).
Defer: help_responding (drifts toward coaching/chat; revisit with CBT/DBT phase).

## 7. "Add a track" procedure (founder)
1. Put audio in `assets/audio/resets/<id>.mp3` (or leave silent).
2. Add one row to `moment/content/manifest.ts` (or `manifest.csv` → `npm run manifest` generates TS): id, title, duration, audio, slots, intents with fit, intensity, group.
3. Run `npm test` — validator checks: unique id, file exists, fits 0–1, every live slot ≥1 track, reply lines exist.
4. Set `status:'live'` → appears in Explore; competes for hero in its slots; any intent where it's now the first ≥0.6 fit **automatically unlocks its chip**. CI prints the updated coverage matrix.

## 8. Phased build plan
**P1a (routing core, no new UI):**
- `moment/content/manifest.ts` (new) — backfill 12 entries from FINAL_12 + sessions.ts.
- `moment/content/intents.ts` (new) — taxonomy, reply lines, keywords, crisis list.
- `moment/logic/routeReset.ts` (new) — scoring + fallback; `pickMoment.ts` becomes wrapper; retire `ranker.ts` duplication.
- `moment/state/sessionStore.ts` — persist sessionLog, outcomes, lastDeclined (AsyncStorage / localStorage on web).
- `__tests__/routeReset.test.ts` — coverage/anti-repeat/fallback/crisis tests; `scripts/coverage-matrix.mjs`.
**P1b (UI):** `MomentHomeScreen.tsx` chip row under sphere + reply line; `MomentSessionScreen.tsx` check-in after Soft Done; Home "For right now" + Tell Praani link (Daily Flow home); `SupportScreen.tsx` (crisis); Explore screen grouped Work/Mind/Life.
**P1c:** free-text field (keywords → intent, crisis first, text never stored or sent).
**P2:** evaluate LLM classifier only if analytics show >25% of free-text unmatched AND tracks ≥30. Prefer on-device small model or server call with no-retention; still maps to the same taxonomy, never generates replies.

## 9. Risks
- Repetition with 11 tracks (night has 1) → anti-repeat + fallback mitigates; real fix is content.
- Two rankers diverging → merge.
- In-memory store → learning impossible; persist first.
- Free-text = perceived chatbot / clinical expectation → tiny field, fixed one-line replies, legal copy review.
- Crisis false negatives → keyword list is a safety net, not a guarantee; always-visible "Need urgent help?" link in Moment.
- Founder fit scores are subjective → outcome feedback corrects over time; review matrix monthly.

## 10. Analytics (no PII, no free text)
`reset_hero_shown{slot,trackId}`, `reset_started{trackId,route:A|B|C,intent?}`, `reset_completed{trackId,durationSec}`, `reset_abandoned{trackId,atSec}`, `intent_chip_tapped{intent}`, `freetext_matched{intent|none}` (no text), `fallback_used{intent,level:1|2|3}`, `checkin{trackId,intent?,result:better|same|else}`, `explore_opened{group}`, `crisis_screen_shown` (no content), `chip_unlocked{intent}` (build-time).
