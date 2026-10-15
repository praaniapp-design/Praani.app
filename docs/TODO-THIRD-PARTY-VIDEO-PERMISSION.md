> **Status 15 Oct 2026: all third-party video is OFF.** `data/externalVideo.ts` has `EXTERNAL_VIDEO_ENABLED = false`; every video list the app reads is empty and no screen, home door, daily-flow step or recommendation offers a video. The catalogue stays in `data/` dormant only. Do not switch on without written permission from each creator.

# TODO for Bala: written permission for third-party videos

**Status: open. Do this before charging for any video access.**

Desk yoga, the video lessons and the stretch list are YouTube videos embedded in the app. We do not own them. A paid app that wraps free YouTube content is the part of the offer a creator or a buyer is most likely to challenge, and the repo cannot tell us whether permission exists.

## What to get
Written permission (email is fine, keep it in the shared drive) from each channel, saying embedding inside a paid membership product is allowed:

| Channel | Where it appears |
|---|---|
| Yoga With Adriene | Office break, Neck and shoulders, Chair yoga, Lower back, Stress playlists |
| Sarah Beth Yoga | Desk yoga for Corporate, 7-Day and 30-Day challenges (hidden from the Desk yoga hub, still in code) |
| The Code Lucky | Health at Work course |
| Psych Hub | Workplace mental health course (US-specific, trimmed with `startSec: 10, endPadSec: 6`, which cuts the creator's intro and outro) |
| Brahma Kumaris | Meditation videos |
| Uploaders of the stretch videos | Stretch and mobility (shown as "various creators on YouTube", no single channel is credited yet) |

## Until permission is in hand
- Keep these videos as a bonus, not the reason to buy. Do not lead the membership pitch with them.
- Do not call them Praani-made. The "Praani Stretch" label and the "HR Approved" badge were removed on 2026-10-15 because neither could be supported.
- If a channel says no, hide its playlist: remove its id from `HUB_YOGA_PLAYLISTS` in `data/deskYogaCuration.ts`, or from `DESK_PLAYLISTS` in `components/guided/DeskMoveHub.tsx`.
- Where a channel is credited, use its real name.

Source: `docs/CONTENT-AUDIT-2026-10-15.md`, R6.
