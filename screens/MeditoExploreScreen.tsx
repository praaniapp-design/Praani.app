import React, { useMemo, useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { MeditoLoadingError } from '../components/medito/MeditoLoadingError'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { MeditoPackCard } from '../components/medito/MeditoPackCard'
import { MeditoTrackRow } from '../components/medito/MeditoTrackRow'
import { HomeFonts } from '../constants/HomeTypography'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import YogaTheme from '../constants/YogaTheme'
import { GRID_MAX_WIDTH, useResponsive } from '../constants/responsive'
import { useMeditoAuth, useMeditoPacks, useMeditoTrackSearch } from '../hooks'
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
  const { data: packs, isLoading, error, reload } = useMeditoPacks(isReady)
  const [query, setQuery] = useState('')
  const {
    data: searchResults,
    isLoading: searchLoading,
    error: searchError,
  } = useMeditoTrackSearch(query, isReady)

  const filteredPacks = useMemo(() => {
    if (!packs) return []
    const q = query.trim().toLowerCase()
    if (q.length < 2) return packs
    return packs.filter(
      (p) => p.title.toLowerCase().includes(q) || (p.subtitle?.toLowerCase().includes(q) ?? false)
    )
  }, [packs, query])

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
        placeholderTextColor={YogaTheme.textMuted}
        value={query}
        onChangeText={setQuery}
        accessibilityLabel={ListenLibraryCopy.searchPlaceholder}
      />

      <MeditoLoadingError
        isLoading={authLoading || (isLoading && !packs)}
        error={authError ?? error}
        onRetry={() => {
          retry()
          reload()
        }}
      />

      {!authLoading && !authError && (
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
                          if (!tryMeditoTrack(trackId)) return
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
          {/* Plain wrapping grid (not FlatList) — avoids nesting a VirtualizedList
              inside this ScrollView, which on touch devices can swallow the drag
              gesture and block scrolling once a finger lands on a card. */}
          <View style={styles.packGrid}>
            {filteredPacks.map((item) => (
              <MeditoPackCard
                key={item.id}
                pack={item}
                style={gridColumns === 3 ? styles.packCardThreeUp : undefined}
                onPress={() => navigation.push('MeditoPackDetail', { packId: item.id })}
              />
            ))}
          </View>
          {!isLoading && filteredPacks.length === 0 ? (
            <Text style={styles.muted}>{ListenLibraryCopy.noCollectionsMatch}</Text>
          ) : null}
        </ScreenScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: { paddingHorizontal: YogaTheme.spacing.lg, paddingTop: 16, paddingBottom: 8 },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: YogaTheme.text,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  search: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 16,
    padding: 14,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: YogaTheme.text,
  },
  section: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: YogaTheme.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
    marginTop: 8,
  },
  packGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: YogaTheme.spacing.lg,
    rowGap: 12,
    marginBottom: 12,
  },
  packCardThreeUp: { width: '31.5%' },
  trackList: { paddingHorizontal: YogaTheme.spacing.lg, gap: 10, marginBottom: 24 },
  muted: { paddingHorizontal: YogaTheme.spacing.lg, color: YogaTheme.textMuted },
  error: {
    paddingHorizontal: YogaTheme.spacing.lg,
    color: YogaTheme.warning,
    marginBottom: 8,
  },
})
