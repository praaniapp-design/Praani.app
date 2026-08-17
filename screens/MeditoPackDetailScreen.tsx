import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { MeditoCoverImage } from '../components/medito/MeditoCoverImage'
import { MeditoLoadingError } from '../components/medito/MeditoLoadingError'
import { MeditoFavoriteButton } from '../components/medito/MeditoFavoriteButton'
import { MeditoPackItemRow } from '../components/medito/MeditoPackItemRow'
import { ListenLibraryCopy } from '../constants/ListenLibraryCopy'
import YogaTheme from '../constants/YogaTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { displaySessionTitle } from '../utils/displaySessionText'
import { useMeditoAuth, useMeditoPack } from '../hooks'
import { useContentAccess } from '../hooks/useContentAccess'
import { useMeditoFavorites } from '../hooks/useMeditoFavorites'
import { favoriteFromPack } from '../services/medito/meditoFavorites'
import type { MainStackParamList } from '../types'
import { meditoListKey } from '../utils/meditoListKey'
import {
  isMeditoPackItemType,
  isMeditoTrackItemType,
  navigateMeditoPackItem,
} from '../utils/meditoNavigationHandler'
import { playMeditoTrack } from '../utils/meditoPlayTrack'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MeditoPackDetail'>
  route: RouteProp<MainStackParamList, 'MeditoPackDetail'>
}

export const MeditoPackDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { packId } = route.params
  const { isReady, isLoading: authLoading, error: authError, retry } = useMeditoAuth()
  const { tryMeditoTrack } = useContentAccess()
  const { data: pack, isLoading, error, reload } = useMeditoPack(packId, isReady)
  const { isFavorite, toggle } = useMeditoFavorites(isReady)

  const items = pack?.items ?? []
  const hasOnlyPacks = items.length > 0 && items.every((i) => isMeditoPackItemType(i.type))
  const hasTracks = items.some((i) => isMeditoTrackItemType(i.type))

  const openItem = (item: typeof items[0]) => {
    if (isMeditoPackItemType(item.type)) {
      navigateMeditoPackItem(navigation, item)
    } else {
      navigation.push('MeditoTrackDetail', { trackId: item.id })
    }
  }

  const playItem = async (item: typeof items[0]) => {
    if (isMeditoPackItemType(item.type)) {
      navigateMeditoPackItem(navigation, item)
      return
    }
    if (!tryMeditoTrack(item.id)) return
    const result = await playMeditoTrack(navigation, item.id)
    if (!result.ok) {
      navigation.push('MeditoTrackDetail', { trackId: item.id })
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <MeditoLoadingError
        isLoading={authLoading || isLoading}
        error={authError ?? error}
        onRetry={() => {
          retry()
          reload()
        }}
      />

      {pack && !authLoading && !isLoading && (
        <ScreenScrollView>
          <View style={styles.hero}>
            <MeditoCoverImage url={pack.coverUrl} style={styles.heroImage} />
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtn}>
              <Text style={styles.closeText}>Close</Text>
            </TouchableOpacity>
            <MeditoFavoriteButton
              isFavorite={isFavorite(pack.id)}
              onPress={() => toggle(favoriteFromPack(pack))}
              style={styles.heroHeart}
            />
          </View>

          <View style={styles.content}>
            <Text style={styles.title}>{displaySessionTitle(pack.title)}</Text>
            {pack.subtitle ? (
              <Text style={styles.subtitle}>{displaySessionTitle(pack.subtitle)}</Text>
            ) : null}
            {pack.description ? <Text style={styles.description}>{pack.description}</Text> : null}

            <Text style={styles.hint}>
              Collection · tap a session to open, or use play to start immediately
            </Text>
            {hasOnlyPacks && !hasTracks ? (
              <Text style={styles.helper}>
                This collection contains sub-collections. Open one to find sessions.
              </Text>
            ) : null}
            <Text style={styles.sectionLabel}>
              {hasOnlyPacks
                ? ListenLibraryCopy.collectionsSection
                : hasTracks
                ? ListenLibraryCopy.sessionsSection
                : 'Contents'}
            </Text>
            <View style={styles.itemList}>
              {items.map((item, index) => (
                <MeditoPackItemRow
                  key={meditoListKey('pack-item', index, item.id, item.path)}
                  item={item}
                  index={index + 1}
                  onPress={() => openItem(item)}
                  onPlay={() => playItem(item)}
                />
              ))}
            </View>
            {items.length === 0 ? (
              <Text style={styles.empty}>Nothing in this collection yet</Text>
            ) : null}
          </View>
        </ScreenScrollView>
      )}

      {!pack && !isLoading && !authLoading && !error && !authError && (
        <View style={styles.fallback}>
          <Text style={styles.empty}>Collection not found</Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeBtnInline}>
            <Text style={styles.closeText}>Go back</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: YogaTheme.canvas },
  hero: { height: 250, position: 'relative' },
  heroImage: { width: '100%', height: '100%' },
  heroHeart: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  closeBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  closeText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  content: { padding: YogaTheme.spacing.lg },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: '#FFFFFF',
    letterSpacing: -0.4,
    marginBottom: 8,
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
    marginBottom: 16,
  },
  hint: { fontSize: 14, color: YogaTheme.textSecondary, marginBottom: 8, lineHeight: 20 },
  helper: {
    fontSize: 14,
    color: YogaTheme.accent,
    marginBottom: 12,
    lineHeight: 20,
    fontWeight: '500',
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: YogaTheme.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 16,
  },
  itemList: { gap: 12 },
  empty: { color: YogaTheme.textMuted, fontSize: 15 },
  fallback: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  closeBtnInline: {
    backgroundColor: YogaTheme.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
})
