import React, { useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { GuidedVideoCollectionCard } from '../components/guided/GuidedVideoCollectionCard'
import { GuidedVideoSectionHeader } from '../components/guided/GuidedVideoSectionHeader'
import { GuidedVideoHero } from '../components/guided/GuidedVideoHero'
import { GuidedVideoLibraryCard } from '../components/guided/GuidedVideoLibraryCard'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { GuidedSessionTheme } from '../constants/GuidedSessionTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HabitTheme } from '../constants/HabitTheme'
import {
  activeGuidedPlaylists,
  activeYogaPlaylists,
  getGuidedPlaylist,
  playlistPillars,
  playlistSessionSummary,
  videosForPlaylist,
} from '../data/guidedVideos'
import type { GuidedLibraryId, GuidedPlaylistId, GuidedVideo } from '../data/guidedVideos'
import { useContentAccess } from '../hooks/useContentAccess'
import type { MainStackParamList } from '../types'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'GuidedVideoHome'>
  route: RouteProp<MainStackParamList, 'GuidedVideoHome'>
}

function resolvePlaylistId(raw?: string): GuidedPlaylistId | undefined {
  if (
    raw === 'calm_down_playlist' ||
    raw === 'breathe_calm_playlist' ||
    raw === 'health_at_work_playlist' ||
    raw === 'psychhub_workplace_playlist' ||
    raw === 'yoga_video_playlist' ||
    raw === 'yoga_30_day_playlist' ||
    raw === 'yoga_7_day_beginner_playlist' ||
    raw === 'yoga_total_body_playlist' ||
    raw === 'yoga_office_break_playlist' ||
    raw === 'yoga_neck_shoulder_playlist' ||
    raw === 'yoga_stress_playlist' ||
    raw === 'yoga_flexibility_playlist' ||
    raw === 'yoga_seated_chair_playlist' ||
    raw === 'yoga_anxiety_playlist' ||
    raw === 'yoga_back_pain_playlist' ||
    raw === 'yoga_bedtime_playlist' ||
    raw === 'yoga_hips_core_playlist' ||
    raw === 'yoga_morning_wake_up_playlist' ||
    raw === 'yoga_weight_loss_playlist'
  ) {
    return raw
  }
  return undefined
}

function resolveLibrary(raw?: string): GuidedLibraryId | undefined {
  if (raw === 'yoga' || raw === 'guided') {
    return raw
  }
  return undefined
}

function PlaylistView({
  playlistId,
  navigation,
  tabPad,
}: {
  playlistId: GuidedPlaylistId
  navigation: StackNavigationProp<MainStackParamList, 'GuidedVideoHome'>
  tabPad: number
}): React.ReactElement {
  const { tryGuidedVideo } = useContentAccess()
  const playlist = getGuidedPlaylist(playlistId)
  const videos = videosForPlaylist(playlistId)
  const summary = playlistSessionSummary(playlistId)
  const pillars = useMemo(() => playlistPillars(playlistId), [playlistId])
  const [pillarFilter, setPillarFilter] = useState<string | null>(null)

  const visibleVideos = useMemo(() => {
    if (!pillarFilter) {
      return videos
    }
    return videos.filter((v) => v.pillar === pillarFilter)
  }, [videos, pillarFilter])

  const openVideo = (video: GuidedVideo) => {
    if (!tryGuidedVideo(video.id)) return
    navigation.navigate('GuidedVideoPlayer', { videoId: video.id })
  }

  if (!playlist) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
        <Text style={styles.missing}>This collection is unavailable.</Text>
      </SafeAreaView>
    )
  }

  const courseHint = playlist.autoplayNext
    ? `${summary.count} lessons · plays in order · autoplay next`
    : `${summary.count} lessons · plays in order · tap next when ready`

  return (
    <>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: tabPad }]}
        showsVerticalScrollIndicator={false}
      >
        <GuidedVideoHero
          playlist={playlist}
          sessionCount={summary.count}
          totalMinutesLabel={summary.totalMinutesLabel}
        />

        {videos.length > 0 ? (
          <>
            <GuidedVideoSectionHeader
              label={playlist.kind === 'course' ? 'Course lessons' : 'All sessions'}
              hint={
                playlist.kind === 'course' ? courseHint : `${summary.count} videos · tap to play`
              }
            />

            {pillars.length > 1 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.pillarRow}
              >
                <Pressable
                  onPress={() => setPillarFilter(null)}
                  style={[styles.pillarChip, !pillarFilter && styles.pillarChipOn]}
                >
                  <Text style={[styles.pillarChipText, !pillarFilter && styles.pillarChipTextOn]}>
                    All
                  </Text>
                </Pressable>
                {pillars.map((pillar) => {
                  const on = pillarFilter === pillar
                  return (
                    <Pressable
                      key={pillar}
                      onPress={() => setPillarFilter(on ? null : pillar)}
                      style={[styles.pillarChip, on && styles.pillarChipOn]}
                    >
                      <Text style={[styles.pillarChipText, on && styles.pillarChipTextOn]}>
                        {pillar}
                      </Text>
                    </Pressable>
                  )
                })}
              </ScrollView>
            ) : null}

            {visibleVideos.map((video) => (
              <GuidedVideoLibraryCard
                key={video.id}
                video={video}
                onPress={() => openVideo(video)}
              />
            ))}
          </>
        ) : (
          <View style={styles.emptyBlock}>
            <Text style={styles.emptyTitle}>
              {playlistId === 'yoga_video_playlist' ? 'Yoga videos coming soon' : 'No sessions yet'}
            </Text>
            <Text style={styles.emptyBody}>
              {playlistId === 'yoga_video_playlist'
                ? 'This shelf is reserved for follow-along yoga films only. Sessions will appear here as they are added.'
                : 'Videos for this collection will show up here when they are added.'}
            </Text>
          </View>
        )}
      </ScrollView>
    </>
  )
}

