/**
 * "What's on your mind?" — 3-step guided flow → recommendation → player → outcome.
 * One question per screen, progress dots, back, soft transitions. Chips only, no free text.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { NavigationContext } from '@react-navigation/native'
import { Atmosphere } from '../Atmosphere'
import { Orb } from '../Orb'
import { BeginButton } from './BeginButton'
import { Pill } from './Pill'
import { ResetFlow } from './ResetFlow'
import { LockGlyph } from '../LockGlyph'
import { useEntitlement } from '../../../hooks/useEntitlement'
import { openMembershipScreen } from '../../../services/billing/membershipNav'
import { RESET_LOCK_LINE, canPlayReset } from '../../logic/access'
import { injectMomentCss } from '../../css/injectMomentCss'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { MOODS, type MoodId, type NeedId, type SituationId } from '../../content/mind'
import {
  DIRECT_MOODS,
  needsFor,
  recommend,
  situationsFor,
  type MindResult,
  type Tagged,
} from '../../logic/mindRoute'
import {
  doneTodaySet,
  loadResetLog,
  saveMindAnswers,
  type ResetEntry,
} from '../../state/resetStore'
import { FONT, RESET_PALETTE as P } from '../../theme/resetPalette'
import { fmtDuration } from '../../utils/duration'

type Step = 1 | 2 | 3 | 'result' | 'play'

type Props = {
  onExit: () => void
  /** Onboarding copy + "Skip for now". */
  onboarding?: boolean
  now?: Date
}

