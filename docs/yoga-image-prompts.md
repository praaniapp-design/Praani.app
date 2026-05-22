# Yoga — image generation prompts

**Total images needed: 33** (3 hub/program + **30 session covers**).  
Guided pose steps inside a session still use vector PNGs in `assets/yoga/poses/` — do not generate 563 pose images.

Wired in code: `data/yoga-images.ts`, `data/yoga-course-covers.ts`, `YogaSessionCard` (cover → fallback pose).

---

## Inventory

| # | File path | Used for | Size |
|---|-----------|----------|------|
| 1 | `assets/images/yoga/yoga-hub-hero.png` | Hub hero | 2400×1500 (16:10) |
| 2 | `assets/images/yoga/yoga-morning-routine.png` | Today’s morning class card | 2400×1500 (16:10) |
| 3 | `assets/images/yoga/yoga-evening-wind-down.png` | Evening card | 2400×1500 (16:10) |
| 4–33 | `assets/images/yoga/courses/{courseId}.png` | Each session carousel / explore card | **1200×1500 (4:5)** |

**30 public sessions** = 30 files under `courses/` (see table below).  
**Quick start chips** (“10 min standing”, “12 min sun flow”) reuse existing course images — **no extra files**.

Replace current placeholder PNGs after generation (same filenames).

---

## Shared “trainer” look (use on EVERY image)

Copy this block into each prompt (then add the **Scene** from the session table).

```
Female yoga instructor, age 32–42, fit and graceful, warm confident smile or serene focused expression.
Wardrobe: premium yoga set — fitted high-waist leggings, supportive sports bra or modest crop top with light layer (open cardigan or tank), teal (#0D9488) or soft mauve/navy tones, tasteful not revealing.
Appearance: attractive editorial fitness model — elegant posture, healthy glow, natural makeup, hair in neat ponytail or low bun.
Mood: approachable teacher energy — subtly alluring and feminine but professional (wellness app, not glamour pin-up). Slight sensuality through confidence and form, NOT lingerie, NOT cleavage focus, NOT wet look, NOT provocative gaze at camera.
Setting: home yoga studio — wood floor, mat, window light (sunrise for AM sessions, golden hour or soft lamp for PM).
Photography: premium lifestyle fitness, shallow depth of field, Calm / Alo Yoga campaign quality, muted palette navy #152238 + teal accents.
Single pose only — one clear yoga shape, no collage, no text, no logo.
Negative: male model, group class, office desk, mirror selfie gym bro, bikini lingerie, explicit sexy, heavy filters, cartoon, wrong anatomy, extra limbs, pose collage, watermark.
```

**Portrait crop (4:5 session cards):** waist-up or full-body vertical, subject centered, **top 15%** clean for UI badge, **bottom 25%** slightly darker for white title overlay.

---

## Hub & program (3 files)

### 1. `yoga-hub-hero.png` (16:10)

**Scene:** Trainer in **mountain pose** arms overhead, sunrise window behind, welcoming morning class energy.

**Short:** `16:10, female yoga instructor mountain pose sunrise home studio, teal leggings, premium wellness hero, space for title bottom-left, no text.`

---

### 2. `yoga-morning-routine.png` (16:10)

**Scene:** Same trainer — **warrior I** or gentle **standing side stretch**, golden morning light, “today’s class” energy.

**Short:** `16:10, same instructor standing warrior I by window morning, yoga outfit, program card photo, darker lower third, no text.`

---

### 3. `yoga-evening-wind-down.png` (16:10)

**Scene:** Same trainer — **supine twist** or **child’s pose** on mat, soft lamp + blue hour window.

**Short:** `16:10, same instructor restorative child pose evening lamp home, calm navy-teal grade, no text.`

---

## Session covers (30 files)

Folder: `assets/images/yoga/courses/`  
Filename rule: **`{courseId}.png`** (must match id exactly).

