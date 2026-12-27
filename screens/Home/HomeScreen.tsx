/**
 * Home. One thing to do right now, the day's plan, then the workday moments, practices, today's read and
 * the way into the full library. Light canvas, real photography, one strong action per block.
 */
import { useFocusEffect, useIsFocused } from '@react-navigation/native'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native'
import { BillingSyncErrorStrip } from '../../components/billing/BillingSyncErrorStrip'
import { MobileVerifyNudgeStrip } from '../../components/billing/MobileVerifyNudgeStrip'
import { PraaniLogo } from '../../components/brand/PraaniLogo'
import {
  Card,
  PhotoTile,
  PressScale,
  Screen,
  SectionHead,
  Text,
  useEntrance,
} from '../../components/ds'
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
import { EarbudsHomeBanner } from '../../components/earbuds/promo/EarbudsHomeBanner'
import { HomeInstallCard } from '../../components/pwa/HomeInstallCard'
import { EarbudsSpotlight } from '../../components/earbuds/promo/EarbudsSpotlight'
import { markSpotlightShown, spotlightDue, useEarbudsPromo } from '../../hooks/useEarbudsPromo'
import { useEntitlement } from '../../hooks/useEntitlement'
import { canPlayReset } from '../../moment/logic/access'
import { isWeekEnd, summariseWeek } from '../../moment/logic/weekCard'
import { MomentRail } from '../../moment/components/MomentRail'
import { programStatus } from '../../moment/logic/programs'
import { proofChips, resetStreak } from '../../moment/logic/proof'
import { pickReason } from '../../moment/logic/reason'
import { availableAt, pickReset } from '../../moment/logic/routeReset'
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
import { HomeHero } from '../../components/home/v3/HomeHero'
import { timeGlyphFor } from '../../components/home/v3/HomeGlyphs'
import { PracticeCards } from '../../components/home/v3/PracticeCards'
import { ProgramCard } from '../../components/home/v3/ProgramCard'
import { WeekStrip } from '../../components/home/v3/WeekStrip'
import { homeProgramCopy } from '../../components/home/v2/HomeProgramCard'
import { HOME_ART, daypart } from '../../components/home/v3/HomeBackdrop'
import {
  BookendCard,
  DeskDueCard,
  MomentButton,
  ToolsRow,
} from '../../moment/next/components/HomeNext'
import { warmMomentTracks } from '../../moment/next/components/MomentNowFlow'
import { useDeskTimer } from '../../moment/next/components/useDeskTimer'
import { bookendNow, doneBookend, fmtClock, workDayKey } from '../../moment/next/logic/bookends'
import type { CheckIn } from '../../moment/next/logic/checkin'
import { todayPlan, type PlanStep } from '../../moment/next/logic/todayPlan'
import { LibraryCard, PromiseStrip } from '../../components/home/v3/HomeFooter'
import { readForNow, readMinutes } from '../../content/reads'
import { TodayPlanCard } from '../../components/home/v3/TodayPlanCard'
import { loadActivity, type ActivityEntry } from '../../moment/logic/activityStreak'
import { RESET_BY_ID } from '../../moment/content/resets'
import {
  DEFAULT_SHIFT,
  loadBookends,
  loadCheckIns,
  loadShift,
  type BookendEntry,
  type Shift,
} from '../../moment/next/state/nextStore'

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
const WIDE = 768

function Rise({ i, children, style }: { i: number; children: React.ReactNode; style?: object }) {
  const a = useEntrance(i)
  return <Animated.View style={[a, style]}>{children}</Animated.View>
}

