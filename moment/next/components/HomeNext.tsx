/**
 * Home additions for the next phase: the Moment Button (the app's promise in one tap), the shift-aware
 * Day Bookend card, the due Desk move, and "For your workday" tools. Evergreen Night tokens only.
 */
import React, { useEffect, useRef } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Animated, Easing, Image, Platform, ScrollView, StyleSheet, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { PressScale, Text, prefersReducedMotion } from '../../../components/ds'
import Theme from '../../../constants/theme'
import type { DeskMove } from '../content/desk'
import { STRETCH_HOME_ENABLED } from '../../../constants/stretchGate'

const C = Theme.color
const mbWeb = {
  backgroundImage: 'linear-gradient(135deg,#9EDDB5 0%,#8FD1A8 45%,#6FB48C 100%)',
  boxShadow: '0 14px 40px rgba(143,209,168,.22), inset 0 1px 0 rgba(255,255,255,.4)',
} as object

export function MomentButton({ onPress }: { onPress: () => void }) {
  const pulse = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (prefersReducedMotion()) return
    const l = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
          isInteraction: false,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
          isInteraction: false,
        }),
      ])
    )
    l.start()
    return () => l.stop()
  }, [pulse])
  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] })
  const ringOp = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] })
  return (
    <PressScale
      onPress={onPress}
      accessibilityLabel="I need a minute now. Plays a calm reset in two taps, even offline."
      testID="home-moment-button"
      style={[s.mb, Platform.OS === 'web' ? mbWeb : null]}
    >
      <View style={s.mbOrbWrap}>
        <Animated.View style={[s.mbRing, { opacity: ringOp, transform: [{ scale: ringScale }] }]} />
        <View style={s.mbOrb}>
          <Svg width={22} height={22} viewBox="0 0 24 24">
            <Path d="M8 5.5v13l10.5-6.5z" fill={C.onAccent} />
          </Svg>
        </View>
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="heading" style={{ color: C.onAccent, fontSize: 21 }}>
          I need a minute
        </Text>
        <Text variant="caption" style={{ color: 'rgba(11,20,17,0.72)', marginTop: 2 }}>
          Tap, pick a feeling, it plays. Works offline.
        </Text>
      </View>
    </PressScale>
  )
}

export function BookendCard({
  kind,
  clock,
  onPress,
}: {
  kind: 'start' | 'close'
  clock: string
  onPress: () => void
}) {
  const start = kind === 'start'
  return (
    <PressScale
      onPress={onPress}
      accessibilityLabel={start ? 'Start my day, one minute' : 'Close my day, one minute'}
      testID={`home-bookend-${kind}`}
      style={s.book}
    >
      <Image source={start ? BK_MORNING : BK_DUSK} style={s.bookImg} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(20,35,29,0.92)', 'rgba(20,35,29,0.45)', 'rgba(20,35,29,0)']}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={s.bookImg}
      />
      <View style={s.bookIn}>
        <Svg width={44} height={44} viewBox="0 0 44 44">
          <Circle cx={22} cy={22} r={21} stroke={C.hairline} strokeWidth={1} fill="none" />
          {start ? (
            <Path
              d="M10 27h24M14 27a8 8 0 0 1 16 0M22 12v4M12.5 16.5l2.5 2.5M31.5 16.5l-2.5 2.5"
              stroke={C.warm}
              strokeWidth={1.6}
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <Path
              d="M27 13a9 9 0 1 0 4 15 7 7 0 0 1-4-15z"
              stroke={C.accent}
              strokeWidth={1.6}
              fill="none"
              strokeLinejoin="round"
            />
          )}
        </Svg>
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow" tone={start ? 'warm' : 'accent'}>
            {start ? `Your shift starts ${clock}` : `Your shift ends ${clock}`}
          </Text>
          <Text variant="heading" style={{ marginTop: 4 }}>
            {start ? 'Start my day' : 'Close my day'}
          </Text>
          <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
            {start ? 'One minute and one line for today' : 'One minute to leave work at work'}
          </Text>
        </View>
      </View>
    </PressScale>
  )
}

