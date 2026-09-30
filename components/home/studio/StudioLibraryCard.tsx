import * as Haptics from 'expo-haptics'
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View, Image } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import type { HomeModalityConfig } from '../concepts/homeConceptData'
import { Icon } from '../../ui/Icon'

type Layout = 'stack' | 'carousel'

type Props = {
  modality: HomeModalityConfig
  onPress: () => void
  /** `carousel` = compact horizontal tile. `stack` = full-width library card. */
  layout?: Layout
  /** Right-arrow — used to page the horizontal strip. */
  onChevronPress?: () => void
}

function TagLine({ text, compact }: { text: string; compact?: boolean }): React.ReactElement {
  const parts = text.split(/\s*[·•]\s*/).filter(Boolean)
  return (
    <View style={[styles.tags, compact && styles.tagsCompact]}>
      {parts.map((part, i) => (
        <React.Fragment key={`${part}-${i}`}>
          {i > 0 ? <Text style={styles.tagDot}>•</Text> : null}
          <Text style={[styles.tag, compact && styles.tagCompact]}>{part}</Text>
        </React.Fragment>
      ))}
    </View>
  )
}

function ctaLabel(modality: HomeModalityConfig): string {
  if (modality.duration === 'Watch') {
    return 'Watch'
  }
  if (modality.id === 'meditate') {
    return 'Listen'
  }
  return 'Start'
}

/** Soft cream/forest practice card — Moment craft, same press → modality (logic unchanged). */
export function StudioLibraryCard({
  modality,
  onPress,
  layout = 'stack',
  onChevronPress: _onChevronPress,
}: Props): React.ReactElement {
  const compact = layout === 'carousel'
  const cta = ctaLabel(modality)

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    onPress()
  }

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        compact && styles.cardCarousel,
        pressed && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={`${modality.title}. ${modality.subtitle}. ${cta}`}
    >
      <View style={[styles.photoFrame, { backgroundColor: '#E7E1D8' }]}>
        <Image source={modality.image} style={styles.photo} resizeMode="cover" />
      </View>

      <View style={[styles.body, compact && styles.bodyCompact]}>
        <View style={styles.titleRow}>
          {modality.duration === 'Watch' ? null : (
            <View style={[styles.iconBadge, compact && styles.iconBadgeCompact]}>
              <Icon name={modality.icon} size={compact ? 18 : 20} color={HomeStudioTheme.leaf} />
            </View>
          )}

          <View style={styles.textBlock}>
            <Text style={[styles.title, compact && styles.titleCompact]}>{modality.title}</Text>
            <TagLine text={modality.subtitle} compact={compact} />
          </View>
        </View>

        <View style={styles.ctaRow}>
          <View style={styles.ctaPill}>
            <Icon name="play" size={15} color="#FFFFFF" />
            <Text style={styles.ctaText}>{cta}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  )
}

const CARD_RADIUS = 22

const styles = StyleSheet.create({
  card: {
    borderRadius: CARD_RADIUS,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: PraaniTheme.line,
    overflow: 'hidden',
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#1A2B25',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.08,
        shadowRadius: 24,
      },
      android: { elevation: 2 },
      web: {
        boxShadow:
          '0 0 0 1px rgba(26,43,37,0.06), 0 18px 40px -28px rgba(26,43,37,0.35), inset 0 1px 0 rgba(255,255,255,0.55)',
      },
      default: {},
    }),
  },
  cardCarousel: {
    marginBottom: 0,
    borderRadius: CARD_RADIUS,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.985 }],
  },
  photoFrame: {
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_RADIUS,
    overflow: 'hidden',
    aspectRatio: 16 / 10,
    backgroundColor: '#F5F5F5',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  body: {
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 15,
    marginTop: 6,
  },
  bodyCompact: {
    paddingTop: 10,
    paddingBottom: 14,
    marginTop: 2,
  },
  titleRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(46, 94, 78, 0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  iconBadgeCompact: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontFamily: DisplayFonts.regular,
    fontSize: 16.5,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.2,
    lineHeight: 21,
  },
  titleCompact: {
    fontSize: 15.5,
    lineHeight: 20,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 5,
  },
  tagsCompact: {
    marginTop: 4,
  },
  tag: {
    fontFamily: HomeFonts.regular,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
  },
  tagCompact: {
    fontSize: 11.5,
  },
  tagDot: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: HomeStudioTheme.leaf,
    marginHorizontal: 6,
    opacity: 0.7,
  },
  ctaRow: {
    marginTop: 12,
  },
  ctaPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    borderRadius: 999,
    height: 38,
    paddingHorizontal: 15,
    backgroundColor: HomeStudioTheme.leaf,
    ...Platform.select({
      web: { boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.28), 0 10px 20px -12px rgba(26,43,37,0.4)' },
      default: {},
    }),
  },
  ctaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13.5,
    letterSpacing: -0.1,
    color: '#FFFFFF',
  },
})
