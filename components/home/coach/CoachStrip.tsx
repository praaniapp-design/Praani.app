/**
 * CoachStrip — the daily wellness anchor block on the Home screen.
 *
 * Renders one of four states:
 *   1. Active challenge day not yet done  →  challenge activity card
 *   2. Free-form daily activity not done  →  today's activity card
 *   3. Today complete (any path)          →  warm completion state
 *   4. Challenge fully finished (7/7)     →  celebration state
 *
 * In Foundation stage, also shows the "Your First Week" invitation below.
 *
 * Auto-completion is handled by useWellnessCoach watching completedSessions —
 * no "Mark done" button is shown to the user.
 */
import React, { useRef, useEffect } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useWellnessCoach } from '../../../hooks/useWellnessCoach'
import { WELLNESS_CHALLENGES } from '../../../data/wellnessChallenges'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { Icon } from '../../ui/Icon'
import type { MainStackParamList } from '../../../types'

type NavigateFn = <T extends keyof MainStackParamList>(
  name: T,
  params?: MainStackParamList[T]
) => void

type Props = {
  navigateMain: NavigateFn
  compact?: boolean
}

// ─── Progress dots for challenge ─────────────────────────────────────────────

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
    marginTop: 14,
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

// ─── Duration badge ───────────────────────────────────────────────────────────

function DurationBadge({ label }: { label: string }) {
  return (
    <View style={badge.wrap}>
      <Text style={badge.text}>{label}</Text>
    </View>
  )
}

const badge = StyleSheet.create({
  wrap: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    color: HomeStudioTheme.forest,
    letterSpacing: 0.3,
  },
})

// ─── Challenge invitation card ────────────────────────────────────────────────

function ChallengeInvitation({ onStart }: { onStart: () => void }) {
  const challenge = WELLNESS_CHALLENGES[0]!
  return (
    <Pressable
      style={({ pressed }) => [invite.card, pressed && invite.cardPressed]}
      onPress={onStart}
      accessibilityRole="button"
      accessibilityLabel={`Start challenge: ${challenge.userFacingTitle}`}
    >
      <View style={invite.row}>
        <View style={invite.textBlock}>
          <Text style={invite.eyebrow}>7-DAY CHALLENGE</Text>
          <Text style={invite.title}>{challenge.userFacingTitle}</Text>
          <Text style={invite.sub}>{challenge.tagline}</Text>
        </View>
        <View style={invite.arrow}>
          <Icon name="arrow-forward" size={18} color={HomeStudioTheme.forest} />
        </View>
      </View>
    </Pressable>
  )
}

const invite = StyleSheet.create({
  card: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 18,
    marginTop: 10,
  },
  cardPressed: {
    opacity: 0.78,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textBlock: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 1.1,
    marginBottom: 3,
  },
  title: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HomeStudioTheme.ink,
    marginBottom: 2,
  },
  sub: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
  },
  arrow: {
    marginLeft: 10,
    padding: 4,
  },
})

// ─── Main component ───────────────────────────────────────────────────────────

