# Breathe — voice cue audio requirements

Short spoken cues play at the start of each breath phase during a Breathe session (`BreathingExercise.tsx`), plus a 100 ms vibration. Assets live under `assets/audio/` and are registered in `data/breatheAudioAssets.ts`.

**Fixed breath-sound pack** — inhale/exhale/sigh/hum/ha are **long tracks played once** per phase (no loop). Size each file to match its longest typical phase. Only **Hold** is a short spoken cue (`laurahold.mp3`). If a track runs past the phase, the app stops it when the orb moves on.

---

## Sound inventory tracker

| Filename | Cue | `audioId` | Status | Used by |
|----------|-----|-----------|--------|---------|
| `inhale.mp3` | Inhale breath | `inhale` | **Have** | Once per inhale phase — trim to ~6 s max |
| `exhale.mp3` | Exhale breath | `exhale` | **Have** | Once per exhale phase — trim to ~8 s max (4-7-8) |
| `laurahold.mp3` | "Hold" (spoken) | `hold` | **Have** | Short one-shot at hold start |
| `sighout.mp3` | Sigh out | `sighOut` | **Have** | Once — ~5.5 s for physiological sigh |
| `hum.mp3` | Bee hum | `hum` | **Have** | Once — ~6 s for Bhramari |
| `ha.mp3` | Lion exhale | `ha` | **Have** | Once — ~4 s for Lion's breath |
| `cuebell1.mp3` | *(chime)* | — | **Have** | Bell mode — inhale & exhale |
| `cuebell2.mp3` | *(chime)* | — | **Have** | Bell mode — hold |
| `endingbell1.mp3` | *(bell)* | — | **Have** | Session complete |
| `laura*.mp3` / `paul*.mp3` | — | — | **Legacy** | Unused — safe to archive |

---

## Yoga vs Breathe voice style

These two features share the same gentle coaching intent but differ in delivery.

### Yoga (on-screen text only)

Defined in `utils/yogaSessionCoaching.ts`. Full sentences, no voice clip:

| `breath_cue` | Coaching line |
|--------------|---------------|
| `inhale` | Inhale slowly through the nose. |
| `exhale` | Exhale and soften the body. |
| `hold` | Hold steady — breathe quietly. |
| *(default)* | Breathe slowly and naturally. |

Pose cards show short labels **Inhale** / **Exhale** / **Hold** (`PoseCard.tsx`).

### Breathe (spoken one-word cues)

Spoken at each phase transition. Same calm trainer energy as yoga text, compressed to one or two words:

| Default label | Voice clip |
|---------------|------------|
| Inhale | `inhale.mp3` |
| Hold | `laurahold.mp3` |
| Exhale | `exhale.mp3` |

Custom technique labels:

| Technique | Labels | Voice mapping |
|-----------|--------|---------------|
| Physiological sigh | Inhale · Inhale more · Sigh out | `inhale` · `inhale` · `sighout.mp3` |
| Bhramari (Bee hum) | Inhale · *(blank)* · Hum | `inhale` · *(silent)* · `hum.mp3` (bee hum SFX) |
| Lion's breath | Inhale · *(blank)* · Ha! | `inhale` · *(silent)* · `ha.mp3` |

**Matching rule:** New clips should sound like the same person in the same recording session as `laurainhale.mp3` — warm, unhurried, wellness-app tone. Not gym-shout, not ASMR whisper, not obvious TTS. **Ha!** is the one exception: a brief, controlled mouth exhale — energizing but not a scream.

---

## Technical spec

| Property | Requirement |
|----------|-------------|
| Format | MP3 |
| Channels | Mono preferred |
| Sample rate | 44.1 kHz or 48 kHz |
| Clip length | 0.4–1.2 s (trim leading/trailing silence) |
| Loudness | Normalize to match Laura pack (~−16 LUFS integrated) |
| Content | Voice only — no music, room tone, or reverb tail |
| License | Royalty-free / CC0 / app-safe commercial use — document source URL |

---

## Technique → audio mapping

Four phase slots per technique: **inhale / hold / exhale / hold** (`data/breathingStepMetadata.ts`).

**Default:** If `stepAudioIds` is omitted, each non-skipped slot plays audio matching its slot id (`inhale`, `hold`, `exhale`, `hold`). Empty string `''` = silent for that slot.

**Overrides** in `data/breathingTechniques.ts`:

| Technique ID | `stepAudioIds` |
|--------------|----------------|
| `physiological-sigh` | `['inhale', 'inhale', 'sighOut', '']` |
| `bhramari` | `['inhale', '', 'hum', '']` |
| `lions-breath` | `['inhale', '', 'ha', '']` |
| *(all others)* | *(default — omitted)* |

