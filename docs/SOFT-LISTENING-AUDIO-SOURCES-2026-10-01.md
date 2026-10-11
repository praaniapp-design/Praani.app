# Soft Listening — legal audio sources (Phase 1)

**Date:** 2026-10-01 (IST)  
**Product:** Praani Soft Listening — calm **audio-only** bed under a short on-screen Moment (not video, not guided talk).  
**Audience:** India desk-day wellness; calm, premium; avoid cheesy spa / hype EDM / lyrics.

**Existing ship bed:** `assets/audio/soft-listening-bed.mp3` (~180 s, wired as `listen-kit-soft` / `/audio/soft-listening-bed.mp3`). **ffprobe shows no title/artist/license tags** (encoder `Lavf61.7.103` only). Treat as **unverified provenance** until replaced or documented — do not assume commercial clearance.

---

## License cheat-sheet (paid app OK?)

| Source / license | Commercial use inside paid Praani Moments? | Notes |
|------------------|--------------------------------------------|--------|
| **CC0 1.0** (FMA, many HoliznaCC0 / John Bartmann / Pablo Perez) | **Yes** | Public domain dedication. No attribution required. Safest for bundling. |
| **Pixabay Content License** | **Yes**, if embedded in the app experience | Free commercial use; **no** selling/redistributing the track as a standalone music pack. Soft Listening (Moment UI + captions + session) = greater work → OK. Keep download receipts. Some tracks have Content ID — fine for in-app; avoid music-only YouTube uploads. |
| **Mixkit Stock Music Free** | **Risky / avoid for Phase 1** | FAQ targets video/podcast/web ads; **excludes** CDs, DVDs, **video games**, TV & radio. Mobile wellness app not clearly covered. Prefer CC0/Pixabay. |
| **Medito Foundation content** | **No** (without paid custom license) | App code is AGPL; **meditation audio is proprietary**. External use requires Medito custom licensing. See [meditofoundation.org/license](https://meditofoundation.org/license). |
| **Archive.org Jamendo mirrors** (many “meditation” albums) | **Often No** | Frequently **CC BY-NC-ND** — non-commercial. Do not use for paid Praani. |
| **YouTube / Spotify / Apple Music streams** | **No** | No redistributable license for bundling. |

---

## 1. Shortlist (10 concrete tracks)

Verify each page’s license badge before download; licenses can change.

| # | Title | Artist | Source URL | License | Length | Mood | Commercial for paid app? |
|---|-------|--------|------------|---------|--------|------|--------------------------|
| 1 | **Morning meditation** | Ondrosik | https://freemusicarchive.org/music/Ondrosik/burnout/morning-meditation-2/ | **CC0 1.0** | 12:09 | **settle** | **Yes** — instrumental ambient |
| 2 | **Rain \_ Sleep \_ Meditation** | HoliznaCC0 | https://freemusicarchive.org/music/holiznacc0/space-sleep-meditation/rain-sleep-meditation/ | **CC0 1.0** | 14:35 | **settle** / sleep-adjacent | **Yes** — soft rain ambient; looping-friendly fade |
| 3 | **ethereal-moments-master** | John Bartmann | https://freemusicarchive.org/music/John_Bartmann/100-ambient-atmospheric-soundtracks-straylight-drones-collection/ethereal-moments-master/ | **CC0 1.0** | 03:48 | **focus** (clear-head) | **Yes** — soft drone; near ideal Moment length |
| 4 | **Beyond (Piano Edit)** | Pablo Perez | https://freemusicarchive.org/music/pablo-perez/single/beyond-piano-edit/ | **CC0 1.0** | 04:26 | **focus** / wind-down | **Yes** — soft piano ambient, instrumental |
| 5 | **grain-rain-master** | John Bartmann | https://freemusicarchive.org/music/John_Bartmann/100-ambient-atmospheric-soundtracks-straylight-drones-collection/grain-rain-master/ | **CC0 1.0** | 04:04 | **settle** | **Yes** — textured rain/drone bed |
| 6 | **Cosmic Waves** | HoliznaCC0 | https://freemusicarchive.org/music/holiznacc0/space-sleep-meditation/cosmic-waves/ | **CC0 1.0** | 33:04 | **wind-down** / sleep-adjacent | **Yes** — long space drone; trim or fade for Moments |
| 7 | **DreamScape** | HoliznaCC0 | https://freemusicarchive.org/music/holiznacc0/space-sleep-meditation/dreamscape/ | **CC0 1.0** | 21:59 | **wind-down** / sleep-adjacent | **Yes** — spacey ambient |
| 8 | **Meditation Ambient** | QuietPhase | https://pixabay.com/music/ambient-meditation-ambient-484356/ | **Pixabay Content License** | ~8:00 | **settle** | **Yes** if embedded in Moment (not sold as audio pack) |
| 9 | **Meditation Relax Sleep Music** | ViacheslavStarostin | https://pixabay.com/music/ambient-meditation-relax-sleep-music-346733/ | **Pixabay Content License** | ~9:48 | **wind-down** / sleep-adjacent | **Yes** (embedded); note possible Content ID on YouTube |
| 10 | **432Hz Meditation (With Nature Sound)** | DanaMusic | https://pixabay.com/music/ambient-432hz-meditation-with-nature-sound-355840/ | **Pixabay Content License** | ~7:20 | **settle** | **Yes** (embedded); gentle nature bed |
| 11 | **Meditative Rain** | SoundsForYou | https://pixabay.com/music/meditationspiritual-meditative-rain-114484/ | **Pixabay Content License** | ~9:00 | **settle** | **Yes** (embedded); pure rain/ambient feel |
| 12 | **Calm Currents (Lofi, Relax, Calm)** | HoliznaCC0 | https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/calm-currents-lofi-relax-calm/ | **CC0 1.0** | 02:27 | **focus** (light) | **Yes** — short; optional if lo-fi stays understated (A/B vs drones) |

**Album deep-dive (more CC0 beds):** HoliznaCC0 — *Space - Sleep - Meditation*  
https://freemusicarchive.org/music/holiznacc0/space-sleep-meditation  
(Multiple ~20 min “20 Minute Meditation N” tracks, all CC0 — good for longer Moments later.)

---

## 2. Top 3 for Soft Listening first ship

| Role | Pick | Why | URL | License one-liner |
|------|------|-----|-----|-------------------|
| **Settle** | HoliznaCC0 — **Rain \_ Sleep \_ Meditation** (14:35) | Soft rain bed; premium-calm, not spa-cheesy; loops/fades cleanly under 3-min Moment captions | https://freemusicarchive.org/music/holiznacc0/space-sleep-meditation/rain-sleep-meditation/ | **CC0 1.0 — commercial OK, no attribution required** |
| **Clear-head / focus** | John Bartmann — **ethereal-moments-master** (3:48) | Soft drone, ~Moment-length, no melody hype; desk-day “clear head” without lyrics | https://freemusicarchive.org/music/John_Bartmann/100-ambient-atmospheric-soundtracks-straylight-drones-collection/ethereal-moments-master/ | **CC0 1.0 — commercial OK, no attribution required** |
| **Wind-down** | QuietPhase — **Meditation Ambient** (~8:00) *or* HoliznaCC0 **DreamScape** (21:59) if staying all-CC0 | QuietPhase: warm floating ambient for end-of-day; DreamScape: longer space pad if you want zero Pixabay Content-ID risk | https://pixabay.com/music/ambient-meditation-ambient-484356/ · https://freemusicarchive.org/music/holiznacc0/space-sleep-meditation/dreamscape/ | **Pixabay Content License — free commercial in-app as part of Moment; do not redistribute as standalone track** · **CC0 1.0 (DreamScape)** |

**Recommended Phase-1 trio (all CC0, simplest legal story):**  
1. Settle → Rain \_ Sleep \_ Meditation  
2. Clear-head → ethereal-moments-master  
3. Wind-down → DreamScape (trim/loop to Moment length)  

Swap #3 to QuietPhase Meditation Ambient if ear-test prefers warmer Pixabay tone.

---

## 3. How to host

### Now (local / bundled)

Align with existing Soft Listening wiring (`moment/content/audio.ts`, `sessions.ts`):

```
assets/audio/
  soft-listening-bed.mp3          # current single bed (~3 min) — replace or keep as default
  soft-listening/
    settle-rain-holizna.mp3       # from FMA download (Rain _ Sleep _ Meditation)
    focus-ethereal-bartmann.mp3   # ethereal-moments-master
    wind-down-dreamscape.mp3      # DreamScape (or QuietPhase Meditation Ambient)
  LICENSE-SOFT-LISTENING.md       # title, URL, license, download date, SHA256
```

**App map suggestion:**

| Session / mood | `audioSrc` / require key | File |
|----------------|--------------------------|------|
| Soft Listening default (kit) | `/audio/soft-listening/settle-rain-holizna.mp3` | settle |
| Future: clear-head Moment | `/audio/soft-listening/focus-ethereal-bartmann.mp3` | focus |
| Future: wind-down Moment | `/audio/soft-listening/wind-down-dreamscape.mp3` | wind-down |

Register new paths in `moment/content/audio.ts` the same way as `soft-listening-bed.mp3`.

**Encoding tips for Moments:** MP3, stereo or mono, ~96–128 kbps, ~−16 to −18 LUFS, soft fade-in/out 1–2 s; loop only if endpoints crossfade cleanly.

### Later (R2 / CDN)

Follow `docs/listen-library-r2.md`:

1. Bucket `praani-listen` (or Soft Listening prefix on same bucket).  
2. Public CDN (e.g. `cdn.praani.com`).  
3. Keys, e.g.:

```
audio/soft-listening/settle-rain-holizna.mp3
audio/soft-listening/focus-ethereal-bartmann.mp3
audio/soft-listening/wind-down-dreamscape.mp3
catalog/soft-listening.json
```

4. Keep **license ledger** in repo (`docs/` or `assets/audio/soft-listening/LICENSE-SOFT-LISTENING.md`) — never only on R2.  
5. CORS: `docs/cloudflare-r2-cors.json`.

**Do not** upload Medito-mirrored guided tracks to R2 without a Medito custom license (see below).

---

## 4. What NOT to do

1. **Do not rip / download YouTube (or Spotify / Apple Music) audio** for bundling — illegal redistribution; Content ID / DMCA risk.  
2. **Do not use Medito (or Headspace / Calm / Insight Timer) guided meditations** without an explicit commercial license from the rights holder. Medito **content is proprietary**; AGPL on the app ≠ free audio. Contact Medito for custom licensing if needed.  
3. **Do not use CC BY-NC / NC-ND Archive.org / Jamendo “meditation” dumps** in a paid app.  
4. **Do not ship Pixabay (or any) tracks as a downloadable music library / standalone MP3 store** — violates Pixabay “no standalone” rule. Soft Listening must stay embedded in the Moment experience.  
5. **Do not assume Mixkit is safe for in-app beds** without Envato confirmation — FAQ excludes video games and several distribution channels.  
6. **Do not use lyric tracks, ASMR whispers, hype EDM, or cheesy spa stock** for Soft Listening brand.  
7. **Do not leave `soft-listening-bed.mp3` undocumented** — either replace with a shortlisted CC0/Pixabay file or attach written provenance + license before production marketing claims.  
8. **Do not scrape / mirror third-party CDNs** without a license that grants redistribution and hosting.

---

## 5. Ops checklist before shipping a new bed

- [ ] Download from official FMA / Pixabay page (not a random rehost).  
- [ ] Screenshot or save license line + URL + date (IST).  
- [ ] Compute SHA256; store in `LICENSE-SOFT-LISTENING.md`.  
- [ ] Ear-test on earbuds (Welcome Kit story) at low volume under Moment captions.  
- [ ] Normalize loudness vs existing breathe cues (cues stay quieter than bed).  
- [ ] Wire `audio.ts` + session `audioSrc`; confirm web autoplay path still works.  
- [ ] Legal: paid corporate membership + Soft Listening = commercial use — CC0/Pixabay embedded OK; Medito/YouTube not OK.

---

## 6. Cross-refs

- Soft Listening session: `moment/content/sessions.ts` (`listen-kit-soft`)  
- Ambient require map: `moment/content/audio.ts`  
- R2 listen catalog: `docs/listen-library-r2.md`  
- Breathe SFX (separate from Soft Listening beds): `docs/breathe-audio-requirements.md`  
- Medito license (do not redistribute content): https://meditofoundation.org/license  
- Pixabay license summary: https://pixabay.com/service/license-summary/  

---

*Research via WebSearch/WebFetch 2026-10-01. Re-check each track page before production download.*