export function CoachStrip({ navigateMain, compact = false }: Props): React.ReactElement {
  const {
    stage,
    todayActivity,
    isTodayComplete,
    completionCopy,
    activeChallenge,
    challengeEntry,
    challengeCurrentDay,
    challengeCompleted,
    challengeDayComplete,
    handleStartChallenge,
  } = useWellnessCoach()

  // Entrance animation
  const opacity = useRef(new Animated.Value(0)).current
  const translateY = useRef(new Animated.Value(12)).current
  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 360, useNativeDriver: true, delay: 80 }),
      Animated.timing(translateY, { toValue: 0, duration: 360, useNativeDriver: true, delay: 80 }),
    ]).start()
  }, [opacity, translateY])

  const handleBegin = () => {
    const { route, params } = todayActivity
    navigateMain(
      route as keyof MainStackParamList,
      (params ?? undefined) as MainStackParamList[keyof MainStackParamList]
    )
  }

  // ── Challenge complete state ──────────────────────────────────────────────
  if (activeChallenge && challengeCompleted) {
    return (
      <Animated.View style={[styles.wrap, { opacity, transform: [{ translateY }] }]}>
        <View style={[styles.card, styles.cardDone]}>
          <View style={styles.doneTopRow}>
            <Icon name="checkmark-circle" size={20} color={HomeStudioTheme.forest} />
            <Text style={styles.doneTitle}>{activeChallenge.userFacingTitle} complete</Text>
          </View>
          <Text style={styles.doneHeadline}>Seven days. You showed up.</Text>
          <Text style={styles.doneSub}>That's the foundation. New challenges coming.</Text>
        </View>
      </Animated.View>
    )
  }

  // ── Today complete state ──────────────────────────────────────────────────
  if (isTodayComplete || challengeDayComplete) {
    const completedCount =
      activeChallenge && challengeEntry ? challengeEntry.completedDayNumbers.length : undefined
    return (
      <Animated.View style={[styles.wrap, { opacity, transform: [{ translateY }] }]}>
        <View style={[styles.card, styles.cardDone]}>
          <View style={styles.doneTopRow}>
            <Icon name="checkmark-circle" size={20} color={HomeStudioTheme.forest} />
            <Text style={styles.doneTitle}>Today's practice</Text>
            {activeChallenge && completedCount != null ? (
              <Text style={styles.doneDayLabel}>
                {' '}
                · Day {completedCount} of {activeChallenge.durationDays}
              </Text>
            ) : null}
          </View>
          <Text style={styles.doneHeadline}>{completionCopy.headline}</Text>
          <Text style={styles.doneSub}>{completionCopy.sub}</Text>
          {activeChallenge && !challengeCompleted ? (
            <ChallengeDots
              total={activeChallenge.durationDays}
              completed={challengeEntry?.completedDayNumbers.length ?? 0}
              currentDay={challengeCurrentDay?.dayNumber ?? 1}
            />
          ) : null}
        </View>
      </Animated.View>
    )
  }

  // ── Active state (begin) ──────────────────────────────────────────────────
  const isInChallenge = !!activeChallenge && !!challengeCurrentDay && !challengeCompleted
  const eyebrow = isInChallenge
    ? `DAY ${challengeCurrentDay!.dayNumber} OF ${
        activeChallenge!.durationDays
      } · ${activeChallenge!.userFacingTitle.toUpperCase()}`
    : 'YOUR MOMENT TODAY'

  return (
    <Animated.View style={[styles.wrap, { opacity, transform: [{ translateY }] }]}>
      <View style={[styles.card, compact && styles.cardCompact]}>
        {/* Top row: eyebrow + duration badge */}
        <View style={styles.topRow}>
          <Text style={styles.eyebrow} numberOfLines={1}>
            {eyebrow}
          </Text>
          <DurationBadge label={todayActivity.durationLabel} />
        </View>

        {/* Activity info */}
        <Text style={[styles.activityTitle, compact && styles.activityTitleCompact]}>
          {todayActivity.title}
        </Text>
        <Text style={styles.activitySub} numberOfLines={2}>
          {todayActivity.subtitle}
        </Text>

        {/* Begin button */}
        <Pressable
          style={({ pressed }) => [styles.beginWrap, pressed && styles.beginPressed]}
          onPress={handleBegin}
          accessibilityRole="button"
          accessibilityLabel={`Begin ${todayActivity.title}`}
        >
          <LinearGradient
            colors={HomeStudioTheme.playGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.beginGradient}
          >
            <Text style={styles.beginText}>Begin</Text>
          </LinearGradient>
        </Pressable>

        {/* Challenge progress dots */}
        {isInChallenge ? (
          <ChallengeDots
            total={activeChallenge!.durationDays}
            completed={challengeEntry?.completedDayNumbers.length ?? 0}
            currentDay={challengeCurrentDay!.dayNumber}
          />
        ) : null}
      </View>

      {/* Challenge invitation (Foundation stage only, no active challenge) */}
      {stage === 'foundation' && !activeChallenge ? (
        <ChallengeInvitation onStart={() => handleStartChallenge('first-week')} />
      ) : null}
    </Animated.View>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 10,
  },
  card: {
    backgroundColor: HomeStudioTheme.cream,
    borderRadius: PraaniTheme.radius.card,
    padding: 20,
    ...PraaniTheme.shadowCard,
  },
  cardCompact: {
    padding: 16,
  },
  cardDone: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
  },

  // ── Active ──
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  eyebrow: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    color: HomeStudioTheme.textSecondary,
    letterSpacing: 1.2,
    flex: 1,
    marginRight: 8,
  },
  activityTitle: {
    fontFamily: DisplayFonts.semiBold,
    fontSize: 24,
    lineHeight: 30,
    color: HomeStudioTheme.ink,
    marginBottom: 6,
  },
  activityTitleCompact: {
    fontSize: 21,
    lineHeight: 26,
  },
  activitySub: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 20,
  },
  beginWrap: {
    borderRadius: PraaniTheme.radius.button,
    overflow: 'hidden',
  },
  beginPressed: {
    opacity: 0.88,
  },
  beginGradient: {
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: PraaniTheme.radius.button,
  },
  beginText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: HomeStudioTheme.cream,
    letterSpacing: 0.2,
  },

  // ── Done ──
  doneTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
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
    fontSize: 22,
    lineHeight: 28,
    color: HomeStudioTheme.ink,
    marginBottom: 5,
  },
  doneSub: {
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: HomeStudioTheme.textSecondary,
  },
})
