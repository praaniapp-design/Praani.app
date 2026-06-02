import { CompositeNavigationProp, RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { Audio, AVPlaybackStatus } from 'expo-av'
import * as React from 'react'
import { useCallback } from 'react'
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import FavouriteButton from '../../components/FavouriteButton'
import { HeaderBackButton } from '../../components/ui/HeaderBackButton'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'
import { Meditation } from '../../data/meditations'
import { useAppDispatch, useAppSelector, useMeditation, useMsToTime } from '../../hooks'
import { completed, updateFavourite } from '../../redux/meditationSlice'
import { selectFavourites, selectFilePaths } from '../../redux/selectors'
import { HomeParamList, MainStackParamList } from '../../types'
import NotFoundScreen from '../NotFoundScreen'
import PlayerControls from './PlayerControls'

type PlayRouteProp = RouteProp<HomeParamList, 'PlayScreen'>
type PlayNavProp = CompositeNavigationProp<
  StackNavigationProp<HomeParamList, 'PlayScreen'>,
  StackNavigationProp<MainStackParamList>
>

interface Props {
  navigation: PlayNavProp
  route: PlayRouteProp
}

export default function PlayScreen({ route, navigation }: Props) {
  const { id } = route.params
  const meditation = useMeditation(id)
  const favourites = useAppSelector(selectFavourites)
  const [isLoadingAudio, setIsLoadingAudio] = React.useState(true)
  const [audioError, setAudioError] = React.useState<string | null>(null)
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [sound, setSound] = React.useState<Audio.Sound>()
  const [positionMillis, setPositionMillis] = React.useState(0)
  const [durationMills, setDurationMills] = React.useState(0)
  const durationTime = useMsToTime(durationMills)
  const positionTime = useMsToTime(positionMillis)
  const dispatch = useAppDispatch()
  const uri = meditation?.uri || ''
  const filepaths = useAppSelector(selectFilePaths)

  const isFavourited = favourites.some((item: Meditation) => item.id === meditation?.id)

  const onFavourite = () => {
    dispatch(updateFavourite(meditation))
  }

  const onPlaybackStatusUpdate = useCallback(
    (playbackStatus: AVPlaybackStatus) => {
      if (!playbackStatus.isLoaded) return
      if (playbackStatus.positionMillis != null) {
        setPositionMillis(playbackStatus.positionMillis)
      }
      if (playbackStatus.durationMillis != null) {
        setDurationMills(playbackStatus.durationMillis)
      }
      if (playbackStatus.didJustFinish) {
        dispatch(completed(playbackStatus.durationMillis || 0))
        setIsPlaying(false)
        navigation.replace('CompletedScreen')
      }
    },
    [dispatch, navigation]
  )

  const loadAudio = useCallback(async () => {
    if (!uri) return
    const filename = uri.split('/').pop() ?? ''
    const filepath = filepaths.find((file) => file.split('/').pop() === filename)

    setIsLoadingAudio(true)
    setAudioError(null)

    try {
      await Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      })

      if (filepath) {
        const _sound = new Audio.Sound()
        _sound.setOnPlaybackStatusUpdate(onPlaybackStatusUpdate)
        await _sound.loadAsync({ uri: filepath })
        setSound(_sound)
      } else {
        const { sound: _sound } = await Audio.Sound.createAsync({ uri }, {}, onPlaybackStatusUpdate)
        setSound(_sound)
      }
    } catch (e) {
      setAudioError(e instanceof Error ? e.message : 'Could not load audio')
      setSound(undefined)
    } finally {
      setIsLoadingAudio(false)
    }
  }, [uri, filepaths, onPlaybackStatusUpdate])

  React.useEffect(() => {
    return sound
      ? () => {
          void sound.unloadAsync()
        }
      : undefined
  }, [sound])

  React.useEffect(() => {
    void loadAudio()
  }, [loadAudio])

  const replay = async () => {
    await sound?.setPositionAsync(Math.max(0, positionMillis - 10 * 1000))
  }

  const forward = async () => {
    await sound?.setPositionAsync(positionMillis + 10 * 1000)
  }

  const play = async () => {
    if (sound) {
      await sound.playAsync()
      setIsPlaying(true)
    }
  }

  const pause = async () => {
    if (sound) {
      await sound.pauseAsync()
      setIsPlaying(false)
    }
  }

  if (!meditation) {
    return <NotFoundScreen />
  }

  const { title, subtitle, image } = meditation

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.topBar}>
        <HeaderBackButton onPress={() => navigation.goBack()} />
        <Text style={styles.topTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.topBarSpacer} />
      </View>

      <View style={styles.content}>
        <FavouriteButton
          isFavourited={isFavourited}
          style={styles.favourite}
          onPress={onFavourite}
        />

        {isLoadingAudio ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={YogaTheme.accent} />
            <Text style={styles.loadingText}>Preparing audio…</Text>
          </View>
        ) : audioError ? (
          <View style={styles.centered} accessibilityRole="alert" accessibilityLiveRegion="polite">
            <Text style={styles.errorText}>{audioError}</Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => void loadAudio()}
              accessibilityRole="button"
              accessibilityLabel="Retry loading audio"
            >
              <Text style={styles.retryText}>Try again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Image
              source={image}
              style={styles.image}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
            />
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <PlayerControls
              isPlaying={isPlaying}
              play={play}
              pause={pause}
              replay={replay}
              forward={forward}
              positionTime={positionTime}
              durationTime={durationTime}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.appBackground },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  topBarSpacer: { width: 44 },
  topTitle: {
    flex: 1,
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: YogaTheme.text,
    textAlign: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textMuted,
  },
  errorText: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: YogaTheme.text,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  retryBtn: {
    backgroundColor: YogaTheme.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: YogaTheme.radius.pill,
    minHeight: 44,
    justifyContent: 'center',
  },
  retryText: {
    fontFamily: HomeFonts.bold,
    color: '#FFFFFF',
    fontSize: 15,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    textAlign: 'center',
    color: YogaTheme.text,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    textAlign: 'center',
    color: YogaTheme.textSecondary,
    marginBottom: 28,
  },
  image: {
    width: '100%',
    maxWidth: 300,
    height: 300,
    marginBottom: 24,
    borderRadius: YogaTheme.radius.lg,
    alignSelf: 'center',
  },
  favourite: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 2,
  },
})
