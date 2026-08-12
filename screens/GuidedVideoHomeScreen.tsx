import React from 'react'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HabitGlassCard } from '../components/habits/HabitGlassCard'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { HabitTheme } from '../constants/HabitTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { getGuidedPlaylist, videosForPlaylist, youtubeThumbUrl } from '../data/guidedVideos'
import type { GuidedVideo } from '../data/guidedVideos'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'GuidedVideoHome'>
}

const PLAYLIST_ID = 'calm_down_playlist' as const

export function GuidedVideoHomeScreen({ navigation }: Props): React.ReactElement {
  const tabPad = useStudioHubTabBarPadding()
  const playlist = getGuidedPlaylist(PLAYLIST_ID)
  const videos = videosForPlaylist(PLAYLIST_ID)

  const openVideo = (video: GuidedVideo) => {
    navigation.navigate('GuidedVideoPlayer', { videoId: video.id })
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#152034', '#0C101A', HabitTheme.bg]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
        </View>
        <ScreenScrollView contentContainerStyle={[styles.scroll, { paddingBottom: tabPad }]}>
          <Text style={styles.kicker}>GUIDED VIDEO</Text>
          <Text style={styles.title}>Calm the mind</Text>
          <Text style={styles.intro}>
            Short films for the moments that spike. Watch in the app — we stay with you at the end.
          </Text>

          {playlist ? (
            <View style={styles.chip}>
              <Text style={styles.chipText}>{playlist.title}</Text>
            </View>
          ) : null}

          {videos.map((video) => (
            <Pressable
              key={video.id}
              onPress={() => openVideo(video)}
              style={({ pressed }) => [pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel={`${video.title}, ${video.durationLabel}`}
            >
              <HabitGlassCard style={styles.card} accentEdge>
                <View style={styles.thumbWrap}>
                  <Image
                    source={{ uri: youtubeThumbUrl(video.youtubeId) }}
                    style={styles.thumb}
                    resizeMode="cover"
                  />
                  <LinearGradient
                    colors={['transparent', 'rgba(8,10,18,0.75)']}
                    style={styles.thumbFade}
                  />
                  <View style={styles.playBadge}>
                    <Icon name="play" size={16} color="#0A0B14" />
                  </View>
                  <Text style={styles.duration}>{video.durationLabel}</Text>
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>{video.title}</Text>
                  <Text style={styles.promise}>{video.promise}</Text>
                  <Text style={styles.why}>{video.why}</Text>
                  <View style={styles.rowCta}>
                    <Text style={styles.watch}>Watch in app</Text>
                    <Icon name="chevron-forward" size={16} color={HabitTheme.accent} />
                  </View>
                </View>
              </HabitGlassCard>
            </Pressable>
          ))}
        </ScreenScrollView>
        <StudioHubTabBar />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HabitTheme.bg },
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 12,
    paddingTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  scroll: { paddingHorizontal: 20 },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: HabitTheme.accent,
    marginTop: 4,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 34,
    color: HabitTheme.text,
    letterSpacing: -0.6,
    marginTop: 6,
  },
  intro: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: HabitTheme.textMuted,
    marginTop: 8,
    marginBottom: 16,
  },
  chip: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(92,225,230,0.35)',
    backgroundColor: 'rgba(92,225,230,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 16,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HabitTheme.accent,
  },
  pressed: { opacity: 0.92 },
  card: {
    marginBottom: 14,
    overflow: 'hidden',
    padding: 0,
  },
  thumbWrap: {
    height: 168,
    backgroundColor: '#0C101A',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  thumbFade: {
    ...StyleSheet.absoluteFillObject,
  },
  playBadge: {
    position: 'absolute',
    left: 14,
    bottom: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: HabitTheme.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  duration: {
    position: 'absolute',
    right: 14,
    bottom: 16,
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  cardBody: {
    padding: 16,
  },
  cardTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: HabitTheme.text,
    letterSpacing: -0.2,
  },
  promise: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textSecondary,
    marginTop: 4,
  },
  why: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 19,
    color: HabitTheme.textMuted,
    marginTop: 8,
  },
  rowCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 12,
  },
  watch: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HabitTheme.accent,
  },
})
