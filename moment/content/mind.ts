/**
 * "What's on your mind?" taxonomy — mood → situation → need.
 * Options are derived from track tags (see logic/mindRoute.ts), so adding a tagged track unlocks options.
 */
import { TRACKS } from './tracks.generated'

/** 'angry' and 'numb' tag life-shelf tracks; not in the mood picker yet (no situation paths). */
export type MoodId =
  | 'overwhelmed'
  | 'worried'
  | 'upset'
  | 'drained'
  | 'scattered'
  | 'doubting'
  | 'stuck'
  | 'angry'
  | 'numb'
  | 'okay'
export type SituationId =
  | 'too_much'
  | 'conversation_ahead'
  | 'someone_upset'
  | 'criticised'
  | 'mistake'
  | 'setback'
  | 'waiting'
  | 'decision'
  | 'cant_start'
  | 'urgent'
  | 'switch_off'
  | 'say_no'
  | 'about_to_reply'
  | 'low_energy'
  | 'cant_focus'
export type NeedId = 'calm' | 'clear' | 'confident' | 'let_go' | 'get_going'

export interface MindTags {
  mood: MoodId[]
  situation: SituationId[]
  need: NeedId[]
}

export const MOODS: { id: MoodId; label: string }[] = [
  { id: 'overwhelmed', label: 'Overwhelmed' },
  { id: 'worried', label: 'Anxious or worried' },
  { id: 'upset', label: 'Frustrated or upset' },
  { id: 'drained', label: 'Drained' },
  { id: 'scattered', label: 'Scattered' },
  { id: 'doubting', label: 'Doubting myself' },
  { id: 'stuck', label: 'Stuck' },
  { id: 'okay', label: 'Okay, just need a reset' },
]

export const SITUATIONS: { id: SituationId; label: string; reflect: string }[] = [
  { id: 'too_much', label: 'Too much on my plate', reflect: 'A lot is landing at once' },
  { id: 'urgent', label: "Everything's urgent", reflect: 'Everything is shouting for attention' },
  {
    id: 'conversation_ahead',
    label: 'A meeting or conversation ahead',
    reflect: 'Something important is coming up',
  },
  { id: 'someone_upset', label: 'Someone upset me', reflect: 'Someone got under your skin' },
  { id: 'criticised', label: 'Got criticised', reflect: 'That feedback is still with you' },
  { id: 'mistake', label: 'Made a mistake', reflect: 'A mistake is playing on your mind' },
  {
    id: 'setback',
    label: "Something didn't go well",
    reflect: "Something didn't go the way you wanted",
  },
  { id: 'waiting', label: 'Waiting to hear back', reflect: "You're stuck waiting on an answer" },
  { id: 'decision', label: 'A decision to make', reflect: "There's a call you need to make" },
  { id: 'cant_start', label: "Can't get started", reflect: 'Starting feels harder than it should' },
  { id: 'cant_focus', label: "Can't focus", reflect: 'Your attention keeps slipping away' },
  { id: 'low_energy', label: 'Running low on energy', reflect: "You're running low" },
  {
    id: 'switch_off',
    label: "Work won't switch off",
    reflect: 'Work is still running in your head',
  },
  { id: 'say_no', label: 'Need to say no', reflect: 'You need to hold a line' },
  { id: 'about_to_reply', label: 'About to reply', reflect: "You're about to respond" },
]

export const NEEDS: { id: NeedId; label: string; verb: string }[] = [
  { id: 'calm', label: 'Calm down', verb: 'settle' },
  { id: 'clear', label: 'Get clear', verb: 'get clear' },
  { id: 'confident', label: 'Feel confident', verb: 'feel steady and sure' },
  { id: 'let_go', label: 'Let it go', verb: 'put it down' },
  { id: 'get_going', label: 'Get going', verb: 'get moving again' },
]

/** Tags per track — from the CSV (moods / situations / needs columns) via tracks.generated.ts. */
export const MIND_TAGS: Record<string, MindTags> = Object.fromEntries(
  TRACKS.map((t) => [t.id, { mood: t.mood, situation: t.situation, need: t.need }])
)
