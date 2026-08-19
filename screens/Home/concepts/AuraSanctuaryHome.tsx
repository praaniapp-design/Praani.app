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
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { PraaniTheme } from '../../../constants/HomeStudioTheme'
import { Icon } from '../../../components/ui/Icon'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import type { HomeParamList, MainStackParamList } from '../../../types'
import { DAY_PHASE_LABEL } from '../../../utils/homeTheme'
import { formatHomeDate } from '../../../utils/homeMoodPills'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

const YOGA_IMG = require('../../../assets/images/yoga/courses/morning-flow.webp')
const BREATHE_IMG = require('../../../assets/images/yoga/courses/calm-breath-10.webp')
const MEDITATE_IMG = require('../../../assets/images/yoga/courses/evening-unwind.webp')

export function AuraSanctuaryHome({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const { displayName } = useEntitlements()
  const { openModality, startPrescription, openCheckIn, navigateMain } = useHomeConceptNav()
  const { dayPhase, currentStreak, prescription } = useHomeConceptState()

  const greeting = DAY_PHASE_LABEL[dayPhase]
  const name = displayName?.trim() || 'Alex'

  const haptic = (style: 'light' | 'medium') => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(
        style === 'medium' ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light
      )
    }
  }

  const handleStartPrescription = () => {
    haptic('medium')
    startPrescription(prescription)
  }

  // 3 Trinity Studio Cards Data
  const STUDIOS = [
    {
      id: 'yoga',
      title: 'Yoga & Movement',
      sub: 'Postural reset, desk stretches & spinal flows',
      badge: '18 FLOWS',
      color: PraaniTheme.primary,
      image: YOGA_IMG,
      cta: 'Explore Yoga →',
    },
    {
      id: 'breathe',
      title: 'Breathwork Studio',
      sub: 'Nervous system calm, box & 4-7-8 rhythms',
      badge: '6 PATTERNS',
      color: PraaniTheme.primary,
      image: BREATHE_IMG,
      cta: 'Start Breathing →',
    },
    {
      id: 'meditate',
      title: 'Meditation & Sound',
      sub: 'Deep sleep, binaural beats & nature audio',
      badge: '24 SOUNDTRACKS',
      color: PraaniTheme.primary,
      image: MEDITATE_IMG,
      cta: 'Listen Now →',
    },
  ]

  // Micro Resets Data
  const MICRO_RESETS = [
    {
      title: 'Box Breathing',
      time: '2 MINS',
      icon: 'ellipse-outline',
      onPress: () => {
        haptic('light')
        navigateMain('BreathingSession', { techniqueId: 'box', durationSec: 120 })
      },
    },
    {
      title: 'Spine Decompress',
      time: '5 MINS',
      icon: 'body-outline',
      onPress: () => {
        haptic('light')
        navigateMain('GuidedSession', { courseId: 'desk-shoulders-15' })
      },
    },
    {
      title: 'Energy Boost',
      time: '3 MINS',
      icon: 'flame-outline',
      onPress: () => {
        haptic('light')
        navigateMain('GuidedSession', { courseId: 'morning-flow' })
      },
    },
    {
      title: 'Sleep Soundscape',
      time: '8 MINS',
      icon: 'headset-outline',
      onPress: () => {
        haptic('light')
        navigateMain('SoundTherapy')
      },
    },
  ]

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: insets.bottom + 180, // ABSOLUTE GUARANTEE: 180px CLEARANCE ABOVE FLOATING TAB BAR!
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* ── 1. Top Bar & Greeting ─────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.dateRow}>
            <Text style={styles.dateText}>{formatHomeDate().toUpperCase()}</Text>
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

          <Text style={styles.greetingTitle}>
            {greeting}, <Text style={styles.nameText}>{name}</Text>
          </Text>
        </View>

        {/* ── 2. Daily Routine Anchor Card ─────────────────────── */}
        <View style={styles.routineCard}>
          <View style={styles.routineTagRow}>
            <View style={styles.routineTag}>
              <Icon name="sparkle" size={12} color={PraaniTheme.primary} />
              <Text style={styles.routineTagText}>DAILY RECOMMENDED PRACTICE</Text>
            </View>
            <Text style={styles.routineTime}>{prescription.durationMinutes} MINS</Text>
          </View>

          <Text style={styles.routineTitle}>{prescription.title}</Text>
          <Text style={styles.routineSub}>{prescription.subtitle}</Text>

          <TouchableOpacity
            style={styles.routineBtn}
            onPress={handleStartPrescription}
            activeOpacity={0.9}
          >
            <Icon name="play" size={15} color={PraaniTheme.card} />
            <Text style={styles.routineBtnText}>Begin Daily Routine</Text>
          </TouchableOpacity>
        </View>

        {/* ── 3. Trinity Studio Hub ─────────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>PRACTICE STUDIOS</Text>
        </View>

        <View style={styles.studiosStack}>
          {STUDIOS.map((studio) => (
            <TouchableOpacity
              key={studio.id}
              style={styles.studioCard}
              onPress={() => {
                haptic('light')
                openModality(studio.id)
              }}
              activeOpacity={0.92}
            >
              <Image source={studio.image} style={styles.studioImg} resizeMode="cover" />
              <LinearGradient
                colors={[
                  'rgba(15, 23, 42, 0.1)',
                  'rgba(15, 23, 42, 0.65)',
                  'rgba(15, 23, 42, 0.94)',
                ]}
                locations={[0, 0.45, 1]}
                style={StyleSheet.absoluteFill}
              />

              <View style={styles.studioTop}>
                <View style={[styles.studioBadge, { backgroundColor: studio.color }]}>
                  <Text style={styles.studioBadgeText}>{studio.badge}</Text>
                </View>
              </View>

              <View style={styles.studioBottom}>
                <Text style={styles.studioTitle}>{studio.title}</Text>
                <Text style={styles.studioSub}>{studio.sub}</Text>
                <Text style={[styles.studioCta, { color: PraaniTheme.card }]}>{studio.cta}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── 4. Micro Resets Grid (2x2) ─────────────────────────── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>MICRO RESETS</Text>
        </View>

        <View style={styles.grid2x2}>
          {MICRO_RESETS.map((reset, i) => (
            <TouchableOpacity
              key={i}
              style={styles.gridTile}
              onPress={reset.onPress}
              activeOpacity={0.88}
            >
              <View style={styles.gridTileTop}>
                <Icon name={reset.icon} size={18} color={PraaniTheme.primary} />
                <Text style={styles.gridTileTime}>{reset.time}</Text>
              </View>
              <Text style={styles.gridTileTitle}>{reset.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Extra Bottom Padding spacer so content is 100% above tab bar */}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PraaniTheme.canvas,
  },
  scroll: {
    flex: 1,
  },
  header: {
    marginBottom: 20,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dateText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: PraaniTheme.muted,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: PraaniTheme.primaryLight,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  streakText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: PraaniTheme.primary,
  },
  greetingTitle: {
    fontFamily: DisplayFonts.regular,
    fontSize: 34,
    color: PraaniTheme.sub,
    letterSpacing: -0.4,
  },
  nameText: {
    fontFamily: DisplayFonts.bold,
    color: PraaniTheme.ink,
  },
  routineCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 24,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.shadow,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.08,
        shadowRadius: 16,
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 6px 20px rgba(26, 43, 37, 0.06)' },
      default: {},
    }),
  },
  routineTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  routineTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: PraaniTheme.primaryLight,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
  },
  routineTagText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.1,
    color: PraaniTheme.primary,
  },
  routineTime: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: PraaniTheme.sub,
  },
  routineTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 26,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  routineSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
    lineHeight: 18,
    marginBottom: 16,
  },
  routineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
    backgroundColor: PraaniTheme.primary,
    borderRadius: 20,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  routineBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: PraaniTheme.card,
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
  studiosStack: {
    gap: 16,
    marginBottom: 28,
  },
  studioCard: {
    height: 170,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: PraaniTheme.card,
    padding: 18,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.shadow,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 14,
      },
      android: { elevation: 3 },
      web: { boxShadow: '0 4px 16px rgba(26, 43, 37, 0.06)' },
      default: {},
    }),
  },
  studioImg: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  studioTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  studioBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  studioBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: '#FFFFFF',
  },
  studioBottom: {
    marginTop: 'auto',
  },
  studioTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 24,
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  studioSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 2,
  },
  studioCta: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    marginTop: 8,
  },
  grid2x2: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  gridTile: {
    width: '48%',
    backgroundColor: PraaniTheme.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.shadow,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: { elevation: 2 },
      web: { boxShadow: '0 2px 10px rgba(26, 43, 37, 0.06)' },
      default: {},
    }),
  },
  gridTileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  gridTileTime: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: PraaniTheme.sub,
  },
  gridTileTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
})
