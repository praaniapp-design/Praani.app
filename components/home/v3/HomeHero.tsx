import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Animated, Platform, StyleSheet, useWindowDimensions, View, Image } from 'react-native'
import Theme from '../../../constants/theme'
import { Button, PressScale, Text, useBreath } from '../../ds'
import { Glyph, HeroRings, type TimeGlyph } from './HomeGlyphs'

const C = Theme.color
const web = Platform.OS === 'web'

/**
 * Home hero: the one thing to do right now. Time-of-day chip, the pick, why, a single mint Begin,
 * and the "What's on your mind?" 3-tap flow folded into the same card as its quiet second door.
 */
export function HomeHero({
  chip,
  glyph,
  title,
  because,
  cta,
  meta,
  onBegin,
  beginLabel,
  titleTestID = 'home-reset-hero',
  beginTestID = 'home-begin',
  onMind,
  proof,
  art,
}: {
  chip: string
  glyph: TimeGlyph
  title: string
  because: string
  cta: string
  meta?: string
  onBegin: () => void
  beginLabel: string
  titleTestID?: string
  beginTestID?: string
  onMind: () => void
  proof?: string
  art?: number
}) {
  const breath = useBreath()
  const wide = useWindowDimensions().width >= 768
  return (
    <View style={[s.card, web ? (s.cardWeb as object) : null]} testID="home-hero">
      {art ? (
        <View pointerEvents="none" style={s.photo}>
          <Image source={art} style={s.photoImg} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(20,35,29,0.2)', 'rgba(20,35,29,0.7)', C.surface]}
            locations={[0, 0.55, 1]}
            style={s.photoImg}
          />
        </View>
      ) : null}
      <Animated.View pointerEvents="none" style={[s.art, breath.halo]}>
        <HeroRings size={230} />
      </Animated.View>
      <View style={s.body}>
        <View style={s.chip}>
          <Glyph name={glyph} size={16} color={C.accent} />
          <Text variant="eyebrow" tone="accent">
            {chip}
          </Text>
        </View>
        <Text variant="display" style={s.title} testID={titleTestID}>
          {title}
        </Text>
        <Text variant="body" tone="secondary" style={s.because}>
          {because}
        </Text>
        <Button
          label={cta}
          meta={meta}
          play
          onPress={onBegin}
          accessibilityLabel={beginLabel}
          testID={beginTestID}
          style={wide ? { ...s.begin, ...s.beginWide } : s.begin}
        />
        {proof ? (
          <Text variant="caption" tone="secondary" style={s.proof}>
            {proof}
          </Text>
        ) : null}
      </View>
      <View style={s.rule} />
      <PressScale
        onPress={onMind}
        testID="home-mind"
        accessibilityLabel="What's on your mind? Three taps to the right reset"
        style={s.mind}
      >
        <View style={s.mindIcon}>
          <Glyph name="spark" size={20} color={C.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text variant="heading" style={s.mindTitle}>
            What's on your mind?
          </Text>
          <Text variant="caption" tone="secondary">
            Three taps to the right reset
          </Text>
        </View>
        <Glyph name="chevron" size={20} color={C.textSecondary} />
      </PressScale>
    </View>
  )
}

const s = StyleSheet.create({
  card: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.2)',
    backgroundColor: C.surface,
    overflow: 'hidden',
  },
  cardWeb: {
    backgroundImage: `linear-gradient(155deg, ${C.elevated} 0%, ${C.surface} 52%, ${C.bgAlt} 100%)`,
    boxShadow: '0 18px 48px rgba(5,10,8,.45), inset 0 1px 0 rgba(238,243,238,.07)',
  } as object,
  art: { position: 'absolute', top: -70, right: -70 },
  photo: { position: 'absolute', top: 0, left: 0, right: 0, height: 260 },
  photoImg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.85 },
  body: { paddingHorizontal: 22, paddingTop: 20, paddingBottom: 20 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: C.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.22)',
  },
  title: { marginTop: 18, fontSize: 31, lineHeight: 37 },
  because: { marginTop: 10 },
  begin: { marginTop: 22 },
  beginWide: { alignSelf: 'flex-start', minWidth: 300 },
  proof: { marginTop: 14, textAlign: 'center' },
  rule: { height: 1, backgroundColor: C.hairline, marginHorizontal: 22 },
  mind: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 22,
    paddingVertical: 16,
    minHeight: 68,
  },
  mindIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mindTitle: { fontSize: 17, lineHeight: 22 },
})
