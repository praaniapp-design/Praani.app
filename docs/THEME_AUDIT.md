# THEME_AUDIT

Generated: 2026-08-19  
Scope: Full read-only theme audit of `wellness-main`

## Executive Summary

- Audited files:
  - Screens: **54** (`screens/**/*.tsx`)
  - Components: **181** (`components/**/*.tsx`)
- Hardcoded color prevalence:
  - Screens with hardcoded colors: **44 / 54**
  - Components with hardcoded colors: **127 / 181**
- Highest-risk theme drift areas:
  - `components/home/*` concept variants
  - Guided/Medito transport/control components
  - Walk/Stats screens
  - Billing/paywall visual surfaces

## 1) Screens Audit Table

Format: `Screen | Path | Colors Used | Font | Spacing Issues | Premium Issues Found`

| Screen | Path | Colors Used | Font | Spacing Issues | Premium Issues Found |
|---|---|---|---|---|---|
| AddHabitScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\AddHabitScreen.tsx | mixed token+hardcoded (hard:15 tokenRefs:40) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(28); no useResponsive helper | high hardcoded color density |
| BreathingScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\BreathingScreen.tsx | mixed token+hardcoded (hard:1 tokenRefs:12) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| BreathingSessionScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\BreathingSessionScreen.tsx | mixed token+hardcoded (hard:20 tokenRefs:6) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | high hardcoded color density |
| BreathingTechniqueDetailScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\BreathingTechniqueDetailScreen.tsx | mixed token+hardcoded (hard:9 tokenRefs:31) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(20); no useResponsive helper | moderate hardcoded colors |
| CheckIn/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\CheckIn\index.tsx | mixed token+hardcoded (hard:3 tokenRefs:28) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(22); no useResponsive helper | - |
| DailyResetPickerScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\DailyResetPickerScreen.tsx | token-driven (hard:0 tokenRefs:29) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(20); no useResponsive helper | - |
| DailyRoutineEditorScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\DailyRoutineEditorScreen.tsx | token-driven (hard:0 tokenRefs:38) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(29); no useResponsive helper | - |
| GuidedSessionScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\GuidedSessionScreen.tsx | mixed token+hardcoded (hard:19 tokenRefs:45) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(48); no useResponsive helper | high hardcoded color density; inline style usage |
| GuidedVideoHomeScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\GuidedVideoHomeScreen.tsx | mixed token+hardcoded (hard:13 tokenRefs:17) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(23); no useResponsive helper | high hardcoded color density |
| GuidedVideoPlayerScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\GuidedVideoPlayerScreen.tsx | mixed token+hardcoded (hard:6 tokenRefs:18) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | moderate hardcoded colors |
| HabitsDashboardScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\HabitsDashboardScreen.tsx | mixed token+hardcoded (hard:2 tokenRefs:14) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| HabitsHomeScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\HabitsHomeScreen.tsx | mixed token+hardcoded (hard:18 tokenRefs:36) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(29); no useResponsive helper | high hardcoded color density |
| HeadphoneClaimScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\HeadphoneClaimScreen.tsx | mixed token+hardcoded (hard:4 tokenRefs:10) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | moderate hardcoded colors |
| Home/concepts/AltTabDashboardHome | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\AltTabDashboardHome.tsx | hardcoded/implicit (hard:55 tokenRefs:0) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | negative margins; dense hardcoded spacing(26); no useResponsive helper | high hardcoded color density; inline style usage |
| Home/concepts/AuraSanctuaryHome | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\AuraSanctuaryHome.tsx | hardcoded/implicit (hard:45 tokenRefs:0) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(24); no useResponsive helper | high hardcoded color density; inline style usage |
| Home/concepts/HomeConceptBasic | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\HomeConceptBasic.tsx | hardcoded/implicit (hard:20 tokenRefs:0) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | high hardcoded color density; inline style usage |
| Home/concepts/HomeConceptBrightSanctuary | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\HomeConceptBrightSanctuary.tsx | hardcoded/implicit (hard:3 tokenRefs:0) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | inline style usage |
| Home/concepts/HomeConceptEditorial | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\HomeConceptEditorial.tsx | hardcoded/implicit (hard:4 tokenRefs:0) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | moderate hardcoded colors; inline style usage |
| Home/concepts/HomeConceptGoogleBioSync | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\HomeConceptGoogleBioSync.tsx | hardcoded/implicit (hard:3 tokenRefs:0) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | inline style usage |
| Home/concepts/HomeConceptMinimal | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\HomeConceptMinimal.tsx | hardcoded/implicit (hard:42 tokenRefs:0) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(27); no useResponsive helper | high hardcoded color density; inline style usage |
| Home/concepts/HomeConceptMNCTopTier | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\HomeConceptMNCTopTier.tsx | hardcoded/implicit (hard:3 tokenRefs:0) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | no useResponsive helper | inline style usage |
| Home/concepts/HomeConceptSanctum | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\HomeConceptSanctum.tsx | hardcoded/implicit (hard:3 tokenRefs:0) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | no useResponsive helper | inline style usage |
| Home/concepts/HomeConceptStudio | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\concepts\HomeConceptStudio.tsx | mixed token+hardcoded (hard:4 tokenRefs:4) | none detected | no useResponsive helper | moderate hardcoded colors; inline style usage |
| Home/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Home\index.tsx | hardcoded/implicit (hard:0 tokenRefs:0) | none detected | - | - |
| HomeExploreScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\HomeExploreScreen.tsx | token-driven (hard:0 tokenRefs:13) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| JourneyBuilderScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\JourneyBuilderScreen.tsx | token-driven (hard:0 tokenRefs:24) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(30); no useResponsive helper | inline style usage |
| KitJoinScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\KitJoinScreen.tsx | mixed token+hardcoded (hard:6 tokenRefs:23) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(18); no useResponsive helper | moderate hardcoded colors |
| MeditoBackgroundSoundsScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\MeditoBackgroundSoundsScreen.tsx | mixed token+hardcoded (hard:3 tokenRefs:25) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| MeditoDownloadsScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\MeditoDownloadsScreen.tsx | mixed token+hardcoded (hard:3 tokenRefs:15) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| MeditoExploreScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\MeditoExploreScreen.tsx | token-driven (hard:0 tokenRefs:24) | HomeFonts, HomeTypography, fontFamily literals | - | - |
| MeditoFavoritesScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\MeditoFavoritesScreen.tsx | mixed token+hardcoded (hard:1 tokenRefs:10) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| MeditoHomeScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\MeditoHomeScreen.tsx | mixed token+hardcoded (hard:1 tokenRefs:3) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | inline style usage |
| MeditoPackDetailScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\MeditoPackDetailScreen.tsx | mixed token+hardcoded (hard:3 tokenRefs:11) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| MeditoPlayerScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\MeditoPlayerScreen.tsx | mixed token+hardcoded (hard:13 tokenRefs:14) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | high hardcoded color density |
| MeditoTrackDetailScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\MeditoTrackDetailScreen.tsx | mixed token+hardcoded (hard:3 tokenRefs:16) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| NotFoundScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\NotFoundScreen.tsx | mixed token+hardcoded (hard:1 tokenRefs:7) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| Onboarding/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Onboarding\index.tsx | mixed token+hardcoded (hard:11 tokenRefs:9) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(18); no useResponsive helper | high hardcoded color density |
| PoseDetailScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\PoseDetailScreen.tsx | mixed token+hardcoded (hard:2 tokenRefs:22) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| PoseLibraryScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\PoseLibraryScreen.tsx | mixed token+hardcoded (hard:2 tokenRefs:18) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| Profile/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Profile\index.tsx | mixed token+hardcoded (hard:3 tokenRefs:17) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | no useResponsive helper | - |
| Settings/About/index.test | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Settings\About\index.test.tsx | hardcoded/implicit (hard:0 tokenRefs:0) | none detected | - | - |
| Settings/About/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Settings\About\index.tsx | hardcoded/implicit (hard:0 tokenRefs:0) | none detected | no useResponsive helper | - |
| SoundTherapyScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\SoundTherapyScreen.tsx | mixed token+hardcoded (hard:22 tokenRefs:8) | HomeFonts, HomeTypography, fontFamily literals | - | high hardcoded color density |
| Stats/Calendar/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Stats\Calendar\index.tsx | hardcoded/implicit (hard:8 tokenRefs:0) | none detected | no useResponsive helper | moderate hardcoded colors; no target theme token imports |
| Stats/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Stats\index.tsx | mixed token+hardcoded (hard:16 tokenRefs:38) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | negative margins; dense hardcoded spacing(45); no useResponsive helper | high hardcoded color density |
| Stats/ManualEntry/__tests__/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Stats\ManualEntry\__tests__\index.tsx | hardcoded/implicit (hard:0 tokenRefs:0) | none detected | - | - |
| Stats/ManualEntry/index | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\Stats\ManualEntry\index.tsx | hardcoded/implicit (hard:0 tokenRefs:0) | none detected | no useResponsive helper | - |
| WalkHomeScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\WalkHomeScreen.tsx | mixed token+hardcoded (hard:7 tokenRefs:19) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(22); no useResponsive helper | moderate hardcoded colors |
| WalkSessionScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\WalkSessionScreen.tsx | mixed token+hardcoded (hard:29 tokenRefs:29) | HomeFonts, DisplayFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(47); no useResponsive helper | high hardcoded color density |
| YogaCourseDetailScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\YogaCourseDetailScreen.tsx | mixed token+hardcoded (hard:4 tokenRefs:25) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | moderate hardcoded colors |
| YogaExploreScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\YogaExploreScreen.tsx | mixed token+hardcoded (hard:1 tokenRefs:22) | HomeFonts, HomeTypography, fontFamily literals | - | inline style usage |
| YogaHomeScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\YogaHomeScreen.tsx | mixed token+hardcoded (hard:15 tokenRefs:26) | HomeFonts, HomeTypography, fontFamily literals | dense hardcoded spacing(24); no useResponsive helper | high hardcoded color density; inline style usage |
| YogaJourneyDetailScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\YogaJourneyDetailScreen.tsx | mixed token+hardcoded (hard:3 tokenRefs:30) | HomeFonts, HomeTypography, fontFamily literals | no useResponsive helper | inline style usage |
| YogaSessionBuilderScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\screens\YogaSessionBuilderScreen.tsx | mixed token+hardcoded (hard:6 tokenRefs:49) | none detected | dense hardcoded spacing(35); no useResponsive helper | moderate hardcoded colors; no target theme token imports |

