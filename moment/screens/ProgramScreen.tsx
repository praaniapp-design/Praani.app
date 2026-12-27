/**
 * Program day — intro (clip when built, text always) → core reset → one-line action card → Better/Same.
 * The day is marked done as soon as the core reset finishes; the next day opens the next calendar day.
 */
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import { ScreenScrollView } from '../../components/ScreenScrollView'
import type { MainStackParamList } from '../../types'
import { Orb } from '../components/Orb'
import { BeginButton } from '../components/reset/BeginButton'
import { Pill } from '../components/reset/Pill'
import { ProgressRing } from '../components/reset/ProgressRing'
import { ResetFlow } from '../components/reset/ResetFlow'
import { MomentAura, Stagger, injectPremiumCss } from '../components/reset/premium'
import { useResetPlayer } from '../components/reset/useResetPlayer'
import { RESET_AUDIO } from '../content/resetAudio'
import {
  FIRST_PROGRAM_ID,
  PROGRAM_BY_ID,
  completeClipId,
  introClipId,
  resolveProgram,
  type Program,
} from '../content/programs'
import { RESET_BY_ID } from '../content/resets'
import { PROGRAM_CLIPS } from '../content/tracks.generated'
import { injectMomentCss } from '../css/injectMomentCss'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { nextOpensLabel, programStatus, type DayOutcome } from '../logic/programs'
import {
  finishProgramDay,
  loadPrograms,
  startProgram,
  type ProgramState,
} from '../state/programStore'
import { FONT, RESET_PALETTE as P } from '../theme/resetPalette'
import { fmtDuration } from '../utils/duration'
import { qaNow } from '../utils/qaNow'
import { LockGlyph } from '../components/LockGlyph'
import { useEntitlement } from '../../hooks/useEntitlement'
import { openMembershipScreen } from '../../services/billing/membershipNav'
import { canPlayProgramDay, freeDaysFor, type Entitlement } from '../logic/access'

type Nav = StackNavigationProp<MainStackParamList, 'Program'>
type Phase = 'overview' | 'intro' | 'reset' | 'action' | 'dayDone' | 'complete'

export const hasClip = (id: string) => !!PROGRAM_CLIPS[id] && RESET_AUDIO[id] !== undefined

/** True when the reset title just repeats the day title, so we show it once. */
const norm = (x?: string) => (x ?? '').toLowerCase().replace(/[^a-z]/g, '')
function echoes(a: string, b?: string): boolean {
  const x = norm(a)
  const y = norm(b)
  return !!y && (x.includes(y) || y.includes(x))
}

function Tick({ on }: { on: boolean }) {
  return on ? (
    <Svg width={14} height={14} viewBox="0 0 14 14">
      <Path
        d="M2.5 7.4 5.6 10.4 11.5 3.8"
        stroke="#0F1C17"
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  ) : null
}

