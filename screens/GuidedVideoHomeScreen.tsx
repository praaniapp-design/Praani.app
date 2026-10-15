import React, { useMemo, useState } from 'react'
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { HOME_MORE_MODALITIES } from '../components/home/concepts/homeConceptData'
import type { HomeModalityConfig } from '../components/home/concepts/homeConceptData'
import { GuidedVideoCollectionCard } from '../components/guided/GuidedVideoCollectionCard'
import { GuidedVideoSectionHeader } from '../components/guided/GuidedVideoSectionHeader'
import { DeskMoveHub } from '../components/guided/DeskMoveHub'
import { GuidedVideoHero } from '../components/guided/GuidedVideoHero'
import { GuidedVideoJourneyProgress } from '../components/guided/GuidedVideoJourneyProgress'
import { GuidedVideoLibraryCard } from '../components/guided/GuidedVideoLibraryCard'
import type { LessonCardState } from '../components/guided/GuidedVideoLibraryCard'
import { GuidedVideoTodayPractice } from '../components/guided/GuidedVideoTodayPractice'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { Button as DsButton, Screen as DsScreen, Text as DsText } from '../components/ds'
import { Theme } from '../constants/theme'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import { GuidedSessionTheme } from '../constants/GuidedSessionTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { HabitTheme } from '../constants/HabitTheme'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { webMaxWidth } from '../constants/responsive'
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
import { goBackOrHome } from '../utils/navigateToMain'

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
    if (!tryGuidedVideo(video.id)) {
      return
    }
    navigation.navigate('GuidedVideoPlayer', { videoId: video.id })
  }

  const lessonState = (video: GuidedVideo): LessonCardState => {
    if (!canPlayGuidedVideo(video.id)) {
      return 'locked'
    }
    if (progress.completedIds.has(video.id)) {
      return 'completed'
    }
    if (isCourse && !progress.allComplete && progress.nextVideo?.id === video.id) {
      return 'current'
    }
    return 'upcoming'
  }

  if (!playlist) {
    return (
      <SafeAreaView style={styles.safe}>
        <HeaderBackButton onPress={() => goBackOrHome(navigation)} color={HabitTheme.text} />
        <Text style={styles.missing}>This collection is unavailable.</Text>
      </SafeAreaView>
    )
  }

  if (isCourse) {
    const next = progress.nextVideo ?? videos[0]
    const done = progress.completedIds.size
    return (
      <DsScreen bottomInset={tabPad + 48}>
        <HeaderBackButton
          onPress={() => goBackOrHome(navigation)}
          color={Theme.color.textPrimary}
        />
        <DsText variant="eyebrow">{`${done} of ${videos.length} done`}</DsText>
        <DsText variant="display">{playlist.title}</DsText>
        {next ? (
          <View style={dsStyles.cta}>
            <DsButton
              label={progress.allComplete ? 'Practise again' : done ? 'Continue' : 'Begin'}
              meta={next.durationLabel}
              play
              onPress={() => openVideo(next)}
            />
          </View>
        ) : null}
        <View style={dsStyles.list}>
          {videos.map((v, i) => {
            const st = lessonState(v)
            return (
              <Pressable
                key={v.id}
                onPress={() => openVideo(v)}
                style={dsStyles.row}
                accessibilityRole="button"
                accessibilityLabel={`${v.title}, ${v.durationLabel}${
                  st === 'completed' ? ', done' : st === 'locked' ? ', members' : ''
                }`}
              >
                <DsText variant="caption" style={dsStyles.num}>
                  {st === 'completed' ? '✓' : String(i + 1)}
                </DsText>
                <View style={dsStyles.rowBody}>
                  <DsText variant="body">{v.title}</DsText>
                  <DsText variant="caption">
                    {st === 'locked' ? `${v.durationLabel} · Members` : v.durationLabel}
                  </DsText>
                </View>
              </Pressable>
            )
          })}
        </View>
      </DsScreen>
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
        <HeaderBackButton onPress={() => goBackOrHome(navigation)} color={HabitTheme.text} />
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, webMaxWidth(), { paddingBottom: tabPad }]}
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
            <Text style={styles.emptyTitle}>No sessions yet</Text>
            <Text style={styles.emptyBody}>
              Videos for this collection will show up here when they are added.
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