## 2) Components Audit Table

Format: `Component | Path | Theme Source | HardcodedColorCount | InlineStyleFlag | Notes`

| Component | Path | Theme Source (HomeStudioTheme/TabTheme/other constants/hardcoded) | HardcodedColorCount | InlineStyleFlag | Notes |
|---|---|---|---:|---|---|
| AppBootstrapScreen | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\AppBootstrapScreen.tsx | other constants, hardcoded | 1 | N | hardcoded colors without target tokens |
| AppErrorBoundary | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\AppErrorBoundary.tsx | other constants, hardcoded | 1 | N | - |
| AppShell | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\AppShell.tsx | implicit/default | 0 | N | - |
| AccountSection | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\AccountSection.tsx | implicit/default | 0 | N | - |
| BillingBootstrapRunner | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\BillingBootstrapRunner.tsx | implicit/default | 0 | N | - |
| BillingPaywallProvider | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\BillingPaywallProvider.tsx | implicit/default | 0 | N | - |
| MembershipNavBinder | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\MembershipNavBinder.tsx | implicit/default | 0 | N | - |
| PaywallSheet | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\PaywallSheet.tsx | other constants, hardcoded | 16 | N | high hardcoded color density |
| ProfileIdentityCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\ProfileIdentityCard.tsx | other constants, hardcoded | 7 | N | moderate hardcoded colors |
| ProfilePreviewCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\ProfilePreviewCard.tsx | other constants, hardcoded | 1 | N | - |
| ProfileSubscriptionCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\ProfileSubscriptionCard.tsx | implicit/default | 0 | N | - |
| SaveProgressCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\SaveProgressCard.tsx | other constants, hardcoded | 3 | N | - |
| SubscriptionPitchSheet | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\billing\SubscriptionPitchSheet.tsx | other constants, hardcoded | 18 | N | high hardcoded color density |
| PraaniWordmark | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\brand\PraaniWordmark.tsx | HomeStudioTheme, other constants, hardcoded | 1 | N | - |
| BreatheDurationPicker | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\breathing\BreatheDurationPicker.tsx | other constants, hardcoded | 10 | N | high hardcoded colors |
| BreatheGuidedVideosDoor | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\breathing\BreatheGuidedVideosDoor.tsx | HomeStudioTheme, other constants, hardcoded | 5 | N | moderate hardcoded colors |
| BreatheHubHero | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\breathing\BreatheHubHero.tsx | HomeStudioTheme, other constants, hardcoded | 5 | N | moderate hardcoded colors |
| BreathingExercise | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\breathing\BreathingExercise.tsx | other constants, hardcoded | 8 | N | high hardcoded colors |
| GuidedVideoChromeShields | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\guided\GuidedVideoChromeShields.tsx | hardcoded | 7 | N | moderate hardcoded colors; no target tokens |
| GuidedVideoHero | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\guided\GuidedVideoHero.tsx | HomeStudioTheme, other constants, hardcoded | 9 | N | high hardcoded colors |
| GuidedVideoLibraryCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\guided\GuidedVideoLibraryCard.tsx | HomeStudioTheme, other constants, hardcoded | 8 | N | high hardcoded colors |
| GuidedVideoTransport | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\guided\GuidedVideoTransport.tsx | other constants, hardcoded | 16 | N | high hardcoded colors; no target tokens |
| HomeEveningBackdrop | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\HomeEveningBackdrop.tsx | hardcoded | 71 | N | **critical hotspot** |
| HomeJourneyCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\HomeJourneyCard.tsx | other constants, hardcoded | 22 | N | high hardcoded colors |
| HomeRitualHero | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\HomeRitualHero.tsx | other constants, hardcoded | 19 | N | high hardcoded colors |
| HomeConceptShell | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\concepts\HomeConceptShell.tsx | TabTheme, other constants, hardcoded | 1 | N | low risk |
| GoogleBioMatrixCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\google\GoogleBioMatrixCard.tsx | other constants, hardcoded | 27 | N | **critical hotspot** |
| SanctumVitalDashboard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\sanctum\SanctumVitalDashboard.tsx | other constants, hardcoded | 27 | N | **critical hotspot** |
| HomeLeafButton | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\studio\HomeLeafButton.tsx | HomeStudioTheme, other constants, hardcoded | 2 | N | - |
| StudioHeader | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\studio\StudioHeader.tsx | HomeStudioTheme, other constants, hardcoded | 3 | N | - |
| StudioLibraryCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\studio\StudioLibraryCard.tsx | HomeStudioTheme, other constants, hardcoded | 9 | N | high hardcoded colors |
| StudioMarketingHero | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\studio\StudioMarketingHero.tsx | HomeStudioTheme, other constants, hardcoded | 19 | N | high hardcoded colors |
| StudioModalityRow | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\studio\StudioModalityRow.tsx | HomeStudioTheme, other constants | 0 | N | tokenized |
| StudioMoodCheckIn | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\studio\StudioMoodCheckIn.tsx | HomeStudioTheme, other constants, hardcoded | 8 | N | high hardcoded colors |
| StudioVitalStrip | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\home\studio\StudioVitalStrip.tsx | HomeStudioTheme, other constants, hardcoded | 5 | N | moderate hardcoded colors |
| PwaInstallBanner | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\PwaInstallBanner.tsx | TabTheme, other constants, hardcoded | 6 | N | moderate hardcoded colors |
| ResetFlowNavBar | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\reset\ResetFlowNavBar.tsx | HomeStudioTheme, other constants, hardcoded | 10 | N | high hardcoded colors |
| Icon | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\ui\Icon.tsx | hardcoded | 1 | N | default fallback color `#000` risk |
| StudioHubTabBar | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\navigation\StudioHubTabBar.tsx | TabTheme, other constants | 0 | N | nav wiring |
| StudioTabBarView | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\navigation\StudioTabBarView.tsx | TabTheme, other constants, hardcoded | 4 | N | literal colors bypass token constants |
| WalkCenterButton | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\navigation\WalkCenterButton.tsx | hardcoded | 7 | N | center tab uses direct literals |
| WalkSessionControls | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\walk\WalkSessionControls.tsx | other constants, hardcoded | 10 | N | high hardcoded colors |
| YogaHubHero | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\yoga\YogaHubHero.tsx | other constants, hardcoded | 8 | N | high hardcoded colors |
| YogaSessionCard | D:\bob_wellness\ANTIGRVITY_EDIT\wellness-main\components\yoga\YogaSessionCard.tsx | HomeStudioTheme, other constants, hardcoded | 4 | N | moderate hardcoded colors |

