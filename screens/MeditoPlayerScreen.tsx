import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native'
import { Audio, AVPlaybackStatus } from 'expo-av'
import { StatusBar } from 'expo-status-bar'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ListenSessionStage } from '../components/medito/ListenSessionStage'
import { PlayerAtmosphereBackground } from '../components/session/PlayerAtmosphereBackground'
import { MeditoTransportControls } from '../components/medito/MeditoTransportControls'
import { HomeFonts } from '../constants/HomeTypography'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import { ListenSessionTheme } from '../constants/ListenSessionTheme'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import type { MainStackParamList } from '../types'
import { useMsToTime } from '../hooks'
import {
  getBackgroundVolume,
  getSelectedBackgroundSound,
} from '../services/medito/meditoBackgroundPrefs'
import { downloadMeditoTrack, isMeditoTrackDownloaded } from '../services/medito/meditoDownloads'
import { resolveMeditoMediaUrl } from '../services/medito/meditoImages'
import { store } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import { useDispatch } from 'react-redux'
import { ResetFlowNextButton } from '../components/reset/ResetFlowNextButton'
import { useResetFlowNav } from '../hooks/useResetFlowNav'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../utils/resetFlowNavigation'
import { canAccessEssentialsTrack, canAccessMeditoTrack } from '../services/billing/contentAccess'
import { openMembershipScreen } from '../services/billing/membershipNav'
import { displaySessionTitle } from '../utils/displaySessionText'
import { Icon } from '../components/ui/Icon'
import { completeSession } from '../redux/yogaSlice'
import { leaveToMainOrBack } from '../utils/navigateToMain'
import { useSessionLeaveGuard } from '../hooks/useSessionLeaveGuard'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoPlayer'>
  route: RouteProp<MainStackParamList, 'MeditoPlayer'>
}

