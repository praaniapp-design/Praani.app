export type DayPhase = 'morning' | 'afternoon' | 'evening' | 'night'

export function getDayPhase(): DayPhase {
  const h = new Date().getHours()
  if (h >= 5 && h < 11) {
    return 'morning'
  }
  if (h >= 11 && h < 17) {
    return 'afternoon'
  }
  if (h >= 17 && h < 21) {
    return 'evening'
  }
  return 'night'
}

export const DAY_PHASE_TINT: Record<DayPhase, string> = {
  morning: 'rgba(255, 154, 60, 0.10)',
  afternoon: 'rgba(30, 41, 59, 0.08)',
  evening: 'rgba(30, 27, 75, 0.12)',
  night: 'rgba(3, 3, 10, 0.16)',
}

export const DAY_PHASE_LABEL: Record<DayPhase, string> = {
  morning: 'Good morning',
  afternoon: 'Good afternoon',
  evening: 'Good evening',
  night: 'Good night',
}
