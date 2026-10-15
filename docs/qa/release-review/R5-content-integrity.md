# R5 — Content integrity

**Agent:** Content Integrity Auditor  
**Billing:** disabled — skip paywall/gating rows

## Priority defects

| # | Item | Action |
|---|------|--------|
| R5.1 | `data/soundTherapy.ts` — 12 tracks, empty CDN, never imported | Delete catalog OR wire to Sound tab (decision: remove dead catalog; tab uses Listen ambient) |
| R5.2 | `listen-essentials.json` — 8× Netlify URLs | Point to production CDN / R2 paths |
| R5.3 | `GuidedYoutubePlayer` — silent API fail | User-visible error + retry |
| R5.4 | `SoundTherapyScreen` — silent audio fail | Toast or inline error |
| R5.5 | Duplicate YT ids in hips_core + weight_loss playlists | Dedupe entries |
| R5.6 | `GuidedVideoHomeScreen` — stale “coming soon” for yoga_video | Remove or fix condition |

## Catalog cross-check (automated)

```bash
npx jest dailyFlowWeek moodFlowEngine guidedVideos listenEssentials breathingTechniques --watchAll=false
```

## Exit

- [ ] No placeholder CDN sound paths in repo
- [ ] Bundled essentials not on personal Netlify host
- [ ] Load failures show UI on Sound + Guided video
