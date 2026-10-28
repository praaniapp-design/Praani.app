/**
 * Download my data: everything Praani keeps for you, as JSON (plus a CSV of daily check-ins).
 * On-phone data is read from local storage; login tokens are never included. Server data comes from
 * the export-my-data function for a signed-in member.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import { getSupabase } from '../billing/supabase'

/** Keys that hold login tokens or internal caches; never exported. */
export function isExportableKey(k: string): boolean {
  const low = k.toLowerCase()
  if (low.includes('auth-token') || low.includes('access_token') || low.includes('refresh'))
    return false
  if (low.startsWith('sb-') || low.includes('supabase')) return false
  if (low.includes('secret') || low.includes('password') || low.includes('pin')) return false
  return true
}

function parse(v: string | null): unknown {
  if (v == null) return null
  try {
    return JSON.parse(v)
  } catch {
    return v
  }
}

export interface ExportBundle {
  format: 'praani-export-v1'
  exportedAt: string
  note: string
  onThisPhone: Record<string, unknown>
  onOurServer: unknown
}

export function buildBundle(
  local: [string, string | null][],
  server: unknown,
  now = new Date()
): ExportBundle {
  const onThisPhone: Record<string, unknown> = {}
  local.filter(([k]) => isExportableKey(k)).forEach(([k, v]) => (onThisPhone[k] = parse(v)))
  return {
    format: 'praani-export-v1',
    exportedAt: now.toISOString(),
    note: 'Your Praani data. Nothing here has been shared with any employer. Login tokens are left out on purpose.',
    onThisPhone,
    onOurServer: server ?? 'Not signed in, so nothing is stored on our server for you.',
  }
}

const csvCell = (v: unknown) => {
  const s = v == null ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function checkInsCsv(list: unknown): string {
  const rows = Array.isArray(list) ? list : []
  const head = 'day,mood_1_to_5,energy_1_to_5,note'
  return [
    head,
    ...rows.map((r: Record<string, unknown>) =>
      [r.day, r.mood, r.energy, r.note].map(csvCell).join(',')
    ),
  ].join('\n')
}

async function readServer(): Promise<unknown> {
  const sb = getSupabase()
  if (!sb) return null
  const { data: sess } = await sb.auth.getSession()
  if (!sess?.session) return null
  const { data, error } = await sb.functions.invoke('export-my-data', { body: {} })
  if (error) return { error: 'Could not reach our server just now. Try again for the server part.' }
  return data
}

function download(name: string, text: string, type: string) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return
  // eslint-disable-next-line no-undef
  const url = URL.createObjectURL(new globalThis.Blob([text], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export async function downloadMyData(): Promise<{ ok: boolean; keys: number; server: boolean }> {
  const keys = await AsyncStorage.getAllKeys()
  const pairs = (await AsyncStorage.multiGet(keys)) as [string, string | null][]
  const server = await readServer().catch(() => null)
  const bundle = buildBundle(pairs, server)
  const stamp = bundle.exportedAt.slice(0, 10)
  download(`praani-my-data-${stamp}.json`, JSON.stringify(bundle, null, 2), 'application/json')
  const ci = bundle.onThisPhone['praani.next.checkins.v1']
  if (Array.isArray(ci) && ci.length)
    download(`praani-check-ins-${stamp}.csv`, checkInsCsv(ci), 'text/csv')
  return {
    ok: true,
    keys: Object.keys(bundle.onThisPhone).length,
    server: !!server && typeof server === 'object',
  }
}
