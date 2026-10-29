/**
 * Primary Yoga surface: today's practice, not a pose catalogue.
 * Evergreen Night + Fraunces. Desk moves during work hours.
 */
import React, { useMemo, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import Theme from '../../constants/theme'
import { Button, PressScale, Screen, Text } from '../ds'
import { HeaderBackButton } from '../ui/HeaderBackButton'
import { WorkHoursSheet } from '../voice/WorkHoursSheet'
import { DESK_ATTENTION } from '../../data/yoga/voice/deskPractice'
import {
  FULL_VOICE_SESSIONS,
  VOICE_SAFETY_LINE,
  formatSessionLength,
  voiceAccessId,
} from '../../data/yoga/voice/voiceSessions'
import { useTodayVoiceMove } from '../../hooks/useTodayVoiceMove'
import { useWorkHours } from '../../hooks/useWorkHours'
import { useContentAccess } from '../../hooks/useContentAccess'
import { useAppSelector } from '../../hooks/useAppSelector'
import { practicedToday } from '../../engine/dailySessionPicker'
import { describeWorkHours } from '../../services/voice/workHours'
import { goBackOrHome } from '../../utils/navigateToMain'
import type { MainStackParamList } from '../../types'

const C = Theme.color

function statusLine(streak: number, done: boolean): string {
  const today = done ? 'Done today' : 'Not yet today'
  return streak > 0 ? `${today} · ${streak}-day streak` : today
}

export function YogaDailyHub({
  now,
  bottomInset = 120,
  onBack,
}: {
  now?: Date
  bottomInset?: number
  onBack?: () => void
}) {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  const clock = useMemo(() => now ?? new Date(), [now])
  const { pick, doneToday } = useTodayVoiceMove(clock)
  const wh = useWorkHours()
  const { tryYogaCourse, canStartYogaCourse, tryCustomYogaSession } = useContentAccess()
  const streak = useAppSelector((s) => s.yoga?.currentStreak ?? 0)
  const lastPracticeDay = useAppSelector((s) => s.yoga?.lastPracticeDay ?? null)
  const [more, setMore] = useState(false)
  const [hoursOpen, setHoursOpen] = useState(false)

  const hero = pick?.hero
  const done = practicedToday(lastPracticeDay, clock) || (!!hero && doneToday.includes(hero.id))
  const heroOpen = hero ? canStartYogaCourse(voiceAccessId(hero.id)) : false

  const start = (sessionId: string) => {
    if (!tryYogaCourse(voiceAccessId(sessionId))) {
      return
    }
    navigation.navigate('YogaVoiceSession', { sessionId, autostart: true })
  }

  const back = () => {
    if (onBack) {
      onBack()
      return
    }
    goBackOrHome(navigation)
  }

  return (
    <View style={s.root} testID="yoga-daily-hub">
      <Screen bottomInset={bottomInset}>
        <HeaderBackButton onPress={back} color={C.textPrimary} accessibilityLabel="Back" />
        <Text variant="display" style={s.word}>
          Yoga
        </Text>
        <Text variant="caption" tone="secondary" testID="yoga-daily-status" style={s.status}>
          {statusLine(streak, done)}
        </Text>

        {hero && pick ? (
          <LinearGradient
            colors={[...Theme.gradient.atmosphere]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={s.hero}
            testID="yoga-daily-hero"
          >
            <View pointerEvents="none" style={s.glow} />
            <Text variant="eyebrow" tone="accent">
              {pick.eyebrow}
            </Text>
            <Text variant="title" style={s.heroTitle}>
              {hero.name}
            </Text>
            <Text variant="caption" tone="secondary" style={s.heroMeta}>
              {hero.place} · {formatSessionLength(hero.totalSec)}
            </Text>
            <Text variant="body" tone="secondary" style={s.heroSummary}>
              {hero.summary}
            </Text>
            <Button
              label={heroOpen ? 'Start' : 'Membership'}
              play={heroOpen}
              meta={formatSessionLength(hero.totalSec)}
              onPress={() => start(hero.id)}
              testID="yoga-daily-start"
              style={s.start}
            />
            <Text variant="caption" tone="secondary" style={s.safety}>
              {VOICE_SAFETY_LINE}
            </Text>
          </LinearGradient>
        ) : (
          <Text variant="body" tone="secondary" style={s.status}>
            No session for this hour.
          </Text>
        )}

        <Text variant="heading" style={s.attention}>
          What needs attention?
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.chips}
          testID="yoga-attention-row"
        >
          {DESK_ATTENTION.map((chip) => {
            const on = hero?.id === chip.sessionId
            return (
              <PressScale
                key={chip.id}
                onPress={() => start(chip.sessionId)}
                testID={`yoga-attention-${chip.id}`}
                accessibilityLabel={`${chip.label}. Start`}
                style={[s.chip, on ? s.chipOn : null]}
              >
                <Text variant="caption" tone={on ? 'accent' : 'primary'}>
                  {chip.label}
                </Text>
              </PressScale>
            )
          })}
        </ScrollView>

        <PressScale
          onPress={() => setMore((v) => !v)}
          testID="yoga-more"
          accessibilityLabel="More"
          accessibilityState={{ expanded: more }}
          style={s.moreBtn}
        >
          <Text variant="caption" tone="secondary">
            {more ? 'Dismiss' : 'More'}
          </Text>
        </PressScale>

        {more ? (
          <View testID="yoga-more-panel">
            <PressScale
              onPress={() => setHoursOpen(true)}
              accessibilityLabel="Desk time"
              style={s.row}
            >
              <Text variant="body">Desk time</Text>
              <Text variant="caption" tone="secondary">
                {describeWorkHours(wh.wh)}
              </Text>
            </PressScale>
            {FULL_VOICE_SESSIONS.map((session) => (
              <PressScale
                key={session.id}
                onPress={() => start(session.id)}
                accessibilityLabel={session.name}
                style={s.row}
              >
                <Text variant="body">{session.name}</Text>
                <Text variant="caption" tone="secondary">
                  {formatSessionLength(session.totalSec)}
                </Text>
              </PressScale>
            ))}
            <PressScale
              onPress={() => navigation.navigate('YogaExplore')}
              accessibilityLabel="Classes"
              style={s.row}
              testID="yoga-classes"
            >
              <Text variant="body">Classes</Text>
            </PressScale>
            <PressScale
              onPress={() => navigation.navigate('PoseLibrary', {})}
              accessibilityLabel="Pose library"
              style={s.row}
              testID="yoga-pose-library"
            >
              <Text variant="body">Pose library</Text>
            </PressScale>
            <PressScale
              onPress={() => {
                if (tryCustomYogaSession()) {
                  navigation.navigate('YogaSessionBuilder')
                }
              }}
              accessibilityLabel="Session builder"
              style={s.row}
            >
              <Text variant="body">Session builder</Text>
            </PressScale>
          </View>
        ) : null}

        <WorkHoursSheet
          visible={hoursOpen}
          onClose={() => setHoursOpen(false)}
          wh={wh.wh}
          onChange={wh.update}
        />
      </Screen>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  word: { marginTop: 4 },
  status: { marginTop: 8 },
  hero: {
    marginTop: 22,
    borderRadius: 28,
    padding: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.22)',
  },
  glow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: C.sphereGlow,
    top: -90,
    right: -50,
  },
  heroTitle: { marginTop: 10 },
  heroMeta: { marginTop: 8 },
  heroSummary: { marginTop: 8 },
  start: { alignSelf: 'stretch', marginTop: 20 },
  safety: { marginTop: 14, textAlign: 'center' },
  attention: { marginTop: 32, fontSize: 20 },
  chips: { gap: 8, paddingTop: 14, paddingBottom: 4 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: Theme.radius.pill,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipOn: {
    backgroundColor: C.accentSoft,
    borderColor: 'rgba(143,209,168,0.45)',
  },
  moreBtn: { alignSelf: 'flex-start', marginTop: 28, minHeight: 44, justifyContent: 'center' },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: C.hairline,
  },
})
