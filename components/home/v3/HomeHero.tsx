import React from 'react'
import { Image, Platform, StyleSheet, useWindowDimensions, View } from 'react-native'
import Theme from '../../../constants/theme'
import { Button, PressScale, Text } from '../../ds'
import { Glyph, type TimeGlyph } from './HomeGlyphs'

const C = Theme.color
const web = Platform.OS === 'web'

/**
 * Home hero: the one thing to do right now. Time-of-day chip, the pick, why, a single green Begin,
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
  const wide = useWindowDimensions().width >= 768
  return (
    <View style={[s.card, web ? (s.cardWeb as object) : null]} testID="home-hero">
      <View style={wide ? s.split : null}>
        {art ? (
          <Image
            source={art}
            style={wide ? s.photoWide : s.photo}
            resizeMode="cover"
            accessible={false}
          />
        ) : null}
        <View style={[s.body, wide && s.bodyWide]}>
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
    borderColor: C.hairline,
    backgroundColor: C.surface,
    overflow: 'hidden',
  },
  cardWeb: { boxShadow: '0 1px 2px rgba(16,48,36,.05), 0 10px 30px rgba(16,48,36,.07)' } as object,
  photo: { width: '100%', height: 188 },
  split: { flexDirection: 'row-reverse' },
  photoWide: { width: '50%', height: 340 },
  bodyWide: { flex: 1, justifyContent: 'center', paddingHorizontal: 32 },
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
  },
  title: { marginTop: 18, fontSize: 31, lineHeight: 37 },
  because: { marginTop: 10 },
  begin: { marginTop: 22 },
  beginWide: { alignSelf: 'flex-start', minWidth: 240 },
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
