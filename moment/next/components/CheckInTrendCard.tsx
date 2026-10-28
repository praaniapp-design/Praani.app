/** Progress → this week's check-ins: mood and energy per day, honest average, one-tap check-in. */
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { last7, weekSummary, type TrendDay } from '../logic/checkinTrend'
import { loadCheckIns, localDay } from '../state/nextStore'
import type { CheckIn } from '../logic/checkin'

const C = Theme.color
const WORD = ['', 'Low', 'Meh', 'Okay', 'Good', 'Great']

export function CheckInTrendCard() {
  const navigation = useNavigation() as unknown as {
    navigate: (r: string) => void
    getParent?: () => { navigate: (r: string) => void } | undefined
  }
  const [list, setList] = useState<CheckIn[]>([])
  useFocusEffect(useCallback(() => void loadCheckIns().then(setList), []))
  const days: TrendDay[] = last7(list)
  const sum = weekSummary(days)
  const today = list.some((c) => c.day === localDay())
  const go = () => (navigation.getParent?.() ?? navigation).navigate('EnergyCheckIn')
  const a11y = days
    .map(
      (d) => `${d.label}: ${d.mood ? `mood ${WORD[d.mood]}, energy ${d.energy}` : 'no check-in'}`
    )
    .join('. ')
  return (
    <View style={s.wrap} testID="progress-checkin-trend">
      <LinearGradient
        colors={['rgba(233,201,139,0.10)', 'rgba(20,35,29,0.0)']}
        style={StyleSheet.absoluteFill}
      />
      <View style={s.head}>
        <View style={{ flex: 1 }}>
          <Text variant="eyebrow" tone="warm">
            Check-ins · last 7 days
          </Text>
          <Text variant="heading" style={{ marginTop: 6, fontSize: 20, lineHeight: 25 }}>
            {sum.avg !== null
              ? `Averaging ${sum.avg} of 5`
              : sum.logged
              ? 'One check-in so far'
              : 'Start your trend today'}
          </Text>
        </View>
        <PressScale
          onPress={go}
          accessibilityLabel={today ? 'Update today’s check-in' : 'Check in now'}
          testID="trend-checkin"
          style={[s.cta, today && s.ctaQuiet]}
        >
          <Text
            variant="caption"
            style={{
              color: today ? C.textPrimary : C.onAccent,
              fontFamily: Theme.fonts.textSemiBold,
            }}
          >
            {today ? 'Done today' : 'Check in · 10s'}
          </Text>
        </PressScale>
      </View>
      <View style={s.bars} accessible accessibilityLabel={a11y}>
        {days.map((d) => (
          <View key={d.day} style={{ flex: 1, alignItems: 'center' }}>
            <View style={s.pair}>
              <View style={s.track}>
                {d.mood ? (
                  <View style={[s.bar, { height: `${d.mood * 20}%`, backgroundColor: C.accent }]} />
                ) : null}
              </View>
              <View style={s.track}>
                {d.energy ? (
                  <View style={[s.bar, { height: `${d.energy * 20}%`, backgroundColor: C.warm }]} />
                ) : null}
              </View>
            </View>
            <Text
              variant="caption"
              tone={d.day === localDay() ? 'primary' : 'secondary'}
              style={{ marginTop: 6 }}
            >
              {d.label}
            </Text>
          </View>
        ))}
      </View>
      <View style={s.legend}>
        <View style={[s.dot, { backgroundColor: C.accent }]} />
        <Text variant="caption" tone="secondary">
          Mood
        </Text>
        <View style={[s.dot, { backgroundColor: C.warm, marginLeft: 14 }]} />
        <Text variant="caption" tone="secondary">
          Energy
        </Text>
        <Text variant="caption" tone="secondary" style={{ marginLeft: 'auto' }}>
          {sum.logged} of 7 days
        </Text>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  wrap: {
    marginTop: 18,
    padding: 18,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: 'rgba(233,201,139,0.2)',
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cta: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: C.accent,
    justifyContent: 'center',
  },
  ctaQuiet: { backgroundColor: 'transparent', borderWidth: 1, borderColor: C.border },
  bars: { flexDirection: 'row', gap: 6, marginTop: 18 },
  pair: { flexDirection: 'row', gap: 3, height: 84, width: '100%', justifyContent: 'center' },
  track: {
    width: 9,
    height: '100%',
    borderRadius: 5,
    backgroundColor: C.chip,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: { width: '100%', borderRadius: 5 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 14 },
  dot: { width: 8, height: 8, borderRadius: 4 },
})
