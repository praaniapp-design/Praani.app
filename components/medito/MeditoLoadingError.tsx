import React from 'react'
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import { SkeletonRow } from '../ui/Skeleton'

type Props = {
  isLoading: boolean
  error: string | null
  onRetry?: () => void
  message?: string
  /** Show skeleton placeholders instead of spinner only */
  skeleton?: boolean
}

export const MeditoLoadingError: React.FC<Props> = ({
  isLoading,
  error,
  onRetry,
  message = 'Loading…',
  skeleton = false,
}) => {
  if (isLoading) {
    if (skeleton) {
      return <SkeletonRow />
    }
    return (
      <View style={styles.center} accessibilityRole="progressbar" accessibilityLabel={message}>
        <ActivityIndicator size="large" color={YogaTheme.accent} />
        <Text style={styles.muted}>{message}</Text>
      </View>
    )
  }
  if (error) {
    return (
      <View style={styles.center} accessibilityRole="alert" accessibilityLiveRegion="polite">
        <Text style={styles.error}>{error}</Text>
        {onRetry ? (
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={onRetry}
            accessibilityRole="button"
            accessibilityLabel="Try again"
          >
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    )
  }
  return null
}

const styles = StyleSheet.create({
  center: { padding: 32, alignItems: 'center', gap: 12 },
  muted: {
    fontFamily: HomeFonts.medium,
    color: YogaTheme.textMuted,
    fontSize: 14,
    marginTop: 8,
  },
  error: {
    fontFamily: HomeFonts.medium,
    color: YogaTheme.text,
    fontSize: 15,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: YogaTheme.accent,
    borderRadius: YogaTheme.radius.pill,
    minHeight: 44,
    justifyContent: 'center',
  },
  retryText: {
    fontFamily: HomeFonts.semiBold,
    color: '#FFFFFF',
  },
})
