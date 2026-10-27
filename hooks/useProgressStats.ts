import { useEffect, useMemo, useState } from 'react'
import { useAppSelector } from './useAppSelector'
import { fetchPracticeHistory } from '../services/sync/practiceHistory'
import type { PracticeDay } from '../services/sync/practiceHistory'
import { practiceDayKey } from '../utils/practiceDayKey'
import { isoDay } from '../engine/streakEngine'

export type StatsRange = 'week' | 'month' | 'all'

export type ModalityKey = 'yoga' | 'breathe' | 'meditate' | 'walk'

export type ProgressStats = {
  sessions: number
  minutes: number
  activeDays: number
  byModality: Record<ModalityKey, number>
  /** Mon→Sun for the current calendar week. */
  week: { letter: string; done: boolean; isToday: boolean }[]
  streak: number
  /** True while cloud history is still loading. */
  loading: boolean
}

const DAY_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function dateKey(d: Date): string {
  return practiceDayKey(d)
}

/** Inclusive lower bound for the selected range, or null for all-time. */
export function rangeStart(range: StatsRange): string | null {
  if (range === 'all') {
    return null
  }
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  if (range === 'week') {
    const dow = d.getDay()
    d.setDate(d.getDate() + (dow === 0 ? -6 : 1 - dow))
    return dateKey(d)
  }
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function normaliseModality(m: string | undefined): ModalityKey {
  if (m === 'breathe' || m === 'meditate' || m === 'walk') {
    return m
  }
  return 'yoga'
}

/**
 * Range-aware practice stats.
 *
 * The previous Progress screen showed all-time and this-month totals side by
 * side, which read as broken when a user had history but no sessions this
 * month. A single range selector removes that contradiction: every number on
 * screen describes the same window.
 *
 * Local sessions are authoritative (they carry modality). The Supabase daily
 * rollup only fills in days the local store does not know about, which happens
 * after a reinstall or on a second device before the slice sync lands.
 */
export function useProgressStats(range: StatsRange): ProgressStats {
  const completedSessions = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const streak = useAppSelector((s) => s.yoga?.currentStreak ?? 0)

  const [cloud, setCloud] = useState<PracticeDay[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    fetchPracticeHistory()
      .then((rows) => {
        if (!cancelled) {
          setCloud(rows)
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  return useMemo(() => {
    const start = rangeStart(range)
    const inRange = (day: string) => (start ? day >= start : true)

    const localByDay = new Map<string, { sessions: number; minutes: number }>()
    const byModality: Record<ModalityKey, number> = {
      yoga: 0,
      breathe: 0,
      meditate: 0,
      walk: 0,
    }

    for (const s of completedSessions) {
      const day = isoDay(s.completedAt)
      if (!inRange(day)) {
        continue
      }
      const cur = localByDay.get(day) ?? { sessions: 0, minutes: 0 }
      cur.sessions += 1
      cur.minutes += Math.max(0, Math.round(s.durationMinutes ?? 0))
      localByDay.set(day, cur)
      byModality[normaliseModality(s.modality)] += 1
    }

    // Cloud only supplements days the device has never seen.
    const merged = new Map(localByDay)
    for (const row of cloud) {
      if (!inRange(row.day) || merged.has(row.day)) {
        continue
      }
      merged.set(row.day, { sessions: row.sessions, minutes: row.minutes })
    }

    let sessions = 0
    let minutes = 0
    for (const v of merged.values()) {
      sessions += v.sessions
      minutes += v.minutes
    }

    const practised = new Set(merged.keys())
    const today = new Date()
    today.setHours(12, 0, 0, 0)
    const dow = today.getDay()
    const monday = new Date(today)
    monday.setDate(today.getDate() + (dow === 0 ? -6 : 1 - dow))
    const todayKey = dateKey(today)

    const week: ProgressStats['week'] = []
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday)
      d.setDate(monday.getDate() + i)
      const key = dateKey(d)
      week.push({
        letter: DAY_LETTERS[d.getDay()],
        done: practised.has(key),
        isToday: key === todayKey,
      })
    }

    return {
      sessions,
      minutes,
      activeDays: practised.size,
      byModality,
      week,
      streak,
      loading,
    }
  }, [completedSessions, cloud, range, streak, loading])
}

export function formatMinutes(total: number): string {
  if (total >= 60) {
    const h = Math.floor(total / 60)
    const m = total % 60
    return m > 0 ? `${h}h ${m}m` : `${h}h`
  }
  return `${total}m`
}
