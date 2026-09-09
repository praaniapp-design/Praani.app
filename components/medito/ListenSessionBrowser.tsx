import React, { useMemo, useState } from 'react'
import {
  Alert,
  FlatList,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import type { ImageSourcePropType } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'
import {
  coversWithoutAdjacentDupes,
  resolveEssentialsCover,
} from '../../data/listenEssentialsCovers'
import { getShortClipSessions } from '../../data/listenShortClips'
import type { MainStackParamList } from '../../types'
import type { ListenEssentialCategory, ListenEssentialSession } from '../../types/listenEssentials'
import { playEssentialsSession } from '../../services/listen/playEssentialsSession'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { Icon } from '../ui/Icon'
import { useContentAccess } from '../../hooks/useContentAccess'

type ChipId = 'quick' | 'calm' | 'reset'

type Chip = {
  id: ChipId
  label: string
  category?: ListenEssentialCategory
}

const CHIPS: Chip[] = [
  { id: 'quick', label: 'Quick' },
  { id: 'calm', label: 'Calm', category: 'Stress' },
  { id: 'reset', label: 'Body', category: 'BodyScan' },
]

const ACCENT = ListenSessionTheme.accent
const CARD_W = 156
const CARD_H = 210

function defaultChip(): ChipId {
  return 'quick'
}

type Props = {
  sessions: ListenEssentialSession[]
  navigation: StackNavigationProp<MainStackParamList>
  onToggleFavorite?: (session: ListenEssentialSession) => void
  isFavorite?: (id: string) => boolean
}

function SessionCard({
  session,
  cover,
  favorited,
  locked,
  onPress,
  onToggleFavorite,
}: {
  session: ListenEssentialSession
  cover: ImageSourcePropType
  favorited: boolean
  locked?: boolean
  onPress: () => void
  onToggleFavorite?: () => void
}) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <ImageBackground source={cover} style={styles.cover} imageStyle={styles.coverImage}>
        {onToggleFavorite ? (
          <TouchableOpacity
            style={styles.heart}
            onPress={(e) => {
              e.stopPropagation?.()
              onToggleFavorite()
            }}
            hitSlop={8}
            accessibilityLabel={favorited ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Icon
              name={favorited ? 'heart' : 'heart-outline'}
              size={16}
              color={favorited ? HomeStudioTheme.accent : PraaniTheme.card}
            />
          </TouchableOpacity>
        ) : null}
        {locked ? (
          <View style={styles.lockBadge}>
            <Icon name="lock-closed" size={14} color="#FFFFFF" />
          </View>
        ) : null}
        <View style={styles.pill}>
          <Text style={styles.pillText}>{session.durationLabel}</Text>
        </View>
      </ImageBackground>
      <View style={styles.cardBody}>
        <Text style={styles.title} numberOfLines={2}>
          {displaySessionTitle(session.title)}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {session.category}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

/**
 * Single essentials browser: Quick (≤6 min) + mood chips, one portrait rail.
 * Replaces the old Start now + Listen by intention double carousel.
 */
export const ListenSessionBrowser: React.FC<Props> = ({
  sessions,
  navigation,
  onToggleFavorite,
  isFavorite,
}) => {
  const [active, setActive] = useState<ChipId>(defaultChip)
  const { canPlayEssentialsTrack } = useContentAccess()

  const visibleChips = useMemo(() => {
    return CHIPS.filter((c) => {
      if (c.id === 'quick') {
        return getShortClipSessions(sessions).length > 0
      }
      return sessions.some((s) => s.category === c.category)
    })
  }, [sessions])

  const chip = visibleChips.find((c) => c.id === active) ?? visibleChips[0] ?? CHIPS[0]
  const items = useMemo(() => {
    if (chip.id === 'quick') {
      return getShortClipSessions(sessions)
    }
    return sessions
      .filter((s) => s.category === chip.category)
      .slice()
      .sort((a, b) => a.durationMs - b.durationMs)
  }, [sessions, chip])

  const covers = useMemo(() => coversWithoutAdjacentDupes(items.map((s) => s.id)), [items])

  if (sessions.length === 0 || visibleChips.length === 0) {
    return null
  }

  return (
    <View style={styles.root}>
      <Text style={styles.sectionTitle}>{ListenLibraryCopy.browseTitle}</Text>
      <Text style={styles.sectionHint}>{ListenLibraryCopy.browseHint}</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {visibleChips.map((c) => {
          const on = c.id === active
          return (
            <TouchableOpacity
              key={c.id}
              style={[styles.chip, on && styles.chipOn]}
              onPress={() => setActive(c.id)}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={c.label}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{c.label}</Text>
            </TouchableOpacity>
          )
        })}
      </ScrollView>

      {items.length === 0 ? (
        <Text style={styles.empty}>No sessions in this list yet.</Text>
      ) : (
        <FlatList
          horizontal
          data={items}
          key={active}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => (
            <SessionCard
              session={item}
              cover={covers[index] ?? resolveEssentialsCover(item.id)}
              favorited={Boolean(isFavorite?.(item.id))}
              locked={!canPlayEssentialsTrack(item.id)}
              onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item) : undefined}
              onPress={() => {
                const result = playEssentialsSession(navigation, item)
                if (!result.ok && result.message !== 'Membership required.') {
                  Alert.alert('Unable to play', result.message)
                }
              }}
            />
          )}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { marginBottom: 20 },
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
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: PraaniTheme.spacing.lg,
    marginBottom: 14,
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
  empty: {
    paddingHorizontal: PraaniTheme.spacing.lg,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textMuted,
  },
  list: { paddingHorizontal: PraaniTheme.spacing.lg },
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 20,
    overflow: 'hidden',
    marginRight: 12,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...PraaniTheme.shadowCard,
  },
  cover: { height: 132, justifyContent: 'flex-end' },
  coverImage: { borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  heart: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: HomeStudioTheme.glassSurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(11, 20, 18, 0.62)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: HomeStudioTheme.glassSurface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    margin: 10,
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.textPrimary,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 15,
    color: HomeStudioTheme.ink,
    marginBottom: 4,
    lineHeight: 20,
  },
  cardBody: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    justifyContent: 'space-between',
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
  },
})
