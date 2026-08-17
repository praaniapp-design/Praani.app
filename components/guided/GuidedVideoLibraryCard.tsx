import React from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import type { GuidedVideo } from '../../data/guidedVideos'
import { youtubeThumbUrl } from '../../data/guidedVideos'
import { Icon } from '../ui/Icon'

export type LessonCardState = 'completed' | 'current' | 'upcoming' | 'locked'

type Props = {
  video: GuidedVideo
  onPress: () => void
  state?: LessonCardState
  dayLabel?: string
}

function sessionBadge(order: number): string {
  return order.toString().padStart(2, '0')
}

function dayFromVideo(video: GuidedVideo, fallback: string): string {
  const fromContext = video.contextLabel?.match(/Day\s+(\d+)/i)
  if (fromContext) return `Day ${fromContext[1]}`
  const fromTitle = video.title.match(/Day\s+(\d+)/i)
  if (fromTitle) return `Day ${fromTitle[1]}`
  return fallback
}

export function GuidedVideoLibraryCard({
  video,
  onPress,
  state = 'upcoming',
  dayLabel,
}: Props): React.ReactElement {
  const day = dayFromVideo(video, dayLabel ?? `Lesson ${video.order}`)
  const locked = state === 'locked'
  const current = state === 'current'
  const completed = state === 'completed'

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.wrap,
        current && styles.wrapCurrent,
        completed && styles.wrapDone,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${day}, ${video.title}, ${video.durationLabel}${
        locked ? ', locked' : completed ? ', completed' : ''
      }`}
    >
      <View style={styles.thumbWrap}>
        <Image
          source={{ uri: youtubeThumbUrl(video.youtubeId) }}
          style={styles.thumb}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
        <LinearGradient
          colors={['rgba(11,20,18,0.2)', 'rgba(11,20,18,0.55)']}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.indexBadge}>
          <Text style={styles.indexText}>{sessionBadge(video.order)}</Text>
        </View>
        <View style={styles.playCenter} pointerEvents="none">
          <View
            style={[
              styles.playBadge,
              locked && styles.playBadgeLocked,
              completed && styles.playBadgeDone,
            ]}
          >
            <Icon
              name={locked ? 'lock-closed' : completed ? 'checkmark' : 'play'}
              size={13}
              color={locked || completed ? HomeStudioTheme.cream : HomeStudioTheme.ink}
            />
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.day, completed && styles.dayDone, current && styles.dayCurrent]}
            numberOfLines={1}
          >
            {completed ? `✓ ${day}` : current ? `▶ ${day}` : locked ? `🔒 ${day}` : day}
          </Text>
          <Text style={styles.duration}>{video.durationLabel}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {video.title.replace(/^Day\s+\d+[:\s-]*/i, '') || video.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {[video.pillar, video.durationLabel].filter(Boolean).join(' · ')}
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
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.04)',
    marginBottom: 12,
    minHeight: THUMB_W * (9 / 16) + 16,
    alignItems: 'center',
  },
  wrapCurrent: {
    backgroundColor: 'rgba(30, 107, 87, 0.18)',
  },
  wrapDone: {
    opacity: 0.78,
  },
  pressed: { opacity: 0.92 },
  thumbWrap: {
    width: THUMB_W,
    aspectRatio: 16 / 9,
    alignSelf: 'center',
    marginVertical: 8,
    marginLeft: 8,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: HomeStudioTheme.forestDeep,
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
    backgroundColor: 'rgba(11, 20, 18, 0.72)',
  },
  indexText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: HomeStudioTheme.cream,
    letterSpacing: 0.4,
  },
  playCenter: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: HomeStudioTheme.leaf,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  playBadgeLocked: {
    backgroundColor: 'rgba(11, 20, 18, 0.78)',
    paddingLeft: 0,
  },
  playBadgeDone: {
    backgroundColor: 'rgba(30, 107, 87, 0.88)',
    paddingLeft: 0,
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
    marginBottom: 4,
  },
  day: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    letterSpacing: 0.2,
  },
  dayDone: {
    color: '#4ADE80',
  },
  dayCurrent: {
    color: HomeStudioTheme.cream,
  },
  duration: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.textMuted,
    marginTop: 1,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    lineHeight: 19,
    color: GuidedSessionTheme.text,
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  meta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    marginTop: 4,
  },
})
