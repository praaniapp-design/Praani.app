/**
 * Programs — short multi-day sequences of existing resets (docs/content-v2/PLAN.md §1(c), §3).
 * Day = intro clip (audio when present, text otherwise) → core reset → one-line action card → Better/Same.
 * One day unlocks per calendar day. Intro audio lands later as CSV rows with type=program_intro and ids
 * `program-<code>-day<N>-intro` / `program-<code>-complete`; the day plays them automatically once built.
 * Source copy: docs/content-v2/scripts/program-01-work-stress-reset-7d-intros.md.
 */
import { RESET_BY_ID } from './resets'

export interface ProgramDay {
  n: number
  title: string
  /** Spoken intro, text version (shown always, read when the clip is missing). */
  intro: string
  /** Core reset track id. */
  core: string
  /** One-line action for the day. */
  action: string
}

export interface Program {
  id: string
  /** Short code used in clip ids: program-<code>-day<N>-intro. */
  code: string
  title: string
  /** Card line, e.g. "7 days · 2 min a day". */
  sub: string
  goal: string
  days: ProgramDay[]
  completion: string
  /** Release order on Explore. */
  order: number
  /** false = cores may be live but intros/copy not yet reviewed; shows as "Soon". */
  released?: boolean
  /** Days only open from this local hour (Switch Off After Work = evenings). */
  unlockHour?: number
}

export const introClipId = (p: Pick<Program, 'code'>, n: number) =>
  `program-${p.code}-day${n}-intro`
export const completeClipId = (p: Pick<Program, 'code'>) => `program-${p.code}-complete`

