import React, { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { StackNavigationProp } from '@react-navigation/stack'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'
import { DEFAULT_LISTEN_QUICK_PICKS, splitListenTools } from '../../data/listenQuickPicks'
import { useMeditoAuth } from '../../hooks/useMeditoAuth'
import { useMeditoPack } from '../../hooks/useMeditoContent'
import {
  getMeditoDownloads,
  resolveMeditoOfflineAudioUrl,
} from '../../services/medito/meditoDownloads'
import {
  getPackIdFromMeditoPath,
  getTrackIdFromMeditoPath,
} from '../../services/medito/meditoNavigation'
import type { MainStackParamList } from '../../types'
import type {
  MeditoDownloadedTrack,
  MeditoFavoriteItem,
  MeditoPackItem,
  MeditoShortcut,
} from '../../types/medito'
import { meditoListKey } from '../../utils/meditoListKey'
import { isMeditoPackItemType, navigateMeditoPackItem } from '../../utils/meditoNavigationHandler'
import { playMeditoTrack } from '../../utils/meditoPlayTrack'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { MeditoPackItemRow } from './MeditoPackItemRow'

type UtilityId = 'sleep' | 'challenges' | 'course' | 'downloads' | 'favorites'

type UtilityMeta = {
  id: UtilityId
  label: string
  match: string
  kind: 'pack' | 'downloads' | 'favorites'
}

/** Canonical Listen CMS ids — never let Challenges/Course share a pack by mistake. */
const CANONICAL_PACK_IDS: Record<'sleep' | 'challenges' | 'course', string> = {
  sleep: '2adEdsVRJwmU27G8',
  challenges: 'AKpAVFlZMbzJngDI',
  course: 'qmHH9HMaRXwhzoHr',
}

const TIMER_TRACK_ID = 'Hdu7YtWSmHtU4bDh'

const UTILITIES: UtilityMeta[] = [
  { id: 'sleep', label: 'Sleep', match: 'sleep', kind: 'pack' },
  { id: 'challenges', label: 'Challenges', match: 'challenge', kind: 'pack' },
  { id: 'course', label: 'Course', match: 'course', kind: 'pack' },
  { id: 'downloads', label: 'Downloads', match: 'download', kind: 'downloads' },
  { id: 'favorites', label: 'Favorites', match: 'favorite', kind: 'favorites' },
]

type Props = {
  shortcuts: MeditoShortcut[]
  favorites: MeditoFavoriteItem[]
  navigation: StackNavigationProp<MainStackParamList>
  onNavigate: (type: string | null, path: string | null) => void
  onFavoritePress?: (item: MeditoFavoriteItem) => void
}

const ACCENT = ListenSessionTheme.accent

function defaultUtility(): UtilityId {
  const hour = new Date().getHours()
  return hour >= 20 || hour < 5 ? 'sleep' : 'challenges'
}

function shortcutHaystack(s: MeditoShortcut): string {
  return `${s.title ?? ''} ${s.path ?? ''} ${s.id ?? ''}`.trim().toLowerCase()
}

function shortcutFor(utilities: MeditoShortcut[], meta: UtilityMeta): MeditoShortcut | undefined {
  const canonicalPack = CANONICAL_PACK_IDS[meta.id as keyof typeof CANONICAL_PACK_IDS]
  if (canonicalPack) {
    const byId = utilities.find(
      (s) => getPackIdFromMeditoPath(s.path, s.id ?? undefined) === canonicalPack
    )
    if (byId) {
      return byId
    }
  }

  const exactTitle = utilities.find((s) => {
    const title = (s.title ?? '').trim().toLowerCase()
    const id = (s.id ?? '').trim().toLowerCase()
    return title === meta.id || title === meta.label.toLowerCase() || id === meta.id
  })
  if (exactTitle) {
    return exactTitle
  }

  return utilities.find((s) => {
    const hay = shortcutHaystack(s)
    if (!hay.includes(meta.match)) {
      return false
    }
    if (meta.id === 'challenges' && hay.includes('course') && !hay.includes('challenge')) {
      return false
    }
    if (meta.id === 'course' && hay.includes('challenge') && !hay.includes('course')) {
      return false
    }
    return true
  })
}

function resolvePackId(meta: UtilityMeta, shortcut: MeditoShortcut | undefined): string | null {
  const canonical = CANONICAL_PACK_IDS[meta.id as keyof typeof CANONICAL_PACK_IDS]
  if (canonical) {
    return canonical
  }
  return getPackIdFromMeditoPath(shortcut?.path, shortcut?.id ?? undefined)
}

function resolveTimerShortcut(utilities: MeditoShortcut[]): MeditoShortcut {
  return (
    utilities.find((s) => getTrackIdFromMeditoPath(s.path, s.id ?? undefined) === TIMER_TRACK_ID) ??
    utilities.find((s) => shortcutHaystack(s).includes('timer')) ??
    DEFAULT_LISTEN_QUICK_PICKS.find((s) => s.id === 'timer')!
  )
}

type NeedActionProps = {
  title: string
  subtitle: string
  icon: IconName
  colors: [string, string]
  iconColor: string
  onPress: () => void
  accessibilityLabel: string
}

/** Editorial quick-action card — restrained gradient, no candy borders. */
function NeedActionCard({
  title,
  subtitle,
  icon,
  colors,
  iconColor,
  onPress,
  accessibilityLabel,
}: NeedActionProps) {
  return (
    <TouchableOpacity
      style={styles.needCard}
      onPress={onPress}
      activeOpacity={0.9}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.needGrad}
      >
        <View style={styles.needTop}>
          <View style={styles.needIconRing}>
            <Icon name={icon} size={20} color={iconColor} />
          </View>
          <Icon name="chevron-forward" size={16} color={HomeStudioTheme.textMuted} />
        </View>
        <Text style={styles.needLabel}>{title}</Text>
        <Text style={styles.needSub}>{subtitle}</Text>
      </LinearGradient>
    </TouchableOpacity>
  )
}

