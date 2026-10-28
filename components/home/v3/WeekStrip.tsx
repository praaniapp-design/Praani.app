import React from 'react'
import { StyleSheet, View, Platform } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import Theme from '../../../constants/theme'
import { dayKey, type ResetEntry } from '../../../moment/state/resetStore'
import { Text } from '../../ds'

const C = Theme.color
// Indexed by Date.getDay(): 0 = Sunday.
const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** "Your week": the last seven days ending today, filled where the person finished a reset. Built only from their own on-device log. */
export function WeekStrip({
  log,
  now,
  streak,
  resets,
  proof,
}: {
  log: ResetEntry[]
  now: Date
  streak: number
  resets: number
  proof?: string
}) {
  const done = new Set(log.map((e) => e.day))
  const today = dayKey(now)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (6 - i))
    const k = dayKey(d)
    return { k, dow: d.getDay(), done: done.has(k), today: k === today, future: false }
  })
  const headline =
    streak >= 2
      ? `${streak} days in a row`
      : resets > 0
      ? `${resets} ${resets === 1 ? 'reset' : 'resets'} this week`
      : 'Ready when you are'
  const a11y = `Your week. ${headline}. ${days
    .map((d) => `${NAMES[d.dow]} ${d.done ? 'done' : 'not yet'}`)
    .join(', ')}`
  return (
    <View
      style={[s.card, Platform.OS === 'web' ? (WEB_CARD as object) : null]}
      testID="home-week-strip"
      accessible
      accessibilityLabel={a11y}
    >
      <View style={s.top}>
        <View>
          <Text variant="eyebrow" tone="secondary">
            Your week
          </Text>
          <Text variant="heading" style={s.head}>
            {headline}
          </Text>
        </View>
      </View>
      <View style={s.row}>
        {days.map((d) => (
          <View key={d.k} style={s.cell}>
            <View
              style={[
                s.dot,
                d.done && s.dotDone,
                d.today && !d.done && s.dotToday,
                d.future && s.dotFuture,
              ]}
            >
              {d.done ? (
                <Svg width={14} height={14} viewBox="0 0 16 16">
                  <Path
                    d="m3.6 8.4 2.9 2.9 6-6.3"
                    fill="none"
                    stroke={C.onAccent}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              ) : null}
            </View>
            <Text variant="eyebrow" tone={d.today ? 'accent' : 'secondary'} style={s.letter}>
              {LETTERS[d.dow]}
            </Text>
          </View>
        ))}
      </View>
      {proof ? (
        <Text variant="caption" tone="secondary" style={s.proof}>
          {proof}
        </Text>
      ) : null}
    </View>
  )
}

const WEB_CARD = {
  backgroundImage:
    'radial-gradient(90% 120% at 100% 0%, rgba(233,201,139,0.14) 0%, rgba(233,201,139,0) 55%), radial-gradient(80% 100% at 0% 100%, rgba(143,209,168,0.14) 0%, rgba(143,209,168,0) 60%), linear-gradient(170deg,#1B2E26 0%,#14231D 80%)',
  boxShadow: '0 14px 32px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.06)',
}

const s = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.18)',
    backgroundColor: C.surface,
    padding: 18,
    overflow: 'hidden',
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  head: { marginTop: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  cell: { alignItems: 'center', gap: 8, flex: 1 },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: {
    backgroundColor: C.accent,
    borderColor: C.accent,
    shadowColor: C.accent,
    shadowOpacity: 0.55,
    shadowRadius: 10,
  },
  dotToday: { borderColor: C.accent },
  dotFuture: { opacity: 0.4 },
  letter: { fontSize: 10, letterSpacing: 0.6 },
  proof: { marginTop: 14 },
})
