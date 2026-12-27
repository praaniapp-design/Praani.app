import { Audio } from 'expo-av'
import type { StackScreenProps } from '@react-navigation/stack'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DeskMotion, deskGuideMeta, DESK_HERO_SIZE } from '../components/DeskMotion'
import { Orb } from '../components/Orb'
import { SoftPoseGuide } from '../components/SoftPoseGuide'
import { WalkCadence } from '../components/WalkCadence'
import { WebDiv } from '../components/WebDiv'
import { ERRORS } from '../content/copy'
import { pickCoachLine } from '../content/coach'
import { poseForSession } from '../content/poses'
import { ambientSourceFor, resolveAmbientPlaybackSource } from '../content/audio'
import { DEMO_BY_ID, KIND_LABEL, P1_POOL_IDS, playerFamily } from '../content/sessions'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { getMomentSessionState, useMomentSessionStore } from '../state/sessionStore'
import { BAND_DOT, bandFromDate, isTimeBand, resolvePalette } from '../theme/tokens'
import { fmtLeft } from '../utils/time'
import { parseTimeParam } from '../utils/timeQuery'
import { webStyle, webTextStyle } from '../utils/webStyle'
import type { MainStackParamList } from '../../types'
import { leaveToMainOrBack } from '../../utils/navigateToMain'
import { HomeStudioTheme } from '../../constants/night/HomeStudioTheme'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { completeSession } from '../../redux/yogaSlice'
import {
  markFirstCompletionDeferred,
  queueFirstCompletion,
} from '../../redux/membershipPromptSlice'

type Props = StackScreenProps<MainStackParamList, 'MomentSession'>

type Phase = 'ready' | 'running' | 'paused' | 'finishing'

const CREAM = '#EEF3EE'

