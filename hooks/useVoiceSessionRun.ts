import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Platform, Vibration } from 'react-native'
import { VoiceSessionClock } from '../engine/voiceSessionClock'
import type { VoiceSession } from '../data/yoga/voice/voiceSessions'
import { clipIdsFor } from '../data/yoga/voice/voiceSessions'
import { VoicePlayer, clipDurationSec, hasClip } from '../services/voice/voicePlayer'
import { clipIsPlayable, stepSound } from '../services/voice/voiceCuePolicy'
import type { VoiceMix } from '../services/voice/voiceMix'

let Haptics: typeof import('expo-haptics') | null = null
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Haptics = Platform.OS === 'web' ? null : require('expo-haptics')
} catch {
  Haptics = null
}
const buzz = (kind: 'step' | 'switch' | 'done') => {
  if (Haptics) {
    if (kind === 'step') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    else if (kind === 'switch') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {})
      setTimeout(
        () => void Haptics?.impactAsync(Haptics.ImpactFeedbackStyle.Soft).catch(() => {}),
        140
      )
    } else void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
  } else if (Platform.OS === 'android') {
    Vibration.vibrate(kind === 'switch' ? [0, 30, 90, 30] : kind === 'done' ? 120 : 25)
  }
}

/**
 * Runs a voice session: clock + voice cues + chime + music bed + haptics.
 * The clock is the single source of truth. Cue schedule per step: chime at the step start, the enter cue 0.6 s
 * later, the hold cue half-way, the switch chime half-way through a two-sided step.
 */
export function useVoiceSessionRun(session: VoiceSession, mix: VoiceMix, onComplete: () => void) {
  const mixRef = useRef(mix)
  mixRef.current = mix
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const player = useMemo(() => new VoicePlayer(), [session.id])
  const readyRef = useRef(false)
  const completeRef = useRef(onComplete)
  completeRef.current = onComplete
  const pendingTimers = useRef<ReturnType<typeof setTimeout>[]>([])
  const stepIndex = useRef(0)
  const clearPending = () => {
    pendingTimers.current.forEach(clearTimeout)
    pendingTimers.current = []
  }

  const clock = useMemo(
    () =>
      new VoiceSessionClock(
        session.steps.map((s) => ({
          sec: s.sec,
          holdAtSec: s.holdAtSec,
          sideSwitchAtSec: s.sideSwitchAtSec,
        })),
        {}
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session.id]
  )

  useEffect(() => {
    clock.setHandlers({
      onStep: (i, reason) => {
        const step = session.steps[i]
        stepIndex.current = i
        clearPending()
        void player.stopVoice()
        buzz('step')
        const sound = stepSound(step, hasClip)
        // Chime only when this step's voice file exists. A missing clip stays mute.
        if (mixRef.current.chime && sound.playChime && !(i === 0 && reason === 'start')) {
          void player.playChime()
        }
        if (mixRef.current.voice && sound.playEnter) {
          const t = setTimeout(
            () => {
              player.duck(true)
              void player.play(step.enter).finally(() => player.duck(false))
            },
            mixRef.current.chime && sound.playChime ? 600 : 150
          )
          pendingTimers.current.push(t)
          const nxt = session.steps[i + 1]
          if (nxt) void player.preload([nxt.enter, ...(nxt.hold ? [nxt.hold] : [])])
        }
      },
      onHold: (i) => {
        const step = session.steps[i]
        const sound = stepSound(step, hasClip)
        if (mixRef.current.voice && sound.playHold && step.hold) {
          player.duck(true)
          void player.play(step.hold).finally(() => player.duck(false))
        }
      },
      onSideSwitch: () => {
        const step = session.steps[stepIndex.current]
        const sound = step ? stepSound(step, hasClip) : { playChime: false }
        if (mixRef.current.chime && sound.playChime) void player.playChime()
        buzz('switch')
      },
      onComplete: () => {
        clearPending()
        buzz('done')
        const finish = () => completeRef.current()
        if (mixRef.current.voice && clipIsPlayable(session.outro, hasClip)) {
          void player.play(session.outro).finally(finish)
        } else {
          finish()
        }
      },
    })
  }, [clock, player, session])

  useEffect(() => {
    let live = true
    void player.init(clipIdsFor(session).slice(0, 6)).then(() => {
      if (live) readyRef.current = true
    })
    return () => {
      live = false
      clearPending()
      clock.dispose()
      void player.dispose()
    }
  }, [player, clock, session])

  // No music under yoga voice. Drop a bed if one was ever started.
  useEffect(() => {
    void player.stopBed()
  }, [mix.music, player])
  // voice off mid-session cuts the current clip at once
  useEffect(() => {
    if (!mix.voice) {
      clearPending()
      void player.stopVoice()
    }
  }, [mix.voice, player])

  const snap = useSyncExternalStore(clock.subscribe, clock.getSnapshot, clock.getSnapshot)

  /** Begin: plays the intro (the clock is not running yet), then starts step 1. */
  const [introActive, setIntroActive] = useState(false)
  const begin = useCallback(async () => {
    if (mixRef.current.voice && clipIsPlayable(session.intro, hasClip)) {
      setIntroActive(true)
      player.duck(true)
      await player.play(session.intro)
      player.duck(false)
      setIntroActive(false)
    }
    clock.start()
  }, [clock, player, session])
  /** Tap during the intro: cut it and start the first pose now. */
  const skipIntro = useCallback(() => {
    void player.stopVoice()
  }, [player])

  const pause = useCallback(() => {
    clock.pause()
    clearPending()
    void player.silence()
  }, [clock, player])
  const resume = useCallback(() => {
    clock.resume()
    const s = clock.getSnapshot()
    const step = session.steps[s.index]
    if (mixRef.current.voice && s.stepElapsedMs < 3000 && step && hasClip(step.enter)) {
      void player.play(step.enter)
    }
  }, [clock, player, session])
  const next = useCallback(() => clock.next(), [clock])
  const previous = useCallback(() => clock.previous(), [clock])
  const stop = useCallback(() => {
    clearPending()
    clock.dispose()
    void player.dispose()
  }, [clock, player])

  return {
    snap,
    introActive,
    skipIntro,
    begin,
    pause,
    resume,
    next,
    previous,
    stop,
    introSec: clipDurationSec(session.intro),
  }
}
