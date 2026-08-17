import { ColorSchemeName, Platform } from 'react-native'
import Colors from './Colors'
import { HomeFonts } from './HomeTypography'
import YogaTheme from './YogaTheme'

function barShadow(scheme: ColorSchemeName) {
  const shadowColor = scheme === 'dark' ? '#000000' : YogaTheme.text
  return Platform.select({
    ios: {
      shadowColor,
      shadowOffset: { width: 0, height: -4 },
      shadowOpacity: scheme === 'dark' ? 0.2 : 0.06,
      shadowRadius: 12,
    },
    web: {
      boxShadow:
        scheme === 'dark'
          ? '0 -4px 20px rgba(0, 0, 0, 0.35)'
          : '0 -4px 20px rgba(21, 34, 56, 0.08)',
    },
    default: {},
  })
}

export function getTabTheme(colorScheme: ColorSchemeName) {
  const scheme = colorScheme === 'dark' ? 'dark' : 'light'
  const palette = Colors[scheme]
  const bg = palette.navBarBackground
  const borderTop = scheme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(21, 34, 56, 0.08)'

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
  activeTint: '#4ADE80',
  inactiveTint: 'rgba(251, 246, 236, 0.46)',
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
  background: '#FFFFFF',
  borderTop: 'rgba(21, 34, 56, 0.08)',
  barStyle: getTabTheme('light').barStyle,
}

/** Studio edge panel — content row height (icon + label + indicator), excluding safe area. */
export const STUDIO_TAB_PANEL_CONTENT_HEIGHT = 64
/** Bright leaf green — pops on the dark forest bar without cyan. */
export const STUDIO_TAB_ACCENT = '#4ADE80'
export const STUDIO_TAB_INACTIVE = 'rgba(251, 246, 236, 0.46)'

/** @deprecated Prefer STUDIO_TAB_PANEL_CONTENT_HEIGHT */
export const EVENING_TAB_BAR_HEIGHT = STUDIO_TAB_PANEL_CONTENT_HEIGHT
/** @deprecated Floating dock removed — kept for call-site compatibility */
export const EVENING_TAB_FLOAT_MARGIN = 0
export const EVENING_TAB_HORIZONTAL_MARGIN = 0

export const eveningTabTheme = {
  activeTint: STUDIO_TAB_ACCENT,
  inactiveTint: STUDIO_TAB_INACTIVE,
  background: 'rgba(11, 20, 18, 0.94)',
  borderColor: 'rgba(255, 255, 255, 0.12)',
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
  // Extra headroom for the raised center Walk FAB
  return STUDIO_TAB_PANEL_CONTENT_HEIGHT + safeBottom + 28 + extra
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
