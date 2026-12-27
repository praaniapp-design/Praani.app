import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { GuidedVideoCrisisDisclaimer } from '../components/guided/GuidedVideoCrisisDisclaimer'
import { GuidedVideoEndOverlay } from '../components/guided/GuidedVideoEndOverlay'
import { GuidedVideoStage } from '../components/guided/GuidedVideoStage'
import { Atmosphere, Text as DsText } from '../components/ds'
import Theme from '../constants/night/theme'
import { ResetFlowNavBar } from '../components/reset/ResetFlowNavBar'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import { useResetFlowNav } from '../hooks/useResetFlowNav'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { store } from '../redux/store'
import { HomeFonts } from '../constants/HomeTypography'
import {
  getGuidedPlaylist,
  getGuidedVideoById,
  isGuidedCoursePlaylist,
  nextGuidedVideo,
  resolveGuidedPlaybackWindow,
  videosForPlaylist,
} from '../data/guidedVideos'
import type { MainStackParamList } from '../types'
import { leaveToMainOrBack } from '../utils/navigateToMain'
import { useSessionLeaveGuard } from '../hooks/useSessionLeaveGuard'
import { useContentAccess } from '../hooks/useContentAccess'
import { openMembershipScreen } from '../services/billing/membershipNav'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { completeSession } from '../redux/yogaSlice'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../utils/resetFlowNavigation'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'GuidedVideoPlayer'>
  route: RouteProp<MainStackParamList, 'GuidedVideoPlayer'>
}

const COURSE_AUTOPLAY_MS = 1800

async function unlockPortraitWeb(): Promise<void> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return
  }
  const doc = window.document as Document & {
    exitFullscreen?: () => Promise<void>
    webkitExitFullscreen?: () => Promise<void>
  }
  try {
    const orientation = (
      window.screen as Screen & {
        orientation?: { unlock?: () => void }
      }
    ).orientation
    orientation?.unlock?.()
  } catch {
    // ignore
  }
  try {
    if (doc.fullscreenElement) {
      await (doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.())
    }
  } catch {
    // ignore
  }
}

