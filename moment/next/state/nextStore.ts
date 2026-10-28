/**
 * Local-only stores for the next-phase features (AsyncStorage → localStorage on web).
 * Only you see this: nothing here leaves the device unless you ask for a calm line (Park the Thought,
 * when the AI flag is on, sends the text once and keeps no copy on the server).
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { VoiceLang } from '../content/languages'
import type { SleepEntry } from '../logic/sleep'
import type { CheckIn } from '../logic/checkin'

async function read<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key)
    return raw ? ({ ...(fallback as object), ...JSON.parse(raw) } as T) : fallback
  } catch {
    return fallback
  }
}
async function readList<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key)
    const v = raw ? JSON.parse(raw) : []
    return Array.isArray(v) ? v : []
  } catch {
    return []
  }
}
async function write(key: string, v: unknown): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* storage unavailable */
  }
}

/* ---------- Workday shift (Day Bookends) ---------- */
export interface Shift {
  /** Minutes after midnight. Night shifts simply have start > end. */
  start: number
  end: number
  set: boolean
}
export const DEFAULT_SHIFT: Shift = { start: 9 * 60 + 30, end: 18 * 60 + 30, set: false }
const SHIFT_KEY = 'praani.next.shift.v1'
export const loadShift = () => read<Shift>(SHIFT_KEY, DEFAULT_SHIFT)
export const saveShift = (s: Shift) => write(SHIFT_KEY, { ...s, set: true })

/* ---------- Bookend notes ---------- */
export interface BookendEntry {
  kind: 'start' | 'close'
  day: string
  at: number
  note?: string
}
const BOOK_KEY = 'praani.next.bookends.v1'
export const loadBookends = () => readList<BookendEntry>(BOOK_KEY)
export async function addBookend(e: BookendEntry): Promise<BookendEntry[]> {
  const list = (await loadBookends()).filter((x) => !(x.day === e.day && x.kind === e.kind))
  list.push(e)
  await write(BOOK_KEY, list.slice(-800))
  return list
}

/* ---------- Parked thoughts ---------- */
export interface ParkedThought {
  id: string
  at: number
  text: string
  calm: string
  tag: string
  /** Set when revisited ("Friday look-back"). */
  revisited?: 'lighter' | 'same' | 'done'
}
const PARK_KEY = 'praani.next.parked.v1'
export const loadParked = () => readList<ParkedThought>(PARK_KEY)
export async function saveParked(list: ParkedThought[]): Promise<void> {
  await write(PARK_KEY, list.slice(-500))
}
export async function addParked(t: ParkedThought): Promise<ParkedThought[]> {
  const list = await loadParked()
  list.push(t)
  await saveParked(list)
  return list
}
export async function deleteAllParked(): Promise<void> {
  await write(PARK_KEY, [])
}

/* ---------- Desk Body Timer ---------- */
export interface DeskPrefs {
  on: boolean
  everyMin: number
  moves: string[]
}
export const DEFAULT_DESK: DeskPrefs = {
  on: false,
  everyMin: 45,
  moves: ['eyes', 'posture', 'water', 'stand'],
}
const DESK_KEY = 'praani.next.desk.v1'
export const loadDesk = () => read<DeskPrefs>(DESK_KEY, DEFAULT_DESK)
export const saveDesk = (p: DeskPrefs) => write(DESK_KEY, p)
export interface DeskDone {
  id: string
  at: number
}
const DESK_LOG = 'praani.next.desklog.v1'
export const loadDeskLog = () => readList<DeskDone>(DESK_LOG)
export async function logDesk(id: string, at = Date.now()): Promise<void> {
  const l = await loadDeskLog()
  l.push({ id, at })
  await write(DESK_LOG, l.slice(-1000))
}

/* ---------- Meeting prep log (no text stored unless saved) ---------- */
export interface MeetingDone {
  kind: string
  at: number
  script?: string[]
}
const MEET_KEY = 'praani.next.meetings.v1'
export const loadMeetings = () => readList<MeetingDone>(MEET_KEY)
export async function logMeeting(m: MeetingDone): Promise<void> {
  const l = await loadMeetings()
  l.push(m)
  await write(MEET_KEY, l.slice(-300))
}

