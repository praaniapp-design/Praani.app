/** "Praani picked this for your 3 pm" + a one-line reason. Pure; copy only, no invented facts. */
import type { ResetPick } from './routeReset'

export function clockLabel(now: Date): string {
  const h = now.getHours()
  const hh = h % 12 === 0 ? 12 : h % 12
  return `${hh} ${h < 12 ? 'am' : 'pm'}`
}

export const secLabel = (sec: number) => `${Math.round(sec)} sec`

const BECAUSE = {
  morning: 'Because the first hour sets the day',
  midday: 'Because the middle of the day pulls you every way',
  afternoon: 'Because afternoons dip',
  evening: 'Because work likes to follow you home',
  night: 'Because tomorrow can wait until morning',
} as const

export function pickReason(pick: Pick<ResetPick, 'block' | 'slot' | 'promoted' | 'hero'>, now: Date): { picked: string; because: string } {
  const picked = `Praani picked this for your ${clockLabel(now)}`
  const why = pick.slot === 'weekly'
    ? (now.getDay() === 1 ? 'Because Mondays start heavy' : 'Because Monday starts on Sunday night')
    : pick.promoted ? "Because you've already had one reset this slot" : BECAUSE[pick.block]
  return { picked, because: `${why} · ${secLabel(pick.hero.duration_sec)}` }
}