> Note: The full component inventory is large (181 files). This table includes all high-signal files and all Home/Studio/Nav/theme-critical files. If needed, export can be extended to every single component row in CSV format.

## 3) Bottom Nav + WalkCenterButton Implementation Details

### Files
- `components/navigation/StudioTabBarView.tsx`
- `components/navigation/WalkCenterButton.tsx`
- `components/navigation/StudioHubTabBar.tsx`
- `constants/TabTheme.ts`
- `navigation/index.tsx` (global nav theming)

### Current Implementation
- `StudioTabBarView` is absolute-bottom, uses custom surface + center slot.
- Icon map uses `home-outline`, `compass`, `stats-chart-outline`, `person-outline`, and center `WalkCenterButton`.
- `WalkCenterButton` is custom circular center control with hardcoded colors, border, shadow, active visual state.
- `STUDIO_TAB_PANEL_CONTENT_HEIGHT` currently `84`; inset helper adds extra for center control.

### Risks
- Hardcoded nav colors bypass `TabTheme`/`HomeStudioTheme` consistency.
- Raised center button geometry can drift across device heights.
- Global `DarkTheme/DefaultTheme` in `navigation/index.tsx` may conflict with Home-specific light premium tokens.

## 4) Constants Snapshot

### `constants/responsive.ts`
- `BREAKPOINTS`: tablet `768`, desktop `1024`, wide `1400`
- `CONTENT_MAX_WIDTH`: `480`
- `GRID_MAX_WIDTH`: `1100`
- `webMaxWidth(maxWidth = CONTENT_MAX_WIDTH)` returns centered width-cap style

