/** Soft after-session install nudge for non-installed phone users. Evergreen Night. */
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { ProductCopy } from '../../constants/ProductCopy'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { PwaAppIcon } from './PwaAppIcon'

const GOLD = '#E9C98B'
const INK = '#F3EFE6'

export function InstallAfterSessionCard({ style }: { style?: object }): React.ReactElement | null {
  const { showHomeInstallCard, dismiss, requestInstall, isIosDevice } = usePwaInstall()
  if (Platform.OS !== 'web' || !showHomeInstallCard) return null
  const I = ProductCopy.install
  const cta = isIosDevice ? I.addToHomeScreenCta : I.installApp
  return (
    <View style={[s.card, style]} testID="install-after-session">
      <View style={s.icon}>
        <PwaAppIcon size={48} />
      </View>
      <Pressable
        onPress={() => void dismiss()}
        style={s.close}
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        hitSlop={10}
        testID="install-after-session-dismiss"
      >
        <Text style={s.closeT}>✕</Text>
      </Pressable>
      <View style={s.copy}>
        <Text style={s.eyebrow}>Keep going</Text>
        <Text style={s.h}>Keep Praani one tap away</Text>
        <Text style={s.b}>{I.homeSubtitle}</Text>
        <Pressable
          onPress={() => void requestInstall()}
          style={s.cta}
          accessibilityRole="button"
          testID="install-after-session-cta"
        >
          <Text style={s.ctaT}>{cta}</Text>
        </Pressable>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    flexDirection: 'row',
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#0F1C17',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.38)',
    ...(Platform.OS === 'web'
      ? ({
          boxShadow: '0 22px 50px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.06)',
        } as object)
      : {}),
  },
  icon: {
    width: 92,
    height: 92,
    borderRadius: 18,
    marginLeft: 14,
    marginTop: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(243,239,230,.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.28)',
  },
  close: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(243,239,230,.08)',
    zIndex: 2,
  },
  closeT: { color: INK, fontSize: 12 },
  copy: { flex: 1, padding: 14, paddingRight: 34, alignItems: 'flex-start' },
  eyebrow: {
    color: GOLD,
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  h: { color: INK, fontFamily: 'Fraunces_400Regular', fontSize: 17, lineHeight: 22, marginTop: 4 },
  b: {
    color: 'rgba(243,239,230,.72)',
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
  },
  cta: {
    marginTop: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: GOLD,
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage: 'linear-gradient(135deg,#F2DBA8 0%,#E9C98B 55%,#C9A563 100%)',
        } as object)
      : {}),
  },
  ctaT: { color: '#14261F', fontFamily: 'Inter_700Bold', fontSize: 13.5 },
})