function DayList({
  p,
  states,
  current,
  ent,
}: {
  p: Program
  states: string[]
  current: number | null
  ent: Entitlement
}) {
  return (
    <View style={s.days}>
      {p.days.map((d, i) => {
        const st = states[i]
        const isCur = d.n === current
        return (
          <View key={d.n} style={[s.dayRow, i === p.days.length - 1 && { borderBottomWidth: 0 }]}>
            <View
              style={[
                s.dayDot,
                st === 'done' && s.dayDotDone,
                isCur && st !== 'done' && s.dayDotCur,
              ]}
            >
              {st === 'done' ? (
                <Tick on />
              ) : (
                <Text style={[s.dayN, isCur && { color: P.ink }]}>{d.n}</Text>
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={[s.dayT, st === 'locked' && !isCur && { color: 'rgba(238,243,238,.55)' }]}
              >
                {d.title}
              </Text>
              {echoes(d.title, RESET_BY_ID[d.core]?.title) ? null : (
                <Text style={s.dayS} numberOfLines={1}>
                  {RESET_BY_ID[d.core]?.title ?? 'Coming soon'}
                </Text>
              )}
            </View>
            {canPlayProgramDay(p.id, d.n, ent) || st === 'done' ? (
              <Text style={s.dayDur}>
                {RESET_BY_ID[d.core] ? fmtDuration(RESET_BY_ID[d.core].duration_sec + 15) : ''}
              </Text>
            ) : (
              <View accessibilityRole="image" accessibilityLabel="Included with membership">
                <LockGlyph color={P.muted} />
              </View>
            )}
          </View>
        )
      })}
    </View>
  )
}

export default function ProgramScreen(): React.ReactElement {
  const navigation = useNavigation<Nav>()
  const route = useRoute<RouteProp<MainStackParamList, 'Program'>>()
  const insets = useSafeAreaInsets()
  const ent = useEntitlement()
  const reduced = useReducedMotion()
  const [now] = useState(() => qaNow() ?? new Date())
  const p = resolveProgram(route.params?.programId) ?? PROGRAM_BY_ID[FIRST_PROGRAM_ID]
  const [state, setState] = useState<ProgramState | null>(null)
  const [phase, setPhase] = useState<Phase>('overview')
  const [dayN, setDayN] = useState(1)
  const [outcome, setOutcome] = useState<DayOutcome | null>(null)
  useEffect(() => {
    injectMomentCss()
    injectPremiumCss()
    loadPrograms().then(setState)
  }, [])

  const e = state?.enrollments[p.id]
  const st = useMemo(() => programStatus(p, e, now), [p, e, now])
  const day = p.days.find((d) => d.n === dayN) ?? p.days[0]
  const core = RESET_BY_ID[day.core]

  // Intro clip: auto-play when built; otherwise the text intro carries the day.
  const advanceRef = useRef<() => void>(() => undefined)
  const clip = useResetPlayer(() => {
    setTimeout(() => advanceRef.current(), reduced ? 0 : 900)
  })
  const introId = introClipId(p, dayN)
  const introAudio = hasClip(introId)
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  advanceRef.current = () => {
    if (phaseRef.current === 'intro') {
      setPhase('reset')
    }
  }
  useEffect(() => {
    if (phase === 'intro' && introAudio) {
      void clip.load(introId, PROGRAM_CLIPS[introId].duration_sec)
    }
    if (phase === 'complete' && hasClip(completeClipId(p))) {
      void clip.load(completeClipId(p), PROGRAM_CLIPS[completeClipId(p)].duration_sec)
    }
    if (phase !== 'intro' && phase !== 'complete') {
      void clip.unload()
    }
  }, [phase, introId]) // eslint-disable-line react-hooks/exhaustive-deps
  const clipRef = useRef(clip)
  clipRef.current = clip
  useEffect(
    () => () => {
      void clipRef.current.unload()
    },
    []
  )

  const begin = useCallback(async () => {
    const first = st.complete ? 1 : st.current ?? 1
    if (!canPlayProgramDay(p.id, first, ent)) {
      openMembershipScreen()
      return
    }
    if (!st.enrolled || st.complete) {
      setState(await startProgram(p.id, now))
    }
    setDayN(st.complete ? 1 : st.current ?? 1)
    setOutcome(null)
    setPhase('intro')
  }, [st, p.id, now, ent])

  const onCoreFinished = useCallback(async () => {
    setState(await finishProgramDay(p.id, dayN, undefined, now))
    setPhase('action')
  }, [p.id, dayN, now])

  const onFeel = async (o: DayOutcome) => {
    setOutcome(o)
    const next = await finishProgramDay(p.id, dayN, o, now)
    setState(next)
    const done = programStatus(p, next.enrollments[p.id], now)
    setTimeout(() => setPhase(done.complete ? 'complete' : 'dayDone'), reduced ? 0 : 650)
  }

  const exit = () =>
    navigation.canGoBack() ? navigation.goBack() : navigation.navigate('MomentHome')

  if (phase === 'reset' && core) {
    return (
      <View style={s.root} testID="program-reset">
        <ResetFlow
          key={`${p.id}-${dayN}`}
          initialTrackId={core.id}
          unlocked
          now={now}
          onFinished={() => void onCoreFinished()}
          onClose={() => setPhase('intro')}
          playKicker={`Day ${dayN} of ${p.days.length}`}
        />
      </View>
    )
  }

  const next = p.days.find((d) => d.n === dayN + 1)
  const dayLocked = !canPlayProgramDay(p.id, st.complete ? 1 : st.current ?? 1, ent)
  const introSec = introAudio ? clip.dur / 1000 : 0
  return (
    <View style={s.root} testID={`program-${phase}`}>
      <MomentAura reduced={reduced} />
      <ScreenScrollView
        contentContainerStyle={{
          paddingTop: Math.max(insets.top, 12) + 4,
          paddingBottom: insets.bottom + 32,
          paddingHorizontal: 22,
          flexGrow: 1,
        }}
      >
        <View style={s.top}>
          <View style={s.kickRow}>
            <View style={s.kickDot} />
            <Text style={s.kicker}>
              {phase === 'overview' ? 'Program' : `Day ${dayN} of ${p.days.length}`}
            </Text>
          </View>
          <Pressable
            onPress={phase === 'intro' ? () => setPhase('overview') : exit}
            style={s.close}
            accessibilityRole="button"
          >
            <Text style={s.closeT}>{phase === 'intro' ? '‹ Days' : 'Close'}</Text>
          </Pressable>
        </View>

        {phase === 'overview' ? (
          <View style={s.body}>
            <Stagger i={0} reduced={reduced}>
              <Text style={s.eyebrow}>{p.sub}</Text>
            </Stagger>
            <Stagger i={1} reduced={reduced}>
              <Text style={s.h1}>
                {p.title.split(' ').slice(0, -1).join(' ')}{' '}
                <Text style={s.h1i}>{p.title.split(' ').slice(-1)[0]}</Text>
              </Text>
              <Text style={s.goal}>{p.goal}</Text>
            </Stagger>
            <Stagger i={2} reduced={reduced} style={{ width: '100%' }}>
              <View style={s.progressLine}>
                {p.days.map((d, i) => (
                  <View
                    key={d.n}
                    style={[
                      s.seg,
                      st.states[i] === 'done' && s.segDone,
                      st.states[i] === 'open' && s.segOpen,
                    ]}
                  />
                ))}
              </View>
              <Text style={s.progressT} testID="program-progress">
                {st.complete
                  ? 'All days done'
                  : st.enrolled
                  ? `${st.doneCount} of ${st.total} done`
                  : 'One day at a time'}
              </Text>
            </Stagger>
            <Stagger i={3} reduced={reduced} style={{ marginTop: 22, alignItems: 'center' }}>
              {st.openNow || st.complete ? (
                <BeginButton
                  label={
                    dayLocked
                      ? 'Unlock with membership'
                      : st.complete
                      ? 'Start again'
                      : st.enrolled
                      ? `Begin Day ${st.current}`
                      : 'Start Day 1'
                  }
                  duration={fmtDuration(
                    (RESET_BY_ID[p.days[(st.current ?? 1) - 1].core]?.duration_sec ?? 60) + 15
                  )}
                  onPress={() => void begin()}
                  testID="program-begin"
                />
              ) : (
                <View style={s.lockPill}>
                  <Text style={s.lockT}>
                    {st.closedReason === 'later_today'
                      ? `Day ${st.current} opens at ${
                          p.unlockHour! > 12 ? p.unlockHour! - 12 : p.unlockHour
                        } pm`
                      : `Day ${st.current} opens ${nextOpensLabel(p)}`}
                  </Text>
                </View>
              )}
            </Stagger>
            {dayLocked && (st.openNow || st.complete) ? (
              <Text style={s.lockNote} testID="program-lock-note">
                {freeDaysFor(p.id) > 0
                  ? `Days 1–${freeDaysFor(
                      p.id
                    )} are free. The rest of this course is part of membership.`
                  : 'This course is part of membership.'}
              </Text>
            ) : null}
            <Stagger i={4} reduced={reduced} style={{ width: '100%' }}>
              <DayList p={p} states={st.states} current={st.current} ent={ent} />
            </Stagger>
          </View>
        ) : null}

        {phase === 'intro' ? (
          <View style={s.body}>
            <View style={s.stage}>
              {introAudio ? (
                <ProgressRing
                  size={236}
                  progress={clip.dur ? clip.pos / clip.dur : 0}
                  color="rgba(225,236,226,.85)"
                  track="rgba(225,236,226,.10)"
                />
              ) : null}
              <Orb palette={P} size={176} night />
            </View>
            <Stagger i={0} reduced={reduced}>
              <Text style={s.dayTitle}>{day.title}</Text>
            </Stagger>
            <Stagger i={1} reduced={reduced}>
              <Text style={s.intro} testID="program-intro-text">
                {day.intro}
              </Text>
            </Stagger>
            <Stagger i={2} reduced={reduced} style={{ marginTop: 24, alignItems: 'center' }}>
              <BeginButton
                label={introAudio && clip.state === 'playing' ? 'Skip to reset' : 'Continue'}
                duration={core ? fmtDuration(core.duration_sec) : ''}
                onPress={() => setPhase('reset')}
                testID="program-continue"
              />
              <Text style={s.cap}>
                {introAudio
                  ? clip.state === 'playing'
                    ? `Intro · ${fmtDuration(Math.max(0, introSec - clip.pos / 1000))}`
                    : 'Intro'
                  : `Then: ${core?.title ?? ''}`}
              </Text>
            </Stagger>
          </View>
        ) : null}

        {phase === 'action' ? (
          <View style={s.body}>
            <Stagger i={0} reduced={reduced}>
              <Text style={s.eyebrow}>Today's action</Text>
            </Stagger>
            <Stagger i={1} reduced={reduced} style={{ width: '100%' }}>
              <View style={s.actionCard} testID="program-action">
                <Text style={s.actionT}>{day.action}</Text>
                <Text style={s.actionS}>Do it once today.</Text>
              </View>
            </Stagger>
            <Stagger i={2} reduced={reduced} style={{ alignItems: 'center', width: '100%' }}>
              <Text style={s.feelQ}>How do you feel now?</Text>
              <View style={s.row}>
                <Pill
                  label="Better"
                  strong
                  onPress={() => void onFeel('better')}
                  testID="program-better"
                />
                <Pill
                  label="About the same"
                  onPress={() => void onFeel('same')}
                  testID="program-same"
                />
              </View>
              {outcome ? (
                <Text style={s.cap}>
                  {outcome === 'better'
                    ? 'Good. Noted.'
                    : 'Thanks. Tomorrow tries a different angle.'}
                </Text>
              ) : null}
              {dayN < p.days.length ? (
                <Text style={s.nextDay} testID="program-next-day">
                  Day {dayN + 1} opens {nextOpensLabel(p)}.
                </Text>
              ) : null}
            </Stagger>
          </View>
        ) : null}

        {phase === 'dayDone' ? (
          <View style={s.body}>
            <View style={s.stage}>
              <Orb palette={P} size={150} night flare />
            </View>
            <Stagger i={0} reduced={reduced}>
              <Text style={s.h1c}>
                Day {dayN} <Text style={s.h1i}>done.</Text>
              </Text>
            </Stagger>
            <Stagger i={1} reduced={reduced}>
              <Text style={s.goal}>
                {next ? `Next: ${next.title}. Opens ${nextOpensLabel(p)}.` : ''}
              </Text>
            </Stagger>
            <Stagger i={2} reduced={reduced} style={{ width: '100%' }}>
              <DayList p={p} states={st.states} current={st.current} ent={ent} />
            </Stagger>
            <Stagger i={3} reduced={reduced} style={{ marginTop: 18, alignItems: 'center' }}>
              <Pill label="Done" strong onPress={exit} testID="program-done" />
            </Stagger>
          </View>
        ) : null}

        {phase === 'complete' ? (
          <View style={s.body} testID="program-complete-copy">
            <View style={s.stage}>
              <Orb palette={P} size={190} night flare />
            </View>
            <Stagger i={0} reduced={reduced}>
              <Text style={s.eyebrow}>{p.title} · complete</Text>
            </Stagger>
            <Stagger i={1} reduced={reduced}>
              <Text style={s.complete}>{p.completion}</Text>
            </Stagger>
            <Stagger i={2} reduced={reduced} style={{ marginTop: 22, alignItems: 'center' }}>
              <Pill
                label="Back to Moment"
                strong
                onPress={() => navigation.navigate('MomentHome')}
              />
            </Stagger>
          </View>
        ) : null}
      </ScreenScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B1411', overflow: 'hidden' },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 44,
    zIndex: 2,
  },
  kickRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  kickDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#E9C98B' },
  kicker: {
    color: P.muted,
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
  },
  close: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
  closeT: { color: P.muted, fontFamily: FONT.ui, fontSize: 14 },
  body: { alignItems: 'center', width: '100%', maxWidth: 440, alignSelf: 'center', marginTop: 10 },
  stage: { height: 250, alignItems: 'center', justifyContent: 'center' },
  eyebrow: {
    color: 'rgba(233,201,139,.78)',
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginTop: 18,
  },
  h1: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1,
    textAlign: 'center',
    marginTop: 10,
  },
  h1c: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  h1i: { fontFamily: FONT.displayItalic, fontStyle: 'italic', color: '#8FD1A8' },
  goal: {
    color: 'rgba(225,236,226,.74)',
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 16,
    lineHeight: 23,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 8,
  },
  progressLine: { flexDirection: 'row', gap: 5, marginTop: 26, width: '100%' },
  seg: { flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(225,236,226,.12)' },
  segDone: { backgroundColor: '#8FD1A8' },
  segOpen: { backgroundColor: 'rgba(233,201,139,.7)' },
  progressT: {
    color: P.muted,
    fontFamily: FONT.ui,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
  },
  lockNote: {
    color: P.muted,
    fontFamily: FONT.ui,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 14,
  },
  lockPill: {
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.22)',
    backgroundColor: 'rgba(255,255,255,.04)',
  },
  lockT: { color: '#8FD1A8', fontFamily: FONT.uiBold, fontSize: 14, letterSpacing: 0.2 },
  days: {
    marginTop: 26,
    width: '100%',
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.14)',
    backgroundColor: 'rgba(255,255,255,.035)',
    overflow: 'hidden',
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(225,236,226,.09)',
  },
  dayDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.22)',
  },
  dayDotDone: { backgroundColor: '#8FD1A8', borderColor: '#8FD1A8' },
  dayDotCur: { borderColor: 'rgba(233,201,139,.85)', borderWidth: 1.2 },
  dayN: { color: P.muted, fontFamily: FONT.uiBold, fontSize: 14 },
  dayT: { color: P.ink, fontFamily: FONT.display, fontSize: 16.5, letterSpacing: -0.2 },
  dayS: { color: P.muted, fontFamily: FONT.ui, fontSize: 14, marginTop: 2 },
  dayDur: {
    color: 'rgba(225,236,226,.7)',
    fontFamily: FONT.ui,
    fontSize: 14,
    fontVariant: ['tabular-nums'],
  },
  dayTitle: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    textAlign: 'center',
  },
  intro: {
    color: 'rgba(238,243,238,.86)',
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 18,
    lineHeight: 27,
    textAlign: 'center',
    marginTop: 14,
    paddingHorizontal: 6,
  },
  nextDay: {
    color: P.muted,
    fontFamily: FONT.ui,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 24,
    textAlign: 'center',
  },
  cap: {
    color: P.muted,
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 14,
    textAlign: 'center',
  },
  actionCard: {
    marginTop: 16,
    width: '100%',
    paddingVertical: 26,
    paddingHorizontal: 22,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.38)',
    backgroundColor: 'rgba(233,201,139,.07)',
    ...(Platform.OS === 'web'
      ? ({ boxShadow: 'inset 0 1px 0 rgba(255,255,255,.06), 0 24px 50px rgba(0,0,0,.3)' } as object)
      : {}),
  },
  actionT: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 25,
    lineHeight: 32,
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  actionS: {
    color: 'rgba(225,236,226,.62)',
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
  },
  feelQ: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 20,
    marginTop: 30,
    textAlign: 'center',
  },
  row: { flexDirection: 'row', gap: 10, marginTop: 14, flexWrap: 'wrap', justifyContent: 'center' },
  complete: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 22,
    lineHeight: 31,
    letterSpacing: -0.3,
    textAlign: 'center',
    marginTop: 14,
    paddingHorizontal: 4,
  },
})
