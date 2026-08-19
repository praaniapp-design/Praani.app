import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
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
  TouchableOpacity,
  View,
} from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeConceptQuickStrip } from '../../../components/home/concepts/HomeConceptQuickStrip'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HOME_MODALITIES } from '../../../components/home/concepts/homeConceptData'
import type { HomeModalityConfig } from '../../../components/home/concepts/homeConceptData'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { Icon } from '../../../components/ui/Icon'
import { HomeFonts } from '../../../constants/HomeTypography'
import { PraaniTheme } from '../../../constants/HomeStudioTheme'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import type { HomeParamList } from '../../../types'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'
import { formatHomeDate } from '../../../utils/homeMoodPills'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

const HERO_IMAGE = require('../../../assets/images/yoga/courses/morning-flow.webp')

function ModalityCard({ item, onPress }: { item: HomeModalityConfig; onPress: () => void }) {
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
    <Animated.View style={[styles.modalityCardWrap, animStyle]}>
      <Pressable
        onPress={handlePress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={styles.modalityCardInner}
      >
        <Image source={item.image} style={styles.modalityImage} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(10, 11, 16, 0.1)', 'rgba(10, 11, 16, 0.65)', 'rgba(10, 11, 16, 0.95)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.modalityTop}>
          <View
            style={[
              styles.modalityIconCircle,
              { backgroundColor: item.accentColor + '20', borderColor: item.accentColor + '40' },
            ]}
          >
            <Icon name={item.icon} size={15} color={item.accentColor} />
          </View>
          <Text style={styles.modalityDuration}>{item.duration}</Text>
        </View>

        <View style={styles.modalityBottom}>
          <Text style={styles.modalityTitle}>{item.title}</Text>
          <Text style={styles.modalitySub} numberOfLines={2}>
            {item.subtitle}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  )
}