function ToolListShell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.listWrap}>
      <Text style={styles.listLabel}>{label}</Text>
      <View style={styles.itemList}>{children}</View>
    </View>
  )
}

function EmptyHint({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  )
}

function PackToolPanel({
  packId,
  enabled,
  navigation,
}: {
  packId: string
  enabled: boolean
  navigation: StackNavigationProp<MainStackParamList>
}) {
  const { data: pack, isLoading, error, reload } = useMeditoPack(packId, enabled)
  const items = pack?.items ?? []
  const hasOnlyPacks = items.length > 0 && items.every((i) => isMeditoPackItemType(i.type))

  if (!enabled) {
    return null
  }

  if (isLoading && !pack) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator color={ACCENT} />
      </View>
    )
  }

  if (error && !pack) {
    return (
      <View style={styles.emptyBox}>
        <Text style={styles.emptyTitle}>Couldn’t load this tool</Text>
        <Text style={styles.emptyBody}>{error}</Text>
        <TouchableOpacity onPress={reload} style={styles.retryBtn}>
          <Text style={styles.retryText}>Try again</Text>
        </TouchableOpacity>
      </View>
    )
  }

  if (items.length === 0) {
    return <EmptyHint title="Nothing here yet" body="Pull to refresh, or try again shortly." />
  }

  return (
    <ToolListShell
      label={
        hasOnlyPacks ? ListenLibraryCopy.collectionsSection : ListenLibraryCopy.sessionsSection
      }
    >
      {items.map((item, index) => (
        <MeditoPackItemRow
          key={meditoListKey('tool-pack', index, item.id, item.path)}
          item={item}
          index={index + 1}
          onPress={() => {
            if (isMeditoPackItemType(item.type)) {
              navigateMeditoPackItem(navigation, item)
            } else {
              navigation.push('MeditoTrackDetail', { trackId: item.id })
            }
          }}
          onPlay={async () => {
            if (isMeditoPackItemType(item.type)) {
              navigateMeditoPackItem(navigation, item)
              return
            }
            const result = await playMeditoTrack(navigation, item.id)
            if (!result.ok) {
              navigation.push('MeditoTrackDetail', { trackId: item.id })
            }
          }}
        />
      ))}
    </ToolListShell>
  )
}

