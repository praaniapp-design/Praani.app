# R4 — Deep-link param hardening

**Agent:** Deep Link Auditor  
**Source:** `navigation/LinkingConfiguration.ts`

## Param-crash routes (priority)

| Path | Route | Missing-params behavior required |
|------|-------|----------------------------------|
| `listen/player` | `ListenPlayer` | Redirect or “Session not found” — no destructuring crash |
| `daily-flow/studio` | `DailyFlowContentStudio` | Require `modality` query or safe fallback |
| `yoga/session` | `GuidedSession` | Already “Session not found” — verify |
| `breathe/:techniqueId` | `BreathingSession` | Safe empty state |

## Matrix (sample — extend to all paths)

For each path: **Valid** | **Missing params** | **Garbage id**

| Path | Valid | Missing | Garbage |
|------|-------|---------|---------|
| `/clear-head/boss-scolded` | | | |
| `/listen/player` | | | |
| `/daily-flow/studio` | | | |
| `/video/player/breath-478-sleep` | | | |
| `/breathe/box` | | | |

## canGoBack fallbacks

Re-verify after R1 typing fix:

- `BreathingSessionScreen` → `Main`
- `ListenPlayerScreen` → `Main`
- `GuidedVideoPlayerScreen` → `Main`
- `DailyFlowComposerScreen` Save → `Main`

## Exit

- [ ] No P0 crash on any deep link without required params
- [ ] Empty-stack leave paths still reach Home
