import React, { useEffect } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { Platform } from 'react-native'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { WellnessScoreBreakdown } from '../../utils/wellnessScore'

type Props = {
  breakdown: WellnessScoreBreakdown
  onPress?: () => void
}

export function HomeWellnessScoreStrip({ breakdown, onPress }: Props): React.ReactElement {
  const displayScore = useSharedValue(0)

  useEffect(() => {
    displayScore.value = withTiming(breakdown.score, { duration: 800 })
  }, [breakdown.score, displayScore])

  const scoreStyle = useAnimatedStyle(() => ({
    opacity: 1,
  }))

  const onTap = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    onPress?.()
  }

  const content = (
    <>
      <View style={styles.left}>
        <Text style={styles.label}>Wellness score</Text>
        <Animated.Text style={[styles.score, scoreStyle]}>{breakdown.score}</Animated.Text>
      </View>
      <View style={styles.right}>
        {breakdown.stressLabel ? (
          <Text style={styles.metric} numberOfLines={1}>
            {breakdown.stressLabel}
          </Text>
        ) : null}
        <Text style={styles.metric}>Movement: {breakdown.movementMinutesToday} min today</Text>
        {breakdown.projectedHint ? (
          <Text style={styles.hint} numberOfLines={2}>
            {breakdown.projectedHint}
          </Text>
        ) : null}
      </View>
    </>
  )

  if (onPress) {
    return (
      <TouchableOpacity style={styles.strip} onPress={onTap} activeOpacity={0.92}>
        {content}
      </TouchableOpacity>
    )
  }

  return <View style={styles.strip}>{content}</View>
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  left: { minWidth: 88 },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: AppTheme.hub.textMuted,
    marginBottom: 4,
  },
  score: {
    fontFamily: HomeFonts.bold,
    fontSize: 36,
    color: AppTheme.hub.text,
    letterSpacing: -1,
  },
  right: { flex: 1, paddingTop: 4 },
  metric: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    marginBottom: 4,
  },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.hub.textMuted,
    lineHeight: 16,
  },
})
