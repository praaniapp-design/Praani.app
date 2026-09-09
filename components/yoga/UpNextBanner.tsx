import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { YogaPose } from '../../data/yoga-data'
import YogaTheme from '../../constants/YogaTheme'

interface Props {
  pose: YogaPose | null
  compact?: boolean
}

export const UpNextBanner: React.FC<Props> = ({ pose, compact = false }) => {
  if (!pose) {
    return (
      <View style={[styles.container, compact && styles.containerCompact]}>
        <Text style={styles.label}>Final pose — great work!</Text>
      </View>
    )
  }

  if (compact) {
    return (
      <View style={[styles.container, styles.containerCompact]}>
        <Text style={styles.label}>Up next · </Text>
        <Text style={styles.nameInline} numberOfLines={1}>
          {pose.english_name}
        </Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Up next</Text>
      <Text style={styles.name}>{pose.english_name}</Text>
      <Text style={styles.sub}>{pose.category_label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: YogaTheme.spacing.md,
    paddingVertical: 10,
    backgroundColor: YogaTheme.surfaceMuted,
    borderRadius: YogaTheme.radius.md,
    marginHorizontal: YogaTheme.spacing.lg,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  containerCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: YogaTheme.spacing.sm,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 251, 246, 0.58)',
    borderWidth: 1,
    borderColor: 'rgba(26, 43, 37, 0.06)',
  },
  label: {
    fontSize: 11,
    color: YogaTheme.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  name: { fontSize: 15, fontWeight: '600', color: YogaTheme.text, marginTop: 2 },
  nameInline: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
    color: YogaTheme.textSecondary,
  },
  sub: { fontSize: 12, color: YogaTheme.textMuted, marginTop: 2 },
})