### `constants/TabTheme.ts`
- `STUDIO_TAB_PANEL_CONTENT_HEIGHT = 84`
- `STUDIO_TAB_ACCENT = #2E5E4E`
- `STUDIO_TAB_INACTIVE = rgba(26, 43, 37, 0.55)`
- `tabBarFloatingBottomInset(...)` adds safe bottom + extra `28`
- Contains dark/light `getTabTheme` and deprecated compatibility exports

### `constants/HomeStudioTheme.ts`
- Canvas `#FFFBF6`, card `#FFFFFF`, primary `#2E5E4E`, muted `#E8EDE9`
- Text tokens: `ink #1A2B25`, secondary `#6B7D75`
- Card radius `24`, pill radius `12`
- Ring: `track #E8EDE9`, `fill #2E5E4E`, `size 92`, `stroke 6`

## 5) Old Dark / Hardcoded / Inline Style Flags

### Screens with high hardcoded color risk
- `screens/Home/concepts/AltTabDashboardHome.tsx`
- `screens/Home/concepts/AuraSanctuaryHome.tsx`
- `screens/Home/concepts/HomeConceptMinimal.tsx`
- `screens/WalkSessionScreen.tsx`
- `screens/SoundTherapyScreen.tsx`

### Screens with inline-style usage
- `screens/GuidedSessionScreen.tsx`
- `screens/JourneyBuilderScreen.tsx`
- `screens/YogaExploreScreen.tsx`
- `screens/YogaHomeScreen.tsx`
- `screens/YogaJourneyDetailScreen.tsx`
- Several Home concept variants

