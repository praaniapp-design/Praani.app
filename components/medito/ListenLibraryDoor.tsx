import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { MeditoCarousel } from './MeditoCarousel'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'
import type { MeditoCarouselItem } from '../../types/medito'
import { Icon } from '../ui/Icon'
import { SkeletonRow } from '../ui/Skeleton'

type Props = {
  isLoading: boolean
  error: string | null
  onRetry: () => void
  featured: MeditoCarouselItem[]
  onNavigate: (type: string | null, path: string | null) => void
  onExplore: () => void
  onOpenSounds?: () => void
  isFavorite: (id: string) => boolean
  onToggleFavoriteCarousel: (item: MeditoCarouselItem) => void
}

/** Library door — featured ≤3 + Explore CTA. Pack wall lives in Explore. */
export const ListenLibraryDoor: React.FC<Props> = ({
  isLoading,
  error,
  onRetry,
  featured,
  onNavigate,
  onExplore,
  onOpenSounds,
  isFavorite,
  onToggleFavoriteCarousel,
}) => {
  const topFeatured = featured.slice(0, 3)

  return (
    <View style={styles.root}>
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>{ListenLibraryCopy.libraryDivider}</Text>
        <View style={styles.dividerLine} />
      </View>

      {isLoading && topFeatured.length === 0 ? <SkeletonRow /> : null}

      {error && topFeatured.length === 0 ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{ListenLibraryCopy.extendedLibraryUnavailable}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
            <Text style={styles.retryText}>{ListenLibraryCopy.extendedLibraryRetry}</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {topFeatured.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>{ListenLibraryCopy.featured}</Text>
          <MeditoCarousel
            items={topFeatured}
            onPressItem={(item) => onNavigate(item.type, item.path)}
            isFavorite={isFavorite}
            onToggleFavorite={onToggleFavoriteCarousel}
          />
        </>
      ) : null}

      <TouchableOpacity style={styles.exploreCard} onPress={onExplore} activeOpacity={0.94}>
        <View style={styles.exploreAccent} pointerEvents="none" />
        <View style={styles.exploreBody}>
          <Text style={styles.exploreTitle}>{ListenLibraryCopy.browseAllCollections}</Text>
          <Text style={styles.exploreSub}>{ListenLibraryCopy.exploreSub}</Text>
        </View>
        <Icon name="arrow-forward" size={20} color={ListenSessionTheme.accent} />
      </TouchableOpacity>

      {onOpenSounds ? (
        <TouchableOpacity style={styles.soundsLink} onPress={onOpenSounds} activeOpacity={0.94}>
          <View style={styles.exploreBody}>
            <Text style={styles.exploreTitle}>{ListenLibraryCopy.soundsTabLink}</Text>
            <Text style={styles.exploreSub}>{ListenLibraryCopy.soundsTabHint}</Text>
          </View>
          <Icon name="musical-notes-outline" size={20} color={ListenSessionTheme.accent} />
        </TouchableOpacity>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { marginTop: 4, marginBottom: 28 },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 16,
    gap: 12,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: PraaniTheme.border },
  dividerText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
  },
  sectionTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: HomeStudioTheme.leaf,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    paddingHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 10,
  },
  errorBox: {
    marginHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
  },
  errorText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    textAlign: 'center',
    marginBottom: 12,
  },
  retryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: PraaniTheme.radius.pill,
    backgroundColor: ListenSessionTheme.accent,
  },
  retryText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.card,
  },
  exploreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: PraaniTheme.spacing.lg,
    marginTop: 8,
    padding: 16,
    backgroundColor: PraaniTheme.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    overflow: 'hidden',
  },
  exploreAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: ListenSessionTheme.accent,
  },
  exploreBody: { flex: 1, paddingLeft: 8 },
  exploreTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 17,
    color: HomeStudioTheme.textPrimary,
    marginBottom: 4,
  },
  exploreSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 18,
  },
  soundsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: PraaniTheme.spacing.lg,
    marginTop: 10,
    padding: 16,
    backgroundColor: PraaniTheme.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
})
