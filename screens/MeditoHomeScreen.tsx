import React, { useCallback, useMemo } from 'react'
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { StackNavigationProp } from '@react-navigation/stack'
import { ListenHubHero } from '../components/medito/ListenHubHero'
import { ListenLibraryDoor } from '../components/medito/ListenLibraryDoor'
import { ListenSessionBrowser } from '../components/medito/ListenSessionBrowser'
import { ListenSoundscapesCard } from '../components/medito/ListenSoundscapesCard'
import { ListenToolsSection } from '../components/medito/ListenToolsSection'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { DisplayFonts } from '../constants/HomeTypography'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { resolveListenQuickPicks } from '../data/listenQuickPicks'
import { useExtendedMeditoLibrary } from '../hooks/useExtendedMeditoLibrary'
import { useListenEssentials } from '../hooks/useListenEssentials'
import { useMeditoFavorites } from '../hooks/useMeditoFavorites'
import type { MainStackParamList } from '../types'
import { favoriteFromCarouselItem } from '../services/medito/meditoFavorites'
import {
  favoriteFromEssentialsSession,
  playEssentialsSession,
} from '../services/listen/playEssentialsSession'
import {
  getEssentialSessionById,
  loadListenEssentialsCatalog,
} from '../services/listen/listenEssentialsLoader'
import { navigateMeditoContent } from '../utils/meditoNavigationHandler'
import { navigateToMain } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoHome'>
}

export const MeditoHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { catalog, isLoading: essentialsLoading, reload: reloadEssentials } = useListenEssentials()
  const { favorites, isFavorite, toggle, reload: reloadFavorites } = useMeditoFavorites(true)
  const {
    home,
    isLoading: extendedLoading,
    error: extendedError,
    retry: retryExtended,
  } = useExtendedMeditoLibrary(true)
  const tabPad = useStudioHubTabBarPadding()

  const quickPicks = useMemo(() => resolveListenQuickPicks(home?.shortcuts), [home?.shortcuts])

  const handleRetryAll = () => {
    reloadEssentials()
    reloadFavorites()
    retryExtended()
  }

  const playEssentialByPath = useCallback(
    async (path: string | null | undefined, fallbackId?: string) => {
      const id =
        fallbackId ??
        (path?.startsWith('essentials/') ? path.slice('essentials/'.length) : path) ??
        ''
      if (!id) {
        Alert.alert('Unable to play', 'This session is no longer available.')
        return
      }
      const cat = await loadListenEssentialsCatalog()
      const session = getEssentialSessionById(cat, id)
      if (!session) {
        Alert.alert('Unable to play', 'This session is no longer available.')
        return
      }
      const result = playEssentialsSession(navigation, session)
      if (!result.ok) {
        Alert.alert('Unable to play', result.message)
      }
    },
    [navigation]
  )

  const onNavigate = useCallback(
    (type: string | null, path: string | null) => {
      const t = (type ?? '').toLowerCase()
      if (t.includes('essentials') || (path ?? '').startsWith('essentials/')) {
        void playEssentialByPath(path)
        return
      }
      navigateMeditoContent(navigation, type, path)
    },
    [navigation, playEssentialByPath]
  )

  const onFavoritePress = useCallback(
    async (item: (typeof favorites)[number]) => {
      if (item.type === 'breathe') {
        navigation.navigate('BreathingScreen')
        return
      }
      if (item.type === 'essentials-track') {
        const cat = await loadListenEssentialsCatalog()
        const session = getEssentialSessionById(cat, item.id)
        if (!session) {
          Alert.alert('Unable to play', 'This session is no longer available.')
          return
        }
        const result = playEssentialsSession(navigation, session)
        if (!result.ok) {
          Alert.alert('Unable to play', result.message)
        }
        return
      }
      navigateMeditoContent(navigation, item.type, item.path ?? null, item.id)
    },
    [navigation]
  )

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScreenScrollView
        contentContainerStyle={{ paddingBottom: tabPad }}
        refreshControl={
          <RefreshControl refreshing={essentialsLoading} onRefresh={handleRetryAll} />
        }
      >
        <View style={styles.header}>
          <HeaderBackButton
            onPress={() => navigateToMain(navigation)}
            style={styles.backBtn}
            accessibilityLabel="Back to home"
          />
          <Text style={styles.wordmark}>{ListenLibraryCopy.wordmark}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ListenHubHero />

        <ListenToolsSection
          shortcuts={quickPicks}
          favorites={favorites}
          navigation={navigation}
          onNavigate={onNavigate}
          onFavoritePress={onFavoritePress}
        />

        <ListenSoundscapesCard onPress={() => navigation.navigate('MeditoBackgroundSounds')} />

        <ListenSessionBrowser
          sessions={catalog.sessions}
          navigation={navigation}
          isFavorite={isFavorite}
          onToggleFavorite={(session) => toggle(favoriteFromEssentialsSession(session))}
        />

        <ListenLibraryDoor
          isLoading={extendedLoading}
          error={extendedError}
          onRetry={retryExtended}
          featured={home?.carousel ?? []}
          onNavigate={onNavigate}
          onExplore={() => navigation.navigate('MeditoExplore')}
          onOpenSounds={() => navigation.navigate('Main', { screen: 'Sound' })}
          isFavorite={isFavorite}
          onToggleFavoriteCarousel={(item) => toggle(favoriteFromCarouselItem(item))}
        />
      </ScreenScrollView>
      <StudioHubTabBar />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: HomeStudioTheme.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backBtn: { marginRight: 8 },
  wordmark: {
    flex: 1,
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: PraaniTheme.ink,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  headerSpacer: { width: 40 },
})
