# Appraisal and deadline pack: queued (not recorded)

Second step in the queue. Not scripted in this pass. Proposed, using only existing tracks plus new scripts where a gap is real:
- Appraisal week: `after-a-tough-appraisal`, `when-you-feel-criticised`, `before-your-one-on-one` already exist. New need: "Before You Share Your Self-Review" and "After You Read Your Rating" (2 scripts).
- Deadline crunch: `when-everything-feels-urgent`, `too-much-to-do`, `pick-the-one-thing` exist. New need: "The Night Before a Deadline" (1 script).
Rules as VOICE-SPEC.md. Render with `_gen/tts_render_batch.py` in the venv at /workspace/venv (librosa, faster-whisper installed).

## Update 2026-10-15: scripted
The three new scripts exist (`docs/content-v2/scripts/batch4/26-28-*.md`) and the pack structure is in `moment/content/packs.ts` (id `appraisal-deadline`). Audio is queued in `docs/content-v2/BATCH4-RENDER-QUEUE.md`. The pack shows in Explore once all three new resets are live.
