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
import { LinearGradient } from 'expo-linear-gradient'
import { StackNavigationProp } from '@react-navigation/stack'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import { ListenSessionTheme } from '../../constants/ListenSessionTheme'
import YogaTheme from '../../constants/YogaTheme'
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

type ChipId = 'quick' | 'sleep' | 'calm' | 'reset'

type Chip = {
  id: ChipId
  label: string
  category?: ListenEssentialCategory
}

const CHIPS: Chip[] = [
  { id: 'quick', label: 'Quick' },
  { id: 'sleep', label: 'Sleep', category: 'Sleep' },
  { id: 'calm', label: 'Calm', category: 'Stress' },
  { id: 'reset', label: 'Reset', category: 'QuickReset' },
]

const ACCENT = ListenSessionTheme.accent
const CARD_W = 156
const CARD_H = 210

function defaultChip(): ChipId {
  const hour = new Date().getHours()
  if (hour >= 20 || hour < 5) return 'sleep'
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
  onPress,
  onToggleFavorite,
}: {
  session: ListenEssentialSession
  cover: ImageSourcePropType
  favorited: boolean
  onPress: () => void
  onToggleFavorite?: () => void
}) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <ImageBackground source={cover} style={styles.cover} imageStyle={styles.coverImage}>
        <LinearGradient
          colors={['rgba(11,20,18,0.15)', 'transparent', 'rgba(11,20,18,0.88)']}
          locations={[0, 0.35, 1]}
          style={styles.gradient}
        >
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
                color={favorited ? '#F472B6' : '#fff'}
              />
            </TouchableOpacity>
          ) : null}

          <View style={styles.pill}>
            <Text style={styles.pillText}>{session.durationLabel}</Text>
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {displaySessionTitle(session.title)}
          </Text>
          <View style={styles.playBtn}>
            <View style={styles.playDot}>
              <Icon name="play" size={11} color="#1E6B57" />
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>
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

  const chip = CHIPS.find((c) => c.id === active) ?? CHIPS[0]
  const items = useMemo(() => {
    if (chip.id === 'quick') return getShortClipSessions(sessions)
    return sessions
      .filter((s) => s.category === chip.category)
      .slice()
      .sort((a, b) => a.durationMs - b.durationMs)
  }, [sessions, chip])

  const covers = useMemo(() => coversWithoutAdjacentDupes(items.map((s) => s.id)), [items])

  if (sessions.length === 0) return null

  return (
    <View style={styles.root}>
      <Text style={styles.sectionTitle}>{ListenLibraryCopy.browseTitle}</Text>
      <Text style={styles.sectionHint}>{ListenLibraryCopy.browseHint}</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {CHIPS.map((c) => {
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
              onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item) : undefined}
              onPress={() => {
                const result = playEssentialsSession(navigation, item)
                if (!result.ok) Alert.alert('Unable to play', result.message)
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
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 4,
  },
  sectionHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textSecondary,
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 14,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  chipOn: {
    backgroundColor: ACCENT,
    borderColor: ACCENT,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: YogaTheme.textSecondary,
  },
  chipTextOn: { color: '#fff' },
  empty: {
    paddingHorizontal: YogaTheme.spacing.lg,
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textMuted,
  },
  list: { paddingHorizontal: YogaTheme.spacing.lg },
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 20,
    overflow: 'hidden',
    marginRight: 12,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  cover: { flex: 1 },
  coverImage: { borderRadius: 20 },
  gradient: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
  },
  heart: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 8,
  },
  pillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: '#fff',
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 10,
    lineHeight: 20,
  },
  playBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: ACCENT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
})
