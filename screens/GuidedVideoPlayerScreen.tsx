import React, { useCallback, useMemo, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { GuidedVideoEndOverlay } from '../components/guided/GuidedVideoEndOverlay'
import { GuidedYoutubePlayer } from '../components/guided/GuidedYoutubePlayer'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { HabitTheme } from '../constants/HabitTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { getGuidedVideoById, nextGuidedVideo } from '../data/guidedVideos'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'GuidedVideoPlayer'>
  route: RouteProp<MainStackParamList, 'GuidedVideoPlayer'>
}

export function GuidedVideoPlayerScreen({ navigation, route }: Props): React.ReactElement {
  const [videoId, setVideoId] = useState(route.params.videoId)
  const [ended, setEnded] = useState(false)
  const [replayNonce, setReplayNonce] = useState(0)

  const video = getGuidedVideoById(videoId)
  const next = useMemo(
    () => (video ? nextGuidedVideo(video.playlistId, video.id) : undefined),
    [video]
  )

  const onEnded = useCallback(() => {
    setEnded(true)
  }, [])

  const onReplay = () => {
    setEnded(false)
    setReplayNonce((n) => n + 1)
  }

  const onNext = () => {
    if (!next) {
      return
    }
    setEnded(false)
    setReplayNonce((n) => n + 1)
    setVideoId(next.id)
  }

  if (!video) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
        <Text style={styles.missing}>This video is no longer in the catalogue.</Text>
      </SafeAreaView>
    )
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#0C101A', HabitTheme.bg]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.top}>
          <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
          <Text style={styles.topTitle} numberOfLines={1}>
            Guided
          </Text>
          <Pressable onPress={() => navigation.goBack()} hitSlop={8} accessibilityRole="button">
            <Text style={styles.close}>Close</Text>
          </Pressable>
        </View>

        <View style={styles.playerShell}>
          <GuidedYoutubePlayer
            youtubeId={video.youtubeId}
            replayNonce={replayNonce}
            onEnded={onEnded}
            showControls={!ended}
          />
          {ended ? (
            <GuidedVideoEndOverlay
              nextTitle={next && next.id !== video.id ? next.title : undefined}
              onReplay={onReplay}
              onNext={next && next.id !== video.id ? onNext : undefined}
              onDone={() => navigation.goBack()}
            />
          ) : null}
        </View>

        <View style={styles.copy}>
          <Text style={styles.kicker}>CALM THE MIND</Text>
          <Text style={styles.title}>{video.title}</Text>
          <Text style={styles.why}>{video.why}</Text>
          {next ? (
            <Text style={styles.upNext}>Up next · {next.title}</Text>
          ) : (
            <Text style={styles.upNext}>End of this playlist</Text>
          )}
        </View>
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HabitTheme.bg },
  safe: { flex: 1 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
  },
  close: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HabitTheme.textMuted,
    paddingHorizontal: 12,
    minWidth: 56,
    textAlign: 'right',
  },
  playerShell: {
    position: 'relative',
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    backgroundColor: '#000',
  },
  copy: {
    paddingHorizontal: 22,
    paddingTop: 18,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: HabitTheme.accent,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: HabitTheme.text,
    letterSpacing: -0.4,
    marginTop: 6,
  },
  why: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: HabitTheme.textMuted,
    marginTop: 10,
  },
  upNext: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.textSecondary,
    marginTop: 16,
  },
  missing: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HabitTheme.textMuted,
    padding: 24,
  },
})
