import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { GuidedVideoCrisisDisclaimer } from '../components/guided/GuidedVideoCrisisDisclaimer'
import { GuidedVideoEndOverlay } from '../components/guided/GuidedVideoEndOverlay'
import { GuidedVideoMetaPanel } from '../components/guided/GuidedVideoMetaPanel'
import { GuidedVideoStage } from '../components/guided/GuidedVideoStage'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { GuidedSessionTheme } from '../constants/GuidedSessionTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HabitTheme } from '../constants/HabitTheme'
import {
  getGuidedPlaylist,
  getGuidedVideoById,
  isGuidedCoursePlaylist,
  nextGuidedVideo,
  videosForPlaylist,
} from '../data/guidedVideos'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'GuidedVideoPlayer'>
  route: RouteProp<MainStackParamList, 'GuidedVideoPlayer'>
}

const COURSE_AUTOPLAY_MS = 1800

export function GuidedVideoPlayerScreen({ navigation, route }: Props): React.ReactElement {
  const [videoId, setVideoId] = useState(route.params.videoId)
  const [ended, setEnded] = useState(false)
  const [replayNonce, setReplayNonce] = useState(0)
  const autoplayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const video = getGuidedVideoById(videoId)
  const playlist = video ? getGuidedPlaylist(video.playlistId) : undefined
  const isCourse = video ? isGuidedCoursePlaylist(video.playlistId) : false
  const autoplayNext = playlist?.autoplayNext === true
  const trim = playlist?.playbackTrim
  const courseCount = video ? videosForPlaylist(video.playlistId).length : 0
  const next = useMemo(
    () => (video ? nextGuidedVideo(video.playlistId, video.id, { wrap: !isCourse }) : undefined),
    [video, isCourse]
  )

  const clearAutoplay = useCallback(() => {
    if (autoplayTimerRef.current) {
      clearTimeout(autoplayTimerRef.current)
      autoplayTimerRef.current = null
    }
  }, [])

  const onNext = useCallback(() => {
    if (!next) {
      return
    }
    clearAutoplay()
    setEnded(false)
    setReplayNonce((n) => n + 1)
    setVideoId(next.id)
  }, [next, clearAutoplay])

  const onEnded = useCallback(() => {
    setEnded(true)
  }, [])

  useEffect(() => {
    clearAutoplay()
    if (!ended || !autoplayNext || !next) {
      return
    }
    autoplayTimerRef.current = setTimeout(() => {
      onNext()
    }, COURSE_AUTOPLAY_MS)
    return clearAutoplay
  }, [ended, autoplayNext, next, onNext, clearAutoplay])

  useEffect(() => clearAutoplay, [clearAutoplay])

  const onReplay = () => {
    clearAutoplay()
    setEnded(false)
    setReplayNonce((n) => n + 1)
  }

  if (!video) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
        <Text style={styles.missing}>This video is no longer in the catalogue.</Text>
      </SafeAreaView>
    )
  }

  const nextTitle = next && next.id !== video.id ? next.title : undefined

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#0C101A', GuidedSessionTheme.bg]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.topBar}>
          <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
          <View style={styles.topCopy}>
            <Text style={styles.kicker} numberOfLines={1}>
              {playlist?.title?.toUpperCase() ?? 'GUIDED'}
              {isCourse && courseCount > 0 ? ` · ${video.order}/${courseCount}` : ''}
            </Text>
            <Text style={styles.topTitle} numberOfLines={2}>
              {video.title}
            </Text>
          </View>
          <View style={styles.topRight}>
            <View style={styles.durationPill}>
              <Text style={styles.durationText}>{video.durationLabel}</Text>
            </View>
            <Pressable onPress={() => navigation.goBack()} hitSlop={8} accessibilityRole="button">
              <Text style={styles.close}>Close</Text>
            </Pressable>
          </View>
        </View>

        {video.sensitiveDisclaimer ? <GuidedVideoCrisisDisclaimer /> : null}

        <View style={styles.stageWrap}>
          <GuidedVideoStage
            youtubeId={video.youtubeId}
            replayNonce={replayNonce}
            onEnded={onEnded}
            showControls={!ended}
            playbackStartSec={trim?.startSec ?? 0}
            playbackEndPadSec={trim?.endPadSec ?? 0}
          />
          {ended ? (
            <View style={styles.endOverlay}>
              <GuidedVideoEndOverlay
                videoTitle={video.title}
                nextTitle={nextTitle}
                isCourse={isCourse}
                autoplayNext={autoplayNext}
                onReplay={onReplay}
                onNext={nextTitle ? onNext : undefined}
                onDone={() => {
                  clearAutoplay()
                  navigation.goBack()
                }}
              />
            </View>
          ) : null}
        </View>

        <GuidedVideoMetaPanel video={video} nextTitle={nextTitle} />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: GuidedSessionTheme.bg },
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 8,
    paddingBottom: 6,
    gap: 4,
  },
  topCopy: {
    flex: 1,
    paddingTop: 2,
    minWidth: 0,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: GuidedSessionTheme.accent,
    marginBottom: 2,
  },
  topTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 18,
    lineHeight: 22,
    color: HabitTheme.text,
    letterSpacing: -0.3,
  },
  topRight: {
    alignItems: 'flex-end',
    gap: 6,
    paddingTop: 2,
  },
  durationPill: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: GuidedSessionTheme.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  durationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HabitTheme.textSecondary,
  },
  close: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.textMuted,
    paddingHorizontal: 4,
    minWidth: 44,
    textAlign: 'right',
  },
  stageWrap: {
    flex: 1,
    position: 'relative',
  },
  endOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 30,
  },
  missing: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HabitTheme.textMuted,
    padding: 24,
  },
})
