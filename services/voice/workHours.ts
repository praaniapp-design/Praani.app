import AsyncStorage from '@react-native-async-storage/async-storage'
import { DEFAULT_WORK_HOURS, type WorkHours } from '../../data/yoga/voice/moveForNow'

const KEY = 'praani.workHours.v1'

export async function loadWorkHours(): Promise<WorkHours> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    if (!raw) return DEFAULT_WORK_HOURS
    const p = JSON.parse(raw) as Partial<WorkHours>
    if (
      typeof p.startMin === 'number' &&
      typeof p.endMin === 'number' &&
      p.endMin > p.startMin &&
      Array.isArray(p.days)
    ) {
      return { startMin: p.startMin, endMin: p.endMin, days: p.days }
    }
  } catch {}
  return DEFAULT_WORK_HOURS
}
export async function saveWorkHours(w: WorkHours): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(w))
  } catch {}
}
export function fmtMin(m: number): string {
  const h = Math.floor(m / 60)
  const mm = m % 60
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`
}
export function describeWorkHours(w: WorkHours): string {
  const wk = [1, 2, 3, 4, 5].every((d) => w.days.includes(d)) && w.days.length === 5
  const all = w.days.length === 7
  return `${wk ? 'Mon–Fri' : all ? 'Every day' : 'Your days'}, ${fmtMin(w.startMin)} to ${fmtMin(
    w.endMin
  )}`
}
