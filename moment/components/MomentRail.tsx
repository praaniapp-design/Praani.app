import React from 'react'
import { Platform, ScrollView, StyleSheet, View } from 'react-native'
import { Glyph, type GlyphName } from '../../components/home/v3/HomeGlyphs'
import { PressScale, Text } from '../../components/ds'
import Theme from '../../constants/theme'
import { useEntitlement } from '../../hooks/useEntitlement'
import { WORKDAY_MOMENTS } from '../content/moments'
import { canPlayReset } from '../logic/access'
import { LockGlyph } from './LockGlyph'

const C = Theme.color
const web = Platform.OS === 'web'

const GLYPH: Record<string, GlyphName> = {
  'before-meeting': 'clock',
  'between-meetings': 'swap',
  'after-meeting': 'calendar',
  'after-hard-call': 'call',
  'end-of-day': 'sunset',
  commute: 'home',
}

/**
 * "Right now at work": the person's situation, one tap to a one-minute reset. A horizontal, snapping
 * row of small cards on phones, a wrapped grid when there is room. A locked reset keeps its small lock.
 */
export function MomentRail({
  onOpen,
  wide = false,
}: {
  onOpen: (trackId: string) => void
  wide?: boolean
}) {
  const ent = useEntitlement()
  const cards = WORKDAY_MOMENTS.map((m) => {
    const locked = !canPlayReset(m.trackId, ent)
    return (
      <PressScale
        key={m.id}
        onPress={() => onOpen(m.trackId)}
        testID={`moment-${m.id}`}
        accessibilityLabel={locked ? `${m.label}, included with membership` : m.label}
        containerStyle={wide ? s.cellWide : undefined}
        style={[s.card, wide && s.cardFill, web ? (s.cardWeb as object) : null]}
      >
        <View style={s.top}>
          <View style={s.icon}>
            <Glyph name={GLYPH[m.id] ?? 'clock'} size={20} color={C.accent} />
          </View>
          {locked ? <LockGlyph size={13} color={C.textSecondary} /> : null}
        </View>
        <Text variant="caption" style={s.label} numberOfLines={2}>
          {m.label}
        </Text>
      </PressScale>
    )
  })
  return (
    <View testID="workday-moments">
      <View style={s.head}>
        <Text variant="heading" accessibilityRole="header" style={s.h}>
          Right now at work
        </Text>
        <Text variant="caption" tone="secondary">
          Pick the moment. A one-minute reset starts.
        </Text>
      </View>
      {wide ? (
        <View style={s.grid}>{cards}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.rail}
          style={s.bleed}
          decelerationRate="fast"
          snapToInterval={SNAP}
          snapToAlignment="start"
        >
          {cards}
        </ScrollView>
      )}
    </View>
  )
}

const CARD_W = 140
const GAP = 10
const SNAP = CARD_W + GAP

const s = StyleSheet.create({
  head: { marginBottom: 12 },
  h: { fontSize: 22, lineHeight: 28, marginBottom: 2 },
  bleed: { marginHorizontal: -24 },
  rail: { paddingHorizontal: 24, gap: GAP },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  cellWide: { flexGrow: 1, flexBasis: 120 },
  card: {
    width: CARD_W,
    minHeight: 104,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.16)',
    backgroundColor: C.surface,
    padding: 14,
    justifyContent: 'space-between',
  },
  cardFill: { width: '100%' },
  cardWeb: {
    backgroundImage:
      'radial-gradient(110% 80% at 0% 0%, rgba(143,209,168,0.18) 0%, rgba(143,209,168,0.03) 50%, rgba(20,35,29,0) 75%), linear-gradient(170deg,#1B2E26 0%,#14231D 75%)',
    boxShadow: '0 10px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.06)',
  } as object,
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(143,209,168,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { marginTop: 14, fontFamily: Theme.fonts.textSemiBold, color: C.textPrimary },
})