export default function HomeScreen(): React.ReactElement {
  const dispatch = useAppDispatch()
  const { displayName } = useEntitlements()
  const { navigateMain, openModality } = useHomeConceptNav()
  const { width } = useWindowDimensions()
  const wide = width >= WIDE
  const [now, setNow] = useState(() => qaNow() ?? new Date())
  const [log, setLog] = useState<ResetEntry[]>([])
  const [programs, setPrograms] = useState<ProgramState | null>(null)
  const [due, setDue] = useState<Reminder | null>(null)
  const [shift, setShift] = useState<Shift>(DEFAULT_SHIFT)
  const [bookends, setBookends] = useState<BookendEntry[]>([])
  const [checkins, setCheckins] = useState<CheckIn[]>([])
  const [activity, setActivity] = useState<ActivityEntry[]>([])
  const [focusTick, setFocusTick] = useState(0)
  const deskDue = useDeskTimer(focusTick)

  useFocusEffect(
    useCallback(() => {
      setNow(qaNow() ?? new Date())
      void loadResetLog().then(setLog)
      void loadPrograms().then((p) => setPrograms({ ...p }))
      void dueOnOpen(qaNow() ?? new Date()).then(setDue)
      void loadShift().then(setShift)
      void loadBookends().then(setBookends)
      void loadCheckIns().then(setCheckins)
      void loadActivity().then(setActivity)
      setFocusTick((t) => t + 1)
    }, [])
  )
  // Moment Button tracks go into the offline cache on first idle open.
  useEffect(() => {
    const t = setTimeout(warmMomentTracks, 4000)
    return () => clearTimeout(t)
  }, [])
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
  const promo = useEarbudsPromo()
  const [spot, setSpot] = useState(false)
  const focused = useIsFocused()
  useEffect(() => {
    // Only on a settled, focused Home (never over onboarding or another screen).
    if (!focused || promo !== 'join' || !spotlightDue()) {
      return
    }
    const t = setTimeout(() => {
      markSpotlightShown()
      setSpot(true)
    }, 1800)
    return () => clearTimeout(t)
  }, [promo, focused])
  const joinFromPromo = () => {
    setSpot(false)
    navigateMain('KitJoin')
  }
  const phoneTrust = useAppSelector(selectPhoneTrust)
  const showMobileNudge = useAppSelector(selectShowMobileNudge)
  const previewSoftGates = isBillingExplicitlyDisabled()

  const name = displayName?.trim().split(/\s+/)[0]
  const hello = `${greetingFor(now)}${name ? `, ${name}` : ''}`
  const begin = () => navigateMain('MomentHome', { trackId: pick.hero.id })
  const mind = () => navigateMain('MindFlow', { entry: 'home' })
  const entitlement = useEntitlement()
  const week = useMemo(() => summariseWeek(log, now), [log, now])
  const streak = useMemo(() => resetStreak(log, now), [log, now])
  // Fri–Sun, and only once the person has done at least one reset (never in the first-open view).
  const showWeek = isWeekEnd(now) && log.length > 0 && week.resets > 0
  const openMoment = (trackId: string) => navigateMain('MomentHome', { trackId })
  const openCourse = () => navigateMain('Program', { programId: program.id })
  const dur = fmtDuration(pick.hero.duration_sec)
  const plan = useMemo(
    () =>
      todayPlan({
        now,
        shift,
        log,
        bookends,
        checkins,
        activity,
        pick: { id: pick.hero.id, title: pick.hero.title },
        playable: (id) => {
          const t = RESET_BY_ID[id]
          return t && availableAt(t, now) && canPlayReset(id, entitlement) ? t.title : null
        },
      }),
    [now, shift, log, bookends, checkins, activity, pick, entitlement]
  )
  const minutesToday = useMemo(() => {
    const day = workDayKey(shift, now)
    const sec = log
      .filter((e) => workDayKey(shift, new Date(e.at)) === day)
      .reduce((n, e) => n + (e.sec ?? RESET_BY_ID[e.id]?.duration_sec ?? 0), 0)
    return Math.round(sec / 60)
  }, [log, now, shift])
  const openStep = (st: PlanStep) => {
    if (st.id === 'start' || st.id === 'close') {
      navigateMain('Bookend', { kind: st.id })
    } else if (st.id === 'checkin') {
      navigateMain('EnergyCheckIn')
    } else if (st.id === 'sleep') {
      navigateMain('SleepKit')
    } else if (st.trackId) {
      openMoment(st.trackId)
    }
  }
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
      {!isPro && promo !== 'join' ? (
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

  const dueMoment = due ? REMINDER_MOMENTS.find((m) => m.id === due.momentId) : undefined
  const clockChip = `For your ${reason.picked.replace(/^.*for your /i, '')}`
  const glyph = timeGlyphFor(now.getHours())
  const read = useMemo(() => readForNow(now), [now])

  const bk = bookendNow(shift, now)
  const showBookend = !!bk && !doneBookend(bookends, bk, shift, now)
  const bookendCard = showBookend ? (
    <BookendCard
      kind={bk!}
      clock={fmtClock(bk === 'start' ? shift.start : shift.end)}
      onPress={() => navigateMain('Bookend', { kind: bk! })}
    />
  ) : null

  const hero = courseFocal ? (
    <HomeHero
      art={HOME_ART[daypart(now)]}
      chip={`Day ${pst.current} of ${pst.total} · ${program.title}`}
      glyph={glyph}
      title={course.title}
      because="About 2 minutes."
      cta={course.cta}
      beginLabel={`${course.cta}. ${course.title}`}
      onBegin={openCourse}
      titleTestID="home-course-hero"
      onMind={mind}
    />
  ) : (
    <HomeHero
      art={HOME_ART[daypart(now)]}
      chip={clockChip}
      glyph={glyph}
      title={pick.hero.title}
      because={reason.because}
      cta="Begin"
      meta={dur}
      beginLabel={`Begin ${pick.hero.title}, ${dur}`}
      onBegin={begin}
      onMind={mind}
      proof={proof}
    />
  )

  return (
    <View style={{ flex: 1 }} testID="home-v3">
      <Screen>
        <View style={[s.col, wide && s.colWide]}>
          <Rise i={0}>{header}</Rise>
          {dueMoment ? (
            <Rise i={1} style={{ marginTop: 20 }}>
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

          <Rise i={1} style={s.intro}>
            <Text variant="title" style={s.hello} accessibilityRole="header">
              {hello}
            </Text>
            <Text variant="body" tone="secondary" style={s.tagline}>
              A calmer workday, a minute at a time.
            </Text>
          </Rise>

          {promo === 'claim' ? (
            <Rise i={2} style={{ marginTop: 18 }}>
              <EarbudsHomeBanner
                state={promo}
                onJoin={joinFromPromo}
                onClaim={() => navigateMain('HeadphoneClaim')}
              />
            </Rise>
          ) : null}

          {deskDue ? (
            <Rise i={2} style={{ marginTop: 12 }}>
              <DeskDueCard
                move={deskDue}
                onPress={() => navigateMain('DeskBody', { move: deskDue.id })}
              />
            </Rise>
          ) : null}

          <Rise i={2} style={{ marginTop: 20 }}>
            {hero}
          </Rise>
          {bookendCard ? (
            <Rise i={2} style={{ marginTop: 12 }}>
              {bookendCard}
            </Rise>
          ) : null}

          <Rise i={2} style={{ marginTop: 12 }}>
            <MomentButton onPress={() => navigateMain('MomentNow')} />
          </Rise>

          {courseFocal ? (
            <Rise i={3} style={{ marginTop: 12 }}>
              <PressScale
                onPress={begin}
                accessibilityLabel={`${pick.hero.title}. For right now, ${dur}`}
                style={s.nowRow}
              >
                <View style={{ flex: 1 }}>
                  <Text variant="eyebrow" tone="secondary">
                    Or, for right now · {dur}
                  </Text>
                  <Text variant="heading" style={{ marginTop: 4, fontSize: 18, lineHeight: 24 }}>
                    {pick.hero.title}
                  </Text>
                </View>
              </PressScale>
            </Rise>
          ) : null}

          <Rise i={3} style={{ marginTop: 14 }}>
            <TodayPlanCard steps={plan} minutesToday={minutesToday} onOpen={openStep} />
          </Rise>

          <Rise i={3} style={s.section}>
            <MomentRail onOpen={openMoment} wide={wide} />
          </Rise>

          <Rise i={3} style={s.section}>
            <SectionHead
              title="Your practices"
              sub="Breathe, move or step out. Any time of day."
              action="Explore all"
              onAction={() => navigateMain('Main', { screen: 'Explore' })}
            />
            <PracticeCards
              now={now}
              wide={wide}
              onOpen={(id) => openModality(id)}
              onOpenSession={(sessionId, autostart) =>
                navigateMain('YogaVoiceSession', { sessionId, autostart })
              }
            />
          </Rise>

          <Rise i={4} style={s.section}>
            <SectionHead
              title="Today’s read"
              action="All reads"
              onAction={() => navigateMain('Reads')}
            />
            <PhotoTile
              image={read.image}
              title={read.title}
              sub={read.dek}
              meta={`${read.topic} · ${readMinutes(read)} min`}
              photoHeight={wide ? 260 : 170}
              onPress={() => navigateMain('Read', { readId: read.id })}
              testID="home-read"
            />
          </Rise>

          {promo === 'join' ? (
            <Rise i={4} style={s.section}>
              <EarbudsHomeBanner
                state={promo}
                onJoin={joinFromPromo}
                onClaim={() => navigateMain('HeadphoneClaim')}
              />
            </Rise>
          ) : null}

          <Rise i={4} style={s.section}>
            <SectionHead title="For your workday" sub="Small tools for the moments in between." />
            <ToolsRow now={now} onOpen={(id) => navigateMain(id)} />
          </Rise>

          {log.length > 0 || (showProgram && !courseFocal) ? (
            <Rise i={5} style={[s.section, { gap: 12 }]}>
              {log.length > 0 ? (
                <WeekStrip
                  log={log}
                  now={now}
                  streak={streak}
                  resets={week.resets}
                  proof={courseFocal ? proof : undefined}
                />
              ) : null}
              {showProgram && !courseFocal ? (
                <ProgramCard
                  eyebrow={pst.enrolled ? `${program.title}` : `${program.days.length}-day course`}
                  title={courseLine}
                  sub={
                    pst.enrolled ? course.cta : `${program.days.length} days · about 2 min a day`
                  }
                  total={program.days.length}
                  done={pst.enrolled ? pst.doneCount : 0}
                  onPress={openCourse}
                />
              ) : null}
            </Rise>
          ) : null}

          {showWeek ? (
            <Rise i={6} style={s.section}>
              <WeekCard
                week={week}
                canPlay={(id) => canPlayReset(id, entitlement)}
                onOpenReset={openMoment}
                testID="home-week-card"
              />
            </Rise>
          ) : null}

          <Rise i={6} style={s.section}>
            <LibraryCard onPress={() => navigateMain('Main', { screen: 'Explore' })} />
          </Rise>
          <Rise i={6} style={{ marginTop: 14 }}>
            <HomeInstallCard />
          </Rise>
          <Rise i={6} style={{ marginTop: 14 }}>
            <PromiseStrip onOpen={() => navigateMain('Trust')} />
          </Rise>

          <View style={{ marginTop: 24 }}>
            <BillingSyncErrorStrip />
            {showMobileNudge && !previewSoftGates && !phoneTrust.isTrustedOnThisInstall ? (
              <MobileVerifyNudgeStrip />
            ) : null}
          </View>
        </View>
      </Screen>
      <EarbudsSpotlight visible={spot} onClose={() => setSpot(false)} onJoin={joinFromPromo} />
    </View>
  )
}

const s = StyleSheet.create({
  col: { width: '100%' },
  colWide: { maxWidth: 880, alignSelf: 'center' },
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
    borderColor: 'rgba(168,112,28,0.28)',
    justifyContent: 'center',
  },
  intro: { marginTop: 20 },
  hello: { fontSize: 32, lineHeight: 38 },
  tagline: { marginTop: 6 },
  section: { marginTop: 36 },
  nowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.hairline,
    backgroundColor: C.surface,
  },
})
