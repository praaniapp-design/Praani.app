/** First-visit spotlight for non-members. Max once every 3 days; never for members. */
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Image, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { PROMO_COPY } from '../../../hooks/useEarbudsPromo'
import { GOLD, HERO_IMG, INK, ps } from './promoStyles'

export function EarbudsSpotlight({
  visible,
  onClose,
  onJoin,
}: {
  visible: boolean
  onClose: () => void
  onJoin: () => void
}): React.ReactElement {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable
        style={s.scrim}
        onPress={onClose}
        accessibilityLabel="Close"
        testID="earbuds-spotlight-scrim"
      >
        <Pressable style={[ps.card, s.sheet]} onPress={() => {}} testID="earbuds-spotlight">
          <View style={s.imgWrap}>
            <Image
              source={HERO_IMG}
              style={s.img}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
            <LinearGradient
              colors={['rgba(15,28,23,0)', 'rgba(15,28,23,1)']}
              style={s.fade}
              pointerEvents="none"
            />
          </View>
          <Pressable
            onPress={onClose}
            style={s.close}
            accessibilityRole="button"
            accessibilityLabel="Close"
            testID="earbuds-spotlight-close"
            hitSlop={10}
          >
            <Text style={s.closeT}>✕</Text>
          </Pressable>
          <View style={s.copy}>
            <Text style={ps.eyebrow}>Welcome gift</Text>
            <Text style={[ps.headline, s.h]} accessibilityRole="header">
              Your Praani earbuds are waiting
            </Text>
            <Text style={[ps.body, s.b]}>
              {PROMO_COPY.includedLine}, together with every guided reset, course and practice.
            </Text>
            <View style={s.rows}>
              {[PROMO_COPY.priceLine, PROMO_COPY.calmLine, 'Delivered to your desk or home'].map(
                (t) => (
                  <View key={t} style={s.row}>
                    <View style={s.dot} />
                    <Text style={s.rowT}>{t}</Text>
                  </View>
                )
              )}
            </View>
            <Pressable
              onPress={onJoin}
              style={[ps.cta, s.cta]}
              accessibilityRole="button"
              testID="earbuds-spotlight-cta"
            >
              <Text style={[ps.ctaT, { textAlign: 'center' }]}>Get my earbuds</Text>
            </Pressable>
            <Pressable onPress={onClose} style={s.later} accessibilityRole="button">
              <Text style={s.laterT}>Maybe later</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

const s = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: 'rgba(5,10,8,.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(6px)' } as object) : {}),
  },
  sheet: { width: '100%', maxWidth: 420 },
  imgWrap: { width: '100%', aspectRatio: 4 / 3 },
  img: { width: '100%', height: '100%' },
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '45%' },
  close: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,20,17,.6)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(243,239,230,.3)',
  },
  closeT: { color: INK, fontSize: 15 },
  copy: { paddingHorizontal: 22, paddingBottom: 18, marginTop: -28 },
  h: { fontSize: 28, lineHeight: 34, marginTop: 8 },
  b: { marginTop: 10 },
  rows: { marginTop: 14, gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: GOLD },
  rowT: { color: INK, fontFamily: 'Inter_500Medium', fontSize: 13.5, flex: 1 },
  cta: { alignSelf: 'stretch', marginTop: 20, paddingVertical: 15 },
  later: { alignSelf: 'center', paddingVertical: 12, marginTop: 4 },
  laterT: { color: 'rgba(243,239,230,.6)', fontFamily: 'Inter_500Medium', fontSize: 13 },
})