export function DeskDueCard({ move, onPress }: { move: DeskMove; onPress: () => void }) {
  return (
    <PressScale
      onPress={onPress}
      accessibilityLabel={`Desk break: ${move.label}. ${move.line}`}
      testID="home-desk-due"
      style={s.desk}
    >
      <View style={s.deskDot} />
      <Text variant="body" style={{ flex: 1 }}>
        <Text variant="body" style={{ fontFamily: Theme.fonts.textSemiBold }}>
          Desk break · {move.label}.{' '}
        </Text>
        <Text variant="body" tone="secondary">
          {move.line}
        </Text>
      </Text>
      <Text variant="caption" tone="accent">
        Go
      </Text>
    </PressScale>
  )
}

export type ToolId =
  | 'WorkWords'
  | 'Focus'
  | 'EnergyCheckIn'
  | 'SleepKit'
  | 'ParkThought'
  | 'MeetingCoach'
  | 'DeskBody'
  | 'Pranayama'
  | 'LifeTracks'
  | 'Recap'
  | 'Stretches'
  | 'SelfCheck'
// eslint-disable-next-line @typescript-eslint/no-var-requires
const BK_MORNING = require('../../../assets/images/home/morning.jpg')
// eslint-disable-next-line @typescript-eslint/no-var-requires
const BK_DUSK = require('../../../assets/images/home/dusk.jpg')

/** Per-tool tint (rgb) so the row reads as a set of distinct, lit objects rather than flat boxes. */
const TINT: Record<string, string> = {
  WorkWords: '143,209,168',
  Focus: '120,190,200',
  EnergyCheckIn: '233,201,139',
  SleepKit: '160,170,220',
  ParkThought: '143,209,168',
  MeetingCoach: '233,201,139',
  DeskBody: '120,190,200',
  Pranayama: '143,209,168',
  LifeTracks: '233,201,139',
  Recap: '120,190,200',
  Stretches: '143,209,168',
  SelfCheck: '233,201,139',
}

const TOOLS: { id: ToolId; title: string; sub: string; glyph: string }[] = [
  {
    id: 'WorkWords',
    title: 'Work words',
    sub: 'Say no, soften an email',
    glyph: 'M5 19c4-1 7-3.5 9.5-7L19 5c-4 .5-8 3-10 7l-2 4M5 19l3-3',
  },
  {
    id: 'Focus',
    title: 'Focus block',
    sub: '25, 50 or 90 minutes',
    glyph: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  },
  {
    id: 'EnergyCheckIn',
    title: 'Check-in',
    sub: 'Mood and energy, two taps',
    glyph: 'M3 12h4l2-5 4 10 2-5h6',
  },
  {
    id: 'SleepKit',
    title: 'Sleep kit',
    sub: "Wind-down, can't sleep",
    glyph: 'M15.5 4.5a8 8 0 1 0 4 14.6 6.5 6.5 0 0 1-4-14.6z',
  },
  {
    id: 'ParkThought',
    title: 'Park the thought',
    sub: 'Say it, get one calm line',
    glyph: 'M6 18h12M8 18V9a4 4 0 0 1 8 0v9M12 5V3',
  },
  {
    id: 'MeetingCoach',
    title: 'Before a meeting',
    sub: 'Voice prep + your script',
    glyph: 'M4 7h16v10H4zM9 21h6M12 17v4',
  },
  {
    id: 'Stretches',
    title: 'Desk stretches',
    sub: 'Six painted moves, 3 min',
    glyph: 'M12 4a2 2 0 1 0 0 .1M5 9l7 2 7-2M12 11v4l-3 6M12 15l3 6',
  },
  {
    id: 'SelfCheck',
    title: 'Self-check',
    sub: 'WHO-5 and PHQ-4',
    glyph: 'M9 11l2 2 4-4M5 4h14v16H5z',
  },
  {
    id: 'DeskBody',
    title: 'Desk body',
    sub: 'Eyes, neck, water',
    glyph: 'M12 4a2 2 0 1 0 0 .1M8 21l2-8-3-3 5-2 5 2-3 3 2 8',
  },
  {
    id: 'Pranayama',
    title: 'Pranayama',
    sub: 'Nadi shodhana, Bhramari',
    glyph: 'M4 12c3-6 5 6 8 0s5 6 8 0',
  },
  {
    id: 'LifeTracks',
    title: '30-day tracks',
    sub: 'New city, first job…',
    glyph: 'M5 19V5M5 19h14M9 15l3-4 3 2 4-6',
  },
  {
    id: 'Recap',
    title: 'Your week',
    sub: 'What you did, honestly',
    glyph: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  },
]

