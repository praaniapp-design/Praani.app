/**
 * Voice-guided yoga session: overview -> player -> completion. Theme A (Evergreen Night), ds components.
 * Docs: docs/YOGA-EXPERIENCE-PLAN-2026-10-15.md section 4. Clock, cues, chime, bed and haptics live in
 * hooks/useVoiceSessionRun.ts; this file is presentation only.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useDispatch } from 'react-redux'
import type { MainStackParamList } from '../types'
import Theme from '../constants/theme'
import { Atmosphere, Button, PressScale, Sheet, Text, prefersReducedMotion } from '../components/ds'
import { Icon } from '../components/ui/Icon'
import { SessionCompleteStudio } from '../components/premium/SessionCompleteStudio'
import { VoiceMixRow } from '../components/voice/VoiceMixRow'
import { VoiceStepArt } from '../components/yoga/VoiceStepArt'
import { PoseStage, sessionHasRig } from '../components/yoga/PoseStage'
import { POSE_RIG_ENABLED } from '../components/yoga/poseRig/flag'
import {
  voiceAccessId,
  formatSessionLength,
  getVoiceSession,
  VOICE_SAFETY_LINE,
  type VoiceSession,
} from '../data/yoga/voice/voiceSessions'
import { hasClip } from '../services/voice/voicePlayer'
import { useVoiceMix } from '../hooks/useVoiceMix'
import { useVoiceSessionRun } from '../hooks/useVoiceSessionRun'
import { useContentAccess } from '../hooks/useContentAccess'
import { completeSession } from '../redux/yogaSlice'
import { useAppSelector } from '../hooks/useAppSelector'
import { leaveToMainOrBack } from '../utils/navigateToMain'
import type { AppDispatch } from '../redux/store'

const C = Theme.color
const native = Platform.OS !== 'web'
const RING = 292

const mmss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`

function useRise(key: string | number) {
  const v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    v.setValue(prefersReducedMotion() ? 1 : 0)
    if (prefersReducedMotion()) return
    Animated.timing(v, {
      toValue: 1,
      duration: 360,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: native,
    }).start()
  }, [key, v])
  return {
    opacity: v,
    transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }],
  }
}

/** Slow breathing ring: 4 s expand, 6 s settle. Static when reduce-motion is on or the session is paused. */
function BreathRing({
  running,
  progress,
  children,
}: {
  running: boolean
  progress: number
  children: React.ReactNode
}) {
  const breath = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!running || prefersReducedMotion()) {
      breath.stopAnimation()
      return
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 4000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: native,
        }),
      ])
    )
    loop.start()
    return () => loop.stop()
  }, [running, breath])
  const r = (RING - 14) / 2
  const circ = 2 * Math.PI * r
  return (
    <View
      style={{
        width: RING + 24,
        height: RING + 24,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          s.halo,
          {
            transform: [
              { scale: breath.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) },
            ],
            opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] }),
          },
        ]}
      />
      <Svg
        width={RING}
        height={RING}
        style={StyleSheet.absoluteFill as object}
        viewBox={`0 0 ${RING} ${RING}`}
      >
        <Circle cx={RING / 2} cy={RING / 2} r={r} stroke={C.hairline} strokeWidth={3} fill="none" />
        <Circle
          cx={RING / 2}
          cy={RING / 2}
          r={r}
          stroke={C.accent}
          strokeWidth={3}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - Math.min(1, Math.max(0, progress)))}
          transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
        />
      </Svg>
      {children}
    </View>
  )
}

function SegmentBar({
  steps,
  index,
  stepProgress,
}: {
  steps: VoiceSession['steps']
  index: number
  stepProgress: number
}) {
  const total = steps.reduce((a, x) => a + x.sec, 0)
  return (
    <View style={s.segRow} accessibilityLabel={`Step ${index + 1} of ${steps.length}`}>
      {steps.map((st, i) => (
        <View key={i} style={[s.seg, { flex: st.sec / total }]}>
          <View
            style={[
              s.segFill,
              { width: `${i < index ? 100 : i === index ? Math.round(stepProgress * 100) : 0}%` },
            ]}
          />
        </View>
      ))}
    </View>
  )
}

