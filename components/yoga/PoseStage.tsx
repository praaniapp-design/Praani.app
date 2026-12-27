import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg'
import { Text, prefersReducedMotion } from '../ds'
import Theme from '../../constants/night/theme'
import { VoiceStepArt } from './VoiceStepArt'
import { PoseFigure } from './poseRig/PoseFigure'
import { breathAt, breathPlan } from './poseRig/breathCue'
import {
  FRAME,
  clamp01,
  endPose,
  focusFor,
  hasRig,
  moveMs,
  poseAt,
  rigKeyframes,
  withBreath,
} from './poseRig/rig'
import { clipDurationSec } from '../../services/voice/voicePlayer'
import type { ClockSnapshot } from '../../engine/voiceSessionClock'
import type { VoiceSession, VoiceStep } from '../../data/yoga/voice/voiceSessions'

const C = Theme.color
const native = Platform.OS !== 'web'
const FADE_MS = 420

/** True when a session has at least one rigged step: its player uses the studio stage instead of the ring. */
export const sessionHasRig = (session: VoiceSession) => session.steps.some((s) => hasRig(s.key))

function Backdrop({ w, h }: { w: number; h: number }) {
  return (
    <Svg
      width={w}
      height={h}
      style={StyleSheet.absoluteFill as object}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
      <Defs>
        <LinearGradient id="bgv" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={C.bgAlt} />
          <Stop offset="1" stopColor={C.bg} />
        </LinearGradient>
        <RadialGradient id="spot" cx="50%" cy="38%" r="60%">
          <Stop offset="0" stopColor={C.accentDeep} stopOpacity={0.55} />
          <Stop offset="1" stopColor={C.accentDeep} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={C.accent} stopOpacity={0} />
          <Stop offset="1" stopColor={C.accent} stopOpacity={0.1} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={100} height={100} fill="url(#bgv)" />
      <Rect x={0} y={0} width={100} height={100} fill="url(#spot)" />
      <Rect x={0} y={78} width={100} height={22} fill="url(#floorG)" />
    </Svg>
  )
}

/**
 * Studio stage for the voice player. A step with a rig is a moving figure driven by the session clock; any other step
 * is a still (art or typographic card) with a soft crossfade. Consecutive rigged steps share one figure, so the body
 * travels from one pose to the next instead of cutting.
 */
export function PoseStage({
  session,
  snap,
  width,
  studio = true,
}: {
  session: VoiceSession
  snap: ClockSnapshot
  width: number
  studio?: boolean
}) {
  const step = session.steps[snap.index]
  const rigged = hasRig(step.key)
  const group = rigged ? 'figure' : step.key + ':' + snap.index
  const height = studio ? Math.round((width * FRAME.h) / FRAME.w) : width
  const [shown, setShown] = useState<{ group: string; step: VoiceStep; index: number }[]>([
    { group, step, index: snap.index },
  ])
  const fades = useRef(new Map<string, Animated.Value>()).current
  const fadeFor = (g: string) => {
    let v = fades.get(g)
    if (!v) {
      v = new Animated.Value(0)
      fades.set(g, v)
    }
    return v
  }

  useEffect(() => {
    setShown((cur) => {
      const last = cur[cur.length - 1]
      if (last.group === group) {
        return cur.map((c) => (c.group === group ? { group, step, index: snap.index } : c))
      }
      return [...cur.slice(-1), { group, step, index: snap.index }]
    })
  }, [group, step, snap.index])

  useEffect(() => {
    const incoming = fadeFor(group)
    const reduce = prefersReducedMotion()
    shown.forEach((c) => {
      if (c.group !== group) {
        Animated.timing(fadeFor(c.group), {
          toValue: 0,
          duration: reduce ? 0 : FADE_MS,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: native,
        }).start()
      }
    })
    Animated.timing(incoming, {
      toValue: 1,
      duration: reduce ? 0 : FADE_MS,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: native,
    }).start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group])

  useEffect(() => {
    const t = setTimeout(
      () => setShown((cur) => (cur.length > 1 ? cur.slice(-1) : cur)),
      FADE_MS + 80
    )
    return () => clearTimeout(t)
  }, [group])

  return (
    <View
      style={
        studio
          ? {
              width,
              height,
              borderRadius: 28,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: C.hairline,
            }
          : { width, height }
      }
      testID="pose-stage"
    >
      {studio ? <Backdrop w={width} h={height} /> : null}
      {shown.map((c) => (
        <Animated.View
          key={c.group}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            opacity: fadeFor(c.group),
            width,
            height,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {hasRig(c.step.key) ? (
            <MovingFigure
              session={session}
              index={c.index}
              snap={snap}
              width={width}
              live={c.group === group}
            />
          ) : (
            <VoiceStepArt
              step={c.step}
              size={studio ? Math.min(width, height) - 90 : width}
              place={session.place}
            />
          )}
        </Animated.View>
      ))}
      {studio ? (
        <View style={s.progress} pointerEvents="none">
          <View
            style={[s.progressFill, { width: `${Math.round(clamp01(snap.stepProgress) * 100)}%` }]}
          />
        </View>
      ) : null}
    </View>
  )
}