export const PROGRAMS: Program[] = [
  {
    id: 'work-stress-reset-7d',
    code: 'wsr',
    title: 'Work Stress Reset',
    sub: '7 days · about 2 min a day',
    goal: 'A week of small tools for the seven most common stress points of a workday.',
    order: 1,
    completion:
      "Seven days done. You now have a reset for the inbox, the urgent asks, the meetings, the replies, the yeses, and the end of the day. They're all in Explore, ready whenever work gets loud.",
    days: [
      {
        n: 1,
        title: 'Notice the Load',
        core: 'too-much-to-do',
        action: 'Write the three things taking up the most space in your head.',
        intro:
          'Day one. This week is about carrying work without it carrying you. Today, we just see the load clearly. After this reset, write down the three things taking up the most space in your head.',
      },
      {
        n: 2,
        title: 'Decide Before the Inbox',
        core: 'before-the-inbox-opens',
        action: 'Before you open mail tomorrow, write your one thing and its time.',
        intro:
          'Day two. Yesterday you saw the load. Today, you choose what comes first, before anyone else does. Tomorrow morning, before you open mail, write your one thing.',
      },
      {
        n: 3,
        title: 'Not Everything Is Urgent',
        core: 'when-everyone-wants-it-now',
        action: 'Ask one person: by when exactly do you need this?',
        intro:
          "Day three. A lot of stress at work isn't the work. It's everyone's urgency landing at once. Today's action is small. Ask one person, by when exactly do you need this?",
      },
      {
        n: 4,
        title: 'Between Meetings',
        core: 'between-back-to-back-meetings',
        action: 'After every meeting today: one line, next step and owner.',
        intro:
          'Day four. Meetings drain you more when you carry one into the next. Today, after every meeting, write one line. The next step, and who owns it.',
      },
      {
        n: 5,
        title: "Respond, Don't React",
        core: 'before-you-reply',
        action: 'Wait ten minutes before answering one message that stings.',
        intro:
          'Day five. Some messages land hard. The first reply is rarely the best one. Today, pick one message that stings, and wait ten minutes before you answer it.',
      },
      {
        n: 6,
        title: 'Hold a Line',
        core: 'saying-no-clearly',
        action: "Say 'Let me check what I have and come back to you' once today.",
        intro:
          'Day six. Saying yes to everything is one of the quietest sources of stress. Today, use one sentence at least once. Let me check what I have, and come back to you.',
      },
      {
        n: 7,
        title: 'Leave It at Work',
        core: 'end-of-the-day-leave-work-where-it-is',
        action: 'Choose your shutdown line and say it when you close the laptop.',
        intro:
          'Day seven. This week you practised choosing first, asking when, pausing, and holding a line. Today, close the day on purpose. Pick a line for when you shut the laptop. Something like, done for today.',
      },
    ],
  },
  {
    id: 'calm-before-meetings-5d',
    released: true,
    code: 'cbm',
    title: 'Calm Before Meetings',
    sub: '5 days · about 2 min a day',
    goal: 'Walk into any meeting, presentation or hard conversation steadier.',
    order: 2,
    completion:
      "Five days, five meetings' worth of practice. You now have a way into any room, and a way out of it when it doesn't land. Use the step that helped most before your next meeting.",
    days: [
      {
        n: 1,
        title: 'Walk In Steady',
        core: 'before-an-important-meeting',
        action: 'Before your next meeting, write the one outcome you want.',
        intro:
          "Day one. Most meeting nerves come from not knowing what you're walking in for. So today, before your next meeting, write down the one outcome you want from it. Just one.",
      },
      {
        n: 2,
        title: 'The First Thirty Seconds',
        core: 'before-a-presentation',
        action: 'Say your opening line out loud once before you present.',
        intro:
          'Day two. If the first thirty seconds of a presentation go well, the rest usually follows. Today, before you present, say your opening line out loud once. Even quietly, at your desk.',
      },
      {
        n: 3,
        title: 'Say the Hard Thing',
        core: 'before-a-difficult-conversation',
        action: 'Write the one sentence you must say, before the conversation.',
        intro:
          "Day three. Some conversations you've been putting off. Today, before you have one, write the one sentence you must say. If nothing else gets said, that one should.",
      },
      {
        n: 4,
        title: 'Your One-on-One',
        core: 'before-your-one-on-one',
        action: 'Bring one update, one ask, one question to your next 1:1.',
        intro:
          "Day four. Your one-on-one is your meeting too, not just your manager's. Before the next one, note three things. One update, one ask, and one question. Bring them with you.",
      },
      {
        n: 5,
        title: "When It Didn't Land",
        core: 'when-you-feel-criticised',
        action: 'Write one thing that went well and one thing to change.',
        intro:
          "Day five. Not every meeting goes to plan, and that's part of the work. After this reset, write two lines. One thing that went well. And one thing you'd change next time.",
      },
    ],
  },
  {
    id: 'switch-off-after-work-5d',
    released: true,
    code: 'soa',
    title: 'Switch Off After Work',
    sub: '5 evenings · about 2 min',
    goal: 'Five evenings to build a clear end to the workday.',
    order: 3,
    unlockHour: 17,
    completion:
      "Five evenings. You've closed the laptop, come home, stopped on time, parked tomorrow, and ended the day. Keep the one that worked best, and do it tonight too.",
    days: [
      {
        n: 1,
        title: 'Close the Laptop',
        core: 'end-of-the-day-leave-work-where-it-is',
        action: 'Say your shutdown line when you close the laptop.',
        intro:
          "Evening one. Work ends when you decide it does, not when the inbox is empty. Today, choose a shutdown line, something like, that's it for today. Say it when you close the laptop.",
      },
      {
        n: 2,
        title: 'The Way Home',
        core: 'on-the-way-home',
        action: 'No work apps on the way home today.',
        intro:
          'Evening two. The space between work and home is where switching off starts. So today, on the way home, keep the work apps closed. Mail and chat can wait until morning.',
      },
      {
        n: 3,
        title: "When You're Still Working",
        core: 'working-late-again',
        action: "Set a stop time and write where you'll restart.",
        intro:
          "Evening three. Some days run late, and that's okay once in a while. Tonight, set a stop time and keep to it. Before you close, write one line on where you'll restart tomorrow.",
      },
      {
        n: 4,
        title: 'Park Tomorrow',
        core: 'before-sleep-park-tomorrow',
        action: "Write tomorrow's list before bed.",
        intro:
          "Evening four. Tomorrow keeps you up only when it has nowhere to go. So give it somewhere. Before bed tonight, write tomorrow's list. A few words each is enough.",
      },
      {
        n: 5,
        title: 'The Day Is Over',
        core: 'the-day-is-over',
        action: "Charge your phone outside arm's reach tonight.",
        intro:
          "Evening five. The last one. Tonight, after this reset, put your phone on charge somewhere outside arm's reach. If work comes to mind, it can wait. The day is over.",
      },
    ],
  },
  {
    id: 'confidence-at-work-7d',
    released: true,
    code: 'caw',
    title: 'Confidence at Work',
    sub: '7 days · about 2 min a day',
    goal: 'Separate your performance from your worth, handle feedback, and get seen.',
    order: 4,
    completion:
      "Seven days. You've looked at what you actually know, taken the useful part of feedback, and made your work visible. That's what confidence at work looks like. It's a practice, not a feeling.",
    days: [
      {
        n: 1,
        title: 'What You Actually Know',
        core: 'when-you-doubt-yourself',
        action: 'Write three things you did well this month.',
        intro:
          "Day one. Confidence isn't feeling sure. It's acting on what you know. Today, after this reset, write down three things you did well this month. Small ones count.",
      },
      {
        n: 2,
        title: 'Feedback Without the Sting',
        core: 'when-you-feel-criticised',
        action: 'From one piece of feedback, write the one useful line.',
        intro:
          "Day two. Feedback stings, and some of it is still useful. Take one piece of feedback you've had recently. Write down the one line in it worth keeping. Let the rest go.",
      },
      {
        n: 3,
        title: 'After the Appraisal',
        core: 'after-a-tough-appraisal',
        action: 'Write two questions to ask your manager.',
        intro:
          'Day three. A rating is information about this cycle, not a verdict on you. Today, write two questions to ask your manager about it. Questions first. Decisions can come later.',
      },
      {
        n: 4,
        title: 'Being Seen',
        core: 'feeling-left-out-or-overlooked',
        action: 'Share one piece of your work with one person who should see it.',
        intro:
          "Day four. Good work that nobody sees doesn't count for much at review time. Today, share one piece of your work with one person who should see it. A short message is enough.",
      },
      {
        n: 5,
        title: 'Saying No Upward',
        core: 'when-your-manager-asks-for-more',
        action: "Ask 'which of these should move?' once this week.",
        intro:
          'Day five. Saying no to your manager is a skill, not a risk. This week, when something new lands, ask one question. Which of these should move? Then let them decide.',
      },
      {
        n: 6,
        title: 'Your Own Measure',
        core: 'when-you-compare-yourself',
        action: "Write one line: what you can do now that you couldn't a year ago.",
        intro:
          "Day six. Someone else's progress isn't your scoreboard. Today, write one line. Something you can do now that you couldn't do a year ago. That's the only comparison that counts.",
      },
      {
        n: 7,
        title: 'After a Setback',
        core: 'after-a-setback',
        action: 'Name the lesson in one sentence, then let the rest go.',
        intro:
          'Day seven. Confident people still have setbacks. They just recover faster. Think of a recent one. Name the lesson in one sentence. Then let the rest of it go.',
      },
    ],
  },
  {
    id: 'focus-and-start-5d',
    released: true,
    code: 'fcs',
    title: 'Focus and Start',
    sub: '5 days · about 2 min a day',
    goal: 'Get started when you are stuck, and stay on one thing when your head is everywhere.',
    order: 5,
    completion:
      "Five days done. You can start small, empty the open tabs, hold one task, pick the one thing, and sort what is truly urgent. They're all in Explore for the next time your focus slips.",
    days: [
      {
        n: 1,
        title: 'Start Small',
        core: 'when-you-cant-start',
        action: 'Choose one small step you can finish in two minutes, and do it now.',
        intro:
          "Day one. Starting is the hardest part of most tasks, and you don't need to feel ready for it. Today, after this reset, choose one small step you can finish in two minutes. Then do it.",
      },
      {
        n: 2,
        title: 'Empty the Tabs',
        core: 'too-many-tabs-open',
        action: 'Write three open items, close every tab that is not your task.',
        intro:
          "Day two. When your head has too many tabs open, it isn't that you can't focus. Unfinished things are tapping you on the shoulder. Today, write down three of them. Then close every tab that isn't your task.",
      },
      {
        n: 3,
        title: 'One Task, One Screen',
        core: 'when-you-cant-focus',
        action: 'Work on one task, on one screen, for the next 25 minutes.',
        intro:
          "Day three. Your attention will wander, and that's normal. The skill is coming back each time you notice. Today, pick one task, keep one screen, and stay with it for 25 minutes.",
      },
      {
        n: 4,
        title: 'Pick the One Thing',
        core: 'pick-the-one-thing',
        action: 'Name the one thing that matters most today, and do it first.',
        intro:
          'Day four. When everything is asking for you, the list is not the problem. The order is. Today, after this reset, name the one thing that matters most. Do that one first.',
      },
      {
        n: 5,
        title: 'Urgent or Just Loud',
        core: 'when-everything-feels-urgent',
        action: 'Ask once: what happens if this waits an hour? Then decide.',
        intro:
          'Day five. Not everything that feels urgent is important, and not everything important is needed right now. Today, when something lands loud, ask one question. What happens if this waits an hour?',
      },
    ],
  },
  {
    id: 'first-week-7d',
    code: 'fwp',
    title: 'First Week with Praani',
    sub: '7 days · about a minute a day',
    goal: 'Seven small skills for anyone new to this: breath, body, thoughts, feelings, the pause, rest, and your own kit.',
    order: 6,
    completion:
      'Seven days, seven skills. You now have a breath, a body check, a way to quiet loud thoughts, words for feelings, a pause, and a rest routine. Use them anywhere, any time.',
    days: [
      {
        n: 1,
        title: 'One Breath',
        core: 'fw-day1-one-breath',
        action: 'Use one slow breath before one reply today.',
        intro:
          'Day one. Welcome. This week teaches one small skill a day, each about a minute. Today, the simplest one, and the one you will use most.',
      },
      {
        n: 2,
        title: 'Where Stress Sits',
        core: 'fw-day2-body',
        action: 'Check your stress spot three times today and let it go.',
        intro:
          'Day two. Yesterday you learned one breath. Today, find where stress lives in your body, so you can catch it early.',
      },
      {
        n: 3,
        title: 'Thoughts Are Not Facts',
        core: 'fw-day3-thoughts',
        action: "Put 'I'm having the thought' in front of one heavy thought.",
        intro:
          "Day three. Today's skill changes how loud your own mind sounds, without arguing with it. Four small words do the work.",
      },
      {
        n: 4,
        title: 'Name It to Tame It',
        core: 'fw-day4-feelings',
        action: 'Name your feeling morning, afternoon and night.',
        intro:
          "Day four. Today you'll put an exact word to what you feel, and watch it soften a little. It takes ten seconds.",
      },
      {
        n: 5,
        title: 'The Pause',
        core: 'fw-day5-pause',
        action: 'Notice, breathe, choose, once today.',
        intro:
          'Day five. Today, the gap between something happening and your reaction, and how to widen it. Three seconds can change a whole day.',
      },
      {
        n: 6,
        title: 'Rest on Purpose',
        core: 'fw-day6-rest',
        action: 'Dim the lights thirty minutes before bed tonight.',
        intro:
          'Day six. Today is about rest you choose, not rest you collapse into late at night. Tonight you set up a short runway.',
      },
      {
        n: 7,
        title: 'Your Own Kit',
        core: 'fw-day7-your-kit',
        action: 'Pair one skill with one moment in your day.',
        intro:
          'Day seven. The last day. Today you put the whole week together into a kit that fits your own day.',
      },
    ],
  },
]
export const PROGRAM_BY_ID: Record<string, Program> = Object.fromEntries(
  PROGRAMS.map((p) => [p.id, p])
)