function HubView({
  navigation,
  tabPad,
  library,
}: {
  navigation: StackNavigationProp<MainStackParamList, 'GuidedVideoHome'>
  tabPad: number
  library?: GuidedLibraryId
}): React.ReactElement {
  const isYogaLibrary = library === 'yoga'
  const playlists = isYogaLibrary ? activeYogaPlaylists() : activeGuidedPlaylists()

  return (
    <>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: tabPad }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.hubKicker}>{isYogaLibrary ? 'YOGA LIBRARY' : 'GUIDED STUDIO'}</Text>
        <Text style={styles.hubTitle}>
          {isYogaLibrary ? 'Yoga video courses' : 'Video sessions'}
        </Text>
        <Text style={styles.hubIntro}>
          {isYogaLibrary
            ? 'Desk yoga, challenges, and more follow-along yoga films — body-only demos watched in the app.'
            : 'Breath work, calm films, Health at Work, and Psych Hub workplace wellness — all watched inside the app.'}
        </Text>

        <Text style={styles.sectionLabel}>{isYogaLibrary ? 'Courses' : 'Collections'}</Text>
        {playlists.map((playlist) => (
          <GuidedVideoCollectionCard
            key={playlist.id}
            playlist={playlist}
            accent={
              playlist.library === 'yoga'
                ? '#1A6B4A'
                : playlist.id === 'breathe_calm_playlist'
                ? '#0D9488'
                : playlist.id === 'health_at_work_playlist'
                ? '#D4A017'
                : playlist.id === 'psychhub_workplace_playlist'
                ? '#7C9CFF'
                : GuidedSessionTheme.accent
            }
            onPress={() =>
              navigation.navigate('GuidedVideoHome', {
                playlistId: playlist.id,
                library: isYogaLibrary ? 'yoga' : undefined,
              })
            }
          />
        ))}
      </ScrollView>
    </>
  )
}

export function GuidedVideoHomeScreen({ navigation, route }: Props): React.ReactElement {
  const tabPad = useStudioHubTabBarPadding()
  const playlistId = resolvePlaylistId(route.params?.playlistId)
  const library = resolveLibrary(route.params?.library)

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#152034', '#0C101A', GuidedSessionTheme.bg]}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        {playlistId ? (
          <PlaylistView playlistId={playlistId} navigation={navigation} tabPad={tabPad} />
        ) : (
          <HubView navigation={navigation} tabPad={tabPad} library={library} />
        )}
        <StudioHubTabBar />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: GuidedSessionTheme.bg },
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 12,
    paddingTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  hubKicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: GuidedSessionTheme.accent,
    marginTop: 4,
  },
  hubTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 32,
    color: GuidedSessionTheme.text,
    letterSpacing: -0.5,
    marginTop: 6,
  },
  hubIntro: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    lineHeight: 22,
    color: GuidedSessionTheme.textMuted,
    marginTop: 8,
    marginBottom: 20,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: GuidedSessionTheme.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  pillarRow: {
    gap: 8,
    paddingBottom: 12,
    paddingRight: 8,
  },
  pillarChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: GuidedSessionTheme.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillarChipOn: {
    borderColor: GuidedSessionTheme.accentBorder,
    backgroundColor: GuidedSessionTheme.accentSoft,
  },
  pillarChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: GuidedSessionTheme.textMuted,
  },
  pillarChipTextOn: {
    color: GuidedSessionTheme.accent,
  },
  emptyBlock: {
    marginTop: 8,
    borderRadius: GuidedSessionTheme.cardRadius,
    borderWidth: 1,
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: GuidedSessionTheme.surface,
    paddingHorizontal: 18,
    paddingVertical: 22,
  },
  emptyTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: GuidedSessionTheme.text,
    marginBottom: 8,
  },
  emptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: GuidedSessionTheme.textMuted,
  },
  missing: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HabitTheme.textMuted,
    padding: 24,
  },
})
