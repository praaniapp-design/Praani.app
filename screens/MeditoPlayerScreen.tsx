import React, { useCallback, useEffect, useRef, useState } from 'react'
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
import { MaterialIcons } from '@expo/vector-icons'
import { Audio, AVPlaybackStatus } from 'expo-av'
import { BlurView } from 'expo-blur'
import { StatusBar } from 'expo-status-bar'
import { StackNavigationProp } from '@react-navigation/stack'
import { RouteProp } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BreathPetalRing } from '../components/medito/BreathPetalRing'
import { MeditoTransportControls } from '../components/medito/MeditoTransportControls'
import Colors from '../constants/Colors'
import type { MainStackParamList } from '../types'
import { useMsToTime } from '../hooks'
import {
  getBackgroundVolume,
  getSelectedBackgroundSound,
} from '../services/medito/meditoBackgroundPrefs'
import { downloadMeditoTrack, isMeditoTrackDownloaded } from '../services/medito/meditoDownloads'
import { resolveMeditoImageUrl, resolveMeditoMediaUrl } from '../services/medito/meditoImages'
import { store } from '../redux/store'
import { canAccessMeditoTrack } from '../services/billing/contentAccess'
import { usePaywall } from '../components/billing/BillingPaywallProvider'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoPlayer'>
  route: RouteProp<MainStackParamList, 'MeditoPlayer'>
}

export const MeditoPlayerScreen: React.FC<Props> = ({ navigation, route }) => {
  const { openPaywall } = usePaywall()
  const { audioUrl, title, coverUrl, hasBackgroundSound, trackId, fileId, remoteAudioUrl } =
    route.params
  const insets = useSafeAreaInsets()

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
  const coverUri = resolveMeditoImageUrl(coverUrl)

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

  const navigationRef = useRef(navigation)
  navigationRef.current = navigation

  const onPlaybackStatusUpdate = useCallback(
    (status: AVPlaybackStatus) => {
      if (status.isLoaded) {
        if (status.positionMillis != null) setPositionMillis(status.positionMillis)
        if (status.durationMillis != null) setDurationMillis(status.durationMillis)
        if (status.didJustFinish) {
          setIsPlaying(false)
          unloadAll().then(() => navigationRef.current.goBack())
        }
      }
    },
    [unloadAll]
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
      if (!downloaded && !canAccessMeditoTrack(store.getState(), trackId)) {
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
          const { sound: bg } = await Audio.Sound.createAsync(
            { uri: resolveMeditoMediaUrl(bgSound.path) },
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
    if (!canAccessMeditoTrack(store.getState(), trackId)) {
      openPaywall()
      return
    }
    const remote = remoteAudioUrl ?? (audioUrl.startsWith('http') ? audioUrl : null)
    if (!remote) {
      Alert.alert('Download unavailable', 'No remote audio URL for this session.')
      return
    }
    setIsDownloading(true)
    try {
      await downloadMeditoTrack({
        trackId,
        fileId,
        title,
        coverUrl,
        audioPath: remote,
        hasBackgroundSound,
      })
      setIsDownloaded(true)
      Alert.alert('Saved', 'This session is now available offline in Downloads.')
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
    loadGeneration.current += 1
    await unloadAll()
    navigation.goBack()
  }

  const blurSupported = Platform.OS === 'ios' || Platform.OS === 'android'

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {coverUri ? (
        <ImageBackground
          source={{ uri: coverUri }}
          style={StyleSheet.absoluteFillObject}
          resizeMode="cover"
        />
      ) : (
        <View style={[StyleSheet.absoluteFillObject, styles.fallbackBg]} />
      )}

      {blurSupported ? (
        <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFillObject} />
      ) : null}
      <View
        style={[StyleSheet.absoluteFillObject, styles.scrim, !blurSupported && styles.scrimStrong]}
      />

      <View style={[styles.content, { paddingTop: insets.top + 8 }]}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={handleClose} style={styles.closeBtn} hitSlop={12}>
            <Text style={styles.closeText}>Close</Text>
          </TouchableOpacity>
          <View style={styles.topActions}>
            <TouchableOpacity
              onPress={handleDownload}
              style={styles.iconBtn}
              disabled={isDownloading}
              accessibilityLabel={isDownloaded ? 'Open downloads' : 'Download session'}
            >
              {isDownloading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <MaterialIcons
                  name={isDownloaded ? 'download-done' : 'download'}
                  size={22}
                  color="#fff"
                />
              )}
            </TouchableOpacity>
            {hasBackgroundSound ? (
              <TouchableOpacity
                onPress={() => navigation.navigate('MeditoBackgroundSounds')}
                style={styles.bgBtn}
              >
                <Text style={styles.bgBtnText}>Background</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View style={styles.mainArea}>
          {isLoadingAudio ? (
            <ActivityIndicator size="large" color="#fff" />
          ) : loadError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{loadError}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={loadAudio}>
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <BreathPetalRing isPlaying={isPlaying} lightTheme />
          )}
        </View>

        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
          {!loadError && !isLoadingAudio ? (
            <MeditoTransportControls
              isPlaying={isPlaying}
              onPlayPause={isPlaying ? pause : play}
              onReplay={replay}
              onForward={forward}
              positionTime={positionTime}
              durationTime={durationTime}
              accentColor={Colors.light.primary}
              lightTheme
            />
          ) : null}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#152238',
  },
  fallbackBg: {
    backgroundColor: '#152238',
  },
  scrim: {
    backgroundColor: 'rgba(21, 34, 56, 0.45)',
  },
  scrimStrong: {
    backgroundColor: 'rgba(21, 34, 56, 0.65)',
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
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  closeText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bgBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  bgBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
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
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 26,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  errorBox: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  errorText: {
    color: '#fff',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
})
