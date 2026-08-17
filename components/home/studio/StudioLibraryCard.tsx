import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View, Image } from 'react-native'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import type { HomeModalityConfig } from '../concepts/homeConceptData'
import { Icon } from '../../ui/Icon'

const LEAF = '#4ADE80'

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
  onChevronPress,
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
      <Image source={modality.image} style={styles.photo} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(11,20,18,0)', 'rgba(11,20,18,0.16)', 'rgba(11,20,18,0.78)']}
        locations={[0.4, 0.6, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={[styles.iconBadge, compact && styles.iconBadgeCompact]}>
        <Icon name={modality.icon} size={compact ? 14 : 16} color={HomeStudioTheme.forest} />
      </View>

      {onChevronPress ? (
        <Pressable
          onPress={(event) => {
            event.stopPropagation?.()
            onChevronPress()
          }}
          style={[styles.chevron, compact && styles.chevronCompact]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Show next card"
        >
          <Icon name="chevron-forward" size={compact ? 16 : 18} color={HomeStudioTheme.forest} />
        </Pressable>
      ) : (
        <View style={[styles.chevron, compact && styles.chevronCompact]} pointerEvents="none">
          <Icon name="chevron-forward" size={compact ? 16 : 18} color={HomeStudioTheme.forest} />
        </View>
      )}

      <View style={[styles.bottom, compact && styles.bottomCompact]}>
        <Text style={[styles.title, compact && styles.titleCompact]}>{modality.title}</Text>
        <TagLine text={modality.subtitle} compact={compact} />
        <View style={styles.watchWrap}>
          <LinearGradient
            colors={['#4ADE80', '#1E6B57']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.watch, compact && styles.watchCompact]}
          >
            <View style={[styles.playDot, compact && styles.playDotCompact]}>
              <Icon name="play" size={compact ? 9 : 11} color={HomeStudioTheme.forest} />
            </View>
            <Text style={[styles.watchText, compact && styles.watchTextCompact]}>{cta}</Text>
          </LinearGradient>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    height: 268,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: HomeStudioTheme.forestDeep,
    marginBottom: 14,
  },
  cardCarousel: {
    height: 280,
    marginBottom: 0,
    borderRadius: 22,
  },
  pressed: { opacity: 0.94 },
  photo: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  iconBadge: {
    position: 'absolute',
    top: 14,
    left: 14,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBadgeCompact: {
    top: 12,
    left: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  chevron: {
    position: 'absolute',
    right: 14,
    top: '42%',
    marginTop: -22,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevronCompact: {
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    marginTop: -18,
  },
  bottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  bottomCompact: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 26,
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  titleCompact: {
    fontSize: 22,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 5,
    marginBottom: 14,
    paddingRight: 56,
  },
  tagsCompact: {
    marginBottom: 10,
    paddingRight: 40,
  },
  tag: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.92)',
  },
  tagCompact: {
    fontSize: 12,
  },
  tagDot: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: LEAF,
    marginHorizontal: 6,
  },
  watchWrap: {
    alignSelf: 'flex-start',
    borderRadius: 22,
    overflow: 'hidden',
  },
  watch: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 18,
    paddingRight: 22,
  },
  watchCompact: {
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    paddingRight: 16,
  },
  playDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 2,
  },
  playDotCompact: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  watchText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  watchTextCompact: {
    fontSize: 13,
  },
})
