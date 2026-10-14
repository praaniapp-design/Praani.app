import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useEffect, useState } from 'react'
import { AccessibilityInfo, Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import type { ViewStyle } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import type { HomeModalityConfig } from './homeConceptData'
import { Icon } from '../../ui/Icon'

type Variant = 'tile' | 'portrait' | 'editorial-tall' | 'editorial-short'

type Props = {
  modality: HomeModalityConfig
  onPress: () => void
  variant?: Variant
  delay?: number
  style?: ViewStyle
  dark?: boolean
}

export function HomeConceptModalityTile({
  modality,
  onPress,
  variant = 'tile',
  delay = 0,
  style,
  dark = false,
}: Props): React.ReactElement {
  const scale = useSharedValue(1)
  const opacity = useSharedValue(0)
  const translateY = useSharedValue(16)

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 380 }))
    translateY.value = withDelay(delay, withTiming(0, { duration: 380 }))
  }, [delay, opacity, translateY])

  const anim = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }))

  const onPressIn = () => {
    scale.value = withSpring(0.98, { damping: 18, stiffness: 320 })
  }
  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 18, stiffness: 320 })
  }
  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    onPress()
  }

  const isPortrait = variant === 'portrait'
  const isEditorialTall = variant === 'editorial-tall'
  const isEditorialShort = variant === 'editorial-short'
  const isEditorial = isEditorialTall || isEditorialShort
  const showBreathePulse = dark && modality.id === 'breathe'

  const [reduceMotion, setReduceMotion] = useState(false)
  const pulseScale = useSharedValue(1)

  useEffect(() => {
    let cancelled = false
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (!cancelled) {
        setReduceMotion(enabled)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!showBreathePulse || reduceMotion) {
      pulseScale.value = 1
      return
    }
    pulseScale.value = withRepeat(
      withSequence(withTiming(1.08, { duration: 2000 }), withTiming(0.92, { duration: 2000 })),
      -1,
      true
    )
  }, [showBreathePulse, reduceMotion, pulseScale])

  const pulseAnim = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }))

  return (
    <Animated.View style={[anim, style]}>
      <Pressable
        onPress={handlePress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[
          styles.card,
          isPortrait && styles.cardPortrait,
          isEditorialTall && styles.cardEditorialTall,
          isEditorialShort && styles.cardEditorialShort,
          dark && styles.cardDark,
        ]}
      >
        <Image
          source={modality.image}
          style={[
            styles.image,
            isPortrait && styles.imagePortrait,
            isEditorialTall && styles.imageEditorialTall,
            isEditorialShort && styles.imageEditorialShort,
          ]}
          resizeMode="cover"
        />
        {dark && isEditorial ? (
          <LinearGradient
            colors={
              showBreathePulse
                ? ['rgba(30,107,87,0.18)', 'rgba(11,20,18,0.2)', 'rgba(0,0,0,0.88)']
                : ['transparent', 'rgba(0,0,0,0.85)']
            }
            locations={showBreathePulse ? [0, 0.35, 1] : [0.35, 1]}
            style={styles.overlay}
          />
        ) : (
          <View
            style={[
              styles.overlay,
              isPortrait && styles.overlayPortrait,
              dark && styles.overlayDark,
            ]}
          />
        )}
        {!dark ? <View style={[styles.accent, { backgroundColor: modality.accentColor }]} /> : null}
        {showBreathePulse ? (
          <Animated.View style={[styles.breathePulse, pulseAnim]}>
            <View style={styles.breatheCore}>
              <View style={styles.breatheCoreDot} />
            </View>
          </Animated.View>
        ) : null}
        <View style={styles.body}>
          {!dark ? (
            <View style={styles.iconWrap}>
              <Icon name={modality.icon} size={18} color="#fff" />
            </View>
          ) : null}
          {dark && isEditorial ? (
            <Text style={styles.cardLabel}>{modality.title.toUpperCase()}</Text>
          ) : null}
          <Text
            style={[
              styles.title,
              dark && styles.titleDark,
              dark && isEditorial && styles.titleEditorial,
            ]}
          >
            {dark && isEditorial
              ? modality.id === 'yoga'
                ? 'Morning yoga'
                : modality.id === 'breathe'
                ? 'Quick calm'
                : modality.title
              : modality.title}
          </Text>
          <Text style={[styles.sub, dark && styles.subDark]} numberOfLines={2}>
            {dark && isEditorial
              ? modality.id === 'yoga'
                ? 'At home · 12 min'
                : modality.id === 'breathe'
                ? '2 min'
                : modality.subtitle
              : modality.subtitle}
          </Text>
          {!dark || !isEditorial ? (
            <Text
              style={[
                styles.duration,
                {
                  color:
                    dark && modality.id === 'breathe'
                      ? HomeStudioTheme.cream
                      : modality.accentColor,
                },
              ]}
            >
              {modality.duration}
            </Text>
          ) : null}
        </View>
        {isPortrait || isEditorialTall ? (
          <View style={styles.chevron}>
            <Icon name="chevron-forward" size={20} color="rgba(238,243,238,0.06)" />
          </View>
        ) : null}
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#EEF3EE',
    minHeight: 140,
    ...Platform.select({
      ios: {
        shadowColor: HomeStudioTheme.ink,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
      },
      android: { elevation: 4 },
      web: { boxShadow: '0 8px 24px rgba(28, 25, 23, 0.12)' },
      default: {},
    }),
  },
  cardPortrait: {
    minHeight: 200,
    marginBottom: 14,
  },
  cardEditorialTall: {
    flex: 1,
    minHeight: 220,
  },
  cardEditorialShort: {
    minHeight: 190,
    marginTop: 0,
  },
  cardDark: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  imagePortrait: {},
  imageEditorialTall: {},
  imageEditorialShort: {},
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(28, 25, 23, 0.25)',
  },
  overlayPortrait: {
    backgroundColor: 'rgba(10, 14, 26, 0.38)',
  },
  overlayDark: {
    backgroundColor: 'rgba(10, 14, 26, 0.35)',
  },
  breathePulse: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 2,
  },
  breatheCore: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(30, 107, 87, 0.28)',
    borderWidth: 1,
    borderColor: 'rgba(251, 246, 236, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  breatheCoreDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: HomeStudioTheme.forest,
  },
  accent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  body: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 16,
    paddingLeft: 18,
  },
  iconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(238,243,238,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: HomeStudioTheme.cream,
    letterSpacing: -0.2,
  },
  titleDark: { color: HomeStudioTheme.cream },
  cardLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: HomeStudioTheme.textMuted,
    marginBottom: 5,
  },
  titleEditorial: {
    fontSize: 18,
    letterSpacing: -0.2,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
  subDark: { color: HomeStudioTheme.textMuted },
  duration: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    marginTop: 8,
  },
  chevron: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -10,
  },
})