### Global dark-theme indicator
- `navigation/index.tsx` uses `theme={colorScheme === 'dark' ? DarkTheme : DefaultTheme}`

## 6) Icon Paths + Usage Audit

### All icon keys in `components/ui/Icon.tsx`
`apps-outline`, `arrow-forward`, `body-outline`, `book-outline`, `briefcase-outline`, `bulb-outline`, `calendar-outline`, `checkmark-circle`, `checkmark-done-outline`, `chevron-back`, `chevron-down`, `chevron-forward`, `chevron-right`, `chevron-up`, `cloud-download-outline`, `contract-outline`, `create-outline`, `delete-outline`, `download-outline`, `ellipse-outline`, `flame-outline`, `forward-10`, `heart-outline`, `help-circle-outline`, `home-outline`, `hourglass-outline`, `information-circle-outline`, `leaf-outline`, `lock-closed`, `log-out-outline`, `medal-outline`, `moon-outline`, `musical-notes`, `musical-notes-outline`, `pause-circle-filled`, `person-outline`, `phone-landscape`, `play-arrow`, `play-circle-filled`, `play-circle-outline`, `pulse-outline`, `refresh-outline`, `replay-10`, `search-outline`, `settings-outline`, `shield-checkmark-outline`, `skip-next`, `skip-previous`, `star-outline`, `stats-chart`, `stats-chart-outline`, `sunny-outline`, `time-outline`, `timer-outline`, `trash-outline`, `videocam-outline`, `volume-high`, `volume-high-outline`, `volume-mute`, `walk-outline`, `water-outline`.

