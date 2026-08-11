import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
  Image,
  Platform,
  Pressable,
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
import { Icon } from '../../ui/Icon'

type Props = {
  onSelectMode: (id: string) => void
}

const MODES = [
  {
    id: 'breathe',
    title: 'Nervous System Calm',
    sub: 'Breathwork & Box Rhythms',
    duration: '2 - 10 min',
    color: '#06B6D4',
    image: require('../../../assets/images/yoga/courses/calm-breath-10.webp'),
    tag: 'REGULATION',
  },
  {
    id: 'yoga',
    title: 'Spine & Desk Mobility',
    sub: 'Postural Reset & Chair Flows',
    duration: '5 - 15 min',
    color: '#F59E0B',
    image: require('../../../assets/images/yoga/courses/spine-desk-15.webp'),
    tag: 'PHYSICAL',
  },
  {
    id: 'meditate',
    title: 'Focus & Soundscapes',
    sub: 'Binaural Beats & Meditations',
    duration: '3 - 20 min',
    color: '#8B5CF6',
    image: require('../../../assets/images/yoga/courses/evening-unwind.webp'),
    tag: 'COGNITIVE',
  },
]

function ModeCard({
  item,
  onPress,
}: {
  item: typeof MODES[0]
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
    <Animated.View style={[styles.modeCardWrap, animStyle]}>
      <Pressable
        onPress={handlePress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={styles.modeCardInner}
      >
        <Image source={item.image} style={styles.cardBgImage} resizeMode="cover" />

        <LinearGradient
          colors={['rgba(7, 9, 14, 0.1)', 'rgba(7, 9, 14, 0.65)', 'rgba(7, 9, 14, 0.96)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />

        {/* Top Badges */}
        <View style={styles.cardTopRow}>
          <View style={[styles.tagPill, { backgroundColor: item.color + '22', borderColor: item.color + '55' }]}>
            <Text style={[styles.tagPillText, { color: item.color }]}>{item.tag}</Text>
          </View>

          <View style={styles.durationPill}>
            <Text style={styles.durationText}>{item.duration}</Text>
          </View>
        </View>

        {/* Bottom Content */}
        <View style={styles.cardBottom}>
          <Text style={styles.modeTitle}>{item.title}</Text>
          <Text style={styles.modeSub}>{item.sub}</Text>

          <View style={styles.actionRow}>
            <Text style={[styles.actionText, { color: item.color }]}>Enter Mode →</Text>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  )
}

export function MNCModeSelectorGrid({ onSelectMode }: Props): React.ReactElement {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>FOCUS MODES</Text>
        <Text style={styles.title}>Mind & Body Suites</Text>
      </View>

      <View style={styles.modesStack}>
        {MODES.map((mode) => (
          <ModeCard key={mode.id} item={mode} onPress={() => onSelectMode(mode.id)} />
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 28,
  },
  header: {
    marginBottom: 14,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: '#06B6D4',
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 22,
    color: '#FFFFFF',
    marginTop: 2,
  },
  modesStack: {
    gap: 14,
  },
  modeCardWrap: {
    width: '100%',
    height: 160,
  },
  modeCardInner: {
    flex: 1,
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'space-between',
    padding: 18,
  },
  cardBgImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tagPill: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  tagPillText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
  },
  durationPill: {
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  durationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  cardBottom: {
    marginTop: 'auto',
  },
  modeTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 24,
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  modeSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 2,
  },
  actionRow: {
    marginTop: 8,
  },
  actionText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
  },
})
