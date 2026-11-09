/**
 * Voice guidance for the visible Yoga classes, driven by the session clock (see engine/studioVoiceScheduler.ts).
 * Returns null for classes without a voice plan, so every other GuidedSession stays exactly as it was.
 *
 * While a voiced class runs: hiding the tab / locking the phone pauses the class (timer and voice together),
 * because browsers throttle or freeze timers in the background and the voice must never drift from the timer.
 * The person resumes with play.
 */
import { useEffect, useMemo, useRef } from 'react'
import { Platform } from 'react-native'
import { studioVoiceClipIds, studioVoiceCourse } from '../data/yoga/voice/studioYogaVoice'
import { StudioVoiceScheduler } from '../engine/studioVoiceScheduler'
import { createStudioCuePlayer, type StudioCuePlayer } from '../services/voice/studioCuePlayer'
import type { UseSessionTimerReturn } from './useSessionTimer'

export type StudioYogaVoice = {
  /** Call inside the Start tap. */
  prime: () => void
  /** Cut all voice now (leaving the screen). */
  stop: () => void
}

export function useStudioYogaVoice(
  courseId: string | undefined,
  timer: Pick<UseSessionTimerReturn, 'subscribeSnapshot' | 'pause'>
): StudioYogaVoice | null {
  const course = useMemo(() => studioVoiceCourse(courseId), [courseId])
  const playerRef = useRef<StudioCuePlayer | null>(null)
  const schedRef = useRef<StudioVoiceScheduler | null>(null)
  const { subscribeSnapshot, pause } = timer

  useEffect(() => {
    if (!course || !courseId) {
      return
    }
    const player = createStudioCuePlayer(studioVoiceClipIds(courseId))
    const sched = new StudioVoiceScheduler(course, player)
    playerRef.current = player
    schedRef.current = sched
    const unsub = subscribeSnapshot((snap) => sched.observe(snap))
    return () => {
      unsub()
      sched.dispose()
      player.dispose()
      if (playerRef.current === player) {
        playerRef.current = null
        schedRef.current = null
      }
    }
  }, [course, courseId, subscribeSnapshot])

  useEffect(() => {
    if (!course || Platform.OS !== 'web' || typeof document === 'undefined') {
      return
    }
    const onHide = () => {
      if (document.visibilityState === 'hidden') {
        pause()
      }
    }
    const onPageHide = () => pause()
    document.addEventListener('visibilitychange', onHide)
    window.addEventListener('pagehide', onPageHide)
    return () => {
      document.removeEventListener('visibilitychange', onHide)
      window.removeEventListener('pagehide', onPageHide)
    }
  }, [course, pause])

  return useMemo(
    () =>
      course
        ? {
            prime: () => playerRef.current?.prime(),
            stop: () => {
              schedRef.current?.dispose()
              playerRef.current?.stop()
            },
          }
        : null,
    [course]
  )
}
