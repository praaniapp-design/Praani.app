import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { MeditoCarousel } from './MeditoCarousel'
import { MeditoPackCarousel } from './MeditoPackCarousel'
import { SectionLabel } from '../ui/SectionLabel'
import { SkeletonRow } from '../ui/Skeleton'
import { HomeFonts } from '../../constants/HomeTypography'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'
import YogaTheme from '../../constants/YogaTheme'
import type { MeditoCarouselItem, MeditoPack } from '../../types/medito'
import { Icon } from '../ui/Icon'

type Props = {
  isLoading: boolean
  error: string | null
  onRetry: () => void
  home: {
    carousel: MeditoCarouselItem[]
  } | null
  packs: MeditoPack[] | null
  onNavigate: (type: string | null, path: string | null) => void
  onExplore: () => void
  isFavorite: (id: string) => boolean
  onToggleFavoriteCarousel: (item: MeditoCarouselItem) => void
  onToggleFavoritePack: (pack: MeditoPack) => void
  onPressPack: (pack: MeditoPack) => void
}

/** Online collections only — Quick Picks live at the top of MeditoHome. */
export const ExtendedLibrarySection: React.FC<Props> = ({
  isLoading,
  error,
  onRetry,
  home,
  packs,
  onNavigate,
  onExplore,
  isFavorite,
  onToggleFavoriteCarousel,
  onToggleFavoritePack,
  onPressPack,
}) => (
  <View style={styles.root}>
    <View style={styles.dividerRow}>
      <View style={styles.dividerLine} />
      <Text style={styles.dividerText}>{ListenLibraryCopy.moreCollectionsSub}</Text>
      <View style={styles.dividerLine} />
    </View>

    {isLoading && !packs ? <SkeletonRow /> : null}

    {error && !packs ? (
      <View style={styles.errorBox}>
        <Text style={styles.errorText}>{ListenLibraryCopy.extendedLibraryUnavailable}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
          <Text style={styles.retryText}>{ListenLibraryCopy.extendedLibraryRetry}</Text>
        </TouchableOpacity>
      </View>
    ) : null}

    {home && home.carousel.length > 0 ? (
      <>
        <SectionLabel>{ListenLibraryCopy.featured}</SectionLabel>
        <MeditoCarousel
          items={home.carousel}
          onPressItem={(item) => onNavigate(item.type, item.path)}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavoriteCarousel}
        />
      </>
    ) : null}

    <TouchableOpacity style={styles.exploreCard} onPress={onExplore} activeOpacity={0.94}>
      <View
        style={[styles.exploreAccent, { backgroundColor: ListenSessionTheme.accent }]}
        pointerEvents="none"
      />
      <View style={styles.exploreBody}>
        <Text style={styles.exploreTitle}>{ListenLibraryCopy.browseAllCollections}</Text>
        <Text style={styles.exploreSub}>{ListenLibraryCopy.exploreSub}</Text>
      </View>
      <Icon name="arrow-forward" size={20} color={ListenSessionTheme.accent} />
    </TouchableOpacity>

    {packs && packs.length > 0 ? (
      <>
        <SectionLabel>{`${ListenLibraryCopy.sessionLibrary} (${packs.length})`}</SectionLabel>
        <MeditoPackCarousel
          packs={packs}
          onPressPack={onPressPack}
          isFavorite={isFavorite}
          onToggleFavorite={onToggleFavoritePack}
        />
      </>
    ) : !isLoading && !error ? (
      <Text style={styles.muted}>{ListenLibraryCopy.noCollections}</Text>
    ) : null}
  </View>
)

const styles = StyleSheet.create({
  root: { marginTop: 8, marginBottom: 24 },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 16,
    gap: 12,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: YogaTheme.borderLight },
  dividerText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: YogaTheme.textMuted,
    textAlign: 'center',
  },
  errorBox: {
    marginHorizontal: YogaTheme.spacing.lg,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    alignItems: 'center',
  },
  errorText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  retryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: YogaTheme.radius.pill,
    backgroundColor: ListenSessionTheme.accent,
  },
  retryText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#fff',
  },
  exploreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: YogaTheme.spacing.lg,
    marginTop: 12,
    marginBottom: 24,
    padding: 16,
    backgroundColor: YogaTheme.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    overflow: 'hidden',
  },
  exploreAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  exploreBody: { flex: 1, paddingLeft: 8 },
  exploreTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: YogaTheme.text,
    marginBottom: 4,
  },
  exploreSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    lineHeight: 18,
  },
  muted: {
    paddingHorizontal: YogaTheme.spacing.lg,
    color: YogaTheme.textMuted,
    marginBottom: 16,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
  },
})
