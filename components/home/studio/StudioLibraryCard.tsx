import * as Haptics from 'expo-haptics'
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View, Image } from 'react-native'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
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

/** Bright photo card — clean type, green CTA, matching Guided / Yoga videos. */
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
      <View style={[styles.photoFrame, { backgroundColor: '#14231D' }]}>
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
            <Icon name="play" size={16} color="#FFFFFF" />
            <Text style={styles.ctaText}>{cta}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    backgroundColor: '#14231D',
    borderWidth: 1,
    borderColor: '#1B2E26',
    overflow: 'hidden',
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#EEF3EE',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.06,
        shadowRadius: 24,
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 16px rgba(220,235,225,0.06)' },
      default: {},
    }),
  },
  cardCarousel: {
    marginBottom: 0,
    borderRadius: HomeStudioTheme.cardRadius,
  },
  pressed: { opacity: 0.96 },
  photoFrame: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    aspectRatio: 16 / 10,
    backgroundColor: '#F5F5F5',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    marginTop: 8,
  },
  bodyCompact: {
    paddingTop: 10,
    paddingBottom: 14,
    marginTop: 4,
  },
  titleRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(143,209,168,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  iconBadgeCompact: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 16,
    color: HomeStudioTheme.ink,
    letterSpacing: -0.2,
    lineHeight: 20,
  },
  titleCompact: {
    fontSize: 15,
    lineHeight: 19,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 6,
  },
  tagsCompact: {
    marginTop: 4,
  },
  tag: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
  },
  tagCompact: {
    fontSize: 12,
  },
  tagDot: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    marginHorizontal: 6,
  },
  ctaRow: {
    marginTop: 14,
  },
  ctaPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    borderRadius: 14,
    height: 40,
    paddingHorizontal: 16,
    backgroundColor: '#2E5E4E',
  },
  ctaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
})
