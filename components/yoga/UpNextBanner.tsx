import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { YogaPose } from '../../data/yoga-data'
import YogaTheme from '../../constants/night/YogaTheme'
import YogaSessionTheme from '../../constants/YogaSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/night/HomeStudioTheme'

interface Props {
  pose: YogaPose | null
  compact?: boolean
}

export const UpNextBanner: React.FC<Props> = ({ pose, compact = false }) => {
  if (!pose) {
    return (
      <View style={[styles.container, compact && styles.containerCompact]}>
        <Text style={[styles.label, compact && styles.labelCompact]}>Final pose — great work!</Text>
      </View>
    )
  }

  if (compact) {
    return (
      <View style={[styles.container, styles.containerCompact]}>
        <Text style={[styles.label, styles.labelCompact]}>Up next · </Text>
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
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: YogaTheme.spacing.sm,
    borderRadius: 999,
    backgroundColor: YogaSessionTheme.chromeBg,
    borderWidth: 2,
    borderColor: YogaSessionTheme.chromeBorderSoft,
    ...PraaniTheme.shadowCard,
  },
  label: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: YogaTheme.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  labelCompact: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: YogaSessionTheme.chromeMuted,
    letterSpacing: 0.8,
  },
  name: { fontSize: 15, fontWeight: '600', color: YogaTheme.text, marginTop: 2 },
  nameInline: {
    flexShrink: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    fontWeight: '600',
    color: YogaSessionTheme.chromeInk,
    letterSpacing: -0.2,
  },
  sub: { fontSize: 14, color: YogaTheme.textMuted, marginTop: 2 },
})
