/**
 * CoachStrip — 7-day challenge strip under Daily Flow on Home.
 *
 * States:
 *   1. Not started  → single soft invite (Start Day 1)
 *   2. Active day   → Day N card + Complete today
 *   3. Day done     → compact completion
 *   4. Week done    → celebration
 *
 * Starting the challenge opens Day 1 immediately.
 */
import React, { useRef, useEffect, useState } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useWellnessCoach } from '../../../hooks/useWellnessCoach'
import { getChallengeById, WELLNESS_CHALLENGES } from '../../../data/wellnessChallenges'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { ProductCopy } from '../../../constants/ProductCopy'
import { Icon } from '../../ui/Icon'
import type { MainStackParamList } from '../../../types'

type NavigateFn = <T extends keyof MainStackParamList>(
  name: T,
  params?: MainStackParamList[T]
) => void

type Props = {
  navigateMain: NavigateFn
  compact?: boolean
  onFirstWeekSettled?: () => void
}

const FIRST_WEEK_ID = 'first-week'

function ChallengeDots({
  total,
  completed,
  currentDay,
}: {
  total: number
  completed: number
  currentDay: number
}) {
  return (
    <View style={dots.row} accessibilityLabel={`Day ${currentDay} of ${total}`}>
      {Array.from({ length: total }).map((_, i) => {
        const dayNum = i + 1
        const isDone = dayNum <= completed
        const isCurrent = dayNum === currentDay
        return (
          <View
            key={dayNum}
            style={[
              dots.dot,
              isDone && dots.dotDone,
              isCurrent && dots.dotCurrent,
              !isDone && !isCurrent && dots.dotFuture,
            ]}
          />
        )
      })}
    </View>
  )
}

const dots = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    marginTop: 12,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  dotDone: {
    backgroundColor: HomeStudioTheme.forest,
  },
  dotCurrent: {
    backgroundColor: HomeStudioTheme.forest,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    borderWidth: 1.5,
    borderColor: HomeStudioTheme.accentGlow,
  },
  dotFuture: {
    backgroundColor: HomeStudioTheme.muted,
  },
})

function openActivity(
  navigateMain: NavigateFn,
  activity: { route: string; params?: Record<string, unknown> }
) {
  navigateMain(
    activity.route as keyof MainStackParamList,
    (activity.params ?? undefined) as MainStackParamList[keyof MainStackParamList]
  )
}