export function GuidedVideoPlayerScreen({ navigation, route }: Props): React.ReactElement {
  const { tryGuidedVideo, canPlayGuidedVideo } = useContentAccess()
  const dispatch = useAppDispatch()
  const reducedMotion = usePrefersReducedMotion()
  const markedCompleteRef = useRef<string | null>(null)
  const [videoId, setVideoId] = useState(route.params?.videoId ?? '')
  const [ended, setEnded] = useState(false)
  const [replayNonce, setReplayNonce] = useState(0)
  const [landscapeFullscreen, setLandscapeFullscreen] = useState(false)
  const autoplayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const userForcedLandscapeRef = useRef(false)
  const { width, height } = useWindowDimensions()
  const isLandscape = width > height

  const enterOpacity = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current
  const enterY = useRef(new Animated.Value(reducedMotion ? 0 : 16)).current

  const resetParams =
    route.params?.resetFlowId != null && route.params?.resetStepIndex != null
      ? {
          resetFlowId: route.params.resetFlowId,
          resetStepIndex: route.params.resetStepIndex,
        }
      : undefined
  const {
    ctx: resetCtx,
    onBack: resetBack,
    onNext: resetNext,
    onExit: resetExit,
  } = useResetFlowNav(resetParams)
  const inDailyFlow = resetCtx != null

  const video = getGuidedVideoById(videoId)
  // Third-party video is switched off. An old link or saved step lands on the yoga hub instead of a dead player.
  useEffect(() => {
    if (!getGuidedVideoById(route.params?.videoId ?? '')) {
      navigation.replace('GuidedVideoHome', { library: 'yoga' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const playlist = video ? getGuidedPlaylist(video.playlistId) : undefined
  const isCourse = video ? isGuidedCoursePlaylist(video.playlistId) : false
  const autoplayNext = !inDailyFlow && playlist?.autoplayNext === true
  const trim = video ? resolveGuidedPlaybackWindow(video) : undefined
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

  const [playerMounted, setPlayerMounted] = useState(true)

  const stopVideoSession = useCallback(() => {
    clearAutoplay()
    setPlayerMounted(false)
    void unlockPortraitWeb()
  }, [clearAutoplay])

  useSessionLeaveGuard(stopVideoSession)

  useEffect(() => {
    if (reducedMotion) {
      enterOpacity.setValue(1)
      enterY.setValue(0)
      return
    }
    enterOpacity.setValue(0)
    enterY.setValue(16)
    Animated.parallel([
      Animated.timing(enterOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(enterY, {
        toValue: 0,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start()
  }, [enterOpacity, enterY, reducedMotion, videoId])

  const enterLandscape = useCallback(async () => {
    userForcedLandscapeRef.current = true
    setLandscapeFullscreen(true)
    // In-app fill only — document.requestFullscreen shows “praani.app is full screen”.
    await unlockPortraitWeb()
  }, [])

  const exitLandscape = useCallback(async () => {
    userForcedLandscapeRef.current = false
    setLandscapeFullscreen(false)
    await unlockPortraitWeb()
  }, [])

  // Device rotated to landscape → fill the screen on mobile/PWA.
  // On desktop web, width > height is almost always true, so do not auto-hide chrome.
  useEffect(() => {
    if (Platform.OS === 'web') {
      return
    }
    if (isLandscape) {
      setLandscapeFullscreen(true)
      return
    }
    if (!userForcedLandscapeRef.current) {
      setLandscapeFullscreen(false)
    }
  }, [isLandscape])

  useEffect(() => {
    // Daily flow always continues into the weekday video — do not interrupt with membership.
    if (route.params?.resetFlowId != null) {
      return
    }
    if (!canPlayGuidedVideo(videoId)) {
      openMembershipScreen()
      leaveToMainOrBack(navigation)
    }
  }, [videoId, canPlayGuidedVideo, navigation, route.params?.resetFlowId])

  useEffect(() => {
    if (!landscapeFullscreen || Platform.OS !== 'web' || typeof window === 'undefined') {
      return undefined
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        void exitLandscape()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [landscapeFullscreen, exitLandscape])

  useEffect(() => {
    return () => {
      void unlockPortraitWeb()
    }
  }, [])

  const onNext = useCallback(() => {
    if (!next) {
      return
    }
    if (!tryGuidedVideo(next.id)) {
      clearAutoplay()
      return
    }
    clearAutoplay()
    setEnded(false)
    setReplayNonce((n) => n + 1)
    setVideoId(next.id)
  }, [next, clearAutoplay, tryGuidedVideo])

  const onEnded = useCallback(() => {
    setEnded(true)
    if (!video || markedCompleteRef.current === video.id) {
      return
    }
    markedCompleteRef.current = video.id
    const minutes = video.durationSec
      ? Math.max(1, Math.round(video.durationSec / 60))
      : Math.max(1, parseInt(video.durationLabel, 10) || 1)
    dispatch(
      completeSession({
        courseId: video.id,
        completedAt: new Date().toISOString(),
        durationMinutes: minutes,
        uniquePoseSlugs: 0,
        modality: 'yoga',
      })
    )
    const flowParams =
      route.params?.resetFlowId != null && route.params?.resetStepIndex != null
        ? {
            resetFlowId: route.params.resetFlowId,
            resetStepIndex: route.params.resetStepIndex,
          }
        : undefined
    if (route.params?.resetFlowId) {
      // Daily flow: stay on this step until Next session. Premature YouTube
      // "ended" was skipping the workout and dumping people on Home.
      return
    }
    if (
      shouldAdvanceResetFlow(flowParams, store.getState()) &&
      flowParams?.resetStepIndex != null
    ) {
      advanceResetFlow(dispatch, navigation, store.getState(), flowParams.resetStepIndex)
    }
  }, [video, dispatch, route.params?.resetFlowId, route.params?.resetStepIndex, navigation])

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
      <SafeAreaView style={[styles.safe, styles.root]}>
        <HeaderBackButton
          onPress={() => leaveToMainOrBack(navigation)}
          color={Theme.color.textPrimary}
        />
        <Text style={styles.missing}>
          {videoId
            ? 'This video is no longer in the catalogue.'
            : 'Open a video from the library to play.'}
        </Text>
      </SafeAreaView>
    )
  }

  const nextTitle = !inDailyFlow && next && next.id !== video.id ? next.title : undefined
  const showChrome = !landscapeFullscreen
  const onBackPress = () => {
    stopVideoSession()
    if (inDailyFlow) {
      if (resetCtx?.canGoBack) {
        resetBack()
      } else {
        resetExit()
      }
      return
    }
    leaveToMainOrBack(navigation)
  }
  const onClosePress = () => {
    stopVideoSession()
    if (inDailyFlow) {
      resetExit()
      return
    }
    leaveToMainOrBack(navigation)
  }
  const onDonePress = () => {
    stopVideoSession()
    if (inDailyFlow) {
      resetNext()
      return
    }
    leaveToMainOrBack(navigation)
  }

  const kicker = inDailyFlow
    ? `DAILY FLOW · STEP ${resetCtx.stepIndex + 1}/${resetCtx.totalSteps}`
    : playlist?.title?.toUpperCase() ?? 'GUIDED'
  const progressSuffix =
    !inDailyFlow && isCourse && courseCount > 0 ? ` · ${video.order}/${courseCount}` : ''

  return (
    <View style={[styles.root, landscapeFullscreen && styles.rootLandscape]}>
      <StatusBar hidden={landscapeFullscreen} />
      {!landscapeFullscreen ? <Atmosphere /> : null}
      <SafeAreaView
        style={styles.safe}
        edges={landscapeFullscreen ? [] : ['top', 'left', 'right', 'bottom']}
      >
        {showChrome ? (
          <Animated.View
            style={[
              styles.chromeBlock,
              {
                opacity: enterOpacity,
                transform: [{ translateY: enterY }],
              },
            ]}
          >
            <View style={styles.topBar}>
              <Pressable
                onPress={onBackPress}
                style={({ pressed }) => [styles.chromeBtn, pressed && styles.chromePressed]}
                accessibilityRole="button"
                accessibilityLabel="Go back"
              >
                <Icon name="chevron-back" size={26} color={Theme.color.textPrimary} />
              </Pressable>

              <View style={styles.topActions}>
                <DsText variant="caption" tone="secondary" style={styles.durationText}>
                  {video.durationLabel}
                </DsText>
                <Pressable
                  onPress={onClosePress}
                  style={({ pressed }) => [styles.chromeBtn, pressed && styles.chromePressed]}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  hitSlop={4}
                >
                  <Icon name="close" size={26} color={Theme.color.textPrimary} />
                </Pressable>
              </View>
            </View>

            <View style={styles.titleBlock}>
              <DsText variant="eyebrow" numberOfLines={1}>
                {kicker}
                {progressSuffix}
              </DsText>
              <DsText variant="title" numberOfLines={2} style={styles.dsTitle}>
                {video.title}
              </DsText>
              {video.promise &&
              !video.promise
                .toLowerCase()
                .replace(/[^a-z]/g, '')
                .includes(
                  video.title
                    .toLowerCase()
                    .replace(/^\d+-min /, '')
                    .replace(/[^a-z]/g, '')
                ) ? (
                <DsText
                  variant="caption"
                  tone="secondary"
                  numberOfLines={1}
                  style={styles.dsWhisper}
                >
                  {video.promise}
                </DsText>
              ) : null}
            </View>
          </Animated.View>
        ) : null}

        {showChrome && video.sensitiveDisclaimer ? <GuidedVideoCrisisDisclaimer /> : null}

        <Animated.View
          style={[
            styles.stageWrap,
            landscapeFullscreen && styles.stageWrapLandscape,
            !landscapeFullscreen && {
              opacity: enterOpacity,
              transform: [{ translateY: enterY }],
            },
          ]}
        >
          {playerMounted ? (
            <GuidedVideoStage
              youtubeId={video.youtubeId}
              replayNonce={replayNonce}
              onEnded={onEnded}
              showControls={!ended}
              playbackStartSec={trim?.startSec ?? 0}
              playbackEndPadSec={trim?.endPadSec ?? 0}
              playbackEndAtSec={trim?.endAtSec ?? 0}
              fillScreen={landscapeFullscreen}
              onFullscreen={
                landscapeFullscreen
                  ? undefined
                  : () => {
                      void enterLandscape()
                    }
              }
            />
          ) : null}
          {landscapeFullscreen ? (
            <Pressable
              onPress={() => {
                void exitLandscape()
              }}
              style={styles.exitLandscapeBtn}
              accessibilityRole="button"
              accessibilityLabel="Exit fullscreen"
            >
              <Icon name="contract-outline" size={16} color="#EEF3EE" />
              <Text style={styles.exitLandscapeText}>Exit fullscreen</Text>
            </Pressable>
          ) : null}
          {ended ? (
            <View style={styles.endOverlay}>
              <GuidedVideoEndOverlay
                videoTitle={video.title}
                nextTitle={nextTitle}
                isCourse={isCourse}
                autoplayNext={autoplayNext}
                onReplay={onReplay}
                onNext={nextTitle ? onNext : undefined}
                onDone={onDonePress}
              />
            </View>
          ) : null}
        </Animated.View>
        {resetCtx && !landscapeFullscreen ? (
          <View style={styles.resetFlowDock} pointerEvents="box-none">
            <ResetFlowNavBar
              canGoBack={resetCtx.canGoBack}
              canGoNext={resetCtx.canGoNext}
              onBack={() => {
                stopVideoSession()
                resetBack()
              }}
              onNext={() => {
                stopVideoSession()
                resetNext()
              }}
            />
          </View>
        ) : null}
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Theme.color.bg },
  rootLandscape: { backgroundColor: '#0B1411' },
  safe: { flex: 1 },
  chromeBlock: {
    zIndex: 2,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 2,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chromeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Theme.color.surface,
  },
  chromePressed: { opacity: 0.78 },
  durationText: { paddingHorizontal: 8 },
  dsTitle: { marginTop: 8 },
  dsWhisper: { marginTop: 8 },
  titleBlock: {
    paddingHorizontal: 0,
    paddingBottom: 2,
  },
  exitLandscapeBtn: {
    position: 'absolute',
    top: Platform.OS === 'web' ? 12 : 40,
    right: 12,
    zIndex: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(11, 20, 18, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  exitLandscapeText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#EEF3EE',
  },
  stageWrap: {
    flex: 1,
    position: 'relative',
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    minHeight: 0,
    zIndex: 2,
  },
  stageWrapLandscape: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
  },
  endOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 30,
  },
  resetFlowDock: {
    zIndex: 40,
  },
  missing: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: Theme.color.textSecondary,
    padding: 24,
  },
})
