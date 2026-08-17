import React from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import type { GuidedVideo } from '../../data/guidedVideos'
import { youtubeThumbUrl } from '../../data/guidedVideos'
import { HomeLeafButton } from '../home/studio/HomeLeafButton'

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
          <LinearGradient
            colors={['rgba(11,20,18,0.22)', 'rgba(11,20,18,0.58)']}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        </View>
        <View style={styles.body}>
          <Text style={styles.headline} numberOfLines={2}>
            {dayLabel} · {title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {[video.durationLabel, video.pillar].filter(Boolean).join(' · ')}
          </Text>
          <HomeLeafButton label="Start practice" onPress={onStart} />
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
    color: HomeStudioTheme.leaf,
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(30, 107, 87, 0.14)',
    padding: 10,
    gap: 12,
  },
  thumbWrap: {
    width: 108,
    aspectRatio: 16 / 9,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: HomeStudioTheme.forestDeep,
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
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  meta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginTop: 4,
    marginBottom: 10,
  },
})
