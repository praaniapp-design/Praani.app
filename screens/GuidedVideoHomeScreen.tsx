import React, { useMemo, useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { GuidedVideoCollectionCard } from '../components/guided/GuidedVideoCollectionCard'
import { GuidedVideoSectionHeader } from '../components/guided/GuidedVideoSectionHeader'
import { GuidedVideoHero } from '../components/guided/GuidedVideoHero'
import { GuidedVideoJourneyProgress } from '../components/guided/GuidedVideoJourneyProgress'
import { GuidedVideoLibraryCard } from '../components/guided/GuidedVideoLibraryCard'
import type { LessonCardState } from '../components/guided/GuidedVideoLibraryCard'
import { GuidedVideoTodayPractice } from '../components/guided/GuidedVideoTodayPractice'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { GuidedSessionTheme } from '../constants/GuidedSessionTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { HabitTheme } from '../constants/HabitTheme'
import {
  activeGuidedPlaylists,
  activeStretchPlaylists,
  activeWorkoutPlaylists,
  activeMeditationPlaylists,
  activeYogaPlaylists,
  getGuidedPlaylist,
  guidedPlaylistProgress,
  playlistPillars,
  playlistSessionSummary,
  videosForPlaylist,
} from '../data/guidedVideos'
import type { GuidedLibraryId, GuidedPlaylistId, GuidedVideo } from '../data/guidedVideos'
import { useAppSelector } from '../hooks/useAppSelector'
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
    raw === 'yoga_weight_loss_playlist' ||
    raw === 'stretch_mobility_playlist' ||
    raw === 'daily_workout_week_playlist' ||
    raw === 'bk_meditation_playlist'
  ) {
    return raw
  }
  return undefined
}

