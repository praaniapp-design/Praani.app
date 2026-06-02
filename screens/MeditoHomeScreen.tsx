import React, { useCallback, useMemo, useState } from 'react'
import { RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { StackNavigationProp } from '@react-navigation/stack'
import { ExtendedLibrarySection } from '../components/medito/ExtendedLibrarySection'
import { ListenEssentialsSection } from '../components/medito/ListenEssentialsSection'
import { MeditoFavoritesCarousel } from '../components/medito/MeditoFavoritesCarousel'
import { ListenHubHero } from '../components/medito/ListenHubHero'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { SectionLabel } from '../components/ui/SectionLabel'
import { HomeFonts } from '../constants/HomeTypography'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import YogaTheme from '../constants/YogaTheme'
import { useExtendedMeditoLibrary } from '../hooks/useExtendedMeditoLibrary'
import { useListenEssentials } from '../hooks/useListenEssentials'
import { useMeditoFavorites } from '../hooks/useMeditoFavorites'
import type { MainStackParamList } from '../types'
import { favoriteFromCarouselItem, favoriteFromPack } from '../services/medito/meditoFavorites'
import {
  favoriteFromEssentialsSession,
  playEssentialsSession,
} from '../services/listen/playEssentialsSession'
import {
  getEssentialSessionById,
  loadListenEssentialsCatalog,
} from '../services/listen/listenEssentialsLoader'
import { getTimeOfDayGreeting } from '../utils/greeting'
import { navigateMeditoContent } from '../utils/meditoNavigationHandler'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoHome'>
}

export const MeditoHomeScreen: React.FC<Props> = ({ navigation }) => {
  const { catalog, isLoading: essentialsLoading, reload: reloadEssentials } = useListenEssentials()
  const { favorites, isFavorite, toggle, reload: reloadFavorites } = useMeditoFavorites(true)
  const [extendedEnabled, setExtendedEnabled] = useState(false)
  const {
    home,
    packs,
    isLoading: extendedLoading,
    error: extendedError,
    retry: retryExtended,
    reload: reloadExtended,
  } = useExtendedMeditoLibrary(extendedEnabled)

  const greeting = useMemo(() => getTimeOfDayGreeting(), [])

  const handleRetryAll = () => {
    reloadEssentials()
    reloadFavorites()
    if (extendedEnabled) retryExtended()
  }

  const onNavigate = (type: string | null, path: string | null) => {
    navigateMeditoContent(navigation, type, path)
  }

  const onFavoritePress = useCallback(
    async (item: typeof favorites[number]) => {
      if (item.type === 'breathe') {
        navigation.navigate('BreathingScreen')
        return
      }
      if (item.type === 'essentials-track') {
        const cat = await loadListenEssentialsCatalog()
        const session = getEssentialSessionById(cat, item.id)
        if (session) playEssentialsSession(navigation, session)
        return
      }
      navigateMeditoContent(navigation, item.type, item.path ?? null, item.id)
    },
    [navigation]
  )

  const collectionSubline = ListenLibraryCopy.essentialsSub

  return (
    <SafeAreaView style={styles.safe}>
      <ScreenScrollView
        refreshControl={
          <RefreshControl refreshing={essentialsLoading} onRefresh={handleRetryAll} />
        }
      >
        <View style={styles.header}>
          <HeaderBackButton onPress={() => navigation.goBack()} style={styles.backBtn} />
          <Text style={styles.wordmark}>{ListenLibraryCopy.wordmark}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ListenHubHero />

        <View style={styles.greetingBlock}>
          <Text style={styles.greetingDisplay}>{greeting}</Text>
          <Text style={styles.greetingSub}>{ListenLibraryCopy.hubGreetingSub}</Text>
          <Text style={styles.collectionLine}>{collectionSubline}</Text>
        </View>

        <ListenEssentialsSection
          sessions={catalog.sessions}
          categories={catalog.categories}
          navigation={navigation}
          isFavorite={isFavorite}
          onToggleFavorite={(session) => toggle(favoriteFromEssentialsSession(session))}
        />

        {favorites.length > 0 ? (
          <>
            <View style={styles.sectionRow}>
              <SectionLabel style={styles.sectionRowLabel}>
                {ListenLibraryCopy.yourPicks}
              </SectionLabel>
              <TouchableOpacity onPress={() => navigation.push('MeditoFavorites')}>
                <Text style={styles.seeAll}>{ListenLibraryCopy.seeAll}</Text>
              </TouchableOpacity>
            </View>
            <MeditoFavoritesCarousel
              items={favorites}
              navigation={navigation}
              onPressItem={onFavoritePress}
            />
          </>
        ) : null}

        <SectionLabel>{ListenLibraryCopy.ambientLayer}</SectionLabel>
        <TouchableOpacity
          style={styles.bgCard}
          onPress={() => navigation.navigate('MeditoBackgroundSounds')}
        >
          <Text style={styles.bgTitle}>{ListenLibraryCopy.ambientCardTitle}</Text>
          <Text style={styles.bgSub}>{ListenLibraryCopy.ambientCardSub}</Text>
        </TouchableOpacity>

        <ExtendedLibrarySection
          enabled={extendedEnabled}
          onEnable={() => setExtendedEnabled(true)}
          isLoading={extendedLoading}
          error={extendedError}
          onRetry={retryExtended}
          home={home}
          packs={packs}
          onNavigate={onNavigate}
          onExplore={() => {
            setExtendedEnabled(true)
            navigation.navigate('MeditoExplore')
          }}
          isFavorite={isFavorite}
          onToggleFavoriteCarousel={(item) => toggle(favoriteFromCarouselItem(item))}
          onToggleFavoritePack={(pack) => toggle(favoriteFromPack(pack))}
          onPressPack={(pack) => navigation.push('MeditoPackDetail', { packId: pack.id })}
        />
      </ScreenScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingTop: 8,
    paddingBottom: 4,
  },
  backBtn: { marginRight: 8 },
  wordmark: {
    flex: 1,
    fontFamily: HomeFonts.extraBold,
    fontSize: 22,
    color: YogaTheme.text,
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  headerSpacer: { width: 40 },
  greetingBlock: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 8,
  },
  greetingDisplay: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 24,
    color: YogaTheme.text,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  greetingSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: YogaTheme.textSecondary,
    lineHeight: 22,
    marginBottom: 4,
  },
  collectionLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textMuted,
    lineHeight: 18,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingRight: YogaTheme.spacing.lg,
    marginBottom: -4,
  },
  sectionRowLabel: { flex: 1, marginBottom: 12 },
  seeAll: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: YogaTheme.accent,
    marginBottom: 12,
  },
  bgCard: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 24,
    padding: 16,
    backgroundColor: YogaTheme.surface,
    borderRadius: YogaTheme.radius.md,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  bgTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: YogaTheme.text,
  },
  bgSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    marginTop: 4,
  },
})