function FavoriteRows({
  favorites,
  onPress,
}: {
  favorites: MeditoFavoriteItem[]
  onPress: (item: MeditoFavoriteItem) => void
}) {
  if (favorites.length === 0) {
    return (
      <EmptyHint title={ListenLibraryCopy.yourPicksEmpty} body={ListenLibraryCopy.yourPicksHint} />
    )
  }

  return (
    <ToolListShell label={ListenLibraryCopy.savedTitle}>
      {favorites.slice(0, 8).map((item, index) => {
        const asPackItem: MeditoPackItem = {
          type: item.type === 'pack' ? 'pack' : 'track',
          id: item.id,
          title: item.title,
          subtitle: item.subtitle ?? null,
          coverUrl: item.coverUrl ?? null,
          path: item.path ?? '',
        }
        return (
          <MeditoPackItemRow
            key={`fav-${item.type}-${item.id}`}
            item={asPackItem}
            index={index + 1}
            onPress={() => onPress(item)}
            onPlay={() => onPress(item)}
          />
        )
      })}
    </ToolListShell>
  )
}

function DownloadRows({
  downloads,
  onPlay,
  onOpenAll,
}: {
  downloads: MeditoDownloadedTrack[]
  onPlay: (item: MeditoDownloadedTrack) => void
  onOpenAll: () => void
}) {
  if (downloads.length === 0) {
    return (
      <EmptyHint
        title={ListenLibraryCopy.savedOfflineEmptyTitle}
        body={ListenLibraryCopy.savedOfflineEmptyBody}
      />
    )
  }

  return (
    <ToolListShell label={ListenLibraryCopy.savedOfflineTitle}>
      {downloads.slice(0, 8).map((item, index) => {
        const asPackItem: MeditoPackItem = {
          type: 'track',
          id: item.trackId,
          title: item.title,
          subtitle: item.subtitle ?? 'Offline',
          coverUrl: item.coverUrl,
          path: `/tracks/${item.trackId}`,
        }
        return (
          <MeditoPackItemRow
            key={`dl-${item.trackId}-${item.fileId}`}
            item={asPackItem}
            index={index + 1}
            onPress={() => onPlay(item)}
            onPlay={() => onPlay(item)}
          />
        )
      })}
      <TouchableOpacity style={styles.seeAllRow} onPress={onOpenAll} activeOpacity={0.85}>
        <Text style={styles.seeAllText}>{ListenLibraryCopy.seeAll}</Text>
        <Icon name="chevron-forward" size={16} color={ACCENT} />
      </TouchableOpacity>
    </ToolListShell>
  )
}

