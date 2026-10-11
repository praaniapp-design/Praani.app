/** Program enrolments, local only (AsyncStorage → localStorage on web). No answers, no PII. */
import AsyncStorage from '@react-native-async-storage/async-storage'
import { PROGRAM_BY_ID } from '../content/programs'
import { completeDay, enroll, type DayOutcome, type Enrollment } from '../logic/programs'

const KEY = 'praani.programs.v1'
export interface ProgramState {
  active?: string
  enrollments: Record<string, Enrollment>
}
let mem: ProgramState | null = null

export async function loadPrograms(): Promise<ProgramState> {
  if (mem) {
    return mem
  }
  try {
    const raw = await AsyncStorage.getItem(KEY)
    const v = raw ? JSON.parse(raw) : null
    mem = v && typeof v === 'object' && v.enrollments ? v : { enrollments: {} }
  } catch {
    mem = { enrollments: {} }
  }
  return mem!
}

async function save(s: ProgramState): Promise<ProgramState> {
  mem = s
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* memory only */
  }
  return s
}

/** Start (or resume) a program and make it the active one. */
export async function startProgram(id: string, now = new Date()): Promise<ProgramState> {
  const s = await loadPrograms()
  const p = PROGRAM_BY_ID[id]
  if (!p) {
    return s
  }
  const existing = s.enrollments[id]
  const fresh = !existing || existing.completedAt
  return save({
    active: id,
    enrollments: { ...s.enrollments, [id]: fresh ? enroll(p, now) : existing },
  })
}

export async function finishProgramDay(
  id: string,
  n: number,
  outcome?: DayOutcome,
  now = new Date()
): Promise<ProgramState> {
  const s = await loadPrograms()
  const p = PROGRAM_BY_ID[id]
  const e = s.enrollments[id]
  if (!p || !e) {
    return s
  }
  return save({ ...s, enrollments: { ...s.enrollments, [id]: completeDay(p, e, n, now, outcome) } })
}

/** Tests only. */
export function __resetProgramMem() {
  mem = null
}
