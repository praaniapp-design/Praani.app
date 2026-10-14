import React, { useEffect } from 'react'
import { Image, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { HomeFonts } from '../../constants/HomeTypography'
import type { HomeFeature } from '../../data/homeFeatures'
import { Icon } from '../ui/Icon'

type Props = {
  feature: HomeFeature
  entranceDelay?: number
  onPress: () => void
}

export const HomeEditorialCard: React.FC<Props> = ({ feature, entranceDelay = 0, onPress }) => {
  const translateY = useSharedValue(20)
  const opacity = useSharedValue(0)

  useEffect(() => {
    translateY.value = withDelay(entranceDelay, withTiming(0, { duration: 340 }))
    opacity.value = withDelay(entranceDelay, withTiming(1, { duration: 340 }))
  }, [entranceDelay, opacity, translateY])

  const entranceAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }))

  return (
    <Animated.View style={[styles.cardWrap, entranceAnim]}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        activeOpacity={0.94}
        accessibilityRole="button"
        accessibilityLabel={`${feature.title}. ${feature.ctaLabel}`}
      >
        <View
          style={[styles.accentBorder, { backgroundColor: feature.accentColor }]}
          pointerEvents="none"
        />
        <View style={styles.imageFrame}>
          <Image source={feature.image} style={styles.image} resizeMode="cover" />
        </View>
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.title}>{feature.title}</Text>
              <Text style={styles.subtitle}>{feature.subtitle}</Text>
            </View>
            <Icon
              name="arrow-forward"
              size={22}
              color={feature.accentColor}
              style={styles.arrowIcon}
            />
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  cardWrap: {
    flex: 1,
  },
  card: {
    flex: 1,
    borderRadius: 22,
    backgroundColor: '#14231D',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(21, 34, 56, 0.05)',
    ...Platform.select({
      ios: {
        shadowColor: '#152238',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 14,
      },
      android: { elevation: 4 },
      web: { boxShadow: '0 6px 20px rgba(21, 34, 56, 0.07)' },
      default: {},
    }),
  },
  accentBorder: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 22,
    borderBottomLeftRadius: 22,
    zIndex: 2,
  },
  imageFrame: {
    aspectRatio: 4 / 5,
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#E8EDF3',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  body: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 20,
    color: '#152238',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: '#5C6B7E',
  },
  arrowIcon: {
    marginBottom: 2,
  },
})