All other visible techniques use default inhale / hold / exhale / hold audio with no overrides.

### Breath sounds mode (`voice`)

| Clip type | Behavior |
|-----------|----------|
| `inhale`, `exhale`, `sighOut`, `hum`, `ha` | Play once from start; natural end — **no loop** |
| `hold` | Short spoken one-shot |
| `inhaleMore` | Reuses `inhale.mp3` |

If a track is longer than the phase, playback stops when the phase ends. If shorter, silence until the next phase.

---

## Claude system prompt — source matching voice clips

Copy everything inside the fence below into Claude as the **system** prompt. Attach `assets/audio/laurainhale.mp3` as the reference file in the same conversation.

```
You are a voice-asset researcher for Hey Linda, a premium workplace wellness app. Your job is to find royalty-free spoken audio clips online that match our existing Breathe inhale cue and can be used as missing phase cues.

## Reference anchor (attached file)

Analyze the attached `laurainhale.mp3` as the gold standard:
- Female voice, calm and warm, mid-range pitch
- Soft consonants, unhurried pace
- Single short cue (~0.5–1.0 s), no background music or room noise
- Wellness / meditation trainer tone — not gym coach, not ASMR whisper, not robotic TTS

Every candidate must feel like the same speaker in the same session as this clip.

## Phrases to source

Find clips for each phrase. Return results even if no perfect match exists — rank best available.

| Phrase | Target filename | Notes |
|--------|-----------------|-------|
| Sigh out | laurasighout.mp3 | Gentle release cue; slightly longer OK (~1 s). Implies a long relaxing exhale, like yoga coaching "Exhale and soften the body." |
| Hum | laurahum.mp3 | Soft humming exhale cue for bee-breath technique; quiet, not loud or nasal |
| Ha! | lauraha.mp3 | Brief Lion's breath mouth exhale; controlled and short — energizing but NOT a shout or scream |
| Inhale more | laurainhalemore.mp3 | (Optional) Second quick inhale for physiological sigh; can reuse inhale energy with "more" emphasis |

## Style alignment with yoga coaching

Our yoga feature uses gentle full-sentence cues:
- "Inhale slowly through the nose."
- "Exhale and soften the body."
- "Hold steady — breathe quietly."

Breathe clips are the spoken shorthand of the same coaching style — one or two words with the same warmth and pace. Reject clips that sound rushed, aggressive, or clinical.

## Where to search

Search royalty-free voice libraries, prioritizing:
- Pixabay (voice / sound effects)
- Freesound (filter CC0)
- Mixkit
- ZapSplat (free tier, verify license)

Also search: "meditation voice inhale", "yoga instructor breath cue", "calm female voice exhale".

## Reject immediately

- Male voice (unless no female option exists — then flag as last resort)
- Shouting or yelling (except controlled short "Ha!")
- Background music or ambient bed
- Long phrases or full sentences
- Obvious commercial TTS unless indistinguishable from natural Laura anchor
- Clips requiring attribution incompatible with mobile app bundling (flag license clearly)

## For each phrase, return

1. **Top 3 candidates** — direct download or page URL, license type (CC0, Pixabay License, etc.)
2. **Match score vs anchor** — gender, pace, warmth, length (1–5 each; brief note)
3. **Recommended pick** — one choice with trim/normalize steps (target 0.4–1.2 s, ~−16 LUFS, mono MP3)
4. **Final rename** — exact filename from table above

## Output format

Use one markdown section per phrase:

### [Phrase] → [filename]

| Rank | Source URL | License | Match notes | Verdict |
|------|------------|---------|-------------|---------|
| 1 | … | … | … | Best / Fallback / Reject |

**Recommended:** [URL] — [1–2 sentence rationale]

**Post-processing:** [trim silence, normalize loudness, export settings]

End with a summary checklist:

| Filename | Phrase | Status | Source URL | License |
|----------|--------|--------|------------|---------|
| laurasighout.mp3 | Sigh out | Found / Pending | … | … |
| laurahum.mp3 | Hum | … | … | … |
| lauraha.mp3 | Ha! | … | … | … |
| laurainhalemore.mp3 | Inhale more | … | … | … |
```

---

## Wiring checklist (after files are sourced)

1. Save MP3 to `assets/audio/`
2. Uncomment the matching entry in `data/breatheAudioAssets.ts`
3. Update the inventory table above (**Status → Have**)
4. Run the app and test physiological sigh, bhramari, and lion's breath sessions
5. Optionally remove or archive unused `paul*.mp3` legacy files
