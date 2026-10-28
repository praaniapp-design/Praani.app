/**
 * Which push reminders are due right now for one subscription. Pure: shared by the
 * send-due-reminders edge function and jest. Times are minutes after local midnight.
 */
export interface PushSchedule {
  /** Daily reminders, e.g. the check-in or a reset. */
  reminders: { minutes: number; title: string; body: string; url: string }[]
  weekdaysOnly: boolean
  /** 0 = off. Desk break every N minutes between workStart and workEnd. */
  deskEveryMin: number
  workStart: number
  workEnd: number
  /** Minutes east of UTC (India = 330). */
  tzOffsetMin: number
}

export interface DuePush {
  key: string
  title: string
  body: string
  url: string
}

const DESK_LINES = [
  {
    title: 'Eye break · 20 seconds',
    body: 'Look at something far away and blink slowly.',
    url: '/stretches',
  },
  { title: 'Posture reset', body: 'Feet flat, shoulders down, chin gently in.', url: '/stretches' },
  {
    title: 'Stand and reach',
    body: 'Thirty seconds out of the chair. Your back will thank you.',
    url: '/stretches',
  },
]

export function localClock(
  nowUtcMs: number,
  tzOffsetMin: number
): { day: string; minutes: number; weekday: number } {
  const d = new Date(nowUtcMs + tzOffsetMin * 60000)
  const p = (v: number) => String(v).padStart(2, '0')
  return {
    day: `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`,
    minutes: d.getUTCHours() * 60 + d.getUTCMinutes(),
    weekday: d.getUTCDay(),
  }
}

/**
 * Due when the slot time falls in (now - windowMin, now]. `sent` holds keys already sent, so a
 * reminder never repeats even if the cron runs twice in a window.
 */
export function duePushes(
  s: PushSchedule,
  nowUtcMs: number,
  sent: string[] = [],
  windowMin = 5
): DuePush[] {
  const { day, minutes, weekday } = localClock(nowUtcMs, s.tzOffsetMin ?? 330)
  const inWindow = (m: number) => m <= minutes && m > minutes - windowMin
  const out: DuePush[] = []
  const workday = !(s.weekdaysOnly && (weekday === 0 || weekday === 6))
  for (const r of workday ? s.reminders ?? [] : []) {
    const key = `${day}:r:${r.minutes}`
    if (inWindow(r.minutes) && !sent.includes(key))
      out.push({ key, title: r.title, body: r.body, url: r.url })
  }
  // Monthly recap: the 1st of each month at 10:00 local, pointing at last month's recap.
  const mkey = `${day}:m`
  if (day.endsWith('-01') && inWindow(600) && !sent.includes(mkey)) {
    out.push({
      key: mkey,
      title: 'Your month with Praani',
      body: 'Last month, counted honestly. Take a look.',
      url: '/recap?span=month',
    })
  }
  const every = s.deskEveryMin ?? 0
  if (workday && every >= 30 && s.workEnd > s.workStart) {
    for (let m = s.workStart + every, i = 0; m < s.workEnd; m += every, i++) {
      const key = `${day}:d:${m}`
      if (inWindow(m) && !sent.includes(key)) {
        const l = DESK_LINES[i % DESK_LINES.length]
        out.push({ key, ...l })
      }
    }
  }
  return out.slice(0, 2)
}

export function sanitizeSchedule(raw: unknown): PushSchedule {
  const o = (raw ?? {}) as Record<string, unknown>
  const int = (v: unknown, lo: number, hi: number, d: number) => {
    const n = Math.round(Number(v))
    return Number.isFinite(n) && n >= lo && n <= hi ? n : d
  }
  const str = (v: unknown, max: number, d: string) =>
    typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : d
  const list = Array.isArray(o.reminders) ? o.reminders.slice(0, 4) : []
  return {
    reminders: list.map((r: Record<string, unknown>) => ({
      minutes: int(r?.minutes, 0, 1439, 600),
      title: str(r?.title, 60, 'Praani'),
      body: str(r?.body, 140, 'A one-minute reset is waiting.'),
      url: typeof r?.url === 'string' && /^\/[a-z0-9\-/?=&]*$/i.test(r.url) ? r.url : '/',
    })),
    weekdaysOnly: o.weekdaysOnly !== false,
    deskEveryMin: [0, 30, 45, 60, 90].includes(Number(o.deskEveryMin)) ? Number(o.deskEveryMin) : 0,
    workStart: int(o.workStart, 0, 1439, 570),
    workEnd: int(o.workEnd, 0, 1439, 1110),
    tzOffsetMin: int(o.tzOffsetMin, -720, 840, 330),
  }
}
