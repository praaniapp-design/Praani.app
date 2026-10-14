import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import type { GuidedVideo } from '../../data/guidedVideos'
import { youtubeThumbUrl } from '../../data/guidedVideos'
import { Icon } from '../ui/Icon'

type Props = {
  video: GuidedVideo
  dayLabel: string
  onStart: () => void
}

export function GuidedVideoTodayPractice({ video, dayLabel, onStart }: Props): React.ReactElement {
  const title = video.title.replace(/^Day\s+\d+[:\s-]*/i, '').trim() || video.title

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>TODAY&apos;S PRACTICE</Text>
      <View style={styles.card}>
        <View style={styles.thumbWrap}>
          <Image
            source={{ uri: youtubeThumbUrl(video.youtubeId) }}
            style={styles.thumb}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
        </View>
        <View style={styles.body}>
          <Text style={styles.headline} numberOfLines={2}>
            {dayLabel} · {title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {[video.durationLabel, video.pillar].filter(Boolean).join(' · ')}
          </Text>
          <TouchableOpacity
            style={styles.cta}
            onPress={onStart}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Start practice"
          >
            <Icon name="play" size={12} color="#FFFFFF" style={styles.ctaPlay} />
            <Text style={styles.ctaText}>Start practice</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 28,
    marginBottom: 12,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: GuidedSessionTheme.leaf,
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    padding: 10,
    gap: 12,
    shadowColor: PraaniTheme.shadowCard.shadowColor,
    shadowOffset: PraaniTheme.shadowCard.shadowOffset,
    shadowOpacity: PraaniTheme.shadowCard.shadowOpacity,
    shadowRadius: PraaniTheme.shadowCard.shadowRadius,
    elevation: PraaniTheme.shadowCard.elevation,
  },
  thumbWrap: {
    width: 108,
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#14231D',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  body: {
    flex: 1,
    minWidth: 0,
  },
  headline: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 16,
    lineHeight: 20,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  meta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
    marginBottom: 10,
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: PraaniTheme.primary,
  },
  ctaPlay: { marginLeft: 1 },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
})