| # | Filename | App title | Scene (add after trainer block) |
|---|----------|-----------|----------------------------------|
| 4 | `morning-flow.png` | Morning class | Standing **mountain** then arms up; sunrise; “start class” hero feel |
| 5 | `energy-quick-8.png` | Quick standing wake-up | **Forward fold** or half-way fold, athletic ease, morning light |
| 6 | `lunch-standing-10.png` | Standing flow | **Warrior II** facing camera angle, strong legs, confident teacher |
| 7 | `lunch-quick-8.png` | Express standing | **Downward dog** or standing fold, dynamic but gentle |
| 8 | `lunch-flow-15.png` | Balanced hatha flow | **Triangle pose** full extension, elegant line |
| 9 | `energy-sun-12.png` | Sun salutation flow | **Upward dog** or low lunge in sun salutation, glowing warmth |
| 10 | `energy-power-15.png` | Power standing flow | **Chair pose** (utkatasana), powerful legs, focused face |
| 11 | `travel-standing-10.png` | Travel standing reset | **Tree pose** balance, one foot in, hands at heart |
| 12 | `focus-center-8.png` | Grounded standing | **Mountain** hands prayer, centered calm |
| 13 | `focus-balance-10.png` | Balance & focus | **Tree pose** or **warrior III** prep, balance concentration |
| 14 | `strength-express-10.png` | Core & standing strength | **Plank** or **chair pose**, strength without aggression |
| 15 | `strength-core-15.png` | Core flow | **Forearm plank** or low plank, core engaged, side angle |
| 16 | `full-body-stretch.png` | Complete hatha class | **Downward dog** classic silhouette, full-body stretch vibe |
| 17 | `flexibility-focus-15.png` | Hamstrings & side body | **Triangle** or wide-leg forward fold, long lines |
| 18 | `travel-full-20.png` | Full body flow | **Low lunge** crescent, open hip, travel-ready energy |
| 19 | `hip-lunch-12.png` | Hip opening flow | **Pigeon prep** or lunge on mat, hip focus |
| 20 | `hip-opener.png` | Deep hip class | **Bound angle** seated on mat, soles together, calm |
| 21 | `hip-sitters-15.png` | Hips & lower back | **Supine figure-4** stretch on back, relaxed |
| 22 | `spine-twist-12.png` | Twists & spine | **Supine spinal twist** arms open, face turned |
| 23 | `spine-desk-15.png` | Spine mobility flow | **Cat-cow** on hands and knees, table position, profile |
| 24 | `spinal-express-8.png` | Quick spine warm-up | **Cat pose** round back, hands on mat, warm-up |
| 25 | `desk-shoulders-15.png` | Heart opener | **Sphinx** gentle backbend, chest open, elbows down |
| 26 | `calm-breath-10.png` | Breath & centering | **Easy pose** seated, eyes soft closed, hands on knees |
| 27 | `calm-evening-12.png` | Quiet close | **Seated forward fold**, evening lamp, peaceful |
| 28 | `stress-relief-15.png` | Restorative close | **Child’s pose** on mat, surrender, soft light |
| 29 | `decompress-8.png` | Quick floor rest | **Knees to chest** on back, gentle smile |
| 30 | `decompress-12.png` | Nervous system rest | **Happy baby** or blissful baby pose on back |
| 31 | `sleep-evening-10.png` | Evening stretch | **Supine twist** dim warm light |
| 32 | `sleep-deep-15.png` | Bedtime yoga | **Butterfly** reclined or bound angle lying back, night calm |
| 33 | `evening-unwind.png` | Night relaxation | **Corpse pose** savasana, eyes closed, serene finale |

---

## Example full prompt (session card)

**File:** `courses/energy-sun-12.png`  
**Size:** 1200×1500 (4:5)

```
[TRAINER BLOCK — paste from top of doc]

Scene: She holds upward-facing dog in a gentle sun salutation — hips low, chest lifted, neck long, morning sun from window camera-left. Mat on light oak floor, teal leggings, confident calm expression.

4:5 vertical portrait, subject centered, bottom quarter slightly darker for app text overlay, premium wellness photography, no text.
```

---

## Generation order (recommended)

1. Hub hero — lock face/outfit/lighting for the trainer  
2. `morning-flow.png` + `lunch-standing-10.png` + `energy-sun-12.png` (your quick-start trio)  
3. Remaining **standing** sessions (6–14)  
4. **Floor / hip / twist** (19–25)  
5. **Evening / restorative** (26–33) + hub morning/evening cards  

Use the **same seed / same model reference** when your tool supports it (Midjourney `--cref`, etc.) so all 33 feel like one teacher.

---

## Consistency checklist

1. One woman trainer across all 33 images.  
2. One pose per image — never collage.  
3. Yoga outfit — not office clothes, not bikini.  
4. Tasteful attractive — confident form, not overtly sexual.  
5. Home mat studio — not gym mirrors, not office.  
6. Filenames **exact** `courseId.png` or hub names above.  
7. In-session player unchanged — vector poses only.