/* ---------- Life-stage track progress ---------- */
export interface TrackProgress {
  active?: string
  done: Record<string, number[]>
}
const TRACK_KEY = 'praani.next.lifetracks.v1'
export const loadTrackProgress = () => read<TrackProgress>(TRACK_KEY, { done: {} })
export async function markTrackDay(trackId: string, day: number): Promise<TrackProgress> {
  const p = await loadTrackProgress()
  const d = new Set(p.done[trackId] ?? [])
  d.add(day)
  const next = { active: trackId, done: { ...p.done, [trackId]: [...d].sort((a, b) => a - b) } }
  await write(TRACK_KEY, next)
  return next
}
export async function setActiveTrack(trackId: string): Promise<void> {
  const p = await loadTrackProgress()
  await write(TRACK_KEY, { ...p, active: trackId })
}

/* ---------- Voice language + renewal gift + first minute ---------- */
const LANG_KEY = 'praani.next.lang.v1'
export const loadLang = async (): Promise<VoiceLang> =>
  (await read<{ lang: VoiceLang }>(LANG_KEY, { lang: 'en' })).lang
export const saveLang = (lang: VoiceLang) => write(LANG_KEY, { lang })

const GIFT_KEY = 'praani.next.gift.v1'
export const loadGift = async () => (await read<{ id?: string }>(GIFT_KEY, {})).id
export const saveGift = (id: string) => write(GIFT_KEY, { id })

const NUDGE_KEY = 'praani.next.smartnudge.v1'
export const loadNudgeDismissed = async () => (await read<{ at?: number }>(NUDGE_KEY, {})).at
export const dismissNudge = () => write(NUDGE_KEY, { at: Date.now() })

/* ---------- Sleep log (Sleep kit) ---------- */
const SLEEP_KEY = 'praani.next.sleep.v1'
export const loadSleep = () => readList<SleepEntry>(SLEEP_KEY)
export async function addSleep(e: SleepEntry): Promise<SleepEntry[]> {
  const l = (await loadSleep()).filter((x) => x.day !== e.day)
  l.push(e)
  await write(SLEEP_KEY, l.slice(-400))
  return l
}
const WIND_KEY = 'praani.next.winddown.v1'
export const loadWindDown = () => read<{ min: number }>(WIND_KEY, { min: 30 })
export const saveWindDown = (min: number) => write(WIND_KEY, { min })

/* ---------- Focus blocks ---------- */
export interface FocusDone {
  at: number
  min: number
  label?: string
}
const FOCUS_KEY = 'praani.next.focus.v1'
export const loadFocus = () => readList<FocusDone>(FOCUS_KEY)
export async function logFocus(f: FocusDone): Promise<void> {
  const l = await loadFocus()
  l.push(f)
  await write(FOCUS_KEY, l.slice(-1000))
}

/* ---------- Mood + energy check-ins ---------- */
const CHECK_KEY = 'praani.next.checkins.v1'
export const loadCheckIns = () => readList<CheckIn>(CHECK_KEY)
export async function addCheckIn(c: CheckIn): Promise<CheckIn[]> {
  const l = (await loadCheckIns()).filter((x) => x.day !== c.day)
  l.push(c)
  await write(CHECK_KEY, l.slice(-800))
  return l
}

export function localDay(d = new Date()): string {
  const p = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/* ---------- WHO-5 / PHQ-4 self-checks (score only, on this phone) ---------- */
import type { SavedSelfCheck } from '../logic/selfCheck'
const SELF_KEY = 'praani.next.selfchecks.v1'
export const loadSelfChecks = () => readList<SavedSelfCheck>(SELF_KEY)
export async function addSelfCheck(c: SavedSelfCheck): Promise<SavedSelfCheck[]> {
  const l = await loadSelfChecks()
  l.push(c)
  await write(SELF_KEY, l.slice(-200))
  return l
}
export async function clearSelfChecks(): Promise<void> {
  await write(SELF_KEY, [])
}
