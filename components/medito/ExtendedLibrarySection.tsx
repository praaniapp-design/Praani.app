import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { MeditoCarousel } from './MeditoCarousel'
import { MeditoPackCarousel } from './MeditoPackCarousel'
import { MeditoShortcutChip } from './MeditoShortcutChip'
import { SectionLabel } from '../ui/SectionLabel'
import { SkeletonRow } from '../ui/Skeleton'
import { HomeFonts } from '../../constants/HomeTypography'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'
import YogaTheme from '../../constants/YogaTheme'
import type { MeditoCarouselItem, MeditoPack, MeditoShortcut } from '../../types/medito'
import { meditoListKey } from '../../utils/meditoListKey'

type Props = {
  enabled: boolean
  onEnable: () => void
  isLoading: boolean
  error: string | null
  onRetry: () => void
  home: {
    shortcuts: MeditoShortcut[]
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

export const ExtendedLibrarySection: React.FC<Props> = ({
  enabled,
  onEnable,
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
}) => {
  if (!enabled) {
    return (
      <View style={styles.enableBlock}>
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>{ListenLibraryCopy.extendedLibrarySub}</Text>
          <View style={styles.dividerLine} />
        </View>
        <TouchableOpacity style={styles.loadBtn} onPress={onEnable} activeOpacity={0.9}>
          <View style={styles.loadBtnText}>
            <Text style={styles.loadBtnTitle}>{ListenLibraryCopy.extendedLibraryTitle}</Text>
            <Text style={styles.loadBtnSub}>{ListenLibraryCopy.browseAllCollections}</Text>
          </View>
          <Ionicons name="cloud-download-outline" size={22} color={ListenSessionTheme.accent} />
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.root}>
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>{ListenLibraryCopy.extendedLibrarySub}</Text>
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

      {home ? (
        <>
          {home.shortcuts.length > 0 ? (
            <>
              <SectionLabel>{ListenLibraryCopy.quickPicks}</SectionLabel>
              <View style={styles.shortcutsRow}>
                {home.shortcuts.map((shortcut, index) => (
                  <MeditoShortcutChip
                    key={meditoListKey('shortcut', index, shortcut.id, shortcut.path)}
                    shortcut={shortcut}
                    onPress={() => onNavigate(shortcut.type, shortcut.path)}
                  />
                ))}
              </View>
            </>
          ) : null}

          {home.carousel.length > 0 ? (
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
        <Ionicons name="arrow-forward" size={20} color={ListenSessionTheme.accent} />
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
      ) : enabled && !isLoading && !error ? (
        <Text style={styles.muted}>{ListenLibraryCopy.noCollections}</Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { marginTop: 8 },
  enableBlock: { marginTop: 8, marginBottom: 24 },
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
  loadBtn: {
    marginHorizontal: YogaTheme.spacing.lg,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    backgroundColor: YogaTheme.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  loadBtnText: { flex: 1 },
  loadBtnTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: YogaTheme.text,
    marginBottom: 4,
  },
  loadBtnSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: YogaTheme.textMuted,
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
  shortcutsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 16,
    gap: 8,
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
