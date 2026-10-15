import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Animated, Easing, Platform, View } from 'react-native'
import { Text, prefersReducedMotion } from '../ds'
import { VoiceStepArt } from './VoiceStepArt'
import { PoseFigure } from './poseRig/PoseFigure'
import { breathPhase, clamp01, endPose, focusFor, hasRig, moveMs, poseAt, rigKeyframes, withBreath } from './poseRig/rig'
import Theme from '../../constants/theme'
import type { ClockSnapshot } from '../../engine/voiceSessionClock'
import type { VoiceSession, VoiceStep } from '../../data/yoga/voice/voiceSessions'

const native = Platform.OS !== 'web'
const FADE_MS = 420

/**
 * Pose stage for the voice player. A step with a rig is a moving figure driven by the session clock; any other step
 * is a still (art or typographic card) with a soft crossfade. Consecutive rigged steps share one figure, so the
 * body travels from one pose to the next instead of cutting.
 */
export function PoseStage({ session, snap, size }: { session: VoiceSession; snap: ClockSnapshot; size: number }) {
  const step = session.steps[snap.index]
  const rigged = hasRig(step.key)
  const group = rigged ? 'figure' : step.key + ':' + snap.index
  const [shown, setShown] = useState<{ group: string; step: VoiceStep; index: number }[]>([{ group, step, index: snap.index }])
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
      if (last.group === group) return cur.map((c) => (c.group === group ? { group, step, index: snap.index } : c))
      return [...cur.slice(-1), { group, step, index: snap.index }]
    })
  }, [group, step, snap.index])

  useEffect(() => {
    const incoming = fadeFor(group)
    const reduce = prefersReducedMotion()
    shown.forEach((c) => {
      if (c.group !== group) {
        Animated.timing(fadeFor(c.group), { toValue: 0, duration: reduce ? 0 : FADE_MS, easing: Easing.out(Easing.cubic), useNativeDriver: native }).start()
      }
    })
    Animated.timing(incoming, { toValue: 1, duration: reduce ? 0 : FADE_MS, easing: Easing.inOut(Easing.cubic), useNativeDriver: native }).start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group])

  useEffect(() => {
    const t = setTimeout(() => setShown((cur) => (cur.length > 1 ? cur.slice(-1) : cur)), FADE_MS + 80)
    return () => clearTimeout(t)
  }, [group])

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} testID="pose-stage">
      {shown.map((c) => (
        <Animated.View key={c.group} style={{ position: 'absolute', opacity: fadeFor(c.group), width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          {hasRig(c.step.key) ? (
            <MovingFigure session={session} index={c.index} snap={snap} size={size} live={c.group === group} />
          ) : (
            <VoiceStepArt step={c.step} size={size - 30} place={session.place} />
          )}
        </Animated.View>
      ))}
    </View>
  )
}

/** Session-clock driven figure. The clock snapshot ticks every 100 ms; we extrapolate between ticks for 60 fps. */
function MovingFigure({ session, index, snap, size, live }: { session: VoiceSession; index: number; snap: ClockSnapshot; size: number; live: boolean }) {
  const step = session.steps[index]
  const prev = index > 0 ? session.steps[index - 1] : null
  const from = useMemo(() => (prev ? endPose(prev.key, session.place) : endPose('', session.place)), [prev, session.place])
  const frames = rigKeyframes(step.key)
  const stepMs = step.sec * 1000
  const running = snap.status === 'running'
  const base = useRef({ elapsed: snap.stepElapsedMs, at: Date.now() })
  base.current = { elapsed: snap.stepElapsedMs, at: Date.now() }
  const [, force] = useState(0)
  useEffect(() => {
    if (!running || !live || prefersReducedMotion() || typeof requestAnimationFrame === 'undefined') return
    let raf = 0
    const loop = () => {
      force((n) => (n + 1) % 1e6)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, live])
  if (!frames) return null
  const extra = running && live ? Math.min(180, Date.now() - base.current.at) : 0
  const elapsed = Math.min(stepMs, (live ? base.current.elapsed : stepMs) + extra)
  const reduce = prefersReducedMotion()
  const pose = reduce ? poseAt(from, frames, stepMs, stepMs) : poseAt(from, frames, stepMs, elapsed)
  const focus = focusFor(step.key)
  const moveT = clamp01(elapsed / moveMs(stepMs))
  const pulse = reduce ? 0.5 : 0.5 + 0.5 * Math.sin(elapsed / 650)
  const breath = breathPhase(elapsed)
  const showBreath = live && running && moveT >= 1
  return (
    <View style={{ alignItems: 'center' }}>
      <PoseFigure
        pose={reduce ? pose : withBreath(pose, snap.totalElapsedMs + extra)}
        size={size}
        guide={focus ? { focus, ghost: from, moveT: reduce ? 1 : moveT, pulse } : undefined}
      />
      <View style={{ position: 'absolute', bottom: -26, paddingHorizontal: 12, paddingVertical: 4, borderRadius: Theme.radius.pill, backgroundColor: Theme.color.bg, borderWidth: 1, borderColor: Theme.color.accentSoft, width: 'max-content' as unknown as number, opacity: live ? 1 : 0 }} testID="pose-focus-tag">
        <Text variant="eyebrow" tone="accent">
          {focus ? (showBreath ? `${focus.label.toUpperCase()} · BREATHE ${breath.phase.toUpperCase()}` : focus.label.toUpperCase()) : ''}
        </Text>
      </View>
    </View>
  )
}
