import { ColorSchemeName, Platform } from 'react-native'
import Colors from './Colors'
import { HomeFonts } from './HomeTypography'
import { HomeStudioTheme, PraaniTheme } from './HomeStudioTheme'

function barShadow(scheme: ColorSchemeName) {
  const shadowColor = PraaniTheme.ink
  return Platform.select({
    ios: {
      shadowColor,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: scheme === 'dark' ? 0.2 : 0.06,
      shadowRadius: 12,
    },
    web: {
      boxShadow: `0 -4px 20px ${PraaniTheme.shadow}`,
    },
    default: {},
  })
}

export function getTabTheme(colorScheme: ColorSchemeName) {
  const scheme = colorScheme === 'dark' ? 'dark' : 'light'
  const palette = Colors[scheme]
  const bg = palette.navBarBackground
  const borderTop = PraaniTheme.border

  return {
    activeTint: TabThemeBase.activeTint,
    inactiveTint: TabThemeBase.inactiveTint,
    background: bg,
    borderTop,
    labelStyle: TabThemeBase.labelStyle,
    barStyle: {
      backgroundColor: bg,
      borderTopWidth: 1,
      borderTopColor: borderTop,
      paddingTop: 8,
      paddingBottom: Platform.OS === 'ios' ? 22 : 10,
      height: Platform.OS === 'ios' ? 88 : 68,
      elevation: 0,
      ...barShadow(scheme),
    },
  } as const
}

/** Static tints shared across schemes */
const TabThemeBase = {
  activeTint: PraaniTheme.primary,
  inactiveTint: PraaniTheme.sub,
  labelStyle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.25,
    marginTop: -2,
  },
} as const

/** @deprecated Use getTabTheme(colorScheme) for bar colors */
export const TabTheme = {
  ...TabThemeBase,
  background: PraaniTheme.card,
  borderTop: PraaniTheme.border,
  barStyle: getTabTheme('light').barStyle,
}

/** Studio edge panel — content row height (icon + label + indicator), excluding safe area. */
export const STUDIO_TAB_PANEL_CONTENT_HEIGHT = 84
/** Primary accent for the light studio tab bar. */
export const STUDIO_TAB_ACCENT = PraaniTheme.primary
export const STUDIO_TAB_INACTIVE = PraaniTheme.sub

/** Center Moment orb — Praani forest gradient (studio dock, not blue). */
export const MOMENT_TAB_ORB_COLORS = {
  gradient: HomeStudioTheme.playGradient,
  gradientMuted: [PraaniTheme.primaryLight, PraaniTheme.primary] as const,
} as const

/** @deprecated Use MOMENT_TAB_ORB_COLORS — center dock is Moment. */
export const WALK_TAB_ORB_COLORS = MOMENT_TAB_ORB_COLORS

/** @deprecated Prefer STUDIO_TAB_PANEL_CONTENT_HEIGHT */
export const EVENING_TAB_BAR_HEIGHT = STUDIO_TAB_PANEL_CONTENT_HEIGHT
/** @deprecated Floating dock removed — kept for call-site compatibility */
export const EVENING_TAB_FLOAT_MARGIN = 0
export const EVENING_TAB_HORIZONTAL_MARGIN = 0

export const eveningTabTheme = {
  activeTint: STUDIO_TAB_ACCENT,
  inactiveTint: STUDIO_TAB_INACTIVE,
  background: PraaniTheme.card,
  borderColor: PraaniTheme.border,
  labelStyle: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    fontWeight: '600' as const,
    letterSpacing: 0.2,
    marginTop: 0,
  },
}

/**
 * Scroll padding so content clears the edge-docked studio tab panel.
 * Safe-area bottom is included by callers via insets.
 */
export function tabBarFloatingBottomInset(insets: { bottom: number }, extra = 0): number {
  const safeBottom = Math.max(insets.bottom, 10)
  // Small clearance above the raised center Moment button.
  return STUDIO_TAB_PANEL_CONTENT_HEIGHT + safeBottom + 12 + extra
}

/** Hidden — custom StudioBottomPanel owns the chrome. */
export function eveningTabBarStyle(_bottomInset: number) {
  return {
    display: 'none' as const,
    height: 0,
    position: 'absolute' as const,
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    elevation: 0,
  }
}