export function MindFlow({ onExit: exitProp, onboarding, now: nowProp }: Props) {
  const reduced = useReducedMotion()
  const nav = React.useContext(NavigationContext)
  const exiting = useRef(false)
  // Web: each step forward pushes a browser-history entry so the browser back button steps back
  // inside the flow. `depth` counts entries we pushed; they're unwound before leaving the flow.
  const web = Platform.OS === 'web' && typeof window !== 'undefined' && !!window.history
  const depth = useRef(0)
  const pendingExit = useRef(false)
  const onExit = () => {
    if (web && depth.current > 0) {
      pendingExit.current = true
      window.history.go(-depth.current)
      return
    }
    exiting.current = true
    exitProp()
  }
  const [step, setStep] = useState<Step>(1)
  const [mood, setMood] = useState<MoodId | null>(null)
  const [situation, setSituation] = useState<SituationId | null>(null)
  const [need, setNeed] = useState<NeedId | null>(null)
  const [playId, setPlayId] = useState<string | null>(null)
  const [log, setLog] = useState<ResetEntry[]>([])
  const now = useMemo(() => nowProp ?? new Date(), [nowProp])

  useEffect(() => {
    injectMomentCss()
    loadResetLog().then(setLog)
  }, [])

  const sits = useMemo(() => (mood ? situationsFor(mood, undefined, now) : []), [mood, now])
  const needs = useMemo(
    () => (mood && situation ? needsFor(mood, situation, undefined, now) : []),
    [mood, situation, now]
  )
  const ent = useEntitlement()
  const result: MindResult | null = useMemo(
    () =>
      mood
        ? recommend(
            { mood, situation: situation ?? undefined, need: need ?? undefined },
            { now, log, doneToday: doneTodaySet(log, now) }
          )
        : null,
    [mood, situation, need, now, log]
  )

  const t = useRef(new Animated.Value(1)).current
  useEffect(() => {
    if (reduced) {
      t.setValue(1)
      return
    }
    t.setValue(0)
    Animated.timing(t, {
      toValue: 1,
      duration: 760,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: Platform.OS !== 'web',
    }).start()
  }, [step, reduced, t])
  const enter = {
    opacity: t,
    transform: [
      { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
      { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }) },
    ],
  }

  const stepBack = () => {
    if (step === 1) {
      onExit()
    } else if (step === 2) {
      setStep(1)
    } else if (step === 3) {
      setStep(2)
    } else if (step === 'result') {
      setStep(mood && DIRECT_MOODS.has(mood) ? 1 : needs.length ? 3 : 2)
    }
  }

  /** Header back: on web consume our history entry (popstate then steps back), else step back directly. */
  const back = () => {
    if (web && depth.current > 0 && step !== 1) {
      window.history.back()
    } else {
      stepBack()
    }
  }

  // Hardware / browser back on steps 2–3, result or player steps back inside the flow instead of leaving it.
  const stepRef = useRef(step)
  stepRef.current = step
  const backRef = useRef(stepBack)
  backRef.current = stepBack
  const exitRef = useRef(exitProp)
  exitRef.current = exitProp

  const order = (x: Step) => (x === 1 ? 1 : x === 2 ? 2 : x === 3 ? 3 : x === 'result' ? 4 : 5)
  const prevOrder = useRef(order(step))
  useEffect(() => {
    const o = order(step)
    if (web && o > prevOrder.current) {
      window.history.pushState(window.history.state, '')
      depth.current += 1
    }
    prevOrder.current = o
  }, [step]) // eslint-disable-line react-hooks/exhaustive-deps
  const navRef = useRef(nav)
  /** A reset in this flow reached "Better": backing out goes home, never to the pick again. */
  const finishedRef = useRef(false)
  navRef.current = nav
  useEffect(() => {
    if (!web) {
      return
    }
    // Capture phase on window runs before React Navigation's popstate listener, so it never sees our entries.
    const onPop = (e: Event) => {
      // Another screen is on top (e.g. Membership from the earbuds moment): its back belongs to the navigator.
      if (navRef.current && !navRef.current.isFocused()) {
        return
      }
      if (pendingExit.current) {
        e.stopImmediatePropagation()
        pendingExit.current = false
        depth.current = 0
        exiting.current = true
        exitRef.current()
        return
      }
      if (depth.current > 0) {
        e.stopImmediatePropagation()
        depth.current -= 1
        if (stepRef.current === 1) {
          exiting.current = true
          exitRef.current()
        } else if (stepRef.current === 'play') {
          if (finishedRef.current) {
            exiting.current = true
            exitRef.current()
          } else {
            setStep('result')
          }
        } else {
          backRef.current()
        }
      }
    }
    window.addEventListener('popstate', onPop, true)
    return () => window.removeEventListener('popstate', onPop, true)
  }, [web])
  useEffect(() => {
    if (!nav) {
      return
    }
    return nav.addListener('beforeRemove', (e) => {
      const st = stepRef.current
      if (exiting.current || st === 1) {
        return
      }
      e.preventDefault()
      if (st === 'play' && finishedRef.current) {
        exiting.current = true
        return
      }
      if (st === 'play') {
        setStep('result')
      } else {
        backRef.current()
      }
    })
  }, [nav])

  const play = (tr: Tagged) => {
    // The reset picked for you is always free; the alternatives are part of membership.
    if (!canPlayReset(tr.id, ent, { picked: tr.id === result?.track.id })) {
      openMembershipScreen()
      return
    }
    if (mood) {
      void saveMindAnswers({ mood, situation: situation ?? undefined, need: need ?? undefined })
    }
    setPlayId(tr.id)
    setStep('play')
  }

  if (step === 'play' && playId) {
    return (
      <ResetFlow
        key={playId}
        initialTrackId={playId}
        unlocked
        onClose={() => setStep('result')}
        onElse={() => {
          setSituation(null)
          setNeed(null)
          setStep(2)
          loadResetLog().then(setLog)
        }}
        onDone={onExit}
        now={now}
        onReachedDone={() => {
          finishedRef.current = true
        }}
        moodBefore={mood ?? undefined}
      />
    )
  }

  const idx = step === 1 ? 0 : step === 2 ? 1 : step === 3 ? 2 : 3

  return (
    <View style={s.root} testID={`mind-step-${step}`}>
      <Atmosphere palette={P} band="night" />
      <View style={s.top}>
        <Pressable
          onPress={back}
          style={s.nav}
          accessibilityRole="button"
          accessibilityLabel={step === 1 ? 'Close' : 'Back'}
        >
          <Text style={s.navT}>{step === 1 ? (onboarding ? '' : 'Close') : '‹ Back'}</Text>
        </Pressable>
        <View
          style={s.dots}
          accessibilityRole="image"
          accessibilityLabel={`Step ${Math.min(idx + 1, 3)} of 3`}
        >
          {[0, 1, 2].map((i) => (
            <View key={i} style={[s.dot, i < idx && s.dotDone, i === idx && s.dotOn]} />
          ))}
        </View>
        {onboarding ? (
          <Pressable onPress={onExit} style={s.nav} accessibilityRole="button">
            <Text style={s.navT}>Skip for now</Text>
          </Pressable>
        ) : (
          <View style={s.nav} />
        )}
      </View>

      <View style={s.orb}>
        <Orb palette={P} size={step === 'result' ? 150 : 104} night />
      </View>

      <Animated.View style={[s.body, enter]} key={String(step)}>
        {step === 1 ? (
          <>
            <Text style={s.kicker}>
              {onboarding ? "Let's start with right now" : "What's on your mind?"}
            </Text>
            <Text style={s.q} accessibilityRole="header">
              {onboarding ? 'How are you feeling right now?' : 'How are you feeling?'}
            </Text>
            <View style={s.pills}>
              {MOODS.filter(
                (m) => DIRECT_MOODS.has(m.id) || situationsFor(m.id, undefined, now).length
              ).map((m) => (
                <Pill
                  key={m.id}
                  label={m.label}
                  testID={`mood-${m.id}`}
                  onPress={() => {
                    setMood(m.id)
                    setSituation(null)
                    setNeed(null)
                    setStep(DIRECT_MOODS.has(m.id) ? 'result' : 2)
                  }}
                />
              ))}
            </View>
          </>
        ) : null}

        {step === 2 ? (
          <>
            <Text style={s.kicker}>{MOODS.find((m) => m.id === mood)?.label}</Text>
            <Text style={s.q} accessibilityRole="header">
              What's behind it?
            </Text>
            <View style={s.pills}>
              {sits.map((x) => (
                <Pill
                  key={x.id}
                  label={x.label}
                  testID={`sit-${x.id}`}
                  onPress={() => {
                    setSituation(x.id)
                    setNeed(null)
                    setStep(needsFor(mood!, x.id, undefined, now).length ? 3 : 'result')
                  }}
                />
              ))}
            </View>
          </>
        ) : null}

        {step === 3 ? (
          <>
            <Text style={s.kicker}>{sits.find((x) => x.id === situation)?.label}</Text>
            <Text style={s.q} accessibilityRole="header">
              What would help most?
            </Text>
            <View style={s.pills}>
              {needs.map((n) => (
                <Pill
                  key={n.id}
                  label={n.label}
                  testID={`need-${n.id}`}
                  onPress={() => {
                    setNeed(n.id)
                    setStep('result')
                  }}
                />
              ))}
            </View>
          </>
        ) : null}

        {step === 'result' && result ? (
          <>
            <Text style={s.reflect}>{result.reflection}</Text>
            <Text style={s.cap}>For this · {fmtDuration(result.track.duration_sec)}</Text>
            <Text style={s.title} accessibilityRole="header">
              {result.track.title}
            </Text>
            <View style={{ marginTop: 22 }}>
              <BeginButton
                duration={fmtDuration(result.track.duration_sec)}
                onPress={() => play(result.track)}
                testID="mind-begin"
              />
            </View>
            {result.alts.length ? (
              <View style={s.alts}>
                <Text style={s.orTry}>or try</Text>
                {result.alts.map((a) => (
                  <Pressable
                    key={a.id}
                    onPress={() => play(a)}
                    style={s.altRow}
                    accessibilityRole="button"
                    accessibilityLabel={
                      canPlayReset(a.id, ent) ? a.title : `${a.title}, ${RESET_LOCK_LINE}`
                    }
                  >
                    <View style={{ flex: 1, paddingRight: 12 }}>
                      <Text style={s.altT}>{a.title}</Text>
                      {canPlayReset(a.id, ent) ? null : (
                        <Text style={s.altLock}>{RESET_LOCK_LINE}</Text>
                      )}
                    </View>
                    <View style={s.altRight}>
                      {canPlayReset(a.id, ent) ? null : <LockGlyph color={P.muted} />}
                      <Text style={s.altD}>{fmtDuration(a.duration_sec)}</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </>
        ) : null}
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: '100%' as unknown as number,
    paddingHorizontal: 24,
    paddingBottom: 32,
    overflow: 'hidden',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    marginTop: 6,
  },
  nav: { minWidth: 88, minHeight: 44, justifyContent: 'center' },
  navT: { color: P.muted, fontFamily: FONT.ui, fontSize: 14 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(225,236,226,.18)' },
  dotDone: { backgroundColor: 'rgba(225,236,226,.5)' },
  dotOn: { width: 22, backgroundColor: '#8FD1A8' },
  orb: { alignItems: 'center', justifyContent: 'center', height: 190, marginTop: 4 },
  body: { alignItems: 'center', maxWidth: 430, width: '100%', alignSelf: 'center' },
  kicker: {
    color: P.muted,
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  q: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -0.8,
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 26,
  },
  pills: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  reflect: {
    color: P.ink,
    opacity: 0.88,
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 18,
    lineHeight: 26,
    textAlign: 'center',
    paddingHorizontal: 8,
  },
  cap: {
    color: P.muted,
    fontFamily: FONT.uiBold,
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 18,
  },
  title: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 31,
    lineHeight: 37,
    letterSpacing: -0.7,
    textAlign: 'center',
    marginTop: 8,
  },
  alts: { width: '100%', marginTop: 24 },
  orTry: {
    color: P.muted,
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 6,
  },
  altRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 56,
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: P.line,
  },
  altT: { color: P.ink, fontFamily: FONT.display, fontSize: 16.5 },
  altLock: { color: P.muted, fontFamily: FONT.ui, fontSize: 14, marginTop: 2 },
  altRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  altD: { color: P.muted, fontFamily: FONT.ui, fontSize: 14 },
})
