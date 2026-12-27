import React, { useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { HabitGlassCard } from './HabitGlassCard'
import { HabitIconWell } from './HabitIconWell'
import { HabitTheme, HABIT_COLOR_MAP } from '../../constants/HabitTheme'
import { HomeFonts, NumericFonts } from '../../constants/HomeTypography'
import type { Habit } from '../../redux/habitsSlice'
import { Icon } from '../ui/Icon'

type WeekDot = { day: string; done: boolean }

type Props = {
  habit: Habit
  streak: number
  doneToday: boolean
  weekDots?: WeekDot[]
  onToggle: () => void
}

function displayTitle(title: string): string {
  const t = title.trim()
  if (!t) {
    return title
  }
  return t.charAt(0).toUpperCase() + t.slice(1)
}

export function HabitRow({
  habit,
  streak,
  doneToday,
  weekDots,
  onToggle,
}: Props): React.ReactElement {
  const color = HABIT_COLOR_MAP[habit.colorKey]
  const dots = useMemo(() => weekDots ?? [], [weekDots])

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => [styles.press, pressed && styles.pressed]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: doneToday }}
      aria-checked={doneToday}
      accessibilityLabel={`${habit.title}, ${doneToday ? 'done' : 'not done'} today`}
    >
      <HabitGlassCard style={[styles.wrap, doneToday && styles.wrapDone]}>
        <View style={styles.row}>
          <HabitIconWell name={habit.icon} color={color} size={48} muted={doneToday} />
          <View style={styles.meta}>
            <Text style={[styles.title, doneToday && styles.titleDone]} numberOfLines={1}>
              {displayTitle(habit.title)}
            </Text>
            <Text style={styles.streak}>
              {doneToday
                ? streak > 0
                  ? `${streak}-day streak`
                  : 'Logged for today'
                : streak > 0
                ? `${streak}-day streak · tap to complete`
                : 'Tap to complete today'}
            </Text>
            {dots.length > 0 ? (
              <View style={styles.week}>
                {dots.map((d) => (
                  <View
                    key={d.day}
                    style={[
                      styles.weekDot,
                      d.done && { backgroundColor: color, borderColor: color },
                    ]}
                  />
                ))}
              </View>
            ) : null}
          </View>
          <View style={[styles.check, doneToday && styles.checkOn]}>
            {doneToday ? <Icon name="checkmark" size={16} color="#FFFFFF" /> : null}
          </View>
        </View>
      </HabitGlassCard>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  press: { marginBottom: 12 },
  pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  wrap: {},
  wrapDone: {
    borderColor: HabitTheme.accentGlow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 14,
  },
  meta: { flex: 1 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 16,
    color: HabitTheme.text,
    letterSpacing: -0.25,
  },
  titleDone: {
    color: HabitTheme.textSecondary,
  },
  streak: {
    fontFamily: NumericFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 3,
  },
  week: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 8,
  },
  weekDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: HabitTheme.bgElevated,
    borderWidth: 1,
    borderColor: HabitTheme.cardBorder,
  },
  check: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: HabitTheme.cardBorderStrong,
    backgroundColor: HabitTheme.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: {
    backgroundColor: HabitTheme.accent,
    borderColor: HabitTheme.accent,
  },
})
