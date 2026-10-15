/**
 * Home — Evergreen Night. One focal pick, everything else recedes. No sphere (the sphere lives
 * on Moment; the green centre button opens it). Built on the design system in components/ds.
 *
 * Variants (QA/design review on web: ?home=a|b|c|d). The default is the reviewed winner, see
 * docs/HOME-VARIANTS.md.
 */
import { useFocusEffect } from '@react-navigation/native'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import { BillingSyncErrorStrip } from '../../components/billing/BillingSyncErrorStrip'
import { MobileVerifyNudgeStrip } from '../../components/billing/MobileVerifyNudgeStrip'
import { PraaniLogo } from '../../components/brand/PraaniLogo'
import { Button, Card, PressScale, Screen, Text, useEntrance } from '../../components/ds'
import Theme from '../../constants/theme'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { useEntitlements } from '../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../hooks/useHomeConceptNav'
import { FIRST_PROGRAM_ID, PROGRAM_BY_ID } from '../../moment/content/programs'
import {
  dismissDue,
  dueOnOpen,
  formatMinutes,
  REMINDER_MOMENTS,
  type Reminder,
} from '../../services/notifications/reminders'
import { WeekCard } from '../../components/WeekCard'
import { useEntitlement } from '../../hooks/useEntitlement'
import { canPlayReset } from '../../moment/logic/access'
import { isWeekEnd, summariseWeek } from '../../moment/logic/weekCard'
import { MomentChips } from '../../moment/components/MomentChips'
import { MOODS as MIND_MOODS } from '../../moment/content/mind'
import { programStatus } from '../../moment/logic/programs'
import { proofChips } from '../../moment/logic/proof'
import { pickReason } from '../../moment/logic/reason'
import { pickReset } from '../../moment/logic/routeReset'
import { loadPrograms, type ProgramState } from '../../moment/state/programStore'
import {
  doneTodaySet,
  loadResetLog,
  takeMindOnboardPending,
  type ResetEntry,
} from '../../moment/state/resetStore'
import { fmtDuration } from '../../moment/utils/duration'
import { qaNow } from '../../moment/utils/qaNow'
import {
  releaseDeferredFirstCompletion,
  selectShowMobileNudge,
} from '../../redux/membershipPromptSlice'
import { isBillingExplicitlyDisabled } from '../../services/billing/billingConfig'
import { selectPhoneTrust } from '../../services/billing/phoneTrust'
import { MoveCard } from '../../components/home/MoveCard'
import { homeProgramCopy } from '../../components/home/v2/HomeProgramCard'

export type HomeVariant = 'a' | 'b' | 'c' | 'd'
export const HOME_WINNER: HomeVariant = 'b'

function variantFromUrl(): HomeVariant {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return HOME_WINNER
  const v = new URLSearchParams(window.location.search).get('home')
  return v === 'a' || v === 'b' || v === 'c' || v === 'd' ? v : HOME_WINNER
}

function greetingFor(d: Date) {
  const h = d.getHours()
  return h >= 5 && h < 12
    ? 'Good morning'
    : h < 17 && h >= 12
    ? 'Good afternoon'
    : h >= 17 && h < 22
    ? 'Good evening'
    : 'Hello'
}

const C = Theme.color

function Rise({ i, children, style }: { i: number; children: React.ReactNode; style?: object }) {
  const a = useEntrance(i)
  return <Animated.View style={[a, style]}>{children}</Animated.View>
}

/** Quiet list row: title + one short line + chevron. */
function Row({
  title,
  sub,
  onPress,
  testID,
  label,
}: {
  title: string
  sub?: string
  onPress: () => void
  testID?: string
  label?: string
}) {
  return (
    <PressScale onPress={onPress} testID={testID} accessibilityLabel={label ?? title} style={s.row}>
      <View style={{ flex: 1 }}>
        <Text variant="heading">{title}</Text>
        {sub ? (
          <Text variant="caption" tone="secondary" numberOfLines={1} style={{ marginTop: 2 }}>
            {sub}
          </Text>
        ) : null}
      </View>
      <Text
        variant="heading"
        tone="secondary"
        accessibilityElementsHidden
        importantForAccessibility="no"
      >
        ›
      </Text>
    </PressScale>
  )
}

