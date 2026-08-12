import React from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { GuidedVideo } from '../../data/guidedVideos'
import { youtubeThumbUrl } from '../../data/guidedVideos'
import { Icon } from '../ui/Icon'

type Props = {
  video: GuidedVideo
  onPress: () => void
}

function sessionBadge(order: number): string {
  return order.toString().padStart(2, '0')
}

/** Full-width horizontal session row — thumb left, copy right, tap anywhere to play. */
export function GuidedVideoLibraryCard({ video, onPress }: Props): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.wrap, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={`${video.title}, ${video.durationLabel}`}
    >
      <View style={styles.thumbWrap}>
        <Image
          source={{ uri: youtubeThumbUrl(video.youtubeId) }}
          style={styles.thumb}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        <LinearGradient
          colors={['transparent', 'rgba(8,10,18,0.5)']}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.indexBadge}>
          <Text style={styles.indexText}>{sessionBadge(video.order)}</Text>
        </View>
        <View style={styles.playBadge}>
          <Icon name="play" size={16} color="#0A0B14" />
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={2}>
            {video.title}
          </Text>
          <Text style={styles.duration}>{video.durationLabel}</Text>
        </View>
        {video.pattern ? (
          <Text style={styles.pattern} numberOfLines={1}>
            {video.pattern}
          </Text>
        ) : video.pillar ? (
          <Text style={styles.pattern} numberOfLines={1}>
            {video.pillar}
          </Text>
        ) : null}
        <Text style={styles.promise} numberOfLines={2}>
          {video.promise}
        </Text>
      </View>
    </Pressable>
  )
}

const THUMB_W = 128

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: GuidedSessionTheme.cardRadius,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: GuidedSessionTheme.surface,
    marginBottom: 10,
    minHeight: THUMB_W * (9 / 16) + 8,
  },
  pressed: { opacity: 0.92 },
  thumbWrap: {
    width: THUMB_W,
    aspectRatio: 16 / 9,
    alignSelf: 'center',
    marginVertical: 6,
    marginLeft: 6,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#0C101A',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  indexBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  indexText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  playBadge: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: GuidedSessionTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  body: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  title: {
    flex: 1,
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    lineHeight: 18,
    color: GuidedSessionTheme.text,
    letterSpacing: -0.2,
  },
  duration: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: GuidedSessionTheme.textSecondary,
    marginTop: 2,
  },
  pattern: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    color: GuidedSessionTheme.accent,
    marginTop: 4,
    letterSpacing: 0.2,
  },
  promise: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: GuidedSessionTheme.textMuted,
    marginTop: 4,
  },
})