function resolveLibrary(raw?: string): GuidedLibraryId | undefined {
  if (
    raw === 'yoga' ||
    raw === 'guided' ||
    raw === 'stretch' ||
    raw === 'workout' ||
    raw === 'meditation'
  ) {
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
  const { tryGuidedVideo, canPlayGuidedVideo } = useContentAccess()
  const completedSessions = useAppSelector((s) => s.yoga.completedSessions)
  const playlist = getGuidedPlaylist(playlistId)
  const videos = videosForPlaylist(playlistId)
  const summary = playlistSessionSummary(playlistId)
  const pillars = useMemo(() => playlistPillars(playlistId), [playlistId])
  const [pillarFilter, setPillarFilter] = useState<string | null>(null)
  const isCourse = playlist?.kind === 'course'
  const progress = useMemo(
    () =>
      guidedPlaylistProgress(
        playlistId,
        completedSessions.map((session) => session.courseId)
      ),
    [playlistId, completedSessions]
  )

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

  const lessonState = (video: GuidedVideo): LessonCardState => {
    if (!canPlayGuidedVideo(video.id)) return 'locked'
    if (progress.completedIds.has(video.id)) return 'completed'
    if (isCourse && !progress.allComplete && progress.nextVideo?.id === video.id) return 'current'
    return 'upcoming'
  }

  if (!playlist) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
        <Text style={styles.missing}>This collection is unavailable.</Text>
      </SafeAreaView>
    )
  }

  const continueVideo = progress.nextVideo
  const ctaLabel =
    isCourse && continueVideo
      ? progress.allComplete
        ? 'Replay Day 1'
        : progress.percentComplete === 0
        ? `Start Day ${progress.currentDay}`
        : `Continue Day ${progress.currentDay}`
      : undefined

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
          currentDay={isCourse ? progress.currentDay : undefined}
          percentComplete={isCourse ? progress.percentComplete : undefined}
          ctaLabel={ctaLabel}
          onContinue={continueVideo && ctaLabel ? () => openVideo(continueVideo) : undefined}
        />

        {isCourse && videos.length > 0 ? (
          <GuidedVideoJourneyProgress
            currentDay={progress.currentDay}
            totalDays={summary.count}
            percentComplete={progress.percentComplete}
          />
        ) : null}

        {isCourse && continueVideo && !progress.allComplete ? (
          <GuidedVideoTodayPractice
            video={continueVideo}
            dayLabel={`Day ${progress.currentDay}`}
            onStart={() => openVideo(continueVideo)}
          />
        ) : null}

        {videos.length > 0 ? (
          <>
            <GuidedVideoSectionHeader
              label={isCourse ? 'Course lessons' : 'All sessions'}
              hint={
                isCourse
                  ? `${summary.count} lessons · ${progress.completedCount} completed`
                  : `${summary.count} videos · tap to play`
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
                  accessibilityRole="button"
                  accessibilityState={{ selected: !pillarFilter }}
                  accessibilityLabel="All lessons"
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
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={pillar}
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
                state={lessonState(video)}
                dayLabel={isCourse ? `Day ${video.order}` : `Lesson ${video.order}`}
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

const GUIDED_HUB_HERO = require('../assets/images/home/guided-videos-bright.webp')
const YOGA_HUB_HERO = require('../assets/images/home/yoga-practice-bright.webp')
const STRETCH_HUB_HERO = require('../assets/images/home/stretch-videos-bright.png')
const WORKOUT_HUB_HERO = require('../assets/images/home/workout-videos-bright.png')
const MEDITATION_HUB_HERO = require('../assets/images/home/bk-meditation-bright.png')

function hubPresentation(library?: GuidedLibraryId): {
  kicker: string
  title: string
  intro: string
  hero: ImageSourcePropType
  playlists: ReturnType<typeof activeGuidedPlaylists>
  libraryParam: GuidedLibraryId | undefined
} {
  if (library === 'yoga') {
    return {
      kicker: 'YOGA LIBRARY',
      title: 'Yoga sessions',
      intro: 'Desk yoga, challenges, and follow-along films — watched in the app.',
      hero: YOGA_HUB_HERO,
      playlists: activeYogaPlaylists(),
      libraryParam: 'yoga',
    }
  }
  if (library === 'stretch') {
    return {
      kicker: 'STRETCH LIBRARY',
      title: 'Stretch & Mobility',
      intro: 'Daily stretch, flexibility, and mobility films — watched in the app.',
      hero: STRETCH_HUB_HERO,
      playlists: activeStretchPlaylists(),
      libraryParam: 'stretch',
    }
  }
  if (library === 'workout') {
    return {
      kicker: 'WORKOUT LIBRARY',
      title: 'Daily workout',
      intro: 'Monday to Sunday follow-along sessions — watched in the app.',
      hero: WORKOUT_HUB_HERO,
      playlists: activeWorkoutPlaylists(),
      libraryParam: 'workout',
    }
  }
  if (library === 'meditation') {
    return {
      kicker: 'MEDITATION LIBRARY',
      title: 'Meditation videos',
      intro: 'Raja Yoga meditation films — watched in the app, starting after the opening bumper.',
      hero: MEDITATION_HUB_HERO,
      playlists: activeMeditationPlaylists(),
      libraryParam: 'meditation',
    }
  }
  return {
    kicker: 'GUIDED STUDIO',
    title: 'Video sessions',
    intro: 'Breath work, calm films, and workplace wellness — all watched inside the app.',
    hero: GUIDED_HUB_HERO,
    playlists: activeGuidedPlaylists(),
    libraryParam: undefined,
  }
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
  const { kicker, title, intro, hero, playlists, libraryParam } = hubPresentation(library)
  const collections = playlists.filter((p) => p.kind !== 'course')
  const courses = playlists.filter((p) => p.kind === 'course')

  const openPlaylist = (playlistId: typeof playlists[number]['id']) => {
    navigation.navigate('GuidedVideoHome', {
      playlistId,
      library: libraryParam,
    })
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.hubScroll, { paddingBottom: tabPad }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hubHero}>
        <Image source={hero} style={styles.hubHeroImage} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(11,20,18,0.12)', 'rgba(11,20,18,0.52)', GuidedSessionTheme.bg]}
          locations={[0, 0.48, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.hubHeroBar}>
          <View style={styles.backWell}>
            <HeaderBackButton onPress={() => navigation.goBack()} color={HabitTheme.text} />
          </View>
        </View>
        <View style={styles.hubHeroCopy}>
          <Text style={styles.hubKicker}>{kicker}</Text>
          <Text style={styles.hubTitle}>{title}</Text>
          <Text style={styles.hubIntro}>{intro}</Text>
        </View>
      </View>

      <View style={styles.hubBody}>
        {collections.length > 0 ? (
          <>
            <GuidedVideoSectionHeader label="Collections" />
            {collections.map((playlist) => (
              <GuidedVideoCollectionCard
                key={playlist.id}
                playlist={playlist}
                onPress={() => openPlaylist(playlist.id)}
              />
            ))}
          </>
        ) : null}

        {courses.length > 0 ? (
          <>
            <GuidedVideoSectionHeader label="Courses" />
            {courses.map((playlist) => (
              <GuidedVideoCollectionCard
                key={playlist.id}
                playlist={playlist}
                onPress={() => openPlaylist(playlist.id)}
              />
            ))}
          </>
        ) : null}
      </View>
    </ScrollView>
  )
}

export function GuidedVideoHomeScreen({ navigation, route }: Props): React.ReactElement {
  const tabPad = useStudioHubTabBarPadding(40)
  const playlistId = resolvePlaylistId(route.params?.playlistId)
  const library = resolveLibrary(route.params?.library)

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#12241F', '#0B1412', GuidedSessionTheme.bg]}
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
  hubScroll: {
    paddingBottom: 8,
  },
  hubHero: {
    height: 248,
    marginBottom: 4,
    justifyContent: 'space-between',
  },
  hubHeroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  hubHeroBar: {
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  backWell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(11, 20, 18, 0.42)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubHeroCopy: {
    paddingHorizontal: 20,
    paddingBottom: 18,
  },
  hubBody: {
    paddingHorizontal: 20,
  },
  hubKicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: GuidedSessionTheme.leaf,
    marginTop: 4,
  },
  hubTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 34,
    color: '#FFFFFF',
    letterSpacing: -0.6,
    marginTop: 6,
  },
  hubIntro: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(251, 246, 236, 0.78)',
    marginTop: 8,
  },
  pillarRow: {
    gap: 8,
    paddingBottom: 16,
    paddingRight: 8,
  },
  pillarChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(255,255,255,0.03)',
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  pillarChipOn: {
    borderColor: 'rgba(74, 222, 128, 0.32)',
    backgroundColor: 'rgba(30, 107, 87, 0.2)',
  },
  pillarChipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: 'rgba(251, 246, 236, 0.42)',
  },
  pillarChipTextOn: {
    fontFamily: HomeFonts.semiBold,
    color: '#D8F3E2',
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
