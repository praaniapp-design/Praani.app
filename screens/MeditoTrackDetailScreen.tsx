import React, { useEffect, useMemo, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { MeditoCoverImage } from '../components/medito/MeditoCoverImage'
import { MeditoLoadingError } from '../components/medito/MeditoLoadingError'
import { MeditoPlayButton } from '../components/medito/MeditoPlayButton'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import YogaTheme from '../constants/YogaTheme'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { displaySessionTitle } from '../utils/displaySessionText'
import { useMeditoAuth, useMeditoTrack } from '../hooks'
import { useContentAccess } from '../hooks/useContentAccess'
import { getDurationPreference, getGuidePreference } from '../services/medito/meditoBackgroundPrefs'
import type { MainStackParamList } from '../types'
import { playMeditoTrack } from '../utils/meditoPlayTrack'
import { formatDurationMinutes } from '../utils/meditoTrackSelection'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoTrackDetail'>
  route: RouteProp<MainStackParamList, 'MeditoTrackDetail'>
}

export const MeditoTrackDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const trackId = route.params?.trackId ?? ''
  const { isReady, isLoading: authLoading, error: authError, retry } = useMeditoAuth()
  const { tryMeditoTrack } = useContentAccess()
  const { data: track, isLoading, error, reload } = useMeditoTrack(trackId, isReady)

  const [guideName, setGuideName] = useState<string | null>(null)
  const [durationMs, setDurationMs] = useState<number | null>(null)
  const [prefsLoaded, setPrefsLoaded] = useState(false)
  const [playError, setPlayError] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      const [guide, duration] = await Promise.all([getGuidePreference(), getDurationPreference()])
      setGuideName(guide)
      setDurationMs(duration)
      setPrefsLoaded(true)
    })()
  }, [])

  const guides = useMemo(() => track?.audio ?? [], [track])

  const firstGuideName = guides[0]?.guideName ?? null

  useEffect(() => {
    if (!track || !prefsLoaded || guides.length === 0) {
      return
    }
    setGuideName((current) => current ?? firstGuideName)
  }, [track, prefsLoaded, guides, firstGuideName])

  const activeAudio = useMemo(() => {
    if (!track || guides.length === 0) {
      return null
    }
    return guideName != null
      ? guides.find((g) => g.guideName === guideName) ?? guides[0]
      : guides[0]
  }, [track, guides, guideName])

  const files = useMemo(() => activeAudio?.files ?? [], [activeAudio])

  const firstFileDuration = files[0]?.duration

  useEffect(() => {
    if (!activeAudio || files.length === 0 || firstFileDuration == null) {
      return
    }
    setDurationMs((current) => current ?? firstFileDuration)
  }, [activeAudio, files, firstFileDuration])

  const handlePlay = async () => {
    if (!track) {
      return
    }
    if (!tryMeditoTrack(track.id)) {
      return
    }
    if (!track.audio || track.audio.length === 0) {
      setPlayError('This session has no audio available.')
      return
    }
    if (durationMs == null) {
      setPlayError('Select a duration before playing.')
      return
    }
    setPlayError(null)
    const result = await playMeditoTrack(navigation, track.id, {
      guideName,
      durationMs,
      track,
    })
    if (!result.ok) {
      setPlayError(result.message)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <TouchableOpacity onPress={() => goBackOrHome(navigation)} style={styles.backBtn}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <MeditoLoadingError
        isLoading={authLoading || isLoading}
        error={authError ?? error}
        onRetry={() => {
          retry()
          reload()
        }}
      />

      {track && !authLoading && !isLoading && (
        <ScreenScrollView contentContainerStyle={styles.scroll}>
          <MeditoCoverImage url={track.coverUrl} style={styles.cover} />
          <Text style={styles.title}>{displaySessionTitle(track.title)}</Text>
          {track.subtitle ? (
            <Text style={styles.subtitle}>{displaySessionTitle(track.subtitle)}</Text>
          ) : null}
          <Text style={styles.description}>{track.description}</Text>

          {guides.length > 1 ? (
            <>
              <Text style={styles.section}>{ListenLibraryCopy.voice}</Text>
              <View style={styles.chipRow}>
                {guides.map((g, guideIndex) => (
                  <TouchableOpacity
                    key={`guide-${guideIndex}-${g.guideName ?? 'default'}`}
                    style={[styles.chip, guideName === g.guideName && styles.chipActive]}
                    onPress={() => {
                      setGuideName(g.guideName)
                      if (g.files[0]) {
                        setDurationMs(g.files[0].duration)
                      }
                    }}
                  >
                    <Text
                      style={[styles.chipText, guideName === g.guideName && styles.chipTextActive]}
                    >
                      {g.guideName ?? 'Default'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : null}

          {files.length > 1 ? (
            <>
              <Text style={styles.section}>{ListenLibraryCopy.duration}</Text>
              <View style={styles.chipRow}>
                {files.map((f) => (
                  <TouchableOpacity
                    key={f.id}
                    style={[styles.chip, durationMs === f.duration && styles.chipActive]}
                    onPress={() => setDurationMs(f.duration)}
                  >
                    <Text
                      style={[styles.chipText, durationMs === f.duration && styles.chipTextActive]}
                    >
                      {formatDurationMinutes(f.duration)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : files.length === 1 ? (
            <Text style={styles.durationHint}>{formatDurationMinutes(files[0].duration)}</Text>
          ) : null}

          {playError ? <Text style={styles.playError}>{playError}</Text> : null}
          <View style={styles.playFooter}>
            <MeditoPlayButton
              onPress={handlePlay}
              size={56}
              accessibilityLabel={ListenLibraryCopy.playSession}
            />
          </View>
        </ScreenScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  backBtn: { padding: 16 },
  backText: { color: YogaTheme.accent, fontSize: 16, fontWeight: '600' },
  scroll: { paddingHorizontal: YogaTheme.spacing.lg, paddingBottom: 32 },
  cover: {
    width: '100%',
    aspectRatio: 1,
    maxHeight: 280,
    borderRadius: YogaTheme.radius.lg,
    marginBottom: 20,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  subtitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: YogaTheme.accent,
    marginBottom: 12,
  },
  description: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: YogaTheme.textSecondary,
    lineHeight: 22,
    marginBottom: 24,
  },
  section: {
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  chipActive: { backgroundColor: YogaTheme.accent, borderColor: YogaTheme.accent },
  chipText: { fontSize: 14, fontWeight: '600', color: YogaTheme.text },
  chipTextActive: { color: '#fff' },
  durationHint: { fontSize: 15, color: YogaTheme.textSecondary, marginBottom: 24 },
  playError: {
    color: '#B91C1C',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
  },
  playFooter: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
})
