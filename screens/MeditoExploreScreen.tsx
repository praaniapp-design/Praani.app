import React, { useMemo, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { MeditoLoadingError } from '../components/medito/MeditoLoadingError'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { MeditoPackCard } from '../components/medito/MeditoPackCard'
import { MeditoTrackRow } from '../components/medito/MeditoTrackRow'
import { HomeFonts } from '../constants/HomeTypography'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { GRID_MAX_WIDTH, useResponsive } from '../constants/responsive'
import { useMeditoAuth, useMeditoPacks, useMeditoTrackSearch } from '../hooks'
import { buildLocalExtendedPacks } from '../services/listen/localExtendedLibrary'
import { playEssentialsSession } from '../services/listen/playEssentialsSession'
import { getEssentialSessionById, loadListenEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { useContentAccess } from '../hooks/useContentAccess'
import { getIdFromMeditoPath } from '../services/medito/meditoNavigation'
import type { MainStackParamList } from '../types'
import { displaySessionTitle } from '../utils/displaySessionText'
import { playMeditoTrack } from '../utils/meditoPlayTrack'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoExplore'>
}

export const MeditoExploreScreen: React.FC<Props> = ({ navigation }) => {
  const { gridColumns } = useResponsive()
  const { isReady, isLoading: authLoading, error: authError, retry } = useMeditoAuth()
  const { tryMeditoTrack } = useContentAccess()
  const { data: remotePacks, isLoading, error, reload } = useMeditoPacks(isReady)
  const packs = remotePacks && remotePacks.length > 0 ? remotePacks : buildLocalExtendedPacks()
  const usingLocal = !(remotePacks && remotePacks.length > 0)
  const [query, setQuery] = useState('')
  const {
    data: searchResults,
    isLoading: searchLoading,
    error: searchError,
  } = useMeditoTrackSearch(query, isReady)

  const [visibleCount, setVisibleCount] = useState(24)

  const filteredPacks = useMemo(() => {
    if (!packs) {
      return []
    }
    const q = query.trim().toLowerCase()
    if (q.length < 2) {
      return packs
    }
    return packs.filter((p) => {
      const title = typeof p.title === 'string' ? p.title.toLowerCase() : ''
      const subtitle = typeof p.subtitle === 'string' ? p.subtitle.toLowerCase() : ''
      return title.includes(q) || subtitle.includes(q)
    })
  }, [packs, query])

  const visiblePacks = useMemo(
    () => filteredPacks.slice(0, visibleCount),
    [filteredPacks, visibleCount]
  )

  const showSearchTracks = query.trim().length >= 2

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => navigation.goBack()} />
        <Text style={styles.title}>{ListenLibraryCopy.exploreTitle}</Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder={ListenLibraryCopy.searchPlaceholder}
        placeholderTextColor={HomeStudioTheme.textMuted}
        value={query}
        onChangeText={(text) => {
          setQuery(text)
          setVisibleCount(24)
        }}
        accessibilityLabel={ListenLibraryCopy.searchPlaceholder}
      />

      <MeditoLoadingError
        isLoading={authLoading && usingLocal && packs.length === 0}
        error={usingLocal ? null : authError ?? error}
        onRetry={() => {
          retry()
          reload()
        }}
      />

      {!(authLoading && packs.length === 0) && (
        <ScreenScrollView maxContentWidth={GRID_MAX_WIDTH}>
          {showSearchTracks ? (
            <>
              <Text style={styles.section}>{ListenLibraryCopy.sessionsSection}</Text>
              {searchError ? (
                <Text style={styles.error} accessibilityRole="alert">
                  {searchError}
                </Text>
              ) : searchLoading ? (
                <Text style={styles.muted}>{ListenLibraryCopy.searching}</Text>
              ) : searchResults.length === 0 ? (
                <Text style={styles.muted}>{ListenLibraryCopy.noSessionsFound}</Text>
              ) : (
                <View style={styles.trackList}>
                  {searchResults.map((track, index) => {
                    const trackId = getIdFromMeditoPath(track.path) ?? track.id
                    return (
                      <MeditoTrackRow
                        key={`${track.id}-${index}-${track.path}`}
                        title={displaySessionTitle(track.title)}
                        subtitle={track.subtitle ? displaySessionTitle(track.subtitle) : undefined}
                        onPress={() => navigation.navigate('MeditoTrackDetail', { trackId })}
                        onPlay={async () => {
                          if (!tryMeditoTrack(trackId)) {
                            return
                          }
                          const result = await playMeditoTrack(navigation, trackId)
                          if (!result.ok) {
                            navigation.navigate('MeditoTrackDetail', { trackId })
                          }
                        }}
                      />
                    )
                  })}
                </View>
              )}
            </>
          ) : null}

          <Text style={styles.section}>{ListenLibraryCopy.collectionsSection}</Text>
          {/* Cap initial cards; plain wrap grid (not FlatList) to keep ScrollView drag. */}
          <View style={styles.packGrid}>
            {visiblePacks.map((item) => (
              <MeditoPackCard
                key={item.id}
                pack={item}
                style={gridColumns === 3 ? styles.packCardThreeUp : undefined}
                onPress={async () => {
                  if (!usingLocal) {
                    navigation.push('MeditoPackDetail', { packId: item.id })
                    return
                  }
                  const first = item.items[0]
                  if (!first) return
                  const cat = await loadListenEssentialsCatalog()
                  const session = getEssentialSessionById(cat, first.id)
                  if (!session) {
                    Alert.alert('Unable to play', 'This session is no longer available.')
                    return
                  }
                  const result = playEssentialsSession(navigation, session)
                  if (!result.ok) Alert.alert('Unable to play', result.message)
                }}
              />
            ))}
          </View>
          {visibleCount < filteredPacks.length ? (
            <Pressable
              style={styles.loadMore}
              onPress={() => setVisibleCount((n) => n + 24)}
              accessibilityRole="button"
              accessibilityLabel="Load more collections"
            >
              <Text style={styles.loadMoreText}>
                Load more ({filteredPacks.length - visibleCount} left)
              </Text>
            </Pressable>
          ) : null}
          {!isLoading && filteredPacks.length === 0 ? (
            <Text style={styles.muted}>{ListenLibraryCopy.noCollectionsMatch}</Text>
          ) : null}
        </ScreenScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HomeStudioTheme.canvas },
  header: { paddingHorizontal: PraaniTheme.spacing.lg, paddingTop: 16, paddingBottom: 8 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  search: {
    marginHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 16,
    padding: 14,
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.button,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: HomeStudioTheme.textPrimary,
  },
  section: {
    paddingHorizontal: PraaniTheme.spacing.lg,
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
    marginTop: 8,
  },
  packGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: PraaniTheme.spacing.lg,
    rowGap: 12,
    marginBottom: 12,
  },
  packCardThreeUp: { width: '31.5%' },
  loadMore: {
    marginHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 20,
    paddingVertical: 14,
    borderRadius: PraaniTheme.radius.button,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
  },
  loadMoreText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HomeStudioTheme.textPrimary,
  },
  trackList: { paddingHorizontal: PraaniTheme.spacing.lg, gap: 10, marginBottom: 24 },
  muted: { paddingHorizontal: PraaniTheme.spacing.lg, color: HomeStudioTheme.textMuted },
  error: {
    paddingHorizontal: PraaniTheme.spacing.lg,
    color: HomeStudioTheme.accent,
    marginBottom: 8,
  },
})