function libraryHeadMeta(library: GuidedLibraryId): string {
  if (library === 'yoga') {
    const playlists = activeYogaPlaylists()
    const videos = playlists.reduce((n, p) => n + videosForPlaylist(p.id).length, 0)
    return `${playlists.length} courses · ${videos} videos`
  }
  if (library === 'stretch') {
    const playlists = activeStretchPlaylists()
    const videos = playlists.reduce((n, p) => n + videosForPlaylist(p.id).length, 0)
    return `${videos} videos`
  }
  if (library === 'workout') {
    const playlists = activeWorkoutPlaylists()
    const videos = playlists.reduce((n, p) => n + videosForPlaylist(p.id).length, 0)
    return `${videos} weekday sessions`
  }
  if (library === 'meditation') {
    const playlists = activeMeditationPlaylists()
    const videos = playlists.reduce((n, p) => n + videosForPlaylist(p.id).length, 0)
    return `${videos} videos`
  }
  const playlists = activeGuidedPlaylists()
  const videos = playlists.reduce((n, p) => n + videosForPlaylist(p.id).length, 0)
  return `${playlists.length} collections · ${videos} videos`
}

function resolveLibraryFromModality(mod: HomeModalityConfig): GuidedLibraryId {
  if (mod.routeParams?.library) {
    return mod.routeParams.library
  }
  return 'guided'
}

function LibraryHeadCard({
  modality,
  onPress,
}: {
  modality: HomeModalityConfig
  onPress: () => void
}): React.ReactElement {
  const library = resolveLibraryFromModality(modality)
  const meta = libraryHeadMeta(library)

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.libHead, pressed && styles.libHeadPressed]}
      accessibilityRole="button"
      accessibilityLabel={`Open ${modality.title}, ${meta}`}
    >
      <View style={styles.libHeadThumb}>
        <Image source={modality.image} style={styles.libHeadImg} resizeMode="cover" />
      </View>
      <View style={styles.libHeadCopy}>
        <Text style={styles.libHeadTitle} numberOfLines={1}>
          {modality.title}
        </Text>
        <Text style={styles.libHeadSub} numberOfLines={2}>
          {modality.subtitle}
        </Text>
        <Text style={styles.libHeadMeta}>{meta}</Text>
      </View>
      <View style={styles.libHeadChevron}>
        <Icon name="chevron-forward" size={16} color={GuidedSessionTheme.leaf} />
      </View>
    </Pressable>
  )
}