function Overview({
  session,
  onBegin,
  onClose,
}: {
  session: VoiceSession
  onBegin: () => void
  onClose: () => void
}) {
  const { mix, set } = useVoiceMix('yoga', session.musicDefault)
  const [skipOpen, setSkipOpen] = useState(false)
  const rise0 = useRise('o0')
  const first = session.steps[0]
  return (
    <View style={s.root}>
      <Atmosphere />
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        <View style={s.topRow}>
          <PressScale onPress={onClose} accessibilityLabel="Close" style={s.iconBtn}>
            <Icon name="close" size={22} color={C.textPrimary} />
          </PressScale>
        </View>
        <Animated.View style={[s.ovCenter, rise0]}>
          <Text variant="eyebrow" tone="secondary">
            {`${session.place} · ${formatSessionLength(session.totalSec)}`.toUpperCase()}
          </Text>
          <Text variant="display" style={{ marginTop: 12 }} testID="voice-title">
            {session.name}
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 10 }}>
            {session.summary}
          </Text>
          <Text variant="caption" tone="secondary" style={{ marginTop: 12 }} testID="voice-safety">
            {VOICE_SAFETY_LINE}
          </Text>
          <View style={s.ovArt}>
            <VoiceStepArt step={first} size={168} place={session.place} />
          </View>
          <View style={s.steps}>
            {session.steps
              .filter((st, i, a) => a.findIndex((x) => x.name === st.name) === i)
              .slice(0, 6)
              .map((st) => (
                <View key={st.key} style={s.stepChip}>
                  <Text variant="caption" tone="secondary" numberOfLines={1}>
                    {st.name}
                  </Text>
                </View>
              ))}
          </View>
        </Animated.View>
        <View style={s.ovBottom}>
          <VoiceMixRow mix={mix} onChange={set} />
          <Button
            label="Begin"
            play
            onPress={onBegin}
            style={{ marginTop: 16 }}
            testID="voice-begin"
            meta={formatSessionLength(session.totalSec)}
          />
          <PressScale
            onPress={() => setSkipOpen((v) => !v)}
            accessibilityLabel="Who should skip or adapt this"
            style={s.skipBtn}
          >
            <Text variant="caption" tone="secondary">
              {skipOpen ? 'Hide' : 'Who should skip or adapt this?'}
            </Text>
          </PressScale>
          {skipOpen ? (
            <Text variant="caption" tone="secondary" style={{ textAlign: 'center', marginTop: 4 }}>
              {session.skip} This is movement, not medical advice.
            </Text>
          ) : null}
        </View>
      </SafeAreaView>
    </View>
  )
}

