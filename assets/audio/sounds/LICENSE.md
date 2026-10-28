# Sounds loops: licence record

Bundled loops for the Sounds tab, Breathe soundscapes and "Use as background" under resets.
They replace the Listen background-sound streams, which were proprietary and not licensed for Praani.
Registry: `services/sounds/soundLoops.ts`. Downloaded 2026-10-12 (IST) from each work's official page. Freesound HQ previews (128 kbps MP3) were used as the source.
Licence-page snapshots and the original files are kept outside the repo in `/workspace/praani-voice/sounds/src/` (`fs-<id>.html`, `fs-<id>.mp3`).

| File | Title in app | Work, author | Source | Licence | Source SHA-256 | Segment |
|---|---|---|---|---|---|---|
| rain.mp3 | Rain | "steady rain in the city.wav", roofusj | https://freesound.org/people/roofusj/sounds/217236/ | CC0 1.0 | 8bc40b1f…afcd8 | 3–129 s |
| waves.mp3 | Ocean waves | "Beach Waves 04.wav", DylanTheFish | https://freesound.org/people/DylanTheFish/sounds/463250/ | CC0 1.0 | 80cc077a…02048 | 95–221 s |
| river.mp3 | Forest stream | "Stream Wyre forest 8.1.14.flac", turbostream | https://freesound.org/people/turbostream/sounds/220528/ | CC0 1.0 | d7dee23e…dfd01 | 13–139 s |
| fireplace.mp3 | Fireplace | "Aachen_Burning Fireplace Crackling Fire Sounds.wav", visionear | https://freesound.org/people/visionear/sounds/501417/ | CC0 1.0 | 69d441a2…c423b | 198–324 s |
| night.mp3 | Summer night | "Night Crickets Back Porch.aiff", hdfreema | https://freesound.org/people/hdfreema/sounds/333221/ | CC0 1.0 | 7429a4e5…5128a | 91–217 s |
| cafe.mp3 | Quiet café | "coffee shop ambience", waweee | https://freesound.org/people/waweee/sounds/370973/ | CC0 1.0 | 6d23822d…683a7 | 59–185 s |
| calm.mp3 | Deep calm | "DreamScape", HoliznaCC0 (album *Space - Sleep - Meditation*) | https://freemusicarchive.org/music/holiznacc0/space-sleep-meditation/dreamscape/ | CC0 1.0 | 77d7ef47…71dc | 528–654 s |
| sleep-monsoon.mp3 | Monsoon night (25 min) | Praani original: generated (seeded band-passed noise rain, random drop transients, low rumble, slow swell) | n/a | Praani original | n/a | n/a |
| sleep-tide.mp3 | Slow tide (25 min) | Praani original: generated (integrated noise, 9–13 s wave swells, band-passed wash) | n/a | Praani original | n/a | n/a |
| sleep-hum.mp3 | Still pond (25 min) | Praani original: generated (low sine drone 55–220 Hz with slow drift, soft band noise) | n/a | Praani original | n/a | n/a |
| brown-noise.mp3 | Brown noise | Praani original: generated (seeded leaky-integrated white noise, 35 Hz–5 kHz, ±1 dB slow swell) | n/a | Praani original | n/a | n/a |

CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/) allows copying, modification and commercial use, including in a paid app, with no attribution required. Credits are shown in About anyway.
Each Freesound page displayed "Creative Commons 0" with a link to creativecommons.org/publicdomain/zero/1.0 at download time.

## Processing (all files)
1. Steadiest 126 s window picked by a 1 s level-variance search.
2. Clean-up filters: high-pass 45–120 Hz depending on the source, low-pass 9–12 kHz. Café is low-passed at 1.8 kHz so the chatter is unintelligible murmur (Whisper VAD finds no speech). Rain, fire and café pass through a transient limiter so drips and crackles don't spike.
3. Seamless loop: a 120 s body plus a 6 s equal-power crossfade of the tail into the head. The level step at the wrap is 0.03–2.1 dB, inside each file's normal 50 ms texture.
4. Linear gain to about −24 LUFS integrated (measured −24.2 to −24.5), true peak ≤ −1.3 dBTP.
5. Mono, 44.1 kHz, LAME MP3 64 kbps (gapless header). 120.0 s, 960 KB each, 7.7 MB total for 8 loops.

## Under-reset level
Voice is at about −16 LUFS. Cosmic Waves at 100 % is −30 LUFS (14 dB under). Sounds loops are scaled by `bedScale` × the user's background level:
- 0.5 (−6 dB → −30 LUFS, 14 dB under): waves, river, night, brown noise, calm
- 0.4 (−8 dB → −32 LUFS, 16 dB under): rain, fireplace, café (broadband or transient content masks more at equal loudness)

Whisper (small.en) check, "Just Need a Reset" voice over each loop at its scale: 98.9–100 % word match against voice-only (rain 98.9 %, café 99.6 %, all others 100 %).

The three 25-minute sleep beds (2026-10-28) are for the Sounds page only and never play under a voice. Generator: tools/sound-beds/gen.py (numpy/scipy, seeded), loudness −24 LUFS, 48 kbps mono.
