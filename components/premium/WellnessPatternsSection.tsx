import React, { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { DailyCheckin } from '../../redux/moodSlice'
import { buildWellnessPatternInsights } from '../../utils/wellnessPatterns'

type Props = {
  checkins: DailyCheckin[]
}

export function WellnessPatternsSection({ checkins }: Props): React.ReactElement | null {
  const insights = useMemo(() => buildWellnessPatternInsights(checkins), [checkins])
  if (insights.length === 0) {
    return null
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Your patterns</Text>
      <Text style={styles.sub}>Personalized from your check-ins</Text>
      {insights.map((item) => (
        <View key={item.id} style={styles.item}>
          <Text style={styles.itemTitle}>{item.title}</Text>
          <Text style={styles.itemBody}>{item.body}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    ...AppTheme.shadows.card,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: AppTheme.hub.text,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    marginTop: 2,
    marginBottom: 14,
  },
  item: {
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: AppTheme.hub.borderLight,
  },
  itemTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.text,
    marginBottom: 4,
  },
  itemBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    lineHeight: 18,
  },
})