export default function HomeScreen(): React.ReactElement {
  const dispatch = useAppDispatch()
  const { displayName } = useEntitlements()
  const { navigateMain, openModality } = useHomeConceptNav()
  const [variant] = useState<HomeVariant>(variantFromUrl)
  const [now, setNow] = useState(() => qaNow() ?? new Date())
  const [log, setLog] = useState<ResetEntry[]>([])
  const [programs, setPrograms] = useState<ProgramState | null>(null)
  const [due, setDue] = useState<Reminder | null>(null)

  useFocusEffect(
    useCallback(() => {
      setNow(qaNow() ?? new Date())
      void loadResetLog().then(setLog)
      void loadPrograms().then((p) => setPrograms({ ...p }))
      void dueOnOpen(qaNow() ?? new Date()).then(setDue)
    }, [])
  )
  useEffect(() => {
    void takeMindOnboardPending().then(
      (v) => v && navigateMain('MindFlow', { entry: 'onboarding' })
    )
  }, [navigateMain])
  useEffect(() => {
    dispatch(releaseDeferredFirstCompletion())
  }, [dispatch])

  const pick = useMemo(() => pickReset(now, doneTodaySet(log, now)), [now, log])
  const reason = useMemo(() => pickReason(pick, now), [pick, now])
  const proof = useMemo(() => proofChips(log, now)[0]?.text, [log, now])
  const program =
    PROGRAM_BY_ID[programs?.active ?? FIRST_PROGRAM_ID] ?? PROGRAM_BY_ID[FIRST_PROGRAM_ID]
  const enrollment = programs?.enrollments[program.id]
  const pst = programStatus(program, enrollment, now)
  const course = homeProgramCopy(program, pst)
  const showProgram = !!enrollment || log.length > 0

  const isPro = useAppSelector((st) => st.billing.isPro)
  const phoneTrust = useAppSelector(selectPhoneTrust)
  const showMobileNudge = useAppSelector(selectShowMobileNudge)
  const previewSoftGates = isBillingExplicitlyDisabled()

  const name = displayName?.trim().split(/\s+/)[0]
  const hello = `${greetingFor(now)}${name ? `, ${name}` : ''}`
  const begin = () => navigateMain('MomentHome', { trackId: pick.hero.id })
  const mind = () => navigateMain('MindFlow', { entry: 'home' })
  const entitlement = useEntitlement()
  const week = useMemo(() => summariseWeek(log, now), [log, now])
  // Fri–Sun, and only once the person has done at least one reset (never in the first-open view).
  const showWeek = isWeekEnd(now) && log.length > 0 && week.resets > 0
  const openMoment = (trackId: string) => navigateMain('MomentHome', { trackId })
  const openCourse = () => navigateMain('Program', { programId: program.id })
  const dur = fmtDuration(pick.hero.duration_sec)
  const courseLine =
    pst.enrolled && !pst.complete
      ? `Day ${pst.current ?? pst.doneCount} of ${pst.total} · ${program.title}`
      : course.title

  // Evening pull: an open, not-yet-done course day takes the focal slot after 17:00.
  const courseFocal =
    pst.enrolled && !pst.complete && pst.openNow && !pst.doneToday && now.getHours() >= 17

  const header = (
    <View style={s.header}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <PraaniLogo size={28} />
        <Text variant="heading">praani</Text>
      </View>
      {!isPro ? (
        <PressScale
          onPress={() => navigateMain('KitJoin')}
          accessibilityLabel="Free wireless earbuds with the corporate employee plan"
          style={s.buds}
          testID="home-buds"
        >
          <Text variant="caption" tone="warm">
            Free earbuds
          </Text>
        </PressScale>
      ) : null}
    </View>
  )

  const movement = (
    <View style={s.move}>
      {(
        [
          ['walk', 'Walk'],
          ['breathe', 'Breathe'],
          ['yoga_sessions', 'Yoga'],
        ] as const
      ).map(([id, label]) => (
        <PressScale
          key={id}
          onPress={() => openModality(id)}
          accessibilityLabel={label}
          containerStyle={{ flex: 1 }}
          style={s.moveBtn}
        >
          <Text variant="caption" tone="secondary">
            {label}
          </Text>
        </PressScale>
      ))}
    </View>
  )

  const dueMoment = due ? REMINDER_MOMENTS.find((m) => m.id === due.momentId) : undefined

  let body: React.ReactNode
  if (variant === 'a') {
    // A — Card pick: greeting headline, one card holds the pick.
    body = (
      <>
        <Rise i={1}>
          <Text variant="display" style={s.h}>
            {hello}
          </Text>
        </Rise>
        <Rise i={2}>
          <Card
            onPress={begin}
            accessibilityLabel={`${pick.hero.title}. ${reason.because}. Begin, ${dur}`}
            testID="home-reset-hero"
          >
            <Text variant="eyebrow" tone="secondary">
              For right now
            </Text>
            <Text variant="title" style={{ marginTop: 12 }}>
              {pick.hero.title}
            </Text>
            <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
              {reason.because}
            </Text>
            <Button
              label="Begin"
              meta={dur}
              play
              onPress={begin}
              style={{ marginTop: 24, alignSelf: 'flex-start' }}
            />
          </Card>
        </Rise>
        <Rise i={3} style={s.list}>
          <Row title="What's on your mind?" sub="Three taps to the right reset" onPress={mind} />
          {showProgram ? <Row title={courseLine} sub={course.cta} onPress={openCourse} /> : null}
        </Rise>
      </>
    )
  } else if (variant === 'b' && courseFocal) {
    // B, evening with an open course day: the day is the one focal pick.
    body = (
      <>
        <Rise i={1}>
          <Text variant="caption" tone="secondary">
            {hello}
          </Text>
        </Rise>
        <Rise i={2} style={{ marginTop: 48 }}>
          <Text
            variant="eyebrow"
            tone="secondary"
          >{`Day ${pst.current} of ${pst.total} · ${program.title}`}</Text>
          <Text variant="display" style={{ marginTop: 12 }} testID="home-course-hero">
            {course.title}
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
            About 2 minutes.
          </Text>
        </Rise>
        <Rise i={3} style={{ marginTop: 32 }}>
          <Button label={course.cta} play onPress={openCourse} testID="home-begin" />
        </Rise>
        <Rise i={4} style={[s.list, { marginTop: 48 }]}>
          <Row
            title="What's on your mind?"
            sub="Three taps to the right reset"
            onPress={mind}
            testID="home-mind"
          />
          <Row title={pick.hero.title} sub={`For right now · ${dur}`} onPress={begin} />
        </Rise>
        <Rise i={5} style={{ marginTop: 32 }}>
          <MoveCard
            now={now}
            onOpen={(sessionId, autostart) => navigateMain('YogaVoiceSession', { sessionId, autostart })}
          />
        </Rise>
        <Rise i={6} style={{ marginTop: 32 }}>
          <MomentChips onOpen={openMoment} />
        </Rise>
        <Rise i={7}>{movement}</Rise>
      </>
    )
  } else if (variant === 'b') {
    // B — Editorial: the pick IS the headline. No card. One mint button.
    body = (
      <>
        <Rise i={1}>
          <Text variant="caption" tone="secondary">
            {hello}
          </Text>
        </Rise>
        <Rise i={2} style={{ marginTop: 48 }}>
          <Text variant="eyebrow" tone="secondary">
            For your {reason.picked.replace(/^.*for your /i, '')}
          </Text>
          <Text variant="display" style={{ marginTop: 12 }} testID="home-reset-hero">
            {pick.hero.title}
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
            {reason.because}
          </Text>
        </Rise>
        <Rise i={3} style={{ marginTop: 32 }}>
          <Button
            label="Begin"
            meta={dur}
            play
            onPress={begin}
            accessibilityLabel={`Begin ${pick.hero.title}, ${dur}`}
            testID="home-begin"
          />
          {proof ? (
            <Text variant="caption" tone="secondary" style={s.proof}>
              {proof}
            </Text>
          ) : null}
        </Rise>
        <Rise i={4} style={[s.list, { marginTop: 48 }]}>
          <Row
            title="What's on your mind?"
            sub="Three taps to the right reset"
            onPress={mind}
            testID="home-mind"
          />
          {showProgram ? (
            <Row
              title={courseLine}
              sub={pst.enrolled ? course.cta : `${program.days.length} days · about 2 min a day`}
              onPress={openCourse}
              testID="home-course"
            />
          ) : null}
        </Rise>
        <Rise i={5} style={{ marginTop: 32 }}>
          <MoveCard
            now={now}
            onOpen={(sessionId, autostart) => navigateMain('YogaVoiceSession', { sessionId, autostart })}
          />
        </Rise>
        <Rise i={6} style={{ marginTop: 32 }}>
          <MomentChips onOpen={openMoment} />
        </Rise>
        <Rise i={7}>{movement}</Rise>
      </>
    )
  } else if (variant === 'c') {
    // C — Mind-first: the question is the focal point; the pick is the quiet fallback.
    body = (
      <>
        <Rise i={1}>
          <Text variant="caption" tone="secondary">
            {hello}
          </Text>
          <Text variant="display" style={{ marginTop: 24 }}>
            What's on your mind?
          </Text>
        </Rise>
        <Rise i={2} style={s.chips}>
          {MIND_MOODS.slice(0, 6).map((m) => (
            <PressScale key={m.id} onPress={mind} accessibilityLabel={m.label} style={s.chip}>
              <Text variant="caption">{m.label}</Text>
            </PressScale>
          ))}
        </Rise>
        <Rise i={3} style={[s.list, { marginTop: 40 }]}>
          <Row title={pick.hero.title} sub={`For right now · ${dur}`} onPress={begin} />
          {showProgram ? <Row title={courseLine} sub={course.cta} onPress={openCourse} /> : null}
        </Rise>
      </>
    )
  } else {
    // D — Ritual: a day-view; today's pick and course as a two-step plan.
    body = (
      <>
        <Rise i={1}>
          <Text variant="display">{hello}</Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
            Today, two minutes.
          </Text>
        </Rise>
        <Rise i={2} style={{ marginTop: 32, gap: 16 }}>
          <Card onPress={begin} accessibilityLabel={`Now: ${pick.hero.title}`}>
            <Text variant="eyebrow" tone="secondary">
              Now · {dur}
            </Text>
            <Text variant="heading" style={{ marginTop: 8 }}>
              {pick.hero.title}
            </Text>
          </Card>
          <Card onPress={openCourse} accessibilityLabel={courseLine}>
            <Text variant="eyebrow" tone="secondary">
              Course
            </Text>
            <Text variant="heading" style={{ marginTop: 8 }}>
              {courseLine}
            </Text>
          </Card>
          <Button label="Begin" meta={dur} play onPress={begin} />
        </Rise>
        <Rise i={3} style={s.list}>
          <Row title="What's on your mind?" onPress={mind} />
        </Rise>
      </>
    )
  }

  return (
    <View style={{ flex: 1 }} testID="home-v3">
      <Screen>
        <Rise i={0}>{header}</Rise>
        {dueMoment ? (
          <Rise i={1} style={{ marginTop: 24 }}>
            <Card
              onPress={() => {
                void dismissDue(due!.id)
                setDue(null)
                openMoment(dueMoment.trackId)
              }}
              accessibilityLabel={`Your ${formatMinutes(due!.minutes)} reminder: ${
                dueMoment.label
              }. Open a one-minute reset.`}
              testID="home-reminder"
              style={{ padding: 16 }}
            >
              <Text variant="eyebrow" tone="warm">
                Your {formatMinutes(due!.minutes)} reminder
              </Text>
              <Text variant="heading" style={{ marginTop: 6 }}>
                {dueMoment.label}? A one-minute reset is ready.
              </Text>
            </Card>
          </Rise>
        ) : null}
        <View style={{ marginTop: 32 }}>{body}</View>
        {showWeek ? (
          <Rise i={2} style={{ marginTop: 32 }}>
            <WeekCard
              week={week}
              canPlay={(id) => canPlayReset(id, entitlement)}
              onOpenReset={openMoment}
              testID="home-week-card"
            />
          </Rise>
        ) : null}

        <BillingSyncErrorStrip />
        {showMobileNudge && !previewSoftGates && !phoneTrust.isTrustedOnThisInstall ? (
          <MobileVerifyNudgeStrip />
        ) : null}
      </Screen>
    </View>
  )
}

const s = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  buds: {
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(233,201,139,.28)',
    justifyContent: 'center',
  },
  h: { marginBottom: 24 },
  proof: { marginTop: 12, textAlign: 'center' },
  list: { marginTop: 32, borderTopWidth: 1, borderTopColor: C.hairline },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: C.hairline,
    minHeight: 64,
  },
  move: { flexDirection: 'row', gap: 8, marginTop: 24 },
  moveBtn: {
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 24 },
  chip: {
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
  },
})
