import React from 'react'
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { StackNavigationProp } from '@react-navigation/stack'
import { MeditoCarousel } from '../components/medito/MeditoCarousel'
import { MeditoFavoritesCarousel } from '../components/medito/MeditoFavoritesCarousel'
import { MeditoLegacyPopularCarousel } from '../components/medito/MeditoLegacyPopularCarousel'
import { MeditoLoadingError } from '../components/medito/MeditoLoadingError'
import { MeditoPackCarousel } from '../components/medito/MeditoPackCarousel'
import { MeditoShortcutChip } from '../components/medito/MeditoShortcutChip'
import Colors from '../constants/Colors'
import YogaTheme from '../constants/YogaTheme'
import { LEGACY_POPULAR_MEDITATIONS } from '../data/legacyPopularMeditations'
import type { Meditation } from '../data/meditations'
import { useMeditoAuth, useMeditoHome, useMeditoPacks } from '../hooks'
import { useMeditoFavorites } from '../hooks/useMeditoFavorites'
import type { MeditoCarouselItem, MeditoShortcut } from '../types/medito'
import type { MainStackParamList } from '../types'
import { favoriteFromCarouselItem, favoriteFromPack } from '../services/medito/meditoFavorites'
import { navigateMeditoContent } from '../utils/meditoNavigationHandler'
import { meditoListKey } from '../utils/meditoListKey'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoHome'>
}

export const MeditoHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { isReady, isLoading: authLoading, error: authError, retry } = useMeditoAuth()
  const {
    data: home,
    isLoading: homeLoading,
    error: homeError,
    reload: reloadHome,
  } = useMeditoHome(isReady)
  const {
    data: packs,
    isLoading: packsLoading,
    error: packsError,
    reload: reloadPacks,
  } = useMeditoPacks(isReady)
  const { favorites, isFavorite, toggle, reload: reloadFavorites } = useMeditoFavorites(isReady)

  const isLoading = authLoading || homeLoading
  const error = authError ?? homeError ?? packsError

  const handleRetry = () => {
    retry()
    reloadHome()
    reloadPacks()
    reloadFavorites()
  }

  const onNavigate = (type: string | null, path: string | null) => {
    navigateMeditoContent(navigation, type, path)
  }

  const openLegacyMeditation = (item: Meditation) => {
    navigation.navigate('Main', {
      screen: 'Home',
      params: {
        screen: 'PlayScreen',
        params: { id: item.id },
      },
    })
  }

  const allPacks = packs ?? []

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenScrollView
        refreshControl={
          <RefreshControl
            refreshing={isLoading && !!home}
            onRefresh={() => {
              reloadHome()
              reloadPacks()
              reloadFavorites()
            }}
          />
        }
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.greeting}>{home?.greeting ?? 'Meditation'}</Text>
          <Text style={styles.sub}>
            {packs && packs.length > 0
              ? `${packs.length} packs · live Medito library`
              : 'Loading library from Medito…'}
          </Text>
        </View>

        <MeditoLoadingError isLoading={isLoading && !home} error={error} onRetry={handleRetry} />

        {home && isReady && (
          <>
            {home.shortcuts.length > 0 ? (
              <>
                <Text style={styles.sectionLabel}>Shortcuts</Text>
                <ScrollView
                  horizontal
                  nestedScrollEnabled
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.shortcutsRow}
                >
                  {home.shortcuts.map((shortcut: MeditoShortcut, index) => (
                    <MeditoShortcutChip
                      key={meditoListKey('shortcut', index, shortcut.id, shortcut.path)}
                      shortcut={shortcut}
                      onPress={() => onNavigate(shortcut.type, shortcut.path)}
                    />
                  ))}
                </ScrollView>
              </>
            ) : null}

            {favorites.length > 0 ? (
              <>
                <View style={styles.sectionRow}>
                  <Text style={styles.sectionLabelInline}>Favorites</Text>
                  <TouchableOpacity onPress={() => navigation.push('MeditoFavorites')}>
                    <Text style={styles.seeAll}>See all</Text>
                  </TouchableOpacity>
                </View>
                <MeditoFavoritesCarousel items={favorites} navigation={navigation} />
              </>
            ) : null}

            {home.carousel.length > 0 ? (
              <>
                <Text style={styles.sectionLabel}>Featured</Text>
                <MeditoCarousel
                  items={home.carousel}
                  onPressItem={(item: MeditoCarouselItem) => onNavigate(item.type, item.path)}
                  isFavorite={isFavorite}
                  onToggleFavorite={(item) => toggle(favoriteFromCarouselItem(item))}
                />
              </>
            ) : null}

            {LEGACY_POPULAR_MEDITATIONS.length > 0 ? (
              <>
                <Text style={styles.sectionLabel}>Popular</Text>
                <MeditoLegacyPopularCarousel
                  items={LEGACY_POPULAR_MEDITATIONS}
                  onPressItem={openLegacyMeditation}
                />
              </>
            ) : null}
          </>
        )}

        <TouchableOpacity
          style={styles.exploreCta}
          onPress={() => navigation.navigate('MeditoExplore')}
        >
          <Text style={styles.exploreCtaText}>Explore full library</Text>
        </TouchableOpacity>

        {allPacks.length > 0 ? (
          <>
            <Text style={styles.sectionLabel}>Library ({allPacks.length} packs)</Text>
            <MeditoPackCarousel
              packs={allPacks}
              onPressPack={(pack) => navigation.push('MeditoPackDetail', { packId: pack.id })}
              isFavorite={isFavorite}
              onToggleFavorite={(pack) => toggle(favoriteFromPack(pack))}
            />
          </>
        ) : packsLoading ? null : (
          <Text style={styles.muted}>No packs available</Text>
        )}

        <Text style={styles.sectionLabel}>Background sounds</Text>
        <TouchableOpacity
          style={styles.bgCard}
          onPress={() => navigation.navigate('MeditoBackgroundSounds')}
        >
          <Text style={styles.bgTitle}>Ambient sounds</Text>
          <Text style={styles.bgSub}>Rain, forest, white noise & more</Text>
        </TouchableOpacity>
      </ScreenScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: { paddingHorizontal: YogaTheme.spacing.lg, paddingTop: 16, paddingBottom: 24 },
  backBtn: { marginBottom: 12 },
  backText: { color: YogaTheme.accent, fontSize: 16, fontWeight: '600' },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: YogaTheme.text,
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  sub: { fontSize: 15, color: YogaTheme.textSecondary, lineHeight: 22 },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 12,
    marginTop: 8,
  },
  sectionLabel: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 12,
    marginTop: 8,
  },
  sectionLabelInline: {
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  seeAll: { fontSize: 14, fontWeight: '600', color: YogaTheme.accent },
  shortcutsRow: { paddingHorizontal: YogaTheme.spacing.lg, paddingBottom: 16 },
  exploreCta: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: 20,
    marginBottom: 28,
    paddingVertical: 14,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.pill,
    borderWidth: 1.5,
    borderColor: Colors.light.primary,
    alignItems: 'center',
  },
  exploreCtaText: { color: Colors.light.primary, fontSize: 16, fontWeight: '700' },
  muted: { paddingHorizontal: YogaTheme.spacing.lg, color: YogaTheme.textMuted, marginBottom: 16 },
  bgCard: {
    marginHorizontal: YogaTheme.spacing.lg,
    padding: 16,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  bgTitle: { fontSize: 16, fontWeight: '700', color: YogaTheme.text },
  bgSub: { fontSize: 13, color: YogaTheme.textSecondary, marginTop: 4 },
})