export default function MomentSessionScreen({ navigation, route }: Props) {
  const dispatch = useAppDispatch()
  const rawId = route.params?.sessionId ?? ''
  const tParam = route.params?.t
  /** Empty / whitespace / non-P1_POOL → calm missing (Wave 4 reliability). */
  const sessionId = (rawId || '').trim()
  const inP1Pool = Boolean(sessionId) && (P1_POOL_IDS as readonly string[]).includes(sessionId)
  const session = inP1Pool ? DEMO_BY_ID[sessionId] : undefined
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  const soft = useMomentSessionStore((s) => s.softPalette)
  const setTimeOverride = useMomentSessionStore((s) => s.setTimeOverride)
  const timeOverride = useMomentSessionStore((s) => s.timeOverride)
  // Preview band via params.t — band may tint chrome; desk hero stays locked warm in DeskMotion
  useEffect(() => {
    const t = parseTimeParam(tParam)
    if (t && isTimeBand(t)) {
      setTimeOverride(t)
    }
  }, [tParam, setTimeOverride])
  const band = timeOverride ?? bandFromDate()
  const palette = useMemo(() => resolvePalette(band, soft), [band, soft])
  const markDot = useMomentSessionStore((s) => s.markDotDone)
  const record = useMomentSessionStore((s) => s.recordCompletion)
  const setHomeMode = useMomentSessionStore((s) => s.setHomeMode)
  const setLast = useMomentSessionStore((s) => s.setLastCompletedSessionId)
  const setSoft = useMomentSessionStore((s) => s.setSoftPalette)
  const appendSessionLog = useMomentSessionStore((s) => s.appendSessionLog)
  const coachOn = useMomentSessionStore((s) => s.coachLinesOn)
  const toggleFavorite = useMomentSessionStore((s) => s.toggleFavorite)
  const favorites = useMomentSessionStore((s) => s.favorites)
  const online = useMomentSessionStore((s) => s.isOnline)

  const [phase, setPhase] = useState<Phase>('ready')
  const [left, setLeft] = useState(session?.durationSec ?? 0)
  const [stepIdx, setStepIdx] = useState(0)
  const [inhale, setInhale] = useState(true)
  const [breathCount, setBreathCount] = useState(4)
  const [uiShow, setUiShow] = useState(false)
  const [bloomFull, setBloomFull] = useState(false)
  const [guideOut, setGuideOut] = useState(false)
  /** Ambient load fail → stay on captions (Wave 4 / CONTENT-FULL audioFail). */
  const [ambientFailed, setAmbientFailed] = useState(false)
  const [ambientRetry, setAmbientRetry] = useState(0)
  const started = useRef(false)
  const startAt = useRef(0)
  const pausedAt = useRef(0)
  const pausedAccum = useRef(0)
  const iv = useRef<ReturnType<typeof setInterval> | null>(null)
  const breathIv = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastStep = useRef(0)
  const ambientRef = useRef<Audio.Sound | null>(null)
  const ambientWanted = useRef(false)

  const clearTimers = useCallback(() => {
    if (iv.current) {
      clearInterval(iv.current)
    }
    iv.current = null
    if (breathIv.current) {
      clearTimeout(breathIv.current)
    }
    breathIv.current = null
  }, [])

  const stopAmbient = useCallback(async () => {
    ambientWanted.current = false
    const s = ambientRef.current
    ambientRef.current = null
    if (!s) {
      return
    }
    try {
      await s.stopAsync()
    } catch {
      /* ignore */
    }
    try {
      await s.unloadAsync()
    } catch {
      /* ignore */
    }
  }, [])

  const finishing = useRef(false)
  /** Soft-done micro-motion — session complete only (never Home). */
  const softDoneOpacity = useRef(new Animated.Value(0)).current
  const softDoneScale = useRef(new Animated.Value(0.96)).current
  const finish = useCallback(() => {
    // Double-finish / Skip+timer race — single path only (Wave 4).
    if (finishing.current || !session) {
      return
    }
    finishing.current = true
    clearTimers()
    void stopAmbient()
    setPhase('finishing')
    softDoneOpacity.setValue(0)
    softDoneScale.setValue(0.96)
    if (!reduced) {
      Animated.parallel([
        Animated.timing(softDoneOpacity, {
          toValue: 1,
          duration: 420,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(softDoneScale, {
          toValue: 1,
          friction: 8,
          tension: 80,
          useNativeDriver: true,
        }),
      ]).start()
    } else {
      softDoneOpacity.setValue(1)
      softDoneScale.setValue(1)
    }
    const dot = BAND_DOT[band]
    markDot(dot)
    record()
    setLast(session.id)
    appendSessionLog({
      id: session.id,
      kind: session.kind,
      completedAtISO: new Date().toISOString(),
      durationSec: session.durationSec,
      source: 'home',
    })
    // Studio progress + soft membership invite after first useful Moment.
    const durationMinutes = Math.max(1, Math.round(session.durationSec / 60))
    const modality =
      session.kind === 'walk'
        ? 'walk'
        : session.kind === 'breathe' || session.kind === 'focus'
        ? 'breathe'
        : session.kind === 'clear_head'
        ? 'meditate'
        : 'yoga'
    dispatch(
      completeSession({
        courseId: session.id,
        completedAt: new Date().toISOString(),
        durationMinutes,
        uniquePoseSlugs: 0,
        modality,
      })
    )
    // Soft done stays here — never auto-open membership (subscription-fit Phase 1).
    setSoft(false)
    setHomeMode('done')
  }, [
    appendSessionLog,
    band,
    clearTimers,
    dispatch,
    markDot,
    record,
    reduced,
    session,
    setHomeMode,
    setLast,
    setSoft,
    softDoneOpacity,
    softDoneScale,
    stopAmbient,
  ])

  const tick = useCallback(() => {
    if (!session) {
      return
    }
    const elapsed = (Date.now() - startAt.current - pausedAccum.current) / 1000
    const rem = Math.max(0, session.durationSec - elapsed)
    setLeft(rem)
    const per = session.durationSec / Math.max(1, session.steps.length)
    const idx = Math.min(session.steps.length - 1, Math.floor(elapsed / per))
    if (idx !== lastStep.current) {
      lastStep.current = idx
      setGuideOut(true)
      setTimeout(
        () => {
          setStepIdx(idx)
          setGuideOut(false)
        },
        reduced ? 80 : 280
      )
    }
    if (rem <= 0) {
      finish()
    }
  }, [finish, reduced, session])

  const startBreathCycle = useCallback(
    (nextInhale: boolean) => {
      if (reduced) {
        setInhale(nextInhale)
        setBreathCount(nextInhale ? 4 : 6)
        breathIv.current = setTimeout(() => startBreathCycle(!nextInhale), nextInhale ? 4000 : 6000)
        return
      }
      setInhale(nextInhale)
      const dur = nextInhale ? 4 : 6
      setBreathCount(dur)
      let n = dur
      const step = () => {
        n -= 1
        setBreathCount(Math.max(1, n))
        if (n > 0) {
          breathIv.current = setTimeout(step, 1000)
        } else {
          breathIv.current = setTimeout(() => startBreathCycle(!nextInhale), 50)
        }
      }
      breathIv.current = setTimeout(step, 1000)
    },
    [reduced]
  )

  const begin = useCallback(() => {
    if (!session || started.current) {
      return
    }
    started.current = true
    startAt.current = Date.now()
    pausedAccum.current = 0
    setPhase('running')
    setLeft(session.durationSec)
    iv.current = setInterval(tick, 200)
    const listen = session.id === 'listen-kit-soft' || Boolean(session.kitTied)
    if (playerFamily(session.kind) === 'breathe' && !listen) {
      startBreathCycle(true)
    }
    // Soft Listening (kitTied): kick ambient after user-visible start (web autoplay).
    if (listen) {
      const amb = ambientRef.current
      if (amb) {
        void amb.playAsync().catch(() => {
          setAmbientFailed(true)
        })
      }
    }
  }, [session, startBreathCycle, tick])

  useEffect(() => {
    const t1 = setTimeout(() => setBloomFull(true), 40)
    const t2 = setTimeout(() => setUiShow(true), reduced ? 200 : 700)
    const t3 = setTimeout(begin, reduced ? 500 : 1500)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimers()
    }
  }, [begin, clearTimers, reduced])

  // Soft Listening ambient — captions remain if load fails (Wave 4).
  useEffect(() => {
    if (!session) {
      return
    }
    const wantsAudio =
      Boolean(session.audioSrc) || session.id === 'listen-kit-soft' || Boolean(session.kitTied)
    const hasBundled = Boolean(
      ambientSourceFor(session.id, session.audioSrc) ||
        (wantsAudio && ambientSourceFor('listen-kit-soft'))
    )
    if (!wantsAudio && !hasBundled) {
      return
    }
    if (!hasBundled) {
      if (wantsAudio) {
        setAmbientFailed(true)
      }
      return
    }

    let cancelled = false
    ambientWanted.current = true
    setAmbientFailed(false)
    ;(async () => {
      try {
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          allowsRecordingIOS: false,
          staysActiveInBackground: false,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        })
        const resolved =
          (await resolveAmbientPlaybackSource(session.id, session.audioSrc)) ??
          (wantsAudio ? await resolveAmbientPlaybackSource('listen-kit-soft') : null)
        if (!resolved) {
          if (!cancelled && wantsAudio) {
            setAmbientFailed(true)
          }
          return
        }
        const { sound } = await Audio.Sound.createAsync(resolved, {
          shouldPlay: !finishing.current,
          isLooping: true,
          volume: 0.42,
        })
        if (cancelled || !ambientWanted.current || finishing.current) {
          try {
            await sound.unloadAsync()
          } catch {
            /* ignore */
          }
          return
        }
        ambientRef.current = sound
        setAmbientFailed(false)
      } catch {
        // Captions-only fallback — never crash / never upsell
        ambientRef.current = null
        if (!cancelled) {
          setAmbientFailed(true)
        }
      }
    })()

    return () => {
      cancelled = true
      void stopAmbient()
    }
  }, [session, stopAmbient, ambientRetry])

  // Web: Close / hard navigate / tab hide must not leave ghost ambient
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return
    }
    const halt = () => {
      void stopAmbient()
    }
    window.addEventListener('pagehide', halt)
    window.addEventListener('beforeunload', halt)
    return () => {
      window.removeEventListener('pagehide', halt)
      window.removeEventListener('beforeunload', halt)
    }
  }, [stopAmbient])

  const pause = () => {
    if (phase !== 'running' || finishing.current) {
      return
    }
    pausedAt.current = Date.now()
    clearTimers()
    setPhase('paused')
    const amb = ambientRef.current
    if (amb) {
      void amb.pauseAsync().catch(() => undefined)
    }
  }

  const resume = () => {
    if (phase !== 'paused' || !session || finishing.current) {
      return
    }
    pausedAccum.current += Date.now() - pausedAt.current
    setPhase('running')
    iv.current = setInterval(tick, 200)
    if (
      playerFamily(session.kind) === 'breathe' &&
      session.id !== 'listen-kit-soft' &&
      !session.kitTied
    ) {
      startBreathCycle(inhale)
    }
    const amb = ambientRef.current
    if (amb) {
      void amb.playAsync().catch(() => undefined)
    }
  }

  /** Close always stops ambient — no ghost bed after leave (Wave 4 / QA S4.0a). */
  const hubHome = useCallback(() => {
    const hub = getMomentSessionState().hubReturnTo
    if (hub) {
      getMomentSessionState().setHubReturnTo(null)
    }
    leaveToMainOrBack(navigation)
  }, [navigation])

  const exit = () => {
    finishing.current = true // block late finish/timer after Close
    clearTimers()
    void stopAmbient()
    started.current = false
    hubHome()
  }

  /** Soft done → Home, then membership invite (after ≥1 complete). */
  const softDoneContinue = useCallback(() => {
    if (!session) {
      return
    }
    dispatch(queueFirstCompletion({ label: session.title }))
    hubHome()
  }, [dispatch, session, hubHome])

  /** Soft done secondary — another Moment, defer invite until Home return. */
  const softDoneAnother = useCallback(() => {
    if (!session) {
      return
    }
    dispatch(markFirstCompletionDeferred({ label: session.title }))
    navigation.navigate('MomentHome')
  }, [dispatch, navigation, session])

  const retryAmbient = () => {
    if (finishing.current) {
      return
    }
    void stopAmbient().then(() => {
      setAmbientFailed(false)
      setAmbientRetry((n) => n + 1)
    })
  }

  const cssVars = useMemo(
    () =>
      webStyle({
        '--c1': palette.c1,
        '--c2': palette.c2,
        '--c3': palette.c3,
        '--deep': palette.deep,
        '--deep2': palette.deep2,
        '--glow': palette.glow,
      }),
    [palette]
  )

  if (!session) {
    return (
      <View style={[styles.root, { backgroundColor: palette.bg1 }]}>
        <View style={styles.center}>
          <Text style={[styles.missing, { color: palette.ink }]}>{ERRORS.quiet}</Text>
          <Text style={[styles.missingSub, { color: palette.muted }]}>{ERRORS.missingSession}</Text>
          <Text style={[styles.missingSub, { color: palette.muted, marginTop: 6 }]}>
            {ERRORS.quietSub}
          </Text>
          <Pressable
            onPress={hubHome}
            style={styles.exitBtn}
            accessibilityRole="button"
            accessibilityLabel={ERRORS.backHome}
          >
            <Text style={[styles.exitText, { color: palette.ink }]}>{ERRORS.backHome}</Text>
          </Pressable>
        </View>
      </View>
    )
  }

  const family = playerFamily(session.kind)
  // Kit-tied Soft Listening — listen chrome, not breathe inhale labels.
  const isListen = session.id === 'listen-kit-soft' || Boolean(session.kitTied)
  const displayLabel = isListen ? 'Listen' : KIND_LABEL[session.kind]
  const isBreathe = family === 'breathe' // includes Soft Listening (orb pulse)
  const isMove = family === 'move'
  const poseSrc = isMove ? poseForSession(session.id) : null
  const coachLine = coachOn
    ? pickCoachLine({
        kind: session.kind,
        band,
        sessionId: session.id,
        salt: session.id.length * 17,
      })
    : ''
  // Never blank the player: step → cue → focus → phase fallback (S0 missing-cue).
  const guideRaw = session.steps[stepIdx] ?? session.steps[0] ?? session.cue ?? session.focus ?? ''
  const guide = String(guideRaw).trim()
  const progress = session.durationSec > 0 ? 1 - left / session.durationSec : 0
  const stepMeta = `${stepIdx + 1} of ${Math.max(1, session.steps.length)}`
  /** Desk-family (move + clear_head): premium motion, not breathe orb. Pose pics gated P1. */
  const isDeskFamily = family === 'move' || family === 'clear_head'
  const deskMeta = isDeskFamily
    ? deskGuideMeta(session.id, stepIdx, session.steps.length)
    : { phase: 'Soften', zone: 'settle' as const }
  const deskPhaseLabel =
    phase === 'finishing'
      ? 'Well done'
      : phase === 'ready'
      ? 'Get comfortable'
      : phase === 'paused'
      ? 'Paused'
      : deskMeta.phase

  // Breathe: inhale/exhale. Listen: soft listen cue — never “Breathe in”.
  const phaseLabel =
    phase === 'finishing'
      ? 'Well done'
      : phase === 'ready'
      ? 'Get comfortable'
      : phase === 'paused'
      ? 'Paused'
      : isListen
      ? 'Soft listen'
      : inhale
      ? 'Breathe in'
      : 'Breathe out'

  // Moment gold: inhale 1 / exhale 0.58; ready/paused ~0.75; listen = soft static mid
  const breathRunning = isBreathe && !isListen && phase === 'running' && !reduced
  const orbScale = !isBreathe
    ? 1
    : isListen || reduced || phase === 'finishing'
    ? 0.78
    : breathRunning
    ? inhale
      ? 1.0
      : 0.58
    : 0.75 // ready | paused
  const orbOpacity = !isBreathe
    ? 1
    : isListen || reduced || phase === 'finishing'
    ? 0.82
    : breathRunning
    ? inhale
      ? 1
      : 0.7
    : 0.75
  const breathMs = inhale ? 4000 : 6000
  const breathEase = inhale ? 'cubic-bezier(.42,0,.38,1)' : 'cubic-bezier(.45,0,.4,1)'

  return (
    <View style={[styles.root, { backgroundColor: palette.deep2 }, cssVars]}>
      <WebDiv
        className={Platform.OS === 'web' ? 'praani-bloom' : undefined}
        style={webStyle({
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor:
            Platform.OS !== 'web' ? (bloomFull ? palette.deep2 : palette.c3) : undefined,
          opacity: bloomFull ? 1 : 0.85,
          transition: reduced ? 'opacity .4s linear' : 'opacity 1s cubic-bezier(.65,0,.35,1)',
          backgroundImage:
            Platform.OS === 'web'
              ? `radial-gradient(circle at 50% 42%, ${palette.c3} 0%, ${palette.deep} 22%, ${palette.deep} 42%, ${palette.deep2} 72%, ${palette.deep2} 100%)`
              : undefined,
        })}
      />

      {/* Session grain — Moment atmosphere on dark bloom */}
      {Platform.OS === 'web' ? (
        <WebDiv
          className="praani-session-grain"
          style={webStyle({
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: 0.42,
            zIndex: 1,
          })}
        />
      ) : null}

      <View
        style={[
          styles.ui,
          webStyle({
            paddingTop: insets.top + 10,
            paddingBottom: Math.max(insets.bottom, 24) + 48,
            opacity: uiShow ? 1 : 0,
            transition: 'opacity .7s cubic-bezier(.65,0,.35,1)',
            zIndex: 2,
          }),
        ]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={phase === 'finishing' ? softDoneContinue : exit}
            style={styles.xBtn}
            accessibilityRole="button"
            accessibilityLabel={
              phase === 'finishing' ? HomeStudioTheme.copy.softDoneContinue : 'Close session'
            }
          >
            <Text style={styles.xTxt}>✕</Text>
          </Pressable>
          <View style={{ alignItems: 'center', maxWidth: 220 }}>
            <Text style={styles.kicker}>
              {displayLabel} · {session.durationLabel}
            </Text>
            {phase === 'ready' ? (
              <Text style={styles.coachReady} numberOfLines={2}>
                {HomeStudioTheme.copy.inFlowCue}
              </Text>
            ) : phase === 'running' && coachLine ? (
              <Text style={styles.coachReady} numberOfLines={2}>
                {coachLine}
              </Text>
            ) : null}
          </View>
          <Pressable
            onPress={phase === 'paused' ? resume : pause}
            style={styles.xBtn}
            accessibilityRole="button"
            accessibilityLabel={phase === 'paused' ? 'Resume' : 'Pause'}
          >
            <Text style={styles.xTxt}>{phase === 'paused' ? '▶' : 'Ⅱ'}</Text>
          </Pressable>
        </View>

        <View style={styles.stage}>
          {isBreathe ? (
            <>
              <BreathOrbWrap
                scale={orbScale}
                opacity={orbOpacity}
                durationMs={breathMs}
                ease={breathEase}
                animate={breathRunning}
                reduced={reduced}
              >
                <Orb palette={palette} size={300} night={band === 'night'} session />
              </BreathOrbWrap>
              {/* Focus: phase for breathe; Soft listen for listen mode — never blank */}
              <Text style={styles.phase}>{phaseLabel || 'Settle in'}</Text>
              {/* Breath count (non-listen) — QA K1.2 count or clear cue */}
              {!isListen && phase === 'running' ? (
                <Text style={styles.phaseSub} accessibilityLabel={`Breath count ${breathCount}`}>
                  {breathCount}
                </Text>
              ) : null}
              {/* Guide — Soft Listening + Wind Down / Settle In captions; FAIL if timer with no cue */}
              {guide ? (
                <Text
                  style={[
                    styles.guide,
                    isListen ? styles.listenGuide : styles.breatheGuide,
                    webTextStyle({
                      opacity: guideOut ? 0 : isListen ? 1 : 0.9,
                      transform: guideOut ? 'translateY(6px)' : 'none',
                      transition:
                        'opacity .55s cubic-bezier(.65,0,.35,1), transform .55s cubic-bezier(.65,0,.35,1)',
                    }),
                  ]}
                >
                  {guide}
                </Text>
              ) : null}
              {/* One calm meta line (Moment-mock quiet) */}
              <Text
                style={styles.calmMeta}
                accessibilityLabel={`Step ${stepIdx + 1} of ${Math.max(1, session.steps.length)}`}
              >
                {stepMeta}
              </Text>
            </>
          ) : family === 'clear_head' ? (
            <>
              {/* Cue > phase > time — DeskMotion replaces ClearField timer feel for P1 */}
              <View style={styles.moveTitleBlock}>
                <Text style={styles.moveKicker}>{session.focus}</Text>
              </View>
              <View style={styles.ringWrap}>
                <DeskMotion
                  palette={palette}
                  phase={deskPhaseLabel}
                  progress={progress}
                  stepIdx={stepIdx}
                  zone={deskMeta.zone}
                  active={phase === 'running'}
                  size={DESK_HERO_SIZE}
                />
              </View>
              <Text style={styles.deskPhase} numberOfLines={2}>
                {deskPhaseLabel}
              </Text>
              <Text
                style={[
                  styles.guide,
                  styles.deskGuide,
                  webTextStyle({
                    opacity: guideOut ? 0 : 0.94,
                    transform: guideOut ? 'translateY(6px)' : 'none',
                    transition:
                      'opacity .55s cubic-bezier(.65,0,.35,1), transform .55s cubic-bezier(.65,0,.35,1)',
                  }),
                ]}
              >
                {guide}
              </Text>
              <Text
                style={styles.calmMeta}
                accessibilityLabel={`Step ${stepIdx + 1} of ${Math.max(1, session.steps.length)}`}
              >
                {stepMeta}
              </Text>
            </>
          ) : (
            <>
              {/* Desk/walk: quiet focus only — on-screen cue is the core asset (P1 CEO lock) */}
              <View style={styles.moveTitleBlock}>
                <Text style={styles.moveKicker}>{session.focus}</Text>
                {family === 'walk' ? (
                  <>
                    <Text style={styles.moveTitle}>{session.title}</Text>
                    {session.cue ? <Text style={styles.moveCue}>{session.cue}</Text> : null}
                  </>
                ) : null}
              </View>

              <View style={styles.ringWrap}>
                {family === 'walk' ? (
                  <>
                    {/* Quiet variant of desk volumetric field — same system, softer */}
                    <DeskMotion
                      palette={palette}
                      phase={
                        phase === 'finishing'
                          ? 'Well done'
                          : phase === 'ready'
                          ? 'Stand easy'
                          : phase === 'paused'
                          ? 'Paused'
                          : progress < 0.1
                          ? 'Stand'
                          : progress < 0.45
                          ? 'Easy pace'
                          : progress < 0.7
                          ? 'Halfway'
                          : 'Arrive'
                      }
                      progress={progress}
                      stepIdx={stepIdx}
                      zone="settle"
                      active={phase === 'running'}
                      intensity="quiet"
                      size={DESK_HERO_SIZE}
                    />
                    {/* P1: pose images gated off */}
                    {poseSrc ? <SoftPoseGuide source={poseSrc} size={252} opacity={0.72} /> : null}
                  </>
                ) : (
                  <DeskMotion
                    palette={palette}
                    phase={deskPhaseLabel}
                    progress={progress}
                    stepIdx={stepIdx}
                    zone={deskMeta.zone}
                    active={phase === 'running'}
                    size={DESK_HERO_SIZE}
                  />
                )}
              </View>

              {/* Phase off the mass — stack like breathe: object → phase italic → guide */}
              <Text style={styles.deskPhase} numberOfLines={2}>
                {family === 'walk'
                  ? phase === 'finishing'
                    ? 'Well done'
                    : phase === 'ready'
                    ? 'Stand easy'
                    : phase === 'paused'
                    ? 'Paused'
                    : progress < 0.1
                    ? 'Stand'
                    : progress < 0.45
                    ? 'Easy pace'
                    : progress < 0.7
                    ? 'Halfway'
                    : 'Arrive'
                  : deskPhaseLabel}
              </Text>

              {family === 'walk' ? (
                <WalkCadence active={phase === 'running'} progress={progress} />
              ) : null}

              {/* Guide primary — typography: object → phase → guide */}
              <Text
                style={[
                  styles.guide,
                  family !== 'walk' ? styles.deskGuide : null,
                  webTextStyle({
                    opacity: guideOut ? 0 : family === 'walk' ? 0.9 : 0.94,
                    transform: guideOut ? 'translateY(6px)' : 'none',
                    transition:
                      'opacity .55s cubic-bezier(.65,0,.35,1), transform .55s cubic-bezier(.65,0,.35,1)',
                  }),
                ]}
              >
                {guide}
              </Text>
              {family !== 'walk' ? (
                <Text
                  style={styles.calmMeta}
                  accessibilityLabel={`Step ${stepIdx + 1} of ${Math.max(1, session.steps.length)}`}
                >
                  {stepMeta}
                </Text>
              ) : null}
            </>
          )}
        </View>

        <View style={styles.bottom}>
          {!online ? (
            <Text style={styles.offlineNote}>Offline — continuing with text steps</Text>
          ) : null}
          {ambientFailed ? (
            <View style={styles.audioFailBlock} accessibilityLiveRegion="polite">
              <Text style={styles.offlineNote}>{ERRORS.audioFail}</Text>
              <Text style={styles.audioFailSub}>{ERRORS.audioFailSub}</Text>
              <View style={styles.audioFailActions}>
                <Pressable
                  onPress={retryAmbient}
                  style={styles.audioFailBtn}
                  accessibilityRole="button"
                  accessibilityLabel={ERRORS.tryAgain}
                >
                  <Text style={styles.actionText}>{ERRORS.tryAgain}</Text>
                </Pressable>
                <Pressable
                  onPress={exit}
                  style={[styles.audioFailBtn, styles.actionBtnQuiet]}
                  accessibilityRole="button"
                  accessibilityLabel={ERRORS.exit}
                >
                  <Text style={[styles.actionText, styles.actionTextQuiet]}>{ERRORS.exit}</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
          {/* Time row — desk/move: below guide (not over pose); breathe/listen/clear share same chrome */}
          {family === 'walk' ? (
            <Text style={styles.metaHint}>Timer-led · easy pace · {fmtLeft(left)}</Text>
          ) : (
            <Text style={styles.count}>{fmtLeft(left)} left</Text>
          )}
          <View style={styles.actionsRow}>
            <Pressable
              onPress={finish}
              disabled={phase === 'finishing' || finishing.current}
              style={[
                styles.actionBtn,
                (phase === 'finishing' || finishing.current) && styles.actionDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Skip to end"
              accessibilityState={{ disabled: phase === 'finishing' }}
            >
              <Text style={styles.actionText}>Skip</Text>
            </Pressable>
            <Pressable
              onPress={() => toggleFavorite(session.id)}
              disabled={phase === 'finishing'}
              style={[
                styles.actionBtn,
                styles.actionBtnQuiet,
                phase === 'finishing' && styles.actionDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel={favorites.includes(session.id) ? 'Remove saved' : 'Save'}
            >
              <Text style={[styles.actionText, styles.actionTextQuiet]}>
                {favorites.includes(session.id) ? 'Saved' : 'Save'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {phase === 'finishing' ? (
        <Animated.View
          style={[
            styles.softDone,
            {
              opacity: softDoneOpacity,
              transform: [{ scale: softDoneScale }],
            },
          ]}
          accessibilityRole="summary"
          accessibilityLabel={HomeStudioTheme.copy.softDoneTitle}
        >
          <View style={styles.softDoneMark} accessibilityElementsHidden>
            <Text style={styles.softDoneMarkText}>✓</Text>
          </View>
          <Text style={styles.softDoneTitle}>{HomeStudioTheme.copy.softDoneTitle}</Text>
          <Text style={styles.softDoneSub} numberOfLines={2}>
            {session?.done ?? HomeStudioTheme.copy.softDoneTitle}
          </Text>
          <Text style={styles.softDoneWhisper} numberOfLines={2}>
            {HomeStudioTheme.copy.softDoneWhisper}
          </Text>
          <Pressable
            onPress={softDoneContinue}
            style={styles.softDonePrimary}
            accessibilityRole="button"
            accessibilityLabel={HomeStudioTheme.copy.softDoneContinue}
          >
            <Text style={styles.softDonePrimaryText}>{HomeStudioTheme.copy.softDoneContinue}</Text>
          </Pressable>
          <Pressable
            onPress={softDoneAnother}
            style={styles.softDoneSecondary}
            accessibilityRole="button"
            accessibilityLabel={HomeStudioTheme.copy.softDoneAnother}
          >
            <Text style={styles.softDoneSecondaryText}>{HomeStudioTheme.copy.softDoneAnother}</Text>
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  )
}

/** Guided breathe pulse — web CSS transition; native Animated. Matches Moment breathe(). */
function BreathOrbWrap({
  scale,
  opacity,
  durationMs,
  ease,
  animate,
  reduced,
  children,
}: {
  scale: number
  opacity: number
  durationMs: number
  ease: string
  animate: boolean
  reduced: boolean
  children: React.ReactNode
}) {
  const anim = useRef(new Animated.Value(scale)).current
  const opac = useRef(new Animated.Value(opacity)).current

  useEffect(() => {
    if (Platform.OS === 'web') {
      return
    }
    if (reduced || !animate) {
      anim.setValue(scale)
      opac.setValue(opacity)
      return
    }
    const easing =
      durationMs === 4000 ? Easing.bezier(0.42, 0, 0.38, 1) : Easing.bezier(0.45, 0, 0.4, 1)
    Animated.parallel([
      Animated.timing(anim, {
        toValue: scale,
        duration: durationMs,
        easing,
        useNativeDriver: true,
      }),
      Animated.timing(opac, {
        toValue: opacity,
        duration: durationMs,
        easing,
        useNativeDriver: true,
      }),
    ]).start()
  }, [anim, opac, scale, opacity, durationMs, animate, reduced])

  if (Platform.OS === 'web') {
    return (
      <View
        style={webStyle({
          transform: `scale(${scale})`,
          opacity,
          transition: reduced
            ? undefined
            : `transform ${durationMs}ms ${ease}, opacity ${durationMs}ms ${ease}`,
        })}
      >
        {children}
      </View>
    )
  }

  return (
    <Animated.View style={{ transform: [{ scale: anim }], opacity: opac }}>
      {children}
    </Animated.View>
  )
}

export function RingSvg({ progress }: { progress: number }) {
  const r = 118
  const c = 2 * Math.PI * r
  const offset = c * (1 - Math.min(1, Math.max(0, progress)))
  if (Platform.OS !== 'web') {
    return null
  }
  const React = require('react') as typeof import('react')
  return React.createElement(
    'svg',
    {
      viewBox: '0 0 252 252',
      width: 252,
      height: 252,
      style: { position: 'absolute', inset: 0, transform: 'rotate(-90deg)', overflow: 'visible' },
    },
    React.createElement('circle', {
      cx: 126,
      cy: 126,
      r,
      fill: 'none',
      stroke: 'rgba(255,248,239,.16)',
      strokeWidth: 4.5,
    }),
    React.createElement('circle', {
      cx: 126,
      cy: 126,
      r,
      fill: 'none',
      stroke: CREAM,
      strokeWidth: 4.5,
      strokeLinecap: 'round',
      strokeDasharray: `${c}`,
      strokeDashoffset: `${offset}`,
      style: {
        transition: 'stroke-dashoffset .3s linear',
        filter: 'drop-shadow(0 0 10px rgba(255,248,239,.35))',
      },
    })
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, width: '100%' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  missing: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 26,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  missingSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    paddingHorizontal: 12,
  },
  exitBtn: { minHeight: 44, padding: 12, marginTop: 18 },
  exitText: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  ui: { flex: 1, paddingHorizontal: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  xBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,248,239,.12)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,248,239,.28)',
  },
  xTxt: { color: CREAM, fontSize: 16, fontFamily: 'Inter_500Medium' },
  coachReady: {
    marginTop: 6,
    color: CREAM,
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 14,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 16,
  },
  kicker: {
    color: CREAM,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    opacity: 0.72,
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -20,
    paddingVertical: 4,
  },
  phase: {
    marginTop: 18,
    fontFamily: 'Fraunces_400Regular',
    fontSize: 31,
    letterSpacing: -0.4,
    color: CREAM,
    textAlign: 'center',
  },
  phaseSub: {
    marginTop: 10,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    letterSpacing: 0.6,
    color: CREAM,
    opacity: 0.55,
    minHeight: 20,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  calmMeta: {
    marginTop: 12,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    letterSpacing: 0.6,
    color: CREAM,
    opacity: 0.48,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  listenGuide: {
    marginTop: 18,
    marginBottom: 0,
    minHeight: 64,
    maxWidth: 340,
    fontSize: 17,
    lineHeight: 26,
    opacity: 0.96,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 0.1,
  },
  /** Settle In / Wind Down — quieter step caption under phase (on-screen guide) */
  breatheGuide: {
    marginTop: 10,
    marginBottom: 0,
    minHeight: 36,
    maxWidth: 300,
    fontSize: 14.5,
    lineHeight: 21,
    opacity: 0.82,
  },
  stepChip: {
    marginTop: 10,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  stepChipText: {
    fontFamily: 'Inter_500Medium',
    fontWeight: '500',
    fontSize: 14,
    letterSpacing: 0.8,
    color: CREAM,
    opacity: 0.5,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  moveTitleBlock: {
    alignItems: 'center',
    marginBottom: 18,
    paddingHorizontal: 16,
  },
  moveSub: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.9,
    textTransform: 'uppercase',
    color: CREAM,
    opacity: 0.58,
    marginBottom: 8,
  },
  moveKicker: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.9,
    textTransform: 'uppercase',
    color: CREAM,
    opacity: 0.58,
    marginBottom: 8,
  },
  moveTitle: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 31,
    letterSpacing: -0.45,
    color: CREAM,
    textAlign: 'center',
    lineHeight: 37,
  },
  moveCue: {
    marginTop: 8,
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 14,
    lineHeight: 20,
    color: CREAM,
    opacity: 0.55,
    textAlign: 'center',
  },
  ringWrap: {
    width: DESK_HERO_SIZE,
    height: DESK_HERO_SIZE + 28,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  ringSvg: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringNative: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 126,
    borderWidth: 4,
  },
  ringNativeFill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 126,
    borderWidth: 4,
  },
  ringTime: {
    position: 'absolute',
    fontFamily: 'Fraunces_400Regular',
    fontWeight: '300',
    fontSize: 52,
    letterSpacing: -1.2,
    color: CREAM,
  },
  ringPhase: {
    position: 'absolute',
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
    color: CREAM,
    opacity: 0.92,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  guide: {
    marginTop: 28,
    paddingHorizontal: 28,
    fontFamily: 'Inter_400Regular',
    fontSize: 16.5,
    lineHeight: 25,
    letterSpacing: 0.12,
    color: CREAM,
    textAlign: 'center',
    minHeight: 54,
    maxWidth: 340,
  },
  bottom: {
    alignItems: 'center',
    gap: 12,
    width: '100%',
    paddingHorizontal: 8,
  },
  offlineNote: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: CREAM,
    opacity: 0.55,
    marginBottom: 2,
    textAlign: 'center',
  },
  audioFailBlock: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
    maxWidth: 320,
  },
  audioFailSub: {
    fontFamily: 'Inter_400Regular',
    fontSize: 14,
    color: CREAM,
    opacity: 0.5,
    textAlign: 'center',
    lineHeight: 17,
  },
  audioFailActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  audioFailBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255,248,239,.10)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,248,239,.26)',
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionDisabled: { opacity: 0.4 },
  count: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    letterSpacing: 0.35,
    color: CREAM,
    opacity: 0.42,
    fontVariant: ['tabular-nums'],
  },
  /** Phase off mass — Fraunces italic cream, opacity ~0.96 */
  deskPhase: {
    marginTop: 10,
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
    color: CREAM,
    opacity: 0.96,
    textAlign: 'center',
    paddingHorizontal: 24,
    maxWidth: 240,
  },
  /** Desk-family on-screen cue — below phase (breathe stack parity) */
  deskGuide: {
    marginTop: 12,
    marginBottom: 0,
    minHeight: 58,
    maxWidth: 340,
    fontSize: 17.5,
    lineHeight: 26,
    letterSpacing: 0.1,
    opacity: 0.94,
  },
  metaHint: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    letterSpacing: 0.3,
    color: CREAM,
    opacity: 0.48,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 340,
    marginTop: 4,
    marginBottom: 8,
  },
  actionBtn: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255,248,239,.10)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,248,239,.26)',
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnQuiet: {
    backgroundColor: 'rgba(255,248,239,.06)',
    borderColor: 'rgba(255,248,239,.18)',
  },
  actionText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    letterSpacing: 0.2,
    color: CREAM,
    opacity: 0.92,
    textAlign: 'center',
  },
  actionTextQuiet: {
    opacity: 0.62,
  },
  softDone: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,10,8,0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    zIndex: 20,
    gap: 12,
  },
  softDoneMark: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,248,239,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,248,239,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  softDoneMarkText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 20,
    color: '#EEF3EE',
  },
  softDoneTitle: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
    color: '#EEF3EE',
    textAlign: 'center',
    marginBottom: 2,
  },
  softDoneSub: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    lineHeight: 22,
    color: 'rgba(255,248,239,0.78)',
    textAlign: 'center',
    maxWidth: 300,
    marginBottom: 4,
  },
  softDoneWhisper: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 18,
    color: 'rgba(255,248,239,0.55)',
    textAlign: 'center',
    maxWidth: 280,
    marginBottom: 8,
  },
  softDonePrimary: {
    marginTop: 8,
    minHeight: 48,
    minWidth: 200,
    paddingHorizontal: 28,
    borderRadius: 999,
    backgroundColor: '#14231D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  softDonePrimaryText: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16,
    color: '#EEF3EE',
    letterSpacing: -0.1,
  },
  softDoneSecondary: {
    minHeight: 44,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  softDoneSecondaryText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 15,
    color: 'rgba(255,248,239,0.88)',
    textDecorationLine: 'underline',
  },
})
