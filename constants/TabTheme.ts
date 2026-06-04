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
  activeTint: '#5B4FCF',
  inactiveTint: '#8A97A8',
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

/** Floating evening pill — matches Home evening UI (setup_.md). */
export const EVENING_TAB_BAR_HEIGHT = 68
export const EVENING_TAB_FLOAT_MARGIN = 20
export const EVENING_TAB_HORIZONTAL_MARGIN = 20

const eveningBarShadow = Platform.select({
  ios: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.55,
    shadowRadius: 20,
  },
  android: { elevation: 16 },
  web: {
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
  },
  default: {},
})

export const eveningTabTheme = {
  activeTint: '#5CE1E6',
  inactiveTint: '#6B7280',
  background: 'rgba(15, 16, 32, 0.82)',
  borderColor: 'rgba(255, 255, 255, 0.08)',
  labelStyle: {
    fontFamily: HomeFonts.medium,
    fontSize: 10,
    fontWeight: '500' as const,
    letterSpacing: 0.2,
    marginTop: 0,
  },
}

/** Scroll padding so content clears the floating tab pill. */
export function tabBarFloatingBottomInset(insets: { bottom: number }, extra = 0): number {
  const safeBottom = Math.max(insets.bottom, EVENING_TAB_FLOAT_MARGIN)
  return safeBottom + EVENING_TAB_BAR_HEIGHT + EVENING_TAB_FLOAT_MARGIN + extra
}

export function eveningTabBarStyle(bottomInset: number) {
  return {
    position: 'absolute' as const,
    left: EVENING_TAB_HORIZONTAL_MARGIN,
    right: EVENING_TAB_HORIZONTAL_MARGIN,
    bottom: bottomInset,
    height: EVENING_TAB_BAR_HEIGHT,
    borderRadius: 34,
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: eveningTabTheme.borderColor,
    backgroundColor: 'transparent',
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 16,
    elevation: 0,
    ...eveningBarShadow,
  }
}