/** Session-clock driven figure. The clock snapshot ticks every 100 ms; we extrapolate between ticks for 60 fps. */
function MovingFigure({
  session,
  index,
  snap,
  width,
  live,
}: {
  session: VoiceSession
  index: number
  snap: ClockSnapshot
  width: number
  live: boolean
}) {
  const step = session.steps[index]
  const prev = index > 0 ? session.steps[index - 1] : null
  const from = useMemo(
    () => (prev ? endPose(prev.key, session.place) : endPose('', session.place)),
    [prev, session.place]
  )
  const frames = rigKeyframes(step.key)
  const plan = useMemo(
    () => breathPlan(step.cue, clipDurationSec(step.enter)),
    [step.cue, step.enter]
  )
  const stepMs = step.sec * 1000
  const running = snap.status === 'running'
  const base = useRef({ elapsed: snap.stepElapsedMs, at: Date.now() })
  base.current = { elapsed: snap.stepElapsedMs, at: Date.now() }
  const [, force] = useState(0)
  useEffect(() => {
    if (
      !running ||
      !live ||
      prefersReducedMotion() ||
      typeof requestAnimationFrame === 'undefined'
    ) {
      return
    }
    let raf = 0
    const loop = () => {
      force((n) => (n + 1) % 1e6)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, live])
  if (!frames) {
    return null
  }
  const extra = running && live ? Math.min(180, Date.now() - base.current.at) : 0
  const elapsed = Math.min(stepMs, (live ? base.current.elapsed : stepMs) + extra)
  const reduce = prefersReducedMotion()
  const pose = poseAt(from, frames, stepMs, reduce ? stepMs : elapsed)
  const focus = focusFor(step.key)
  const moveT = clamp01(elapsed / moveMs(stepMs))
  const breath = live ? breathAt(plan, elapsed) : null
  // The ring swells with the spoken "breathe in" and settles with "breathe out"; otherwise a calm idle pulse.
  const pulse = reduce
    ? 0.5
    : breath
    ? breath.phase === 'in'
      ? breath.t
      : 1 - breath.t
    : 0.5 + 0.5 * Math.sin(elapsed / 900)
  const label = focus
    ? breath
      ? `${focus.label.toUpperCase()} · BREATHE ${breath.phase.toUpperCase()}`
      : focus.label.toUpperCase()
    : ''
  return (
    <View style={{ alignItems: 'center' }}>
      <PoseFigure
        pose={reduce ? pose : withBreath(pose, snap.totalElapsedMs + extra)}
        width={width}
        guide={focus ? { focus, ghost: from, moveT: reduce ? 1 : moveT, pulse } : undefined}
      />
      <View
        style={[s.tag, { opacity: live ? 1 : 0 }, breath ? s.tagOn : null]}
        testID="pose-focus-tag"
      >
        <Text variant="eyebrow" tone="accent">
          {label}
        </Text>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  tag: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Theme.radius.pill,
    backgroundColor: C.scrim,
    borderWidth: 1,
    borderColor: C.accentSoft,
  },
  tagOn: { borderColor: C.accent },
  progress: {
    position: 'absolute',
    left: 18,
    right: 18,
    bottom: 12,
    height: 3,
    borderRadius: 2,
    backgroundColor: C.hairline,
    overflow: 'hidden',
  },
  progressFill: { height: 3, backgroundColor: C.accent, borderRadius: 2 },
})
