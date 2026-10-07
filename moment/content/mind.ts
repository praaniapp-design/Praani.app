/**
 * "What's on your mind?" taxonomy — mood → situation → need.
 * Options are derived from track tags (see logic/mindRoute.ts), so adding a tagged track unlocks options.
 */
export type MoodId = 'overwhelmed' | 'worried' | 'upset' | 'drained' | 'scattered' | 'doubting' | 'stuck' | 'okay'
export type SituationId =
  | 'too_much' | 'conversation_ahead' | 'someone_upset' | 'criticised' | 'mistake' | 'setback'
  | 'waiting' | 'decision' | 'cant_start' | 'urgent' | 'switch_off' | 'say_no' | 'about_to_reply'
  | 'low_energy' | 'cant_focus'
export type NeedId = 'calm' | 'clear' | 'confident' | 'let_go' | 'get_going'

export interface MindTags { mood: MoodId[]; situation: SituationId[]; need: NeedId[] }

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
  { id: 'conversation_ahead', label: 'A meeting or conversation ahead', reflect: 'Something important is coming up' },
  { id: 'someone_upset', label: 'Someone upset me', reflect: 'Someone got under your skin' },
  { id: 'criticised', label: 'Got criticised', reflect: 'That feedback is still with you' },
  { id: 'mistake', label: 'Made a mistake', reflect: "A mistake is playing on your mind" },
  { id: 'setback', label: "Something didn't go well", reflect: "Something didn't go the way you wanted" },
  { id: 'waiting', label: 'Waiting to hear back', reflect: "You're stuck waiting on an answer" },
  { id: 'decision', label: 'A decision to make', reflect: "There's a call you need to make" },
  { id: 'cant_start', label: "Can't get started", reflect: "Starting feels harder than it should" },
  { id: 'cant_focus', label: "Can't focus", reflect: 'Your attention keeps slipping away' },
  { id: 'low_energy', label: 'Running low on energy', reflect: "You're running low" },
  { id: 'switch_off', label: "Work won't switch off", reflect: "Work is still running in your head" },
  { id: 'say_no', label: 'Need to say no', reflect: "You need to hold a line" },
  { id: 'about_to_reply', label: 'About to reply', reflect: "You're about to respond" },
]

export const NEEDS: { id: NeedId; label: string; verb: string }[] = [
  { id: 'calm', label: 'Calm down', verb: 'settle' },
  { id: 'clear', label: 'Get clear', verb: 'get clear' },
  { id: 'confident', label: 'Feel confident', verb: 'feel steady and sure' },
  { id: 'let_go', label: 'Let it go', verb: 'put it down' },
  { id: 'get_going', label: 'Get going', verb: 'get moving again' },
]

/** Tags authored from docs/reset-transcripts. Every track must have an entry (tested). */
export const MIND_TAGS: Record<string, MindTags> = {
  'start-your-day-with-clarity': { mood: ['okay', 'overwhelmed', 'scattered'], situation: ['too_much', 'cant_start'], need: ['clear', 'get_going'] },
  'midday-reset-without-losing-momentum': { mood: ['okay', 'drained', 'scattered'], situation: ['low_energy', 'too_much'], need: ['clear', 'get_going'] },
  'when-the-day-feels-heavy': { mood: ['drained', 'overwhelmed'], situation: ['low_energy', 'too_much'], need: ['get_going', 'clear'] },
  'when-you-feel-drained': { mood: ['drained'], situation: ['low_energy'], need: ['get_going', 'calm'] },
  'end-of-the-day-leave-work-where-it-is': { mood: ['overwhelmed', 'worried', 'drained'], situation: ['switch_off'], need: ['let_go', 'calm'] },
  'the-day-is-over': { mood: ['worried', 'drained', 'overwhelmed'], situation: ['switch_off'], need: ['let_go', 'calm'] },
  'when-you-cant-start': { mood: ['stuck', 'overwhelmed'], situation: ['cant_start'], need: ['get_going'] },
  'too-much-to-do': { mood: ['overwhelmed', 'scattered'], situation: ['too_much'], need: ['clear', 'calm'] },
  'before-an-important-meeting': { mood: ['worried', 'doubting'], situation: ['conversation_ahead'], need: ['calm', 'confident'] },
  'before-you-reply': { mood: ['upset', 'worried'], situation: ['about_to_reply'], need: ['calm', 'clear'] },
  'after-a-difficult-interaction': { mood: ['upset'], situation: ['someone_upset'], need: ['let_go', 'calm'] },
  'saying-no-clearly': { mood: ['overwhelmed', 'worried'], situation: ['say_no', 'too_much'], need: ['confident', 'clear'] },
  'when-youre-worried-about-a-mistake': { mood: ['worried', 'doubting'], situation: ['mistake'], need: ['calm', 'let_go'] },
  'when-someone-upset-you': { mood: ['upset'], situation: ['someone_upset'], need: ['clear', 'let_go'] },
  'when-you-feel-criticised': { mood: ['upset', 'doubting'], situation: ['criticised'], need: ['let_go', 'clear'] },
  'when-you-cant-focus': { mood: ['scattered', 'stuck'], situation: ['cant_focus'], need: ['clear', 'get_going'] },
  'when-you-doubt-yourself': { mood: ['doubting', 'worried'], situation: ['conversation_ahead', 'criticised'], need: ['confident', 'get_going'] },
  'after-a-setback': { mood: ['upset', 'doubting', 'drained'], situation: ['setback', 'mistake'], need: ['let_go', 'get_going'] },
  'when-youre-waiting-for-an-answer': { mood: ['worried', 'scattered'], situation: ['waiting'], need: ['calm', 'let_go'] },
  'before-a-difficult-conversation': { mood: ['worried', 'upset'], situation: ['conversation_ahead'], need: ['confident', 'clear'] },
  'when-you-need-to-make-a-difficult-decision': { mood: ['stuck', 'worried'], situation: ['decision'], need: ['clear', 'confident'] },
  'when-everything-feels-urgent': { mood: ['overwhelmed', 'scattered'], situation: ['urgent', 'too_much'], need: ['clear', 'calm'] },
  '60-second-reset': { mood: ['okay', 'overwhelmed', 'worried', 'drained', 'scattered', 'upset'], situation: [], need: ['calm'] },
}
