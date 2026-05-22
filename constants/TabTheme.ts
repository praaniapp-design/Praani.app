import { Platform } from 'react-native'
import { HomeFonts } from './HomeTypography'

export const TabTheme = {
  activeTint: '#5B4FCF',
  inactiveTint: '#8A97A8',
  background: '#FFFFFF',
  borderTop: 'rgba(21, 34, 56, 0.08)',
  labelStyle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.25,
    marginTop: -2,
  },
  barStyle: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(21, 34, 56, 0.08)',
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 22 : 10,
    height: Platform.OS === 'ios' ? 88 : 68,
    elevation: 0,
    ...Platform.select({
      ios: {
        shadowColor: '#152238',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.06,
        shadowRadius: 12,
      },
      web: {
        boxShadow: '0 -4px 20px rgba(21, 34, 56, 0.08)',
      },
      default: {},
    }),
  },
} as const
