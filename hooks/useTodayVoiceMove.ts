import { useMemo } from 'react'
import { useAppSelector } from './useAppSelector'
import { ALL_VOICE_SESSIONS, VOICE_SESSIONS } from '../data/yoga/voice/voiceSessions'
import { pickMove, type MovePick } from '../data/yoga/voice/moveForNow'
import { useWorkHours } from './useWorkHours'

const isoDay = (iso: string) => iso.slice(0, 10)

/** Time-matched pick for the Home card and the Yoga hub. Desk moves are always offered. */
export function useTodayVoiceMove(now: Date = new Date()): {
  pick: MovePick | null
  doneToday: string[]
  workHours: ReturnType<typeof useWorkHours>
} {
  const workHours = useWorkHours()
  const completed = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const today = new Date().toISOString().slice(0, 10)
  const doneToday = useMemo(
    () =>
      completed
        .filter(
          (c) =>
            isoDay(c.completedAt) === today && ALL_VOICE_SESSIONS.some((v) => v.id === c.courseId)
        )
        .map((c) => c.courseId),
    [completed, today]
  )
  const minuteKey = Math.floor(now.getTime() / 60000)
  const pick = useMemo(
    () =>
      VOICE_SESSIONS.length
        ? pickMove(
            now,
            workHours.wh,
            VOICE_SESSIONS.map((s) => s.id),
            doneToday
          )
        : null,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [minuteKey, workHours.wh, doneToday]
  )
  return { pick, doneToday, workHours }
}
