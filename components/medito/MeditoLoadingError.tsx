import React from 'react'
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  isLoading: boolean
  error: string | null
  onRetry?: () => void
  message?: string
}

export const MeditoLoadingError: React.FC<Props> = ({
  isLoading,
  error,
  onRetry,
  message = 'Loading…',
}) => {
  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={YogaTheme.accent} />
        <Text style={styles.muted}>{message}</Text>
      </View>
    )
  }
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        {onRetry ? (
          <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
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
  muted: { color: YogaTheme.textMuted, fontSize: 14, marginTop: 8 },
  error: { color: YogaTheme.text, fontSize: 15, textAlign: 'center' },
  retryBtn: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: YogaTheme.accent,
    borderRadius: YogaTheme.radius.pill,
  },
  retryText: { color: '#fff', fontWeight: '600' },
})
