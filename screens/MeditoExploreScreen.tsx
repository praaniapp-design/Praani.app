import React, { useMemo, useState } from 'react'
import { FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { MeditoLoadingError } from '../components/medito/MeditoLoadingError'
import { MeditoPackCard } from '../components/medito/MeditoPackCard'
import { MeditoTrackRow } from '../components/medito/MeditoTrackRow'
import YogaTheme from '../constants/YogaTheme'
import { useMeditoAuth, useMeditoPacks, useMeditoTrackSearch } from '../hooks'
import { useContentAccess } from '../hooks/useContentAccess'
import { getIdFromMeditoPath } from '../services/medito/meditoNavigation'
import type { MainStackParamList } from '../types'
import { playMeditoTrack } from '../utils/meditoPlayTrack'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoExplore'>
}

export const MeditoExploreScreen: React.FC<Props> = ({ navigation }) => {
  const { isReady, isLoading: authLoading, error: authError, retry } = useMeditoAuth()
  const { tryMeditoTrack } = useContentAccess()
  const { data: packs, isLoading, error, reload } = useMeditoPacks(isReady)
  const [query, setQuery] = useState('')
  const { data: searchResults, isLoading: searchLoading } = useMeditoTrackSearch(query, isReady)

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
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Explore</Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Search packs and tracks…"
        placeholderTextColor={YogaTheme.textMuted}
        value={query}
        onChangeText={setQuery}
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
        <ScreenScrollView>
          {showSearchTracks ? (
            <>
              <Text style={styles.section}>Tracks</Text>
              {searchLoading ? (
                <Text style={styles.muted}>Searching…</Text>
              ) : searchResults.length === 0 ? (
                <Text style={styles.muted}>No tracks found</Text>
              ) : (
                <View style={styles.trackList}>
                  {searchResults.map((track, index) => {
                    const trackId = getIdFromMeditoPath(track.path) ?? track.id
                    return (
                      <MeditoTrackRow
                        key={`${track.id}-${index}-${track.path}`}
                        title={track.title}
                        subtitle={track.subtitle}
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

          <Text style={styles.section}>Library packs</Text>
          <FlatList
            data={filteredPacks}
            numColumns={2}
            scrollEnabled={false}
            keyExtractor={(p) => p.id}
            columnWrapperStyle={styles.packRow}
            contentContainerStyle={styles.packGrid}
            renderItem={({ item }) => (
              <MeditoPackCard
                pack={item}
                onPress={() => navigation.push('MeditoPackDetail', { packId: item.id })}
              />
            )}
            ListEmptyComponent={
              !isLoading ? <Text style={styles.muted}>No packs match your search</Text> : null
            }
          />
        </ScreenScrollView>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: { paddingHorizontal: YogaTheme.spacing.lg, paddingTop: 16, paddingBottom: 8 },
  back: { color: YogaTheme.accent, fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 28, fontWeight: '700', color: YogaTheme.text },
  search: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 16,
    padding: 14,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    fontSize: 16,
    color: YogaTheme.text,
  },
  section: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
    marginTop: 8,
  },
  packGrid: { paddingHorizontal: YogaTheme.spacing.lg, gap: 12 },
  packRow: { justifyContent: 'space-between', marginBottom: 12 },
  trackList: { paddingHorizontal: YogaTheme.spacing.lg, gap: 10, marginBottom: 24 },
  muted: { paddingHorizontal: YogaTheme.spacing.lg, color: YogaTheme.textMuted },
})
