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
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import YogaTheme from '../../constants/YogaTheme'
import { resolveEssentialsCover } from '../../data/listenEssentialsCovers'
import type { MainStackParamList } from '../../types'
import type { ListenEssentialCategory, ListenEssentialSession } from '../../types/listenEssentials'
import { LISTEN_CATEGORY_DISPLAY_ORDER, LISTEN_CATEGORY_LABELS } from '../../types/listenEssentials'
import { playEssentialsSession } from '../../services/listen/playEssentialsSession'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { Icon } from '../ui/Icon'
import { useContentAccess } from '../../hooks/useContentAccess'

type Props = {
  sessions: ListenEssentialSession[]
  categories: ListenEssentialCategory[]
  navigation: StackNavigationProp<MainStackParamList>
  onToggleFavorite?: (session: ListenEssentialSession) => void
  isFavorite?: (id: string) => boolean
}

const CARD_WIDTH = 168
const CARD_HEIGHT = 186

function EssentialsCard({
  session,
  locked,
  onPress,
  onToggleFavorite,
  isFavorite,
}: {
  session: ListenEssentialSession
  locked?: boolean
  onPress: () => void
  onToggleFavorite?: () => void
  isFavorite?: boolean
}) {
  const localCover = resolveEssentialsCover(session.id)
  const content = (
    <View style={styles.imageOverlay}>
      <View style={styles.durationPill}>
        <Text style={styles.durationText} numberOfLines={1}>
          {session.durationLabel}
        </Text>
      </View>
      {locked ? (
        <View style={styles.lockBadge}>
          <Icon name="lock-closed" size={14} color="#FFFFFF" />
        </View>
      ) : null}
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
            color={isFavorite ? HomeStudioTheme.accent : YogaTheme.surface}
          />
        </TouchableOpacity>
      ) : null}
    </View>
  )

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <ImageBackground
        source={localCover}
        style={styles.cardImage}
        imageStyle={styles.cardImageStyle}
        resizeMode="cover"
      >
        {content}
      </ImageBackground>
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {displaySessionTitle(session.title)}
        </Text>
        <Text style={styles.cardMeta} numberOfLines={1}>
          {LISTEN_CATEGORY_LABELS[session.category]}
        </Text>
      </View>
    </TouchableOpacity>
  )
}

export const ListenEssentialsSection: React.FC<Props> = ({
  sessions,
  categories: _categories,
  navigation,
  onToggleFavorite,
  isFavorite,
}) => {
  const { canPlayEssentialsTrack } = useContentAccess()

  if (sessions.length === 0) {
    return null
  }

  return (
    <View style={styles.root}>
      <Text style={styles.sectionHeading}>Browse by mood</Text>
      <Text style={styles.subline}>Longer guided sessions — tap to play</Text>
      {LISTEN_CATEGORY_DISPLAY_ORDER.map((category) => {
        const items = sessions.filter((s) => s.category === category)
        if (items.length === 0) {
          return null
        }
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
                  locked={!canPlayEssentialsTrack(item.id)}
                  onPress={() => {
                    const result = playEssentialsSession(navigation, item)
                    if (!result.ok && result.message !== 'Membership required.') {
                      Alert.alert('Unable to play', result.message)
                    }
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
    backgroundColor: YogaTheme.surface,
    ...YogaTheme.shadows.card,
  },
  cardImage: { width: '100%', height: 108, justifyContent: 'space-between' },
  cardImageStyle: {
    borderTopLeftRadius: YogaTheme.radius.lg,
    borderTopRightRadius: YogaTheme.radius.lg,
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 14,
    color: YogaTheme.textPrimary,
    lineHeight: 18,
  },
  cardMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    marginTop: 4,
    color: YogaTheme.textSecondary,
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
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
  durationPill: {
    alignSelf: 'flex-start',
    margin: 8,
    marginTop: 'auto',
    backgroundColor: HomeStudioTheme.glassSurface,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  durationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.textPrimary,
  },
  cardBody: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
})
