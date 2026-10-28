import React from 'react'
import { richCard } from './richCard'
import { StyleSheet, View } from 'react-native'
import Theme from '../../../constants/theme'
import { PressScale, Text } from '../../ds'
import { Glyph } from './HomeGlyphs'

const C = Theme.color

/** The 7-day course as one calm card: title, one line, and one dot per day. */
export function ProgramCard({
  eyebrow,
  title,
  sub,
  total,
  done,
  onPress,
}: {
  eyebrow: string
  title: string
  sub: string
  total: number
  done: number
  onPress: () => void
}) {
  return (
    <PressScale
      onPress={onPress}
      testID="home-course"
      accessibilityLabel={`${title}. ${sub}`}
      style={[s.card, richCard]}
    >
      <View style={{ flex: 1 }}>
        <Text variant="eyebrow" tone="secondary">
          {eyebrow}
        </Text>
        <Text variant="heading" style={s.title} numberOfLines={2}>
          {title}
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1} style={s.sub}>
          {sub}
        </Text>
        <View style={s.dots} accessibilityElementsHidden importantForAccessibility="no">
          {Array.from({ length: total }, (_, i) => (
            <View key={i} style={[s.dot, i < done && s.dotDone]} />
          ))}
        </View>
      </View>
      <Glyph name="chevron" size={20} color={C.textSecondary} />
    </PressScale>
  )
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.hairline,
    backgroundColor: C.surface,
  },
  title: { marginTop: 6, fontSize: 19, lineHeight: 25 },
  sub: { marginTop: 2 },
  dots: { flexDirection: 'row', gap: 6, marginTop: 14 },
  dot: { flex: 1, maxWidth: 34, height: 4, borderRadius: 2, backgroundColor: C.chip },
  dotDone: { backgroundColor: C.accent },
})
