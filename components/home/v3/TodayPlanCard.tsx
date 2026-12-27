import React from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import Theme from '../../../constants/theme'
import type { PlanStep } from '../../../moment/next/logic/todayPlan'
import { Card, PressScale, Text } from '../../ds'
import { Glyph } from './HomeGlyphs'

const C = Theme.color

/** "Your day": three steps for this person's shift. The next one is highlighted; ticks are real completions. */
export function TodayPlanCard({
  steps,
  minutesToday,
  onOpen,
}: {
  steps: PlanStep[]
  minutesToday: number
  onOpen: (s: PlanStep) => void
}): React.ReactElement {
  const done = steps.filter((x) => x.done).length
  const next = steps.find((x) => !x.done)
  const all = done === steps.length
  return (
    <Card style={s.card} testID="home-today-plan">
      <View style={s.top}>
        <Text variant="heading" accessibilityRole="header">
          {all ? 'Your day, done' : 'Your day'}
        </Text>
        <Text variant="caption" tone={all ? 'accent' : 'secondary'}>
          {all && minutesToday > 0 ? `${minutesToday} min for you` : `${done} of ${steps.length}`}
        </Text>
      </View>
      {steps.map((st) => (
        <PressScale
          key={st.id}
          onPress={() => onOpen(st)}
          accessibilityLabel={`${st.title}. ${st.done ? 'Done' : st.sub}`}
          testID={`today-plan-${st.id}`}
          style={s.row}
        >
          <View style={[s.dot, st.done && s.dotDone, st === next && s.dotNext]}>
            {st.done ? (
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
          <View style={{ flex: 1 }}>
            <Text variant="body" style={{ fontFamily: Theme.fonts.textSemiBold }}>
              {st.title}
            </Text>
            <Text variant="caption" tone="secondary">
              {st.done ? 'Done' : st.sub}
            </Text>
          </View>
          <Glyph name="chevron" size={18} color={C.textSecondary} />
        </PressScale>
      ))}
    </Card>
  )
}

const s = StyleSheet.create({
  card: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 8 },
  top: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10, minHeight: 60 },
  dot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotNext: { borderColor: C.accent },
  dotDone: { backgroundColor: C.accent, borderColor: C.accent },
})
