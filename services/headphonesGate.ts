import AsyncStorage from '@react-native-async-storage/async-storage'

const KEY = '@praani/headphonesGate'

export type HeadphonesGateState = { optOut: boolean; lastShownDay: string | null }

export const dayKey = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(
    2,
    '0'
  )}`

/** Pure rule: show unless the user opted out or already saw it today. */
export function shouldShowHeadphonesGate(state: HeadphonesGateState, now: Date = new Date()) {
  if (state.optOut) return false
  return state.lastShownDay !== dayKey(now)
}

export async function readHeadphonesGate(): Promise<HeadphonesGateState> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    if (!raw) return { optOut: false, lastShownDay: null }
    const p = JSON.parse(raw)
    return {
      optOut: p.optOut === true,
      lastShownDay: typeof p.lastShownDay === 'string' ? p.lastShownDay : null,
    }
  } catch {
    return { optOut: false, lastShownDay: null }
  }
}

export async function markHeadphonesGateSeen(
  opts: { optOut?: boolean } = {},
  now: Date = new Date()
) {
  const cur = await readHeadphonesGate()
  const next = { optOut: opts.optOut ? true : cur.optOut, lastShownDay: dayKey(now) }
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  return next
}
