/**
 * Work words kit — on-device only. Templates for saying no, asking for leave and pushing back, plus a
 * rule-based tone softener for a harsh draft. No AI, no network, nothing stored unless the person copies it.
 */
export type WordsKind = 'no' | 'leave' | 'pushback'

export interface WordsInput {
  /** Who it is for: manager, peer, client. */
  to: 'manager' | 'peer' | 'client'
  /** Short free text: the task, the dates, the request. */
  what: string
  /** Optional: what you can offer instead / when. */
  offer?: string
  tone: 'warm' | 'firm'
}

const clean = (s?: string) =>
  (s ?? '')
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/[.!?]+$/, '')

function greet(to: WordsInput['to']): string {
  return to === 'client' ? 'Hi,' : 'Hi,'
}

/** Three drafts per kind, from softest to firmest. Pure, deterministic. */
export function draftWords(kind: WordsKind, i: WordsInput): string[] {
  const what = clean(i.what) || (kind === 'leave' ? 'the dates I mentioned' : 'this')
  const offer = clean(i.offer)
  const firm = i.tone === 'firm'
  const g = greet(i.to)
  if (kind === 'no') {
    const out = [
      `${g} thank you for thinking of me for ${what}. I can't take it on right now without letting my current work slip.${
        offer ? ` I could ${offer} instead, if that helps.` : ' Happy to help find someone who can.'
      }`,
      `${g} I'd like to say yes to ${what}, but my plate is full this week and I want to do my current work well.${
        offer ? ` What I can do is ${offer}.` : ' Could we look at it again next week?'
      }`,
      `${g} I'm not able to take on ${what}. ${
        offer ? `I can ${offer}.` : 'My priorities this week are already committed.'
      }`,
    ]
    return firm ? [out[2], out[1], out[0]] : out
  }
  if (kind === 'leave') {
    const out = [
      `${g} I'd like to take leave on ${what}. I'll wrap up what is due before then${
        offer ? ` and ${offer}` : ' and share a short handover'
      }. Please let me know if that works.`,
      `${g} requesting leave for ${what}. My current tasks are on track, and I'll make sure nothing is blocked while I'm away${
        offer ? ` (${offer})` : ''
      }.`,
      `${g} I'm planning to be on leave on ${what}. ${
        offer
          ? `${offer.charAt(0).toUpperCase()}${offer.slice(1)}.`
          : 'Handover notes will be ready the day before.'
      } I'll apply in the system today.`,
    ]
    return firm ? [out[2], out[1], out[0]] : out
  }
  const out = [
    `${g} I want to get ${what} right, and I'm worried the current plan doesn't give it enough time.${
      offer ? ` Could we ${offer}?` : ' Could we talk through the timeline?'
    }`,
    `${g} I see the need for ${what}. To do it well, something has to move.${
      offer ? ` My suggestion: ${offer}.` : ' Which of my current tasks should wait?'
    }`,
    `${g} I don't think ${what} is workable as planned.${
      offer
        ? ` What I can commit to is ${offer}.`
        : ' I can commit to a smaller first version by the same date.'
    }`,
  ]
  return firm ? [out[2], out[1], out[0]] : out
}

/* ---------------- Tone softener ---------------- */

const SWAPS: [RegExp, string][] = [
  [
    /\bwhy (haven't|didn't|wasn't|isn't) (you|this|it)\b/gi,
    'could you help me understand why $2 $1',
  ],
  [/\bASAP\b/g, 'when you get a chance today'],
  [/\bas soon as possible\b/gi, 'when you get a chance today'],
  [/\bimmediately\b/gi, 'soon'],
  [/\byou need to\b/gi, 'could you please'],
  [/\byou must\b/gi, 'could you please'],
  [/\byou should\b/gi, 'it might help to'],
  [/\byou never\b/gi, "I've noticed you don't always"],
  [/\byou always\b/gi, "I've noticed you often"],
  [/\bthis is unacceptable\b/gi, "this isn't quite what we agreed"],
  [/\bunacceptable\b/gi, 'not what we agreed'],
  [/\bobviously\b/gi, ''],
  [/\bclearly\b/gi, ''],
  [/\bjust\b/gi, ''],
  [/\bper my last (email|mail|message)\b/gi, 'following up on my last $1'],
  [/\bas I (already )?(said|mentioned|told you)\b/gi, 'as mentioned earlier'],
  [/\bI told you\b/gi, 'I mentioned'],
  [/\bwhat were you thinking\b/gi, 'can we talk through the thinking here'],
  [/\bfix (this|it)\b/gi, 'take another look at $1'],
  [/\bdo it\b/gi, 'take this on'],
  [/\bstupid\b/gi, 'confusing'],
  [/\bridiculous\b/gi, 'tricky'],
  [/\bterrible\b/gi, 'not working well'],
  [/\bwrong\b/gi, 'not quite right'],
]

export interface SoftenResult {
  text: string
  changes: number
  notes: string[]
}

/** Rule-based softening: swaps blunt phrases, calms shouting and punctuation, adds a kind open and close. */
export function softenEmail(raw: string): SoftenResult {
  let t = raw.replace(/\r/g, '').trim()
  if (!t) return { text: '', changes: 0, notes: [] }
  const notes: string[] = []
  let changes = 0
  // Shouting: words of 3+ capitals (not short acronyms like PR, QA).
  t = t.replace(/\b[A-Z]{4,}\b/g, (w) => {
    if (w === 'ASAP') return w
    changes++
    return w.toLowerCase()
  })
  if (changes) notes.push('Calmed words in capitals')
  const before = changes
  t = t.replace(/!{2,}/g, () => (changes++, '.')).replace(/\?{2,}/g, () => (changes++, '?'))
  t = t.replace(/!(?=\s|$)/g, () => (changes++, '.'))
  if (changes > before) notes.push('Softened punctuation')
  const b2 = changes
  for (const [re, rep] of SWAPS) {
    t = t.replace(re, (...m) => {
      changes++
      return rep.replace(/\$(\d)/g, (_, n) => String(m[Number(n)] ?? '')).trim()
    })
  }
  if (changes > b2) notes.push('Swapped blunt phrases for kinder ones')
  t = t
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([,.?])/g, '$1')
    .replace(/(^|[.?]\s+)([a-z])/g, (_m, p, c) => p + c.toUpperCase())
  const lower = t.toLowerCase()
  if (!/^(hi|hello|dear|hey|good (morning|afternoon|evening))\b/.test(lower)) {
    t = `Hi, hope your day is going okay.\n\n${t}`
    notes.push('Added a friendly opening')
    changes++
  }
  if (!/(thank|thanks|appreciate|regards|cheers)/.test(lower)) {
    t = `${t}\n\nThanks for your help on this.`
    notes.push('Added a thank-you close')
    changes++
  }
  return { text: t, changes, notes }
}

/** How harsh a draft reads, 0-10, for the before/after meter. Heuristic only. */
export function harshness(raw: string): number {
  if (!raw.trim()) return 0
  let n = 0
  n += (raw.match(/\b[A-Z]{4,}\b/g) ?? []).length * 1.5
  n += (raw.match(/!/g) ?? []).length
  for (const [re] of SWAPS) n += (raw.match(re) ?? []).length * 1.2
  if (!/(thank|thanks|appreciate|please)/i.test(raw)) n += 1.5
  return Math.max(0, Math.min(10, Math.round(n)))
}
