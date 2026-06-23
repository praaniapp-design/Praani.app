import * as Haptics from 'expo-haptics'
import React, { useCallback, useMemo } from 'react'
import { Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import type { DailyCheckin } from '../../redux/moodSlice'
import { logDailyCheckin } from '../../redux/moodSlice'
import { checkinToMoodPill, HOME_MOOD_PILLS, moodPillToCheckin } from '../../utils/homeMoodPills'
import type { HomeMoodPillId } from '../../utils/homeMoodPills'

type Props = {
  todayCheckin: DailyCheckin | undefined
  onFullCheckIn?: () => void
}

export function HomeMoodPills({ todayCheckin, onFullCheckIn }: Props): React.ReactElement {
  const dispatch = useAppDispatch()

  const activeId = useMemo(
    () => (todayCheckin ? checkinToMoodPill(todayCheckin) : null),
    [todayCheckin]
  )

  const onPick = useCallback(
    (id: HomeMoodPillId) => {
      if (Platform.OS !== 'web') {
        void Haptics.selectionAsync()
      }
      dispatch(logDailyCheckin(moodPillToCheckin(id)))
    },
    [dispatch]
  )

  return (
    <View style={styles.section}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>How are you feeling?</Text>
        {onFullCheckIn ? (
          <TouchableOpacity onPress={onFullCheckIn} hitSlop={8}>
            <Text style={styles.fullLink}>Full check-in</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      <View style={styles.pills}>
        {HOME_MOOD_PILLS.map((pill) => {
          const active = activeId === pill.id
          return (
            <Pressable
              key={pill.id}
              onPress={() => onPick(pill.id)}
              style={[styles.pill, active && styles.pillActive]}
              accessibilityRole="button"
              accessibilityLabel={pill.label}
              accessibilityState={{ selected: active }}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{pill.label}</Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  section: { marginTop: 24, marginBottom: 8 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: '#F3F4F6',
  },
  fullLink: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: '#8A8FA3',
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    height: 32,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 20,
    justifyContent: 'center',
  },
  pillActive: {
    backgroundColor: 'rgba(167,139,250,0.2)',
    borderColor: 'rgba(167,139,250,0.5)',
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    letterSpacing: 0.2,
    color: '#D1D5DB',
  },
  pillTextActive: {
    color: '#FFFFFF',
  },
})