export const MeditoPlayerScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useDispatch<AppDispatch>()
  const params = route.params
  const audioUrl = params?.audioUrl ?? ''
  const title = params?.title ?? ''
  const coverUrl = params?.coverUrl ?? ''
  const hasBackgroundSound = params?.hasBackgroundSound
  const trackId = params?.trackId ?? ''
  const fileId = params?.fileId ?? ''
  const remoteAudioUrl = params?.remoteAudioUrl
  const source = params?.source ?? 'medito'
  const resetFlowId = params?.resetFlowId
  const resetStepIndex = params?.resetStepIndex
  const missingSession = !params?.audioUrl || !params?.title
  const insets = useSafeAreaInsets()
  const displayTitle = displaySessionTitle(title)

  const resetFlowParams =
    resetFlowId != null && resetStepIndex != null ? { resetFlowId, resetStepIndex } : undefined
  const { ctx: resetCtx, onNext: resetNext, onExit: resetExit } = useResetFlowNav(resetFlowParams)

  const [isLoadingAudio, setIsLoadingAudio] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isDownloaded, setIsDownloaded] = useState(false)
  const [isDownloading, setIsDownloading] = useState(false)
  const [positionMillis, setPositionMillis] = useState(0)
  const [durationMillis, setDurationMillis] = useState(0)

  const mainSoundRef = useRef<Audio.Sound | null>(null)
  const bgSoundRef = useRef<Audio.Sound | null>(null)
  const loadGeneration = useRef(0)

  const durationTime = useMsToTime(durationMillis)
  const positionTime = useMsToTime(positionMillis)

  const unloadAll = useCallback(async () => {
    if (mainSoundRef.current) {
      try {
        await mainSoundRef.current.stopAsync()
      } catch {
        /* already stopped */
      }
      await mainSoundRef.current.unloadAsync()
      mainSoundRef.current = null
    }
    if (bgSoundRef.current) {
      try {
        await bgSoundRef.current.stopAsync()
      } catch {
        /* already stopped */
      }
      await bgSoundRef.current.unloadAsync()
      bgSoundRef.current = null
    }
    setIsPlaying(false)
  }, [])

  useSessionLeaveGuard(() => {
    loadGeneration.current += 1
    return unloadAll()
  })

  const handleResetNext = useCallback(async () => {
    loadGeneration.current += 1
    await unloadAll()
    resetNext()
  }, [unloadAll, resetNext])

  const handleResetExit = useCallback(async () => {
    loadGeneration.current += 1
    await unloadAll()
    resetExit()
  }, [unloadAll, resetExit])

  const navigationRef = useRef(navigation)
  navigationRef.current = navigation

  const onPlaybackStatusUpdate = useCallback(
    (status: AVPlaybackStatus) => {
      if (!status.isLoaded) {
        if ('error' in status && status.error) {
          setLoadError(typeof status.error === 'string' ? status.error : 'Playback failed')
          setIsLoadingAudio(false)
          setIsPlaying(false)
        }
        return
      }
      setIsPlaying(!!status.isPlaying)
      setIsLoadingAudio(false)
      if (status.positionMillis != null) {
        setPositionMillis(status.positionMillis)
      }
      if (status.durationMillis != null) {
        setDurationMillis(status.durationMillis)
      }
      if (status.didJustFinish) {
        setIsPlaying(false)
        const durationMinutes = Math.max(
          1,
          Math.ceil((status.durationMillis ?? status.positionMillis ?? 60000) / 60000)
        )
        dispatch(
          completeSession({
            courseId: trackId || fileId || title || 'meditate',
            completedAt: new Date().toISOString(),
            durationMinutes,
            uniquePoseSlugs: 0,
            modality: 'meditate',
          })
        )
        unloadAll().then(() => {
          const resetParams =
            resetFlowId != null && resetStepIndex != null
              ? { resetFlowId, resetStepIndex }
              : undefined
          if (shouldAdvanceResetFlow(resetParams, store.getState())) {
            advanceResetFlow(dispatch, navigationRef.current, store.getState(), resetStepIndex!)
            return
          }
          navigationRef.current.goBack()
        })
      }
    },
    [unloadAll, dispatch, resetFlowId, resetStepIndex, trackId, fileId, title]
  )

  const loadAudio = useCallback(async () => {
    if (!params?.audioUrl) {
      return
    }
    const gen = ++loadGeneration.current
    setIsLoadingAudio(true)
    setLoadError(null)

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      })

      const downloaded = await isMeditoTrackDownloaded(trackId, fileId)
      const canAccess =
        source === 'essentials'
          ? canAccessEssentialsTrack(store.getState(), trackId)
          : canAccessMeditoTrack(store.getState(), trackId)
      if (!downloaded && !canAccess) {
        openMembershipScreen()
        setIsLoadingAudio(false)
        leaveToMainOrBack(navigation)
        return
      }

      await unloadAll()

      const { sound: mainSound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        {},
        onPlaybackStatusUpdate
      )
      if (gen !== loadGeneration.current) {
        await mainSound.unloadAsync()
        return
      }
      mainSoundRef.current = mainSound
      // Show the animation layer as soon as the track is ready — do not wait for playAsync.
      setIsLoadingAudio(false)

      if (hasBackgroundSound) {
        const [bgSound, volume] = await Promise.all([
          getSelectedBackgroundSound(),
          getBackgroundVolume(),
        ])
        if (bgSound?.path && gen === loadGeneration.current) {
          const bgUri = bgSound.path.startsWith('http')
            ? bgSound.path
            : resolveMeditoMediaUrl(bgSound.path)
          const { sound: bg } = await Audio.Sound.createAsync(
            { uri: bgUri },
            { isLooping: true, volume }
          )
          if (gen !== loadGeneration.current) {
            await bg.unloadAsync()
            return
          }
          bgSoundRef.current = bg
          await bg.playAsync()
        }
      }

      if (gen !== loadGeneration.current) {
        return
      }
      await mainSound.playAsync()
      // isPlaying is driven by onPlaybackStatusUpdate so UI matches real playback.
    } catch (e) {
      if (gen === loadGeneration.current) {
        setLoadError(e instanceof Error ? e.message : 'Could not load audio.')
        setIsLoadingAudio(false)
        setIsPlaying(false)
      }
    }
  }, [
    audioUrl,
    hasBackgroundSound,
    unloadAll,
    onPlaybackStatusUpdate,
    trackId,
    fileId,
    navigation,
    source,
    params?.audioUrl,
  ])

  useEffect(() => {
    loadAudio()
    return () => {
      loadGeneration.current += 1
      unloadAll()
    }
  }, [loadAudio, unloadAll])

  useEffect(() => {
    isMeditoTrackDownloaded(trackId, fileId).then(setIsDownloaded)
  }, [trackId, fileId])

  const handleDownload = async () => {
    if (isDownloaded) {
      navigation.push('MeditoDownloads')
      return
    }
    if (!remoteAudioUrl) {
      Alert.alert('Download unavailable', 'No remote audio URL for this session.')
      return
    }
    const canAccess =
      source === 'essentials'
        ? canAccessEssentialsTrack(store.getState(), trackId)
        : canAccessMeditoTrack(store.getState(), trackId)
    if (!canAccess) {
      openMembershipScreen()
      return
    }
    setIsDownloading(true)
    try {
      await downloadMeditoTrack({
        trackId,
        fileId,
        title,
        coverUrl,
        audioPath: remoteAudioUrl,
        hasBackgroundSound,
      })
      setIsDownloaded(true)
      Alert.alert('Saved', ListenLibraryCopy.savedOfflineAlert)
    } catch (e) {
      Alert.alert(
        'Download failed',
        e instanceof Error ? e.message : 'Could not save this session.'
      )
    } finally {
      setIsDownloading(false)
    }
  }

  const getMainSound = () => mainSoundRef.current

  const replay = async () => {
    const s = getMainSound()
    if (s) {
      await s.setPositionAsync(Math.max(0, positionMillis - 10000))
    }
  }

  const forward = async () => {
    const s = getMainSound()
    if (s) {
      await s.setPositionAsync(positionMillis + 10000)
    }
  }

  const play = async () => {
    await getMainSound()?.playAsync()
    await bgSoundRef.current?.playAsync()
    setIsPlaying(true)
  }

  const pause = async () => {
    await getMainSound()?.pauseAsync()
    await bgSoundRef.current?.pauseAsync()
    setIsPlaying(false)
  }

  const handleClose = async () => {
    if (resetCtx) {
      await handleResetExit()
      return
    }
    loadGeneration.current += 1
    await unloadAll()
    leaveToMainOrBack(navigation)
  }

  if (missingSession) {
    return (
      <View style={[styles.root, styles.missingRoot]}>
        <StatusBar style="dark" />
        <Text style={styles.missingTitle}>Session not found</Text>
        <Text style={styles.missingBody}>Open a session from Listen or your library.</Text>
        <TouchableOpacity
          onPress={() => leaveToMainOrBack(navigation)}
          style={styles.missingBtn}
          accessibilityRole="button"
          accessibilityLabel="Go home"
        >
          <Text style={styles.missingBtnText}>Go home</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <PlayerAtmosphereBackground />

      <View style={[styles.content, { paddingTop: insets.top + 8 }]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeBtn}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Close session"
          >
            <Icon name="close" size={22} color={PraaniTheme.card} />
          </TouchableOpacity>
          <View style={styles.topActions}>
            <TouchableOpacity
              onPress={handleDownload}
              style={styles.iconBtn}
              disabled={isDownloading}
              accessibilityLabel={
                isDownloaded
                  ? ListenLibraryCopy.openSavedOffline
                  : ListenLibraryCopy.downloadSession
              }
            >
              {isDownloading ? (
                <ActivityIndicator size="small" color={PraaniTheme.primary} />
              ) : (
                <Icon
                  name={isDownloaded ? 'checkmark-done-outline' : 'download-outline'}
                  size={22}
                  color={PraaniTheme.ink}
                />
              )}
            </TouchableOpacity>
            {hasBackgroundSound ? (
              <TouchableOpacity
                onPress={() => navigation.navigate('MeditoBackgroundSounds')}
                style={styles.bgBtn}
              >
                <Text style={styles.bgBtnText}>{ListenLibraryCopy.playerAmbient}</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View style={styles.mainArea}>
          {loadError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{loadError}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={loadAudio}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <ListenSessionStage isPlaying={isPlaying} />
              {isLoadingAudio ? (
                <View style={styles.loadingOverlay} pointerEvents="none">
                  <ActivityIndicator size="large" color={ListenSessionTheme.playAccent} />
                </View>
              ) : null}
            </>
          )}
        </View>

        <View style={[styles.footer, { paddingBottom: insets.bottom + (resetCtx ? 56 : 16) }]}>
          <Text style={styles.title} numberOfLines={2}>
            {displayTitle}
          </Text>
          {!loadError ? (
            <MeditoTransportControls
              isPlaying={isPlaying}
              onPlayPause={isPlaying ? pause : play}
              onReplay={replay}
              onForward={forward}
              positionTime={positionTime}
              durationTime={durationTime}
              accentColor={ListenSessionTheme.playAccent}
            />
          ) : null}
        </View>
      </View>

      {resetCtx ? (
        <ResetFlowNextButton
          floating
          onPress={handleResetNext}
          label={resetCtx.canGoNext ? 'Next session' : 'Finish flow'}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#F3EEE4',
    overflow: 'hidden',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: HomeStudioTheme.glassSurface,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: ListenSessionTheme.accent,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: ListenSessionTheme.accent,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.45,
        shadowRadius: 6,
      },
      android: { elevation: 4 },
      default: {},
    }),
  },
  bgBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: HomeStudioTheme.glassSurface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  bgBtnText: {
    color: PraaniTheme.ink,
    fontSize: 13,
    fontFamily: HomeFonts.semiBold,
  },
  mainArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: ListenSessionTheme.text,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 26,
  },
  errorBox: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    color: ListenSessionTheme.text,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: PraaniTheme.card,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  retryText: {
    color: PraaniTheme.primary,
    fontFamily: HomeFonts.bold,
    fontSize: 15,
  },
  missingRoot: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  missingTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: ListenSessionTheme.text,
    marginBottom: 8,
  },
  missingBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  missingBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: PraaniTheme.primary,
  },
  missingBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: PraaniTheme.card,
  },
})