export function ToolsRow({ onOpen, now }: { onOpen: (id: ToolId) => void; now?: Date }) {
  const h = (now ?? new Date()).getHours()
  const tools = STRETCH_HOME_ENABLED ? TOOLS : TOOLS.filter((t) => t.id !== 'Stretches')
  const priority: ToolId[] =
    h >= 21 || h < 5
      ? ['SleepKit', 'Pranayama', 'ParkThought']
      : h >= 18
      ? ['SelfCheck', 'Recap', 'SleepKit']
      : h >= 12
      ? ['DeskBody', 'ParkThought', 'Pranayama']
      : ['Focus', 'MeetingCoach', 'ParkThought']
  const list = [...tools].sort((a, b) => {
    const ia = priority.indexOf(a.id)
    const ib = priority.indexOf(b.id)
    if (ia === -1 && ib === -1) return 0
    if (ia === -1) return 1
    if (ib === -1) return -1
    return ia - ib
  })
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 12, paddingRight: 8 }}
    >
      {list.map((t) => (
        <PressScale
          key={t.id}
          onPress={() => onOpen(t.id)}
          accessibilityLabel={`${t.title}. ${t.sub}`}
          testID={`home-tool-${t.id}`}
          style={[
            s.tool,
            { borderColor: `rgba(${TINT[t.id]},0.22)` },
            Platform.OS === 'web'
              ? ({
                  backgroundImage: `radial-gradient(120% 90% at 100% 0%, rgba(${
                    TINT[t.id]
                  },0.26) 0%, rgba(${
                    TINT[t.id]
                  },0.06) 45%, rgba(20,35,29,0) 70%), linear-gradient(170deg, #1B2E26 0%, #14231D 70%)`,
                  boxShadow: '0 12px 28px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.06)',
                } as object)
              : null,
          ]}
        >
          <View
            style={[
              s.toolChip,
              {
                backgroundColor: `rgba(${TINT[t.id]},0.16)`,
                borderColor: `rgba(${TINT[t.id]},0.35)`,
              },
              Platform.OS === 'web'
                ? ({ boxShadow: `0 0 22px rgba(${TINT[t.id]},0.35)` } as object)
                : null,
            ]}
          >
            <Svg width={24} height={24} viewBox="0 0 24 24">
              <Path
                d={t.glyph}
                stroke={`rgb(${TINT[t.id]})`}
                strokeWidth={1.7}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <Text variant="heading" style={{ marginTop: 18, fontSize: 17, lineHeight: 22 }}>
            {t.title}
          </Text>
          <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
            {t.sub}
          </Text>
        </PressScale>
      ))}
    </ScrollView>
  )
}

const toolWeb = {
  backgroundImage: 'linear-gradient(160deg, rgba(143,209,168,0.08) 0%, rgba(20,35,29,0) 60%)',
  boxShadow: '0 10px 26px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.05)',
} as object

const s = StyleSheet.create({
  mb: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 84,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 28,
    backgroundColor: C.accent,
  },
  mbOrbWrap: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  mbRing: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: 'rgba(11,20,17,0.45)',
  },
  mbOrb: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(11,20,17,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(11,20,17,0.18)',
  },
  bookIn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    position: 'relative',
    zIndex: 1,
  },
  bookImg: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  toolChip: {
    width: 46,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  book: {
    overflow: 'hidden',
    minHeight: 104,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(233,201,139,0.18)',
    backgroundColor: C.surface,
  },
  desk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: C.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.2)',
  },
  deskDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.accent },
  tool: {
    width: 158,
    height: 174,
    padding: 16,
    borderRadius: 22,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.hairline,
  },
})
