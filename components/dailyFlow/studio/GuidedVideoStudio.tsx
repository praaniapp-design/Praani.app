import React, { useMemo, useState } from 'react'
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import type { GuidedLibraryId, GuidedPlaylistId, GuidedVideo } from '../../../data/guidedVideos'
import { getGuidedPlaylist, videosForPlaylist } from '../../../data/guidedVideos'
import type { DailyRoutineStep } from '../../../data/resetProtocols'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { FilterChipRail } from '../FilterChipRail'

type Shelf = {
  id: string
  label: string
  playlistId: GuidedPlaylistId
}

/** Curated entry shelves — never dump 330+ videos on open. */
const SHELVES: Shelf[] = [
  { id: 'workout', label: 'Daily workout', playlistId: 'daily_workout_week_playlist' },
  { id: 'morning', label: 'Morning wake-up', playlistId: 'yoga_morning_wake_up_playlist' },
  { id: 'desk', label: 'Office / desk', playlistId: 'yoga_office_break_playlist' },
  { id: 'stress', label: 'Stress relief', playlistId: 'yoga_stress_playlist' },
  { id: 'bedtime', label: 'Bedtime', playlistId: 'yoga_bedtime_playlist' },
  { id: 'stretch', label: 'Stretch', playlistId: 'stretch_mobility_playlist' },
  { id: 'meditate', label: 'Meditation video', playlistId: 'bk_meditation_playlist' },
]

const LIBRARY_CHIPS: { id: GuidedLibraryId | 'shelf'; label: string }[] = [
  { id: 'shelf', label: 'Shelves' },
  { id: 'workout', label: 'Workout' },
  { id: 'yoga', label: 'Yoga video' },
  { id: 'stretch', label: 'Stretch' },
  { id: 'meditation', label: 'Meditation' },
]

type Props = {
  initialVideoId?: string
  onConfirm: (step: DailyRoutineStep) => void
}

function videoMinutes(v: GuidedVideo): number | null {
  if (v.durationSec != null) {
    return Math.max(1, Math.round(v.durationSec / 60))
  }
  return null
}

export function GuidedVideoStudio({ initialVideoId, onConfirm }: Props): React.ReactElement {
  const [mode, setMode] = useState<GuidedLibraryId | 'shelf'>('shelf')
  const [shelfId, setShelfId] = useState(SHELVES[0]!.id)
  const [videoId, setVideoId] = useState(initialVideoId ?? '')
  const [query, setQuery] = useState('')

  const activePlaylistId: GuidedPlaylistId = useMemo(() => {
    if (mode === 'shelf') {
      return SHELVES.find((s) => s.id === shelfId)?.playlistId ?? SHELVES[0]!.playlistId
    }
    // Library browse: pick first playlist of that library from shelves + known ids
    const map: Partial<Record<GuidedLibraryId, GuidedPlaylistId>> = {
      workout: 'daily_workout_week_playlist',
      yoga: 'yoga_morning_wake_up_playlist',
      stretch: 'stretch_mobility_playlist',
      meditation: 'bk_meditation_playlist',
      guided: 'breathe_calm_playlist',
    }
    return map[mode] ?? 'daily_workout_week_playlist'
  }, [mode, shelfId])

  const videos = useMemo(() => {
    let list = videosForPlaylist(activePlaylistId)
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.promise.toLowerCase().includes(q) ||
          (v.pillar ?? '').toLowerCase().includes(q)
      )
    }
    return list
  }, [activePlaylistId, query])

  const playlistTitle = getGuidedPlaylist(activePlaylistId)?.title ?? 'Videos'

  return (
    <View style={styles.root}>
      <Text style={styles.section}>Browse</Text>
      <FilterChipRail
        chips={LIBRARY_CHIPS.map((c) => ({ id: c.id, label: c.label }))}
        selectedId={mode}
        onSelect={(id) => setMode(id as GuidedLibraryId | 'shelf')}
      />

      {mode === 'shelf' ? (
        <>
          <Text style={[styles.section, styles.sectionSpaced]}>Shelf</Text>
          <FilterChipRail
            chips={SHELVES.map((s) => ({ id: s.id, label: s.label }))}
            selectedId={shelfId}
            onSelect={setShelfId}
          />
        </>
      ) : null}

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search titles…"
        placeholderTextColor={HomeStudioTheme.textSecondary}
        style={styles.search}
        accessibilityLabel="Search videos"
      />

      <Text style={[styles.section, styles.sectionSpaced]}>{playlistTitle}</Text>
      <View style={styles.list}>
        {videos.map((v) => {
          const on = v.id === videoId
          return (
            <TouchableOpacity
              key={v.id}
              style={[styles.row, on && styles.rowOn]}
              onPress={() => setVideoId(v.id)}
            >
              <Text style={styles.rowTitle}>{v.title}</Text>
              <Text style={styles.rowMeta}>{v.durationLabel}</Text>
              <Text style={styles.rowBenefit} numberOfLines={2}>
                {v.promise}
              </Text>
            </TouchableOpacity>
          )
        })}
        {videos.length === 0 ? (
          <Text style={styles.empty}>No videos match this search.</Text>
        ) : null}
      </View>

      <TouchableOpacity
        style={[styles.cta, !videoId && styles.ctaDisabled]}
        disabled={!videoId}
        onPress={() => {
          const video =
            videos.find((v) => v.id === videoId) ??
            videosForPlaylist(activePlaylistId).find((v) => v.id === videoId)
          if (!video) {
            return
          }
          const mins = videoMinutes(video)
          onConfirm({
            modality: 'guided_video',
            videoId: video.id,
            durationMin: mins ?? undefined,
            label: video.title,
          })
        }}
      >
        <Text style={styles.ctaText}>Add guided video</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flexGrow: 1 },
  section: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 8,
  },
  sectionSpaced: { marginTop: 16 },
  search: {
    marginTop: 14,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  list: { gap: 8, marginTop: 4 },
  row: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 14,
  },
  rowOn: {
    borderColor: HomeStudioTheme.leaf,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  rowMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    marginTop: 2,
  },
  rowBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
  },
  empty: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    paddingVertical: 12,
  },
  cta: {
    marginTop: 24,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.leaf,
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
})