/** Need now + chip browser; pack chips open their inner collections in place. */
export const ListenToolsSection: React.FC<Props> = ({
  shortcuts,
  favorites,
  navigation,
  onNavigate,
  onFavoritePress,
}) => {
  const { emergency, utilities } = useMemo(() => splitListenTools(shortcuts), [shortcuts])
  const timer = useMemo(() => resolveTimerShortcut(utilities), [utilities])
  const [active, setActive] = useState<UtilityId>(defaultUtility)
  const [downloads, setDownloads] = useState<MeditoDownloadedTrack[]>([])
  const { isReady } = useMeditoAuth()

  const meta = UTILITIES.find((u) => u.id === active) ?? UTILITIES[0]
  const shortcut = shortcutFor(utilities, meta)
  const packId = meta.kind === 'pack' ? resolvePackId(meta, shortcut) : null
  const timerTrackId = getTrackIdFromMeditoPath(timer.path, timer.id ?? undefined) ?? TIMER_TRACK_ID

  useEffect(() => {
    if (active !== 'downloads') {
      return
    }
    let cancelled = false
    getMeditoDownloads()
      .then((items) => {
        if (!cancelled) {
          setDownloads(items)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setDownloads([])
        }
      })
    return () => {
      cancelled = true
    }
  }, [active])

  const playDownload = async (item: MeditoDownloadedTrack) => {
    const offlineUri = (await resolveMeditoOfflineAudioUrl(item)) ?? item.remoteAudioUrl
    navigation.navigate('MeditoPlayer', {
      trackId: item.trackId,
      fileId: item.fileId,
      audioUrl: offlineUri,
      remoteAudioUrl: item.remoteAudioUrl,
      title: item.title,
      coverUrl: item.coverUrl,
      guideName: item.guideName,
      hasBackgroundSound: item.hasBackgroundSound,
    })
  }

  const openTimer = () => {
    navigation.push('MeditoTrackDetail', { trackId: timerTrackId })
  }

  return (
    <View style={styles.root}>
      <Text style={styles.sectionTitle}>{ListenLibraryCopy.toolsTitle}</Text>
      <Text style={styles.sectionHint}>{ListenLibraryCopy.toolsHint}</Text>

      <View style={styles.needRow}>
        <NeedActionCard
          title="Emergency"
          subtitle="Calm a spike fast"
          icon="pulse-outline"
          colors={[PraaniTheme.card, HomeStudioTheme.muted]}
          iconColor={HomeStudioTheme.forest}
          accessibilityLabel="Emergency"
          onPress={() => onNavigate(emergency.type, emergency.path)}
        />
        <NeedActionCard
          title="Timer"
          subtitle="Silent sit, your length"
          icon="timer-outline"
          colors={[PraaniTheme.card, HomeStudioTheme.accentWash]}
          iconColor={HomeStudioTheme.forest}
          accessibilityLabel="Timer"
          onPress={openTimer}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {UTILITIES.map((chip) => {
          const on = chip.id === active
          return (
            <TouchableOpacity
              key={chip.id}
              style={[styles.chip, on && styles.chipOn]}
              onPress={() => setActive(chip.id)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={chip.label}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{chip.label}</Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      {meta.kind === 'pack' && packId ? (
        <PackToolPanel key={packId} packId={packId} enabled={isReady} navigation={navigation} />
      ) : null}

      {meta.kind === 'downloads' ? (
        <DownloadRows
          downloads={downloads}
          onPlay={playDownload}
          onOpenAll={() => navigation.push('MeditoDownloads')}
        />
      ) : null}

      {meta.kind === 'favorites' ? (
        <FavoriteRows
          favorites={favorites}
          onPress={(item) => {
            if (onFavoritePress) {
              onFavoritePress(item)
            } else {
              onNavigate(item.type, item.path ?? null)
            }
          }}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: HomeStudioTheme.leaf,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    paddingHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 4,
  },
  sectionHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    paddingHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 14,
  },
  needRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    paddingHorizontal: PraaniTheme.spacing.lg,
  },
  needCard: {
    flex: 1,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  needGrad: {
    minHeight: 118,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 16,
    justifyContent: 'space-between',
  },
  needTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  needIconRing: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    backgroundColor: HomeStudioTheme.glassSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  needLabel: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 17,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.2,
    marginBottom: 4,
  },
  needSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
    lineHeight: 16,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 12,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  chipOn: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
  },
  chipTextOn: { color: PraaniTheme.card },
  listWrap: {
    paddingHorizontal: PraaniTheme.spacing.lg,
  },
  listLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  itemList: {
    gap: 10,
  },
  loadingBox: {
    paddingVertical: 28,
    alignItems: 'center',
  },
  emptyBox: {
    marginHorizontal: PraaniTheme.spacing.lg,
    padding: 16,
    borderRadius: 16,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  emptyTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textPrimary,
    marginBottom: 6,
  },
  emptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textMuted,
    lineHeight: 18,
  },
  retryBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
  },
  retryText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: ACCENT,
  },
  seeAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  seeAllText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: ACCENT,
  },
})