export function HomeConceptMinimal({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const { displayName } = useEntitlements()
  const { openModality, startPrescription, openCheckIn } = useHomeConceptNav()
  const { dayPhase, currentStreak, minutesToday, goalMinutes, daysThisWeek, prescription } =
    useHomeConceptState()

  const scrollY = useSharedValue(0)
  const greeting = DAY_PHASE_LABEL[dayPhase]
  const name = displayName?.trim() || 'Alex'

  const breathe = HOME_MODALITIES.find((m) => m.id === 'breathe')!
  const yoga = HOME_MODALITIES.find((m) => m.id === 'yoga')!
  const meditate = HOME_MODALITIES.find((m) => m.id === 'meditate')!

  const modalities = [breathe, yoga, meditate]

  const handlePlayHero = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    startPrescription(prescription)
  }

  const progressPercent = Math.min(100, Math.round((minutesToday / goalMinutes) * 100))

  return (
    <View style={styles.root}>
      {/* Dynamic backdrop canvas */}
      <Animated.View style={StyleSheet.absoluteFill} pointerEvents="none">
        <HomeEveningBackdrop phase={dayPhase} />
      </Animated.View>

      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{
          paddingTop: insets.top + 8,
          paddingBottom: insets.bottom + 110, // Ensure smooth clearance above bottom tab bar!
        }}
        scrollY={scrollY}
      >
        {/* ── 1. Minimal Header ───────────────────────────────────── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.dateText}>{formatHomeDate()}</Text>
            <Text style={styles.greetingText}>
              {greeting}, <Text style={styles.nameText}>{name}</Text>
            </Text>
          </View>

          {currentStreak >= 1 ? (
            <TouchableOpacity style={styles.streakPill} onPress={openCheckIn} activeOpacity={0.8}>
              <Icon name="flame" size={13} color={PraaniTheme.primary} />
              <Text style={styles.streakText}>{currentStreak}d Streak</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.streakPill} onPress={openCheckIn} activeOpacity={0.8}>
              <Icon name="sparkle" size={13} color={PraaniTheme.primary} />
              <Text style={styles.streakText}>Check-in</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ── 2. Today's Practice Hero Card ───────────────────────── */}
        <View style={styles.heroCard}>
          <Image source={HERO_IMAGE} style={styles.heroImage} resizeMode="cover" />
          <LinearGradient
            colors={['rgba(10, 11, 16, 0.1)', 'rgba(10, 11, 16, 0.55)', 'rgba(10, 11, 16, 0.92)']}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View style={styles.heroContent}>
            <View style={styles.heroBadgeRow}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>TODAY'S PRACTICE</Text>
              </View>
              <View style={styles.heroDurationPill}>
                <Icon name="timer-outline" size={12} color={PraaniTheme.card} />
                <Text style={styles.heroDurationText}>{prescription.durationMinutes} min</Text>
              </View>
            </View>

            <Text style={styles.heroTitle}>{prescription.title}</Text>
            <Text style={styles.heroSub}>{prescription.subtitle}</Text>

            <View style={styles.heroActionRow}>
              <TouchableOpacity
                style={styles.playBtn}
                onPress={handlePlayHero}
                activeOpacity={0.88}
              >
                <Icon name="play" size={15} color={PraaniTheme.ink} />
                <Text style={styles.playBtnText}>Begin Session</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* ── 3. Daily Progress Strip ─────────────────────────────── */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>DAILY BALANCE</Text>
            <Text style={styles.progressStat}>
              {minutesToday} / {goalMinutes} min completed
            </Text>
          </View>

          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>

          <View style={styles.consistencyRow}>
            <Text style={styles.consistencyLabel}>THIS WEEK</Text>
            <View style={styles.dotsRow}>
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <View key={d} style={[styles.dot, d <= daysThisWeek && styles.dotActive]} />
              ))}
              <Text style={styles.dotsText}>{daysThisWeek}/7 days</Text>
            </View>
          </View>
        </View>

        {/* ── 4. Core Disciplines Grid ────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>DISCIPLINES</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.modalityScroll}
          contentContainerStyle={styles.modalityContent}
        >
          {modalities.map((item) => (
            <ModalityCard key={item.id} item={item} onPress={() => openModality(item.id)} />
          ))}
        </ScrollView>

        {/* ── 5. Quick Instant Resets ─────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>QUICK RESETS</Text>
        </View>
        <HomeConceptQuickStrip phase={dayPhase} theme="light" />
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PraaniTheme.canvas,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  dateText: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: PraaniTheme.sub,
    letterSpacing: 0.2,
  },
  greetingText: {
    fontFamily: HomeFonts.regular,
    fontSize: 24,
    color: PraaniTheme.sub,
    marginTop: 2,
  },
  nameText: {
    fontFamily: HomeFonts.bold,
    color: PraaniTheme.ink,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: PraaniTheme.primaryLight,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  streakText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: PraaniTheme.ink,
  },
  heroCard: {
    height: 230,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroContent: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.75)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  heroBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: PraaniTheme.primary,
  },
  heroDurationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(26, 43, 37, 0.32)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
  },
  heroDurationText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: PraaniTheme.card,
  },
  heroTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 24,
    color: PraaniTheme.card,
    letterSpacing: -0.3,
    marginTop: 'auto',
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.88)',
    marginTop: 2,
    marginBottom: 14,
  },
  heroActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: PraaniTheme.card,
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  playBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: PraaniTheme.ink,
  },
  progressCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  progressTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.3,
    color: PraaniTheme.sub,
  },
  progressStat: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: PraaniTheme.primary,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: PraaniTheme.primaryLight,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: {
    height: '100%',
    backgroundColor: PraaniTheme.primary,
    borderRadius: 3,
  },
  consistencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  consistencyLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 9,
    letterSpacing: 1.2,
    color: PraaniTheme.sub,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: PraaniTheme.border,
  },
  dotActive: {
    backgroundColor: PraaniTheme.primary,
  },
  dotsText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: PraaniTheme.sub,
    marginLeft: 6,
  },
  sectionHeader: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: PraaniTheme.muted,
  },
  modalityScroll: {
    marginHorizontal: -20,
    marginBottom: 24,
  },
  modalityContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  modalityCardWrap: {
    width: 190,
    height: 210,
  },
  modalityCardInner: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    justifyContent: 'space-between',
    padding: 14,
  },
  modalityImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  modalityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalityIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalityDuration: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: PraaniTheme.card,
    backgroundColor: 'rgba(26, 43, 37, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  modalityBottom: {
    marginTop: 'auto',
  },
  modalityTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 18,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  modalitySub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.75)',
    marginTop: 2,
    lineHeight: 16,
  },
})
