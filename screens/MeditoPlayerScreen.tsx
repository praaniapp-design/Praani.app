import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ImageSourcePropType } from 'react-native'
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native'
import { Audio, AVPlaybackStatus } from 'expo-av'
import { BlurView } from 'expo-blur'
import { StatusBar } from 'expo-status-bar'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ListenSessionStage } from '../components/medito/ListenSessionStage'
import { MeditoTransportControls } from '../components/medito/MeditoTransportControls'
import { HomeFonts } from '../constants/HomeTypography'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import { pickListenBackdrop } from '../constants/ListenSessionBackdrops'
import { ListenSessionTheme } from '../constants/ListenSessionTheme'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import type { MainStackParamList } from '../types'
import { useMsToTime } from '../hooks'
import {
  getBackgroundVolume,
  getSelectedBackgroundSound,
} from '../services/medito/meditoBackgroundPrefs'
import { downloadMeditoTrack, isMeditoTrackDownloaded } from '../services/medito/meditoDownloads'
import { resolveMeditoImageUrl, resolveMeditoMediaUrl } from '../services/medito/meditoImages'
import { resolveListenCoverUrl } from '../services/listen/resolveListenMediaUrl'
import { store } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import { useDispatch } from 'react-redux'
import { ResetFlowNextButton } from '../components/reset/ResetFlowNextButton'
import { useResetFlowNav } from '../hooks/useResetFlowNav'
import { advanceResetFlow, shouldAdvanceResetFlow } from '../utils/resetFlowNavigation'
import { canAccessEssentialsTrack, canAccessMeditoTrack } from '../services/billing/contentAccess'
import { usePaywall } from '../components/billing/BillingPaywallProvider'
import { displaySessionTitle } from '../utils/displaySessionText'
import { Icon } from '../components/ui/Icon'
import { completeSession } from '../redux/yogaSlice'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoPlayer'>
  route: RouteProp<MainStackParamList, 'MeditoPlayer'>
}

export const MeditoPlayerScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useDispatch<AppDispatch>()
  const { openPaywall } = usePaywall()
  const {
    audioUrl,
    title,
    coverUrl,
    hasBackgroundSound,
    trackId,
    fileId,
    remoteAudioUrl,
    source = 'medito',
    resetFlowId,
    resetStepIndex,
  } = route.params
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
  const coverUri =
    source === 'essentials'
      ? resolveListenCoverUrl(coverUrl) ?? resolveMeditoImageUrl(coverUrl)
      : resolveMeditoImageUrl(coverUrl)

  const hasSessionCover = Boolean(coverUri?.trim())

  const backdropSource = useMemo((): ImageSourcePropType => {
    if (hasSessionCover) return { uri: coverUri! }
    return pickListenBackdrop(trackId || fileId || title)
  }, [hasSessionCover, coverUri, trackId, fileId, title])

  const unloadAll = useCallback(async () => {
    if (mainSoundRef.current) {
      await mainSoundRef.current.unloadAsync()
      mainSoundRef.current = null
    }
    if (bgSoundRef.current) {
      await bgSoundRef.current.unloadAsync()
      bgSoundRef.current = null
    }
  }, [])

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
      if (status.positionMillis != null) setPositionMillis(status.positionMillis)
      if (status.durationMillis != null) setDurationMillis(status.durationMillis)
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
        openPaywall()
        setIsLoadingAudio(false)
        navigation.goBack()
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
          bgSoundRef.current = bg
          await bg.playAsync()
        }
      }

      await mainSound.playAsync()
      if (gen === loadGeneration.current) {
        setIsPlaying(true)
        setIsLoadingAudio(false)
      }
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
    openPaywall,
    source,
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
      openPaywall()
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
    if (s) await s.setPositionAsync(Math.max(0, positionMillis - 10000))
  }

  const forward = async () => {
    const s = getMainSound()
    if (s) await s.setPositionAsync(positionMillis + 10000)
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
    navigation.goBack()
  }

  const blurSupported = Platform.OS === 'ios' || Platform.OS === 'android'

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <ImageBackground
        source={backdropSource}
        style={StyleSheet.absoluteFillObject}
        resizeMode="cover"
      />

      {blurSupported ? (
        <BlurView
          intensity={
            hasSessionCover
              ? ListenSessionTheme.coverBlurIntensity
              : ListenSessionTheme.fallbackBlurIntensity
          }
          tint="light"
          style={StyleSheet.absoluteFillObject}
        />
      ) : null}
      <View
        style={[
          StyleSheet.absoluteFillObject,
          hasSessionCover ? styles.scrimWithCover : styles.scrim,
          !blurSupported && !hasSessionCover && styles.scrimStrong,
        ]}
      />

      <View style={[styles.content, { paddingTop: insets.top + 8 }]}>
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={handleClose}
            style={styles.closeBtn}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Close session"
          >
            <Icon name="close" size={22} color={PraaniTheme.ink} />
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
          {isLoadingAudio ? (
            <ActivityIndicator size="large" color={ListenSessionTheme.playAccent} />
          ) : loadError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{loadError}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={loadAudio}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ListenSessionStage isPlaying={isPlaying} />
          )}
        </View>

        <View style={[styles.footer, { paddingBottom: insets.bottom + (resetCtx ? 56 : 16) }]}>
          <Text style={styles.title} numberOfLines={2}>
            {displayTitle}
          </Text>
          {!loadError && !isLoadingAudio ? (
            <MeditoTransportControls
              isPlaying={isPlaying}
              onPlayPause={isPlaying ? pause : play}
              onReplay={replay}
              onForward={forward}
              positionTime={positionTime}
              durationTime={durationTime}
              accentColor={ListenSessionTheme.playAccent}
              lightTheme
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
    backgroundColor: PraaniTheme.canvas,
  },
  scrimWithCover: {
    backgroundColor: ListenSessionTheme.scrimWithCover,
  },
  scrim: {
    backgroundColor: ListenSessionTheme.scrim,
  },
  scrimStrong: {
    backgroundColor: ListenSessionTheme.scrimStrong,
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
    textShadowColor: HomeStudioTheme.accentWash,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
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
})