function hubPresentation(library?: GuidedLibraryId): {
  kicker: string
  title: string
  intro: string
  hero: ImageSourcePropType
  playlists: ReturnType<typeof activeGuidedPlaylists>
  libraryParam: GuidedLibraryId | undefined
  showLibraryHeads: boolean
} {
  if (library === 'yoga') {
    return {
      kicker: 'YOGA LIBRARY',
      title: 'Yoga sessions',
      intro: 'Desk yoga, challenges, and follow-along films — watched in the app.',
      hero: YOGA_HUB_HERO,
      playlists: activeYogaPlaylists(),
      libraryParam: 'yoga',
      showLibraryHeads: false,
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
      showLibraryHeads: false,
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
      showLibraryHeads: false,
    }
  }
  if (library === 'meditation') {
    return {
      kicker: 'MEDITATION LIBRARY',
      title: 'Raja Yoga videos',
      intro: 'Raja Yoga films — watched in the app, starting after the opening bumper.',
      hero: MEDITATION_HUB_HERO,
      playlists: activeMeditationPlaylists(),
      libraryParam: 'meditation',
      showLibraryHeads: false,
    }
  }
  if (library === 'guided') {
    return {
      kicker: 'GUIDED STUDIO',
      title: 'Guided videos',
      intro: 'Breath work, calm films, and workplace wellness — watched inside the app.',
      hero: GUIDED_HUB_HERO,
      playlists: activeGuidedPlaylists(),
      libraryParam: 'guided',
      showLibraryHeads: false,
    }
  }
  return {
    kicker: 'VIDEO LIBRARY',
    title: 'Video library',
    intro: 'Yoga, stretch, daily workout, Raja Yoga, and guided sessions — pick a library below.',
    hero: GUIDED_HUB_HERO,
    playlists: [],
    libraryParam: undefined,
    showLibraryHeads: true,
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
  const { kicker, title, intro, hero, playlists, libraryParam, showLibraryHeads } =
    hubPresentation(library)
  const collections = playlists.filter((p) => p.kind !== 'course')
  const courses = playlists.filter((p) => p.kind === 'course')

  const openPlaylist = (playlistId: (typeof playlists)[number]['id']) => {
    navigation.navigate('GuidedVideoHome', {
      playlistId,
      library: libraryParam,
    })
  }

  const openLibrary = (mod: HomeModalityConfig) => {
    navigation.navigate('GuidedVideoHome', {
      library: resolveLibraryFromModality(mod),
    })
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.hubScroll, webMaxWidth(), { paddingBottom: tabPad }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <HeaderBackButton onPress={() => goBackOrHome(navigation)} color={HabitTheme.text} />
      </View>

      <View style={styles.hubHeroCard}>
        <Image source={hero} style={styles.hubHeroImage} resizeMode="cover" />
        <View style={styles.hubHeroCopy}>
          <Text style={styles.hubKicker}>{kicker}</Text>
          <Text style={styles.hubTitle}>{title}</Text>
          <Text style={styles.hubIntro}>{intro}</Text>
        </View>
      </View>

      <View style={styles.hubBody}>
        {showLibraryHeads ? (
          <>
            <GuidedVideoSectionHeader label="Libraries" />
            {HOME_MORE_MODALITIES.map((mod) => (
              <LibraryHeadCard key={mod.id} modality={mod} onPress={() => openLibrary(mod)} />
            ))}
          </>
        ) : null}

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
        colors={[PraaniTheme.canvas, '#0F1C17', GuidedSessionTheme.bg]}
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        {playlistId ? (
          <PlaylistView playlistId={playlistId} navigation={navigation} tabPad={tabPad} />
        ) : library === 'yoga' || !library ? (
          <DeskMoveHub
            onOpen={(id) => navigation.navigate('GuidedVideoHome', { playlistId: id })}
            onBack={() => goBackOrHome(navigation)}
            onOpenSession={(courseId) => navigation.navigate('YogaCourseDetail', { courseId })}
            onOpenVoice={(sessionId, autostart) =>
              navigation.navigate('YogaVoiceSession', { sessionId, autostart })
            }
          />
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
  hubHeroCard: {
    marginHorizontal: 20,
    marginBottom: 8,
    borderRadius: GuidedSessionTheme.heroRadius,
    overflow: 'hidden',
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    shadowColor: PraaniTheme.shadowCard.shadowColor,
    shadowOffset: PraaniTheme.shadowCard.shadowOffset,
    shadowOpacity: PraaniTheme.shadowCard.shadowOpacity,
    shadowRadius: PraaniTheme.shadowCard.shadowRadius,
    elevation: PraaniTheme.shadowCard.elevation,
  },
  hubHeroImage: {
    width: '100%',
    height: 176,
  },
  hubHeroCopy: {
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  hubBody: {
    paddingHorizontal: 20,
  },
  hubKicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: GuidedSessionTheme.leaf,
    marginBottom: 4,
  },
  hubTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: PraaniTheme.ink,
    letterSpacing: -0.5,
    lineHeight: 32,
    marginBottom: 4,
  },
  hubIntro: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    color: GuidedSessionTheme.textSecondary,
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
    borderColor: GuidedSessionTheme.surfaceBorder,
    backgroundColor: GuidedSessionTheme.surface,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  pillarChipOn: {
    borderColor: GuidedSessionTheme.accentBorder,
    backgroundColor: GuidedSessionTheme.accentSoft,
  },
  pillarChipText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: GuidedSessionTheme.textMuted,
  },
  pillarChipTextOn: {
    fontFamily: HomeFonts.semiBold,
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
  libHead: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },
  libHeadPressed: {
    opacity: 0.92,
  },
  libHeadThumb: {
    width: 72,
    height: 72,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: GuidedSessionTheme.surface,
  },
  libHeadImg: {
    width: '100%',
    height: '100%',
  },
  libHeadCopy: {
    flex: 1,
  },
  libHeadTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  libHeadSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    color: GuidedSessionTheme.textSecondary,
  },
  libHeadMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: GuidedSessionTheme.leaf,
    marginTop: 6,
  },
  libHeadChevron: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: GuidedSessionTheme.accentSoft,
  },
})

const dsStyles = StyleSheet.create({
  cta: { marginTop: 24 },
  list: { marginTop: 32 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(238,243,238,0.12)',
  },
  num: { width: 32 },
  rowBody: { flex: 1, gap: 2 },
})