function Player({
  session,
  onDone,
  onClose,
}: {
  session: VoiceSession
  onDone: () => void
  onClose: () => void
}) {
  const { mix, set, loaded } = useVoiceMix('yoga', session.musicDefault)
  const [started, setStarted] = useState(false)
  const [mixOpen, setMixOpen] = useState(false)
  const run = useVoiceSessionRun(session, mix, onDone)
  const pauseRef = useRef(run.pause)
  pauseRef.current = run.pause
  useFocusEffect(
    useCallback(() => {
      return () => {
        pauseRef.current()
      }
    }, [])
  )
  const { snap } = run
  const voicedIntro = hasClip(session.intro)
  const step = session.steps[snap.index]
  const nextStep = session.steps[snap.index + 1]
  const running = snap.status === 'running'
  const paused = snap.status === 'paused'
  const art = useRise(`${snap.index}-${snap.status === 'idle'}`)
  const cue = useRise(`cue${snap.index}`)

  useEffect(() => {
    if (!started && loaded) {
      setStarted(true)
      void run.begin()
    }
  }, [started, loaded, run])

  const intro = snap.status === 'idle'
  const onToggle = () =>
    running ? run.pause() : paused ? run.resume() : run.introActive ? run.skipIntro() : undefined
  const leave = () => {
    run.stop()
    onClose()
  }
  const remaining = intro ? session.steps[0].sec : snap.stepRemainingSec

  return (
    <View style={s.root} testID="voice-player">
      <Atmosphere />
      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        <View style={s.topRow}>
          <PressScale onPress={leave} accessibilityLabel="Close session" style={s.iconBtn}>
            <Icon name="close" size={22} color={C.textPrimary} />
          </PressScale>
          <Text
            variant="eyebrow"
            tone="secondary"
            numberOfLines={1}
            style={{ flex: 1, textAlign: 'center' }}
          >
            {session.name.toUpperCase()}
          </Text>
          <PressScale
            onPress={() => setMixOpen(true)}
            accessibilityLabel="Voice and chime"
            style={s.iconBtn}
            testID="voice-mix-open"
          >
            <Icon
              name={mix.voice ? 'volume-high-outline' : 'volume-mute'}
              size={22}
              color={C.textPrimary}
            />
          </PressScale>
        </View>
        <SegmentBar steps={session.steps} index={snap.index} stepProgress={snap.stepProgress} />

        <View style={s.stage}>
          {POSE_RIG_ENABLED && sessionHasRig(session) ? (
            <PoseStage session={session} snap={snap} width={338} />
          ) : (
            <BreathRing running={running} progress={intro ? 0 : snap.stepProgress}>
              <Animated.View style={art}>
                <VoiceStepArt step={step} size={RING - 70} place={session.place} />
              </Animated.View>
            </BreathRing>
          )}
          <Text
            variant="price"
            style={s.timer}
            testID="voice-timer"
            accessibilityLabel={`${remaining} seconds left`}
          >
            {mmss(remaining)}
          </Text>
          <Animated.View style={[{ minHeight: 52 }, cue]}>
            <Text
              variant="body"
              tone="secondary"
              style={s.cue}
              numberOfLines={3}
              testID="voice-cue"
            >
              {intro && voicedIntro
                ? run.introActive
                  ? 'Settle in.'
                  : 'Getting ready.'
                : step.cue}
            </Text>
            <Text variant="caption" tone="secondary" style={s.safety} testID="voice-safety">
              {VOICE_SAFETY_LINE}
            </Text>
          </Animated.View>
        </View>

        <View style={s.nextRow}>
          {nextStep ? (
            <>
              <Text variant="eyebrow" tone="secondary">
                NEXT
              </Text>
              <Text variant="caption" numberOfLines={1} style={{ flex: 1 }}>
                {nextStep.name}
              </Text>
              <Text variant="caption" tone="secondary">
                {nextStep.sec}s
              </Text>
            </>
          ) : (
            <Text variant="eyebrow" tone="secondary">
              LAST STEP
            </Text>
          )}
        </View>

        <View style={s.controls}>
          <PressScale
            onPress={run.previous}
            accessibilityLabel="Back"
            style={s.ctl}
            testID="voice-prev"
          >
            <Icon name="skip-previous" size={26} color={C.textPrimary} />
          </PressScale>
          <PressScale
            onPress={onToggle}
            accessibilityLabel={running ? 'Pause' : intro ? 'Start now' : 'Resume'}
            style={s.play}
            testID="voice-toggle"
          >
            <Icon name={running ? 'pause' : 'play'} size={30} color={C.onAccent} />
          </PressScale>
          <PressScale
            onPress={run.introActive ? run.skipIntro : run.next}
            accessibilityLabel="Skip"
            style={s.ctl}
            testID="voice-next"
          >
            <Icon name="skip-next" size={26} color={C.textPrimary} />
          </PressScale>
        </View>
      </SafeAreaView>
      <Sheet visible={mixOpen} onClose={() => setMixOpen(false)}>
        <Text variant="title">Sound</Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 6, marginBottom: 16 }}>
          Voice off keeps the on-screen cues. Changes apply straight away.
        </Text>
        <VoiceMixRow mix={mix} onChange={set} />
      </Sheet>
    </View>
  )
}

