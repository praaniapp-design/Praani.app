/**
 * Voice languages. English is live. Hindi and Tamil are scaffolded: the setting, the clip naming
 * (`<clipId>.<lang>.mp3`) and the render queue are in place; scripts need a native-speaker review
 * before rendering (docs/NEXT-VOICE-QUEUE.md). Until a clip exists the app falls back to English.
 */
export type VoiceLang = 'en' | 'hi' | 'ta'

export const VOICE_LANGS: readonly {
  id: VoiceLang
  label: string
  native: string
  ready: boolean
}[] = [
  { id: 'en', label: 'English', native: 'English', ready: true },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी', ready: false },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்', ready: false },
]

/** First 20 resets to translate, in order (most-played moments first). */
export const LANGUAGE_PACK_ORDER: readonly string[] = [
  'just-need-a-reset',
  'too-much-to-do',
  'when-everything-feels-urgent',
  'before-you-reply',
  'when-you-feel-drained',
  'start-your-day-with-clarity',
  'end-of-the-day-leave-work-where-it-is',
  'before-an-important-meeting',
  'the-day-is-over',
  'when-you-cant-focus',
  'when-you-doubt-yourself',
  'after-a-difficult-interaction',
  'saying-no-clearly',
  'when-the-day-feels-heavy',
  'monday-dread',
  'before-sleep-park-tomorrow',
  'between-back-to-back-meetings',
  'get-the-afternoon-back',
  'on-the-way-home',
  'before-a-presentation',
]
