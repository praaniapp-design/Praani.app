/**
 * Park the Thought: safety check and the offline calm line. Non-clinical. Any sign of crisis skips the
 * calm line and hands off to real people (Get help: Tele-MANAS 14416, emergency 112).
 */
const CRISIS = [
  /\bsuicid/i,
  /\bkill (my ?self|me)\b/i,
  /\bend (it all|my life)\b/i,
  /\bwant to die\b/i,
  /\bself[- ]?harm/i,
  /\bhurt (my ?self)\b/i,
  /\bcut(ting)? myself\b/i,
  /\bno reason to live\b/i,
  /\bbetter off (dead|without me)\b/i,
  /\boverdose\b/i,
  /\babuse[ds]?\b/i,
  /\bunsafe at home\b/i,
  /मरना|आत्महत्या|खुदकुशी/,
  /தற்கொலை|சாக வேண்டும்/,
]

export function isCrisis(text: string): boolean {
  return CRISIS.some((r) => r.test(text))
}

export type ParkTag = 'work' | 'people' | 'future' | 'self' | 'body' | 'other'

const TAG_WORDS: [ParkTag, RegExp][] = [
  [
    'people',
    /\b(manager|boss|team|colleague|client|he|she|they|friend|wife|husband|mother|father|family)\b/i,
  ],
  [
    'work',
    /\b(deadline|project|email|meeting|review|appraisal|task|work|release|target|report|sprint)\b/i,
  ],
  ['future', /\b(will|tomorrow|next|future|what if|layoff|job|career|exam)\b/i],
  ['body', /\b(tired|sleep|headache|sick|pain|exhausted|body)\b/i],
  ['self', /\b(i am|i'm|myself|not good enough|failure|stupid|useless|mistake)\b/i],
]

export function tagThought(text: string): ParkTag {
  return TAG_WORDS.find(([, r]) => r.test(text))?.[0] ?? 'other'
}

const LINES: Record<ParkTag, string[]> = {
  work: [
    'This is parked. The work will still be there; right now, pick the next small step, not the whole thing.',
    'Parked. One task at a time is still progress, and today only needs the next one.',
  ],
  people: [
    'Parked. You cannot control how they act, only how you answer, and that can wait until you are calm.',
    'Parked. Their words are about the moment, not your worth. Decide your reply later.',
  ],
  future: [
    'Parked. This is a "what if", not a "what is". Come back to it on Friday with fresh eyes.',
    'Parked. Tomorrow is not here yet. For now, this hour is enough.',
  ],
  self: [
    'Parked. You would never speak to a friend this way. Try one kinder sentence about yourself.',
    'Parked. One hard moment is not the whole story of you.',
  ],
  body: [
    'Parked. Your body is asking for something: water, a stretch or rest. Give it one of those now.',
    'Parked. Tiredness makes everything louder. A short break will turn the volume down.',
  ],
  other: [
    'Parked. You have put it down for now. You can pick it up on Friday, if it still matters.',
    'Parked. Naming it was the hard part. Let it rest here.',
  ],
}

export function localCalmLine(text: string, seed = Date.now()): { calm: string; tag: ParkTag } {
  const tag = tagThought(text)
  const opts = LINES[tag]
  return { tag, calm: opts[Math.abs(seed) % opts.length] }
}

/** Friday look-back: thoughts parked since last Friday that haven't been revisited yet. */
export function dueForRevisit<T extends { at: number; revisited?: string }>(
  list: T[],
  now: Date
): T[] {
  const isLookback = now.getDay() === 5 || now.getDay() === 6 || now.getDay() === 0
  if (!isLookback) return []
  const weekAgo = now.getTime() - 8 * 86400000
  return list.filter((t) => !t.revisited && t.at >= weekAgo && t.at < now.getTime() - 3600000)
}