/** Playable = every core reset is in the live catalogue. Others show on Explore as "Soon". */
export function programReady(p: Program, have: Record<string, unknown> = RESET_BY_ID): boolean {
  return p.released !== false && p.days.every((d) => !!have[d.core])
}

/** The program Praani invites people into first. */
export const FIRST_PROGRAM_ID = 'work-stress-reset-7d'

/** Released + playable programs, in display order. Membership copy derives counts from this. */
export const releasedPrograms = (): Program[] =>
  PROGRAMS.filter((p) => programReady(p)).sort((a, b) => a.order - b.order)

/** "7-Day Work Stress Reset" style name. */
export const programName = (p: Program) => `${p.days.length}-Day ${p.title}`

/** Copy for what membership includes: "the 7-Day Work Stress Reset" (one program) or
 *  "short courses like the 7-Day Work Stress Reset" (several). */
export function coursesPhrase(list: Program[] = releasedPrograms()): string {
  const first = list.find((p) => p.id === FIRST_PROGRAM_ID) ?? list[0]
  if (!first) return 'short courses'
  return list.length > 1
    ? `short courses like the ${programName(first)}`
    : `the ${programName(first)}`
}

/** Compact: "2 short courses" / "the 7-day course" (tight cards). */
export function coursesShort(list: Program[] = releasedPrograms()): string {
  if (list.length > 1) return `${list.length} short courses`
  return list[0] ? `the ${list[0].days.length}-day course` : 'short courses'
}

/** Resolve a route param to a program: exact id, or the slug without its "-Nd" suffix. */
export function resolveProgram(param?: string | null): Program | undefined {
  if (!param) return PROGRAM_BY_ID[FIRST_PROGRAM_ID]
  const key = String(param).trim().toLowerCase()
  return PROGRAM_BY_ID[key] ?? PROGRAMS.find((p) => p.id.replace(/-\d+d$/, '') === key)
}
