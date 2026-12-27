import { Platform, StyleSheet } from 'react-native'

export const GOLD = '#E9C98B'
export const INK = '#F3EFE6'
export const MUTED = 'rgba(243,239,230,.72)'
export const HERO_IMG = require('../../../assets/images/promo/earbuds-hero.webp')

export const ps = StyleSheet.create({
  eyebrow: {
    color: GOLD,
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  headline: { color: INK, fontFamily: 'Fraunces_400Regular', fontSize: 24, lineHeight: 30 },
  body: { color: MUTED, fontFamily: 'Inter_400Regular', fontSize: 14, lineHeight: 20 },
  cta: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: GOLD,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage: 'linear-gradient(135deg,#F2DBA8 0%,#E9C98B 55%,#C9A563 100%)',
        } as object)
      : {}),
  },
  ctaT: { color: '#14261F', fontFamily: 'Inter_700Bold', fontSize: 14, letterSpacing: 0.2 },
  card: {
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#0F1C17',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.38)',
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 8px 24px rgba(16,48,36,.14), inset 0 1px 0 rgba(255,255,255,.06)',
        } as object)
      : {}),
  },
})
