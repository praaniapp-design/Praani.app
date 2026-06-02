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