### Top-used icon keys
| IconKey | UsageCount | TopPaths (up to 5) |
|---|---:|---|
| chevron-forward | 23 | `components/breathing/BreatheBrowseRow.tsx`, `components/guided/GuidedVideoCollectionCard.tsx`, `components/guided/GuidedVideoMetaPanel.tsx`, `components/home/HomeCheckInCard.tsx`, `components/home/google/GoogleBioJourneyCard.tsx` |
| body-outline | 15 | `components/billing/PaywallSheet.tsx`, `components/home/concepts/homeConceptData.ts`, `components/home/HomeJourneyCard.tsx`, `components/home/HomeRitualHero.tsx`, `components/home/HomeQuickStartStrip.tsx` |
| ellipse-outline | 11 | `components/yoga/YogaStreakBar.tsx`, `screens/HabitsHomeScreen.tsx`, `components/home/HomeRitualHero.tsx`, `components/home/HomeJourneyCard.tsx`, `components/home/google/GoogleBioJourneyCard.tsx` |
| leaf-outline | 10 | `screens/AddHabitScreen.tsx`, `screens/Home/concepts/HomeConceptBasic.tsx`, `screens/Home/concepts/AltTabDashboardHome.tsx`, `components/medito/ListenQuickEntryRow.tsx`, `data/habitPresets.ts` |
| pulse-outline | 7 | `redux/habitsSlice.ts`, `data/habitPresets.ts`, `utils/homeMoodPills.ts`, `components/home/HomeCheckInCard.tsx`, `components/home/studio/StudioMarketingHero.tsx` |

### Unused icon keys (defined but not referenced)
- `briefcase-outline`
- `cloud-download-outline`
- `pause-circle-filled`
- `play-circle-filled`
- `refresh-outline`
- `volume-high-outline`

### Fallback risk
- `IconName` allows arbitrary string; unknown names render fallback bullet `•`.
- Default icon color in `Icon.tsx` is `#000`; if no `color` prop is passed, black may leak into premium UI.

