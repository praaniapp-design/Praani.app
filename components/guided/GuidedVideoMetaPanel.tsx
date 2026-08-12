import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'
import type { GuidedVideo } from '../../data/guidedVideos'

type Props = {
  video: GuidedVideo
  nextTitle?: string
}

export function GuidedVideoMetaPanel({ video, nextTitle }: Props): React.ReactElement {
  return (
    <View style={styles.panel}>
      {video.contextLabel ? (
        <View style={styles.contextChip}>
          <Text style={styles.contextText}>{video.contextLabel}</Text>
        </View>
      ) : null}

      <Text style={styles.promise}>{video.promise}</Text>

      <View style={styles.benefits}>
        {video.benefits.map((line) => (
          <View key={line} style={styles.benefitRow}>
            <View style={styles.dot} />
            <Text style={styles.benefitText} numberOfLines={2}>
              {line}
            </Text>
          </View>
        ))}
      </View>

      {nextTitle ? (
        <View style={styles.upNextRow}>
          <Text style={styles.upNextLabel}>Up next</Text>
          <Text style={styles.upNextTitle} numberOfLines={1}>
            {nextTitle}
          </Text>
          <Icon name="chevron-forward" size={14} color={GuidedSessionTheme.accent} />
        </View>
      ) : (
        <Text style={styles.upNextEnd}>End of this playlist</Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  panel: {
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: GuidedSessionTheme.surfaceBorder,
  },
  contextChip: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.accentBorder,
    backgroundColor: GuidedSessionTheme.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 10,
  },
  contextText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: GuidedSessionTheme.accent,
    letterSpacing: 0.2,
  },
  promise: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: GuidedSessionTheme.text,
    marginBottom: 10,
  },
  benefits: {
    gap: 7,
    marginBottom: 12,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: GuidedSessionTheme.accent,
    marginTop: 7,
  },
  benefitText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: GuidedSessionTheme.textMuted,
  },
  upNextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
  },
  upNextLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: GuidedSessionTheme.textSecondary,
    textTransform: 'uppercase',
  },
  upNextTitle: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: GuidedSessionTheme.text,
  },
  upNextEnd: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: GuidedSessionTheme.textSecondary,
    paddingTop: 2,
  },
})
