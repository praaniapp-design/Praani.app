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
    scale.value = withSpring(0.97, { damping: 18, stiffness: 300 })
  }
  const onPressOut = () => {
    scale.value = withSpring(1, { damping: 18, stiffness: 300 })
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
          colors={['rgba(17, 24, 39, 0.1)', 'rgba(17, 24, 39, 0.65)', 'rgba(17, 24, 39, 0.92)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.topRow}>
          <View
            style={[
              styles.iconCircle,
              { backgroundColor: item.accentColor + '30', borderColor: item.accentColor + '60' },
            ]}
          >
            <Icon name={item.icon} size={14} color="#FFFFFF" />
          </View>
          <Text style={styles.durationPill}>{item.duration}</Text>
        </View>

        <View style={styles.bottomSection}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Text style={styles.cardSub} numberOfLines={2}>
            {item.subtitle}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  )
}

export function BrightStudioGrid({ onSelectModality }: Props): React.ReactElement {
  const breathe = HOME_MODALITIES.find((m) => m.id === 'breathe')!
  const yoga = HOME_MODALITIES.find((m) => m.id === 'yoga')!
  const meditate = HOME_MODALITIES.find((m) => m.id === 'meditate')!

  const modalities = [yoga, breathe, meditate]

  return (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>PRACTICE STUDIOS</Text>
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
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: '#6B7280',
  },
  scrollArea: {
    marginHorizontal: -20,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  cardItemWrap: {
    width: 200,
    height: 220,
  },
  cardItemInner: {
    flex: 1,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
    padding: 16,
    borderWidth: 1,
    borderColor: '#F0EAE1',
    ...Platform.select({
      ios: {
        shadowColor: '#786450',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 16px rgba(120, 100, 80, 0.08)' },
      default: {},
    }),
  },
  cardImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  topRow: {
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
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: '#FFFFFF',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
  },
  bottomSection: {
    marginTop: 'auto',
  },
  cardTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  cardSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
    lineHeight: 16,
  },
})