export default function YogaVoiceSessionScreen() {
  const route = useRoute<RouteProp<MainStackParamList, 'YogaVoiceSession'>>()
  const navigation = useNavigation()
  const dispatch = useDispatch<AppDispatch>()
  const { canStartYogaCourse } = useContentAccess()
  const streak = useAppSelector((st) => st.yoga?.currentStreak ?? 0)
  const session = getVoiceSession(route.params?.sessionId)
  const [phase, setPhase] = useState<'overview' | 'run' | 'done'>(
    route.params?.autostart ? 'run' : 'overview'
  )
  const [runKey, setRunKey] = useState(0)
  const recorded = useRef(false)
  const allowed = session ? canStartYogaCourse(voiceAccessId(session.id)) : false
  const close = useCallback(() => leaveToMainOrBack(navigation as never), [navigation])

  useEffect(() => {
    if (!session) return
    if (!allowed) {
      // useContentAccess().canStartYogaCourse never opens the paywall; do it here, then leave.
      const { openMembershipScreen } = require('../services/billing/membershipNav')
      openMembershipScreen()
      close()
    }
  }, [session, allowed, close])

  const finish = useCallback(() => {
    if (!session || recorded.current) return
    recorded.current = true
    dispatch(
      completeSession({
        courseId: session.id,
        completedAt: new Date().toISOString(),
        durationMinutes: Math.max(1, Math.round(session.totalSec / 60)),
        uniquePoseSlugs: new Set(session.steps.map((x) => x.key)).size,
      })
    )
    setPhase('done')
  }, [session, dispatch])

  const again = useMemo(
    () => () => {
      recorded.current = false
      setRunKey((k) => k + 1)
      setPhase('overview')
    },
    []
  )

  if (!session || !allowed) {
    return (
      <View style={s.root}>
        <Atmosphere />
      </View>
    )
  }
  if (phase === 'done') {
    return (
      <SessionCompleteStudio
        title={session.name}
        durationMinutes={Math.max(1, Math.round(session.totalSec / 60))}
        streak={streak}
        modality="yoga"
        onRestart={again}
        onExit={close}
      />
    )
  }
  if (phase === 'run') {
    return <Player key={runKey} session={session} onDone={finish} onClose={close} />
  }
  return <Overview key={runKey} session={session} onBegin={() => setPhase('run')} onClose={close} />
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  safe: { flex: 1, paddingHorizontal: 24 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    marginTop: 4,
  },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  segRow: { flexDirection: 'row', gap: 3, marginTop: 4 },
  seg: { height: 3, borderRadius: 2, backgroundColor: C.hairline, overflow: 'hidden' },
  segFill: { height: 3, backgroundColor: C.accent, borderRadius: 2 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  halo: {
    position: 'absolute',
    width: RING + 8,
    height: RING + 8,
    borderRadius: (RING + 8) / 2,
    backgroundColor: C.sphereGlow,
  },
  timer: { marginTop: 6, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cue: { textAlign: 'center', maxWidth: 320, marginTop: 4 },
  safety: { textAlign: 'center', maxWidth: 320, marginTop: 8 },
  nextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 44,
    borderTopWidth: 1,
    borderTopColor: C.hairline,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
    paddingTop: 8,
    paddingBottom: 16,
  },
  ctl: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.chip,
  },
  play: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.accent,
  },
  ovCenter: { flex: 1, justifyContent: 'center' },
  ovArt: { alignItems: 'center', marginTop: 28 },
  steps: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 24 },
  stepChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.radius.pill,
    backgroundColor: C.chip,
    maxWidth: '100%',
  },
  ovBottom: { paddingBottom: 12 },
  skipBtn: { alignItems: 'center', justifyContent: 'center', minHeight: 44, marginTop: 4 },
})
