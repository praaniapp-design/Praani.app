# R3 — Theme token contract

**Agent:** Theme Contract Auditor  
**Prerequisite:** R2 complete

## Known missing tokens (baseline)

| Token | Consumer | Theme file |
|-------|----------|------------|
| `accentPurple` | `BreatheTechniquePortraitCard.tsx` | `BreatheTheme.ts` |
| `spacing.xs` | `PoseCard.tsx` | `YogaTheme.ts` |
| `overlay` | `PoseInfoSheet.tsx`, `.web.tsx` | `YogaTheme.ts` |
| `shadow` | `SessionHeaderButton.tsx`, `SessionTransportControls.tsx` | `YogaTheme.ts` → use `shadows` |
| `primary` | `SkiaBreathOrb.native.tsx` | Skia theme / `HomeStudioTheme` |

## Checklist

| # | Task | Status |
|---|------|--------|
| R3.1 | Add Jest test: theme objects expose tokens used in shipping components | |
| R3.2 | Restore or alias missing tokens on themes | |
| R3.3 | Fix `shadow` → `shadows.card` in yoga session chrome | |
| R3.4 | `npm run typecheck` — 0 theme-related errors | |
| R3.5 | Manual: `/breathe/technique/coherent` — no crash | |

## Exit

- [ ] Theme contract test in `__tests__/themeContract.test.ts` passes
- [ ] No runtime crash from undefined theme keys on web smoke paths
