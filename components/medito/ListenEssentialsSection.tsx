import React from 'react'
import {
  Alert,
  FlatList,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { MeditoCoverImage } from './MeditoCoverImage'
import { HomeFonts } from '../../constants/HomeTypography'
import { ListenLibraryCopy } from '../../constants/ListenLibraryCopy'
import YogaTheme from '../../constants/YogaTheme'
import { getEssentialsLocalCover } from '../../data/listenEssentialsCovers'
import type { MainStackParamList } from '../../types'
import type { ListenEssentialCategory, ListenEssentialSession } from '../../types/listenEssentials'
import { LISTEN_CATEGORY_LABELS } from '../../types/listenEssentials'
import { playEssentialsSession } from '../../services/listen/playEssentialsSession'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { Icon } from '../ui/Icon'

type Props = {
  sessions: ListenEssentialSession[]
  categories: ListenEssentialCategory[]
  navigation: StackNavigationProp<MainStackParamList>
  onToggleFavorite?: (session: ListenEssentialSession) => void
  isFavorite?: (id: string) => boolean
}

const CARD_WIDTH = 168
const CARD_HEIGHT = 128

function EssentialsCard({
  session,
  onPress,
  onToggleFavorite,
  isFavorite,
}: {
  session: ListenEssentialSession
  onPress: () => void
  onToggleFavorite?: () => void
  isFavorite?: boolean
}) {
  const localCover = getEssentialsLocalCover(session.id)
  const content = (
    <View style={styles.overlay}>
      <Text style={styles.cardTitle} numberOfLines={2}>
        {displaySessionTitle(session.title)}
      </Text>
      <Text style={styles.cardMeta} numberOfLines={1}>
        {session.durationLabel}
      </Text>
      {onToggleFavorite ? (
        <TouchableOpacity
          style={styles.heartBtn}
          onPress={(e) => {
            e.stopPropagation?.()
            onToggleFavorite()
          }}
          hitSlop={8}
          accessibilityLabel={isFavorite ? 'Remove from your picks' : 'Add to your picks'}
        >
          <Icon
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={18}
            color={isFavorite ? '#F472B6' : '#fff'}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  )

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {localCover ? (
        <ImageBackground source={localCover} style={styles.cardImage} resizeMode="cover">
          {content}
        </ImageBackground>
      ) : session.coverUrl ? (
        <>
          <MeditoCoverImage url={session.coverUrl} style={styles.cardImage} />
          {content}
        </>
      ) : (
        <View style={[styles.cardImage, styles.cardPlaceholder]}>{content}</View>
      )}
    </TouchableOpacity>
  )
}

export const ListenEssentialsSection: React.FC<Props> = ({
  sessions,
  categories,
  navigation,
  onToggleFavorite,
  isFavorite,
}) => {
  if (sessions.length === 0) return null

  return (
    <View style={styles.root}>
      <Text style={styles.sectionHeading}>Guided sessions</Text>
      <Text style={styles.subline}>Tap any session to start — no setup needed</Text>
      {categories.map((category) => {
        const items = sessions.filter((s) => s.category === category)
        if (items.length === 0) return null
        return (
          <View key={category} style={styles.categoryBlock}>
            <Text style={styles.categoryLabel}>{LISTEN_CATEGORY_LABELS[category]}</Text>
            <FlatList
              horizontal
              nestedScrollEnabled
              showsHorizontalScrollIndicator={false}
              data={items}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.row}
              renderItem={({ item }) => (
                <EssentialsCard
                  session={item}
                  onPress={() => {
                    const result = playEssentialsSession(navigation, item)
                    if (!result.ok) Alert.alert('Unable to play', result.message)
                  }}
                  onToggleFavorite={onToggleFavorite ? () => onToggleFavorite(item) : undefined}
                  isFavorite={isFavorite?.(item.id)}
                />
              )}
            />
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { marginBottom: 8 },
  sectionHeading: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: YogaTheme.text,
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 4,
    marginTop: 8,
  },
  subline: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: YogaTheme.textMuted,
    paddingHorizontal: YogaTheme.spacing.lg,
    marginTop: -8,
    marginBottom: 12,
  },
  categoryBlock: { marginBottom: 16 },
  categoryLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: YogaTheme.textSecondary,
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 10,
  },
  row: { paddingHorizontal: YogaTheme.spacing.lg, gap: 12 },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: YogaTheme.radius.lg,
    overflow: 'hidden',
    marginRight: 12,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
  },
  cardImage: { width: '100%', height: '100%' },
  cardPlaceholder: { backgroundColor: YogaTheme.accentSoft },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(21, 34, 56, 0.45)',
    justifyContent: 'flex-end',
    padding: 10,
  },
  cardTitle: {
    color: '#fff',
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    lineHeight: 18,
  },
  cardMeta: {
    color: 'rgba(255,255,255,0.85)',
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    marginTop: 2,
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
})
