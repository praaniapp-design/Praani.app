# Praani Home Layout - CTO Handoff

This document summarizes the **current Home screen layout state** after the recent premium UI passes, so another agent/reviewer can quickly validate or correct display issues.

## Scope Guardrails

- Only UI/layout/styling was targeted.
- No intended changes to features, APIs, navigation routes, or data models.

## Current Visual Direction

- Mobile-first premium layout.
- Light palette with soft shadows.
- Home content constrained for desktop to appear phone-like (centered column).
- Hero-first composition with week catalogue visible as early as possible.

## Key Files Updated

- `constants/responsive.ts`
- `components/home/concepts/HomeConceptShell.tsx`
- `screens/Home/concepts/HomeConceptStudio.tsx`
- `components/home/studio/StudioHeader.tsx`
- `components/home/studio/StudioMarketingHero.tsx`
- `components/home/studio/StudioMoodCheckIn.tsx`
- `components/home/studio/StudioLibraryCard.tsx`
- `components/home/studio/StudioVitalStrip.tsx`
- `components/navigation/StudioTabBarView.tsx`
- `components/navigation/WalkCenterButton.tsx`
- `constants/TabTheme.ts`
- `constants/HomeStudioTheme.ts`

## What Is Implemented Now

## 1) Viewport / Container Behavior

- Desktop/web width is constrained to a mobile-like center column.
- Tab bar surface is also constrained and centered.

## 2) Header

- Brand row added with icon + `Praani` wordmark text.
- Greeting remains personalized (`Good morning/evening, {name}`).
- Subtitle is time-aware (morning/afternoon/evening/night variants).
- Header spacing was tightened to reduce above-the-fold height.

## 3) Hero Card

- Hero card uses white surface, subtle border, premium shadow.
- Image uses short-height aspect treatment to reduce fold usage.
- CTA row has two standardized buttons:
  - Primary: `Start daily flow`
  - Secondary: `Customize`
- Social proof line added below benefit pills:
  - `• 12.4k practiced tonight`
- Benefit pills currently use:
  - `Calm mind`, `Build strength`, `Move freely`

## 4) Week Catalogue

- Label + 7 day circles remain below hero.
- Spacing and circle sizing were reduced to bring the full row into first view on smaller screens.

## 5) Mood Row

- Horizontal pill scroll retained.
- `contentContainerStyle` right padding increased so last chip (e.g., "Winding down") does not clip.

## 6) Cards / Depth

- Cards use white background + light border.
- Hero has deeper shadow than secondary cards.
- Secondary cards use softer, lower elevation-style shadow.

## 7) Progress Card / Ring

- Ring size and stroke were increased from earlier small state.
- Ring center text alignment adjusted multiple times to reduce overlap issues.
- 0% state text changed from longer phrase to shorter label:
  - `Begin`

## 8) Bottom Navigation

- Height adjusted to larger premium bar.
- White background with top border.
- Icon sizing standardized around 24.
- Active/inactive colors set to brand/subdued tones.
- Center walk action was flattened from prior oversized "blob" style.

## Known Risk / Review Points (for CTO agent)

These are the areas most likely to need final correction:

1. **Progress ring center typography/alignment**
   - Verify no overlap on small devices.
   - Confirm 0% and non-0% states both center correctly.

2. **Above-the-fold fit on iPhone SE / small-height devices**
   - Confirm header + hero + week row visibility without awkward clipping.
   - If needed, adjust hero image aspect and vertical spacing tokens only.

3. **Button height consistency**
   - Current pass reduced hero button height to improve fold fit.
   - Confirm desired final token (46 vs 52) with product decision.

4. **Center nav icon style parity**
   - Verify center tab icon matches the same visual family/weight as others.

5. **Hero image mood consistency**
   - Current implementation keeps existing data-driven image source.
   - If brand requires strictly "morning tone", that needs curated source mapping (data/content decision).

## Quick Validation Checklist

- [ ] No text clipping on hero buttons.
- [ ] Mood chips fully scroll; last chip visible.
- [ ] Week row fully visible in intended viewport target.
- [ ] Progress ring text centered at 0% and >0%.
- [ ] Bottom nav height/icon proportions feel balanced.
- [ ] Desktop view remains mobile-like centered, not full-width stretched.

## Notes for Follow-up Agent

- If layout corrections are requested, prefer modifying only:
  - spacing/margins
  - typography sizes/line-heights
  - aspect ratios
  - shadows/border radii
- Avoid changing navigation behavior, data flow, or feature logic during polish.

