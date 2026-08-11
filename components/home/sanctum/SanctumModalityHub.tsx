import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { HOME_MODALITIES } from '../concepts/homeConceptData'
import type { HomeModalityConfig } from '../concepts/homeConceptData'
import { Icon } from '../../ui/Icon'

type Props = {
  onSelectModality: (id: string) => void
}

function StudioCard({
  item,
  onPress,
}: {
  item: HomeModalityConfig
  onPress: () => void
}) {
  const scale = useSharedValue(1)

  const onPressIn = () => {
    scale.value = withSpring(0.96, { damping: 16, stiffness: 300 })
  }
  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 16, stiffness: 300 })
  }

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePress = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    }
    onPress()
  }

  return (
    <Animated.View style={[styles.cardItemWrap, animStyle]}>
      <Pressable
        onPress={handlePress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={styles.cardItemInner}
      >
        <Image source={item.image} style={styles.cardImage} resizeMode="cover" />

        <LinearGradient
          colors={['rgba(12, 16, 26, 0.15)', 'rgba(12, 16, 26, 0.65)', 'rgba(12, 16, 26, 0.95)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />

        {/* Top Badges */}
        <View style={styles.topBadges}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: item.accentColor + '25', borderColor: item.accentColor + '50' },
            ]}
          >
            <Icon name={item.icon} size={15} color={item.accentColor} />
          </View>

          <View style={styles.durationPill}>
            <Text style={styles.durationPillText}>{item.duration}</Text>
          </View>
        </View>

        {/* Card Body */}
        <View style={styles.cardContent}>
          <Text style={styles.categoryTitle}>{item.title}</Text>
          <Text style={styles.categorySub} numberOfLines={2}>
            {item.subtitle}
          </Text>

          <View style={styles.exploreRow}>
            <Text style={[styles.exploreText, { color: item.accentColor }]}>
              Open Studio →
            </Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  )
}

export function SanctumModalityHub({ onSelectModality }: Props): React.ReactElement {
  const breathe = HOME_MODALITIES.find((m) => m.id === 'breathe')!
  const yoga = HOME_MODALITIES.find((m) => m.id === 'yoga')!
  const meditate = HOME_MODALITIES.find((m) => m.id === 'meditate')!

  const modalities = [breathe, yoga, meditate]

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionEyebrow}>STUDIO DISCIPLINES</Text>
          <Text style={styles.sectionTitle}>Mind & Body Modalities</Text>
        </View>
        <Text style={styles.sectionSub}>Pick any focus, anytime</Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollArea}
        contentContainerStyle={styles.scrollContent}
      >
        {modalities.map((item) => (
          <StudioCard
            key={item.id}
            item={item}
            onPress={() => onSelectModality(item.id)}
          />
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  sectionContainer: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#2DD4BF',
  },
  sectionTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: '#FFFFFF',
    marginTop: 2,
  },
  sectionSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: '#8A8FA3',
  },
  scrollArea: {
    marginHorizontal: -20,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 14,
  },
  cardItemWrap: {
    width: 205,
    height: 236,
  },
  cardItemInner: {
    flex: 1,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'space-between',
    padding: 16,
  },
  cardImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  topBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  durationPillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  cardContent: {
    marginTop: 'auto',
  },
  categoryTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  categorySub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 3,
    lineHeight: 16,
  },
  exploreRow: {
    marginTop: 10,
  },
  exploreText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
  },
})