export function CoachStrip({
  navigateMain,
  compact = false,
  onFirstWeekSettled,
}: Props): React.ReactElement | null {
  const {
    activeChallenge,
    challengeEntry,
    challengeCurrentDay,
    challengeCompleted,
    challengeDayComplete,
    isTodayComplete,
    completionCopy,
    handleStartChallenge,
  } = useWellnessCoach()

  const [inviteDismissed, setInviteDismissed] = useState(false)

  useEffect(() => {
    if (inviteDismissed || activeChallenge || challengeCompleted) {
      onFirstWeekSettled?.()
    }
  }, [activeChallenge, challengeCompleted, inviteDismissed, onFirstWeekSettled])

  const opacity = useRef(new Animated.Value(0)).current
  const translateY = useRef(new Animated.Value(10)).current
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 320, useNativeDriver: true, delay: 60 }),
      Animated.timing(translateY, { toValue: 0, duration: 320, useNativeDriver: true, delay: 60 }),
    ]).start()
  }, [opacity, translateY])

  const catalogChallenge = WELLNESS_CHALLENGES[0]!
  const day1 = catalogChallenge.days[0]?.activity

  const startDayOne = () => {
    handleStartChallenge(FIRST_WEEK_ID)
    const challenge = getChallengeById(FIRST_WEEK_ID)
    const first = challenge?.days[0]?.activity
    if (first) {
      openActivity(navigateMain, first)
    }
  }

  const beginToday = () => {
    if (!challengeCurrentDay) {
      return
    }
    openActivity(navigateMain, challengeCurrentDay.activity)
  }

  // ── Soft single-CTA invite ────────────────────────────────────────────────
  if (!activeChallenge) {
    if (inviteDismissed) {
      return null
    }

    return (
      <Animated.View style={[styles.wrap, { opacity, transform: [{ translateY }] }]}>
        <Pressable
          style={({ pressed }) => [
            styles.inviteCard,
            compact && styles.cardCompact,
            pressed && styles.invitePressed,
          ]}
          onPress={startDayOne}
          accessibilityRole="button"
          accessibilityLabel={`Start ${catalogChallenge.userFacingTitle}. Day 1: ${
            day1?.title ?? 'first activity'
          }`}
        >
          <View style={styles.inviteTop}>
            <View style={styles.inviteIcon}>
              <Icon name="leaf-outline" size={18} color={HomeStudioTheme.forest} />
            </View>
            <View style={styles.inviteChip}>
              <Text style={styles.inviteChipText}>~2 min a day</Text>
            </View>
          </View>

          <Text style={styles.inviteEyebrow}>A GENTLE START</Text>
          <Text style={styles.inviteTitle}>{catalogChallenge.userFacingTitle}</Text>
          <Text style={styles.inviteSub}>
            Seven tiny practices — one each day. Start with {day1?.title ?? 'today'} (
            {day1?.durationLabel ?? '2 min'}).
          </Text>

          <ChallengeDots total={7} completed={0} currentDay={1} />

          <View style={styles.inviteCtaRow}>
            <LinearGradient
              colors={HomeStudioTheme.playGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.inviteCta}
            >
              <Text style={styles.inviteCtaText}>Start Day 1</Text>
              <Icon name="arrow-forward" size={16} color={HomeStudioTheme.cream} />
            </LinearGradient>
          </View>
        </Pressable>

        <Pressable
          onPress={() => setInviteDismissed(true)}
          style={styles.laterBtn}
          accessibilityRole="button"
          accessibilityLabel={ProductCopy.paywall.dismiss}
          hitSlop={8}
        >
          <Text style={styles.laterText}>{ProductCopy.paywall.dismiss}</Text>
        </Pressable>
      </Animated.View>
    )
  }

  // ── Challenge week complete ───────────────────────────────────────────────
  if (challengeCompleted) {
    return (
      <Animated.View style={[styles.wrap, { opacity, transform: [{ translateY }] }]}>
        <View style={[styles.card, styles.cardDone, compact && styles.cardCompact]}>
          <View style={styles.doneTopRow}>
            <Icon name="checkmark-circle" size={20} color={HomeStudioTheme.forest} />
            <Text style={styles.doneTitle}>{activeChallenge.userFacingTitle} complete</Text>
          </View>
          <Text style={styles.doneHeadline}>Seven days. You showed up.</Text>
          <Text style={styles.doneSub}>Daily Flow is still your morning anchor anytime.</Text>
        </View>
      </Animated.View>
    )
  }

  // ── Today's challenge day already done ────────────────────────────────────
  if (isTodayComplete || challengeDayComplete) {
    const completedCount = challengeEntry?.completedDayNumbers.length ?? 0
    return (
      <Animated.View style={[styles.wrap, { opacity, transform: [{ translateY }] }]}>
        <View style={[styles.card, styles.cardDone, compact && styles.cardCompact]}>
          <View style={styles.doneTopRow}>
            <Icon name="checkmark-circle" size={20} color={HomeStudioTheme.forest} />
            <Text style={styles.doneTitle}>Challenge day done</Text>
            <Text style={styles.doneDayLabel}>
              {' '}
              · Day {completedCount} of {activeChallenge.durationDays}
            </Text>
          </View>
          <Text style={styles.doneHeadline}>{completionCopy.headline}</Text>
          <Text style={styles.doneSub}>{completionCopy.sub}</Text>
          <ChallengeDots
            total={activeChallenge.durationDays}
            completed={completedCount}
            currentDay={challengeCurrentDay?.dayNumber ?? completedCount}
          />
        </View>
      </Animated.View>
    )
  }

  // ── Active: push to complete today's day ──────────────────────────────────
  if (!challengeCurrentDay) {
    return null
  }

  const activity = challengeCurrentDay.activity

  return (
    <Animated.View style={[styles.wrap, { opacity, transform: [{ translateY }] }]}>
      <View style={[styles.card, compact && styles.cardCompact]}>
        <View style={styles.topRow}>
          <Text style={styles.eyebrow} numberOfLines={1}>
            {`DAY ${challengeCurrentDay.dayNumber} OF ${
              activeChallenge.durationDays
            } · ${activeChallenge.userFacingTitle.toUpperCase()}`}
          </Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{activity.durationLabel}</Text>
          </View>
        </View>
        <Text style={[styles.activityTitle, compact && styles.activityTitleCompact]}>
          {activity.title}
        </Text>
        <Text style={styles.activitySub} numberOfLines={2}>
          {activity.subtitle}
        </Text>
        <Pressable
          style={({ pressed }) => [styles.beginWrap, pressed && styles.pressed]}
          onPress={beginToday}
          accessibilityRole="button"
          accessibilityLabel={`Complete day ${challengeCurrentDay.dayNumber}: ${activity.title}`}
        >
          <LinearGradient
            colors={HomeStudioTheme.playGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.beginGradient}
          >
            <Text style={styles.beginText}>Complete today</Text>
            <Icon name="arrow-forward" size={16} color={HomeStudioTheme.cream} />
          </LinearGradient>
        </Pressable>
        <ChallengeDots
          total={activeChallenge.durationDays}
          completed={challengeEntry?.completedDayNumbers.length ?? 0}
          currentDay={challengeCurrentDay.dayNumber}
        />
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 10,
  },
  inviteCard: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: PraaniTheme.radius.card,
    padding: 18,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
  },
  invitePressed: {
    opacity: 0.92,
  },
  inviteTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  inviteIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: HomeStudioTheme.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteChip: {
    backgroundColor: HomeStudioTheme.cream,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  inviteChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.forest,
  },
  inviteEyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  inviteTitle: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 22,
    lineHeight: 28,
    color: HomeStudioTheme.ink,
    marginBottom: 6,
  },
  inviteSub: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: HomeStudioTheme.textSecondary,
  },
  inviteCtaRow: {
    marginTop: 16,
  },
  inviteCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: PraaniTheme.radius.button,
  },
  inviteCtaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HomeStudioTheme.cream,
  },
  laterBtn: {
    alignSelf: 'center',
    paddingVertical: 10,
  },
  laterText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
  },
  card: {
    backgroundColor: HomeStudioTheme.cream,
    borderRadius: PraaniTheme.radius.card,
    padding: 18,
    ...PraaniTheme.shadowCard,
  },
  cardCompact: {
    padding: 14,
  },
  cardDone: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  eyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 1.1,
    flex: 1,
    marginRight: 8,
  },
  badge: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  badgeText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.forest,
  },
  activityTitle: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 22,
    lineHeight: 28,
    color: HomeStudioTheme.ink,
    marginBottom: 4,
  },
  activityTitleCompact: {
    fontSize: 19,
    lineHeight: 24,
  },
  activitySub: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 16,
  },
  beginWrap: {
    borderRadius: PraaniTheme.radius.button,
    overflow: 'hidden',
  },
  beginGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: PraaniTheme.radius.button,
  },
  beginText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HomeStudioTheme.cream,
  },
  pressed: {
    opacity: 0.86,
  },
  doneTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 7,
  },
  doneTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.forest,
  },
  doneDayLabel: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
  },
  doneHeadline: {
    fontFamily: DisplayFonts.regular,
    fontSize: 20,
    lineHeight: 26,
    color: HomeStudioTheme.ink,
    marginBottom: 4,
  },
  doneSub: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: HomeStudioTheme.textSecondary,
  },
})
