import * as Haptics from 'expo-haptics'
import React, { useEffect } from 'react'
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import type { ViewStyle } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated'
import { HomeFonts } from '../../../constants/HomeTypography'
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
    if (Platform.OS !== 'web') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onPress()
  }

  const isPortrait = variant === 'portrait'
  const isEditorialTall = variant === 'editorial-tall'
  const isEditorialShort = variant === 'editorial-short'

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
        <View
          style={[styles.overlay, isPortrait && styles.overlayPortrait, dark && styles.overlayDark]}
        />
        <View style={[styles.accent, { backgroundColor: modality.accentColor }]} />
        <View style={styles.body}>
          <View style={styles.iconWrap}>
            <Icon name={modality.icon} size={18} color="#fff" />
          </View>
          <Text style={[styles.title, dark && styles.titleDark]}>{modality.title}</Text>
          <Text style={[styles.sub, dark && styles.subDark]} numberOfLines={2}>
            {modality.subtitle}
          </Text>
          <Text style={[styles.duration, { color: modality.accentColor }]}>
            {modality.duration}
          </Text>
        </View>
        {isPortrait || isEditorialTall ? (
          <View style={styles.chevron}>
            <Icon name="chevron-forward" size={20} color="rgba(255,255,255,0.9)" />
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
    backgroundColor: '#1C1917',
    minHeight: 140,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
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
    minHeight: 160,
    marginTop: 14,
  },
  cardDark: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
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
    backgroundColor: 'rgba(28, 25, 23, 0.35)',
  },
  overlayPortrait: {
    backgroundColor: 'rgba(10, 14, 26, 0.55)',
  },
  overlayDark: {
    backgroundColor: 'rgba(10, 14, 26, 0.5)',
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
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  titleDark: { color: '#FFFFFF' },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
    lineHeight: 18,
  },
  subDark: { color: 'rgba(255,255,255,0.75)' },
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
