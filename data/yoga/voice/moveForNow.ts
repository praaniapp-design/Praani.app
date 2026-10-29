import { ALL_VOICE_SESSIONS, type VoiceSession } from './voiceSessions'

/** Working hours, local time. Default Mon-Fri 09:30-18:30 (owner, 2026-10-15). Days use JS getDay(): 0=Sun. */
export type WorkHours = { startMin: number; endMin: number; days: number[] }
export const DEFAULT_WORK_HOURS: WorkHours = {
  startMin: 9 * 60 + 30,
  endMin: 18 * 60 + 30,
  days: [1, 2, 3, 4, 5],
}

export type MoveZone = 'morning' | 'work' | 'evening' | 'night'
export type MovePick = {
  hero: VoiceSession
  alternates: VoiceSession[]
  zone: MoveZone
  eyebrow: string
}

const EVENING_END = 21 * 60 + 30 // Night starts 21:30 (never before 20:30)
const NIGHT_END = 5 * 60 + 30

const EYEBROW: Record<MoveZone, string> = {
  morning: 'THIS MORNING',
  work: 'AT YOUR DESK',
  evening: 'THIS EVENING',
  night: 'TONIGHT',
}

/**
 * Time-matched Move pick (docs/YOGA-EXPERIENCE-PLAN-2026-10-15.md section 5.2).
 * Inside working hours the hero is always a desk session.
 * Outside them it is a full session when that session is offered, otherwise a desk move.
 * `releasedIds` = sessions the product may offer (desk moves always; flagships once voiced).
 */
export function pickMove(
  now: Date,
  wh: WorkHours,
  releasedIds: string[],
  doneToday: string[]
): MovePick {
  const min = now.getHours() * 60 + now.getMinutes()
  const isWorkday = wh.days.includes(now.getDay())
  const byId = (id: string) => ALL_VOICE_SESSIONS.find((s) => s.id === id)
  const ok = (id: string) => releasedIds.includes(id) && !!byId(id)

  let zone: MoveZone
  let order: string[]
  let alts: string[]

  if (min >= EVENING_END || min < NIGHT_END) {
    zone = 'night'
    order = ['night-restorative', 'evening-winddown']
    alts = ['evening-winddown']
  } else if (min >= wh.endMin) {
    zone = 'evening'
    order = ['evening-winddown', 'night-restorative']
    alts = ['desk-endofday']
  } else if (isWorkday && min >= wh.startMin) {
    zone = 'work'
    const lunchFrom = wh.startMin + 180
    const lunchTo = wh.startMin + 330
    if (min >= wh.endMin - 60) {
      order = ['desk-endofday', 'desk-shoulders', 'desk-neck']
      alts = ['desk-shoulders', 'desk-hips']
    } else if (min >= lunchFrom && min < lunchTo) {
      order = ['desk-afterlunch', 'desk-hips', 'desk-between']
      alts = ['desk-hips', 'desk-between']
    } else if (min < lunchFrom) {
      order = ['desk-spine', 'desk-shoulders', 'desk-neck', 'desk-stand']
      alts = ['desk-wrists', 'desk-eyes', 'desk-stand']
    } else {
      order = ['desk-hips', 'desk-wrists', 'desk-neck', 'desk-eyes']
      alts = ['desk-neck', 'desk-eyes']
    }
  } else if (isWorkday) {
    zone = 'morning' // before work starts
    order = ['morning-wakeup', 'morning-flow']
    alts = ['desk-between', 'desk-neck']
  } else if (min < 11 * 60) {
    zone = 'morning'
    order = ['morning-flow', 'morning-wakeup']
    alts = ['morning-wakeup', 'desk-neck']
  } else {
    zone = 'morning' // weekend daytime: full sessions
    order = ['morning-flow', 'morning-wakeup', 'evening-winddown']
    alts = ['desk-neck', 'desk-stand']
  }

  const pool = [...order, ...alts]
  const avail = pool.filter((id, i) => pool.indexOf(id) === i && ok(id))
  const fresh = avail.filter((id) => !doneToday.includes(id))
  const shortDesk = ['desk-between', 'desk-neck', 'desk-eyes', 'desk-shoulders'].filter(ok)
  const heroId =
    fresh[0] ??
    avail[0] ??
    shortDesk[0] ??
    releasedIds.find((id) => byId(id)?.family === 'desk') ??
    releasedIds.find((id) => !!byId(id)) ??
    ALL_VOICE_SESSIONS[0].id
  const hero = byId(heroId) as VoiceSession
  const rest = avail.filter((id) => id !== heroId)
  return {
    hero,
    alternates: rest.slice(0, 3).map((id) => byId(id) as VoiceSession),
    zone,
    eyebrow: EYEBROW[zone],
  }
}
