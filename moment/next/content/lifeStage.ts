import { RESET_BY_ID } from '../../content/resets'

/**
 * Life-stage tracks: 30 days, one small step a day (a one-line prompt plus a reset we already have).
 * Four weeks of themes; day 29-30 are a look-back. Replaces adding new standalone 7-day courses.
 */
export interface TrackDay {
  day: number
  theme: string
  prompt: string
  trackId: string
}
export interface LifeTrack {
  id: string
  title: string
  for: string
  promise: string
  days: TrackDay[]
}

type Week = { theme: string; tracks: string[]; prompts: string[] }

/** 'new-id|fallback-id': use the track made for this life stage once its audio is live, else the fallback. */
const pickTrack = (spec: string): string =>
  spec.split('|').find((id) => !!RESET_BY_ID[id]) ?? spec.split('|').pop()!

function build(weeks: Week[], closing: [string, string]): TrackDay[] {
  const out: TrackDay[] = []
  weeks.forEach((w, wi) => {
    for (let i = 0; i < 7; i++) {
      out.push({
        day: wi * 7 + i + 1,
        theme: w.theme,
        prompt: w.prompts[i % w.prompts.length],
        trackId: pickTrack(w.tracks[i % w.tracks.length]),
      })
    }
  })
  out.push({ day: 29, theme: 'Look back', prompt: closing[0], trackId: 'the-day-is-over' })
  out.push({
    day: 30,
    theme: 'Look back',
    prompt: closing[1],
    trackId: 'start-your-day-with-clarity',
  })
  return out
}

export const LIFE_TRACKS: readonly LifeTrack[] = [
  {
    id: 'back-after-baby',
    title: 'Back to work after a baby',
    for: 'Returning parents',
    promise: 'Short steps that fit between feeds, meetings and very little sleep.',
    days: build(
      [
        {
          theme: 'Arriving gently',
          tracks: [
            'short-nap-reset|just-need-a-reset',
            'when-you-feel-drained',
            'body-scan-for-bed|start-your-day-with-clarity',
          ],
          prompts: [
            'You do not have to catch up in a week. Pick one thing for today.',
            'Notice one thing that went fine today.',
            'Tiredness is not failure. Rest counts as work this month.',
            'Tell one colleague one thing about your baby. Let work see the whole you.',
            'Write down the one task that truly matters today.',
            'Guilt visits often. You can let it sit without obeying it.',
            'End today by naming one small win.',
          ],
        },
        {
          theme: 'Finding a rhythm',
          tracks: ['pick-the-one-thing', 'between-back-to-back-meetings', 'on-the-way-home'],
          prompts: [
            'Block 30 minutes of focus on your calendar today.',
            'Plan your hand-over time home, and protect it.',
            'Say no to one thing that can wait.',
            'Use your commute as quiet time, not catch-up time.',
            'Ask for one specific help at home this week.',
            'Pick the hour you think most clearly and guard it.',
            'Look at the week: what worked?',
          ],
        },
        {
          theme: 'Confidence back',
          tracks: ['when-you-doubt-yourself', 'before-an-important-meeting', 'saying-no-clearly'],
          prompts: [
            'Remember one thing you did well before your leave. You still have it.',
            'Speak once in a meeting today, even briefly.',
            'Doubt is loud on tired days. It is not the truth.',
            'Write down one skill parenting has sharpened.',
            'Share one update with your manager, unasked.',
            'Let one thing be good enough.',
            'Notice how much you carried this week.',
          ],
        },
        {
          theme: 'Your new normal',
          tracks: [
            'guilt-about-family-time|end-of-the-day-leave-work-where-it-is',
            'leave-work-at-the-door|before-sleep-park-tomorrow',
            'after-a-late-finish|get-the-afternoon-back',
          ],
          prompts: [
            'Decide your daily cut-off time, and keep it today.',
            'Leave one task for tomorrow on purpose.',
            'Name what you need to feel less stretched.',
            'Do one thing just for you today, ten minutes.',
            'Thank someone who helped you come back.',
            'Plan next week with real limits.',
            'Notice who you are becoming at work.',
          ],
        },
      ],
      [
        'Read back your wins from this month. They were real.',
        'Choose the three habits you keep from here.',
      ]
    ),
  },
  {
    id: 'new-city',
    title: 'New city, new job',
    for: 'Living away from home',
    promise: 'For the first month when everything, and everyone, is new.',
    days: build(
      [
        {
          theme: 'Landing',
          tracks: [
            'lonely-in-a-new-city|just-need-a-reset',
            'start-your-day-with-clarity',
            'cant-switch-off-in-bed|the-day-is-over',
          ],
          prompts: [
            'Feeling unsettled is normal. It means you moved.',
            'Find one place near you that feels calm.',
            'Call home today, even for five minutes.',
            'Learn one colleague’s name and one thing about them.',
            'Eat one proper meal at a table today.',
            'Walk a new street on purpose.',
            'Name one thing you like here already.',
          ],
        },
        {
          theme: 'Building days',
          tracks: ['pick-the-one-thing', 'on-the-way-home', 'when-you-cant-focus'],
          prompts: [
            'Set the same wake-up time all week.',
            'Make your room feel like yours with one small thing.',
            'Ask someone at work for lunch.',
            'Plan your weekend before Friday.',
            'Find a grocery shop and a chemist you like.',
            'Keep one evening free of screens.',
            'Look at how much you figured out this week.',
          ],
        },
        {
          theme: 'Lonely days',
          tracks: [
            'lonely-in-a-new-city|when-the-day-feels-heavy',
            'when-you-feel-drained',
            'awake-at-3am|before-sleep-park-tomorrow',
          ],
          prompts: [
            'Lonely evenings are common in a new city. You are not doing it wrong.',
            'Message an old friend first.',
            'Join one group, club or class.',
            'Say yes to one invitation.',
            'Write down three people you could call.',
            'Be the one who invites, once.',
            'Notice one new connection, however small.',
          ],
        },
        {
          theme: 'Making it home',
          tracks: [
            'get-the-afternoon-back',
            'end-of-the-day-leave-work-where-it-is',
            'start-your-day-with-clarity',
          ],
          prompts: [
            'Find your favourite walk.',
            'Cook something from home.',
            'Show the city to someone on a video call.',
            'Notice what you will miss if you leave.',
            'Plan one thing to look forward to next month.',
            'Thank someone who made it easier.',
            'Notice how far you have come.',
          ],
        },
      ],
      ['Read back the month. You built a life here.', 'Pick the routines that make this city home.']
    ),
  },
  {
    id: 'first-job',
    title: 'Your first job',
    for: 'Freshers',
    promise: 'For the imposter feeling in standups, and the learning curve.',
    days: build(
      [
        {
          theme: 'You belong here',
          tracks: [
            'fw-day1-one-breath|when-you-doubt-yourself',
            'fw-day3-thoughts|just-need-a-reset',
            'start-your-day-with-clarity',
          ],
          prompts: [
            'They hired you on purpose.',
            'Write down one thing you learned today.',
            'Ask one question you were afraid to ask.',
            'Nobody expects you to know everything yet.',
            'Notice one person who is kind to newcomers.',
            'Say your update in standup in one line.',
            'Look at how much is less confusing than on day one.',
          ],
        },
        {
          theme: 'Learning fast',
          tracks: ['when-you-cant-focus', 'pick-the-one-thing', 'too-many-tabs-open'],
          prompts: [
            'Take notes in one place.',
            'Ask for an example, not just an explanation.',
            'Break the big task into the first 20 minutes.',
            'Find the person who knows the system best.',
            'Close the tabs you do not need.',
            'Review your week’s notes for ten minutes.',
            'Name one thing you can do now that you could not.',
          ],
        },
        {
          theme: 'Feedback',
          tracks: [
            'when-you-feel-criticised',
            'fw-day5-pause|after-a-setback',
            'before-an-important-meeting',
          ],
          prompts: [
            'Feedback is about the work, not your worth.',
            'Ask: what is one thing I could do better?',
            'Thank someone for feedback, even if it stung.',
            'Mistakes are how freshers learn fastest.',
            'Fix one thing from feedback today.',
            'Notice what you did right too.',
            'Write down the best advice you got this week.',
          ],
        },
        {
          theme: 'Finding your feet',
          tracks: [
            'saying-no-clearly',
            'end-of-the-day-leave-work-where-it-is',
            'get-the-afternoon-back',
          ],
          prompts: [
            'Set a time you log off.',
            'Say no, or not yet, once this week.',
            'Share one idea in a meeting.',
            'Help someone newer than you.',
            'Ask your manager what good looks like in 3 months.',
            'Plan one skill to learn next month.',
            'Notice the professional you are becoming.',
          ],
        },
      ],
      ['Read back your first month. You did it.', 'Choose the habits for your next month.']
    ),
  },
  {
    id: 'after-layoffs',
    title: 'After layoffs at work',
    for: 'Those who stayed, and lead those who stayed',
    promise: 'For uncertainty, survivor guilt and steadying a team.',
    days: build(
      [
        {
          theme: 'Steadying',
          tracks: [
            'feeling-numb|when-the-day-feels-heavy',
            'dread-before-a-big-day|just-need-a-reset',
            'bills-on-my-mind|the-day-is-over',
          ],
          prompts: [
            'It is normal to feel relief and guilt at the same time.',
            'Reach out to one colleague who left.',
            'Focus on what you can control today.',
            'Limit news and rumours to once a day.',
            'Talk to someone outside work about it.',
            'Get proper sleep tonight. It is protective.',
            'Notice you got through a hard week.',
          ],
        },
        {
          theme: 'Clarity',
          tracks: [
            'unexpected-expense|pick-the-one-thing',
            'running-on-empty|when-everything-feels-urgent',
            'when-you-need-to-make-a-difficult-decision',
          ],
          prompts: [
            'Ask your manager what matters most now.',
            'Write down what changed in your role.',
            'Drop one task that no longer matters.',
            'Pick one priority and finish it.',
            'Say what you do not know, instead of guessing.',
            'Update your own notes on your work and wins.',
            'Look at what is clearer than last week.',
          ],
        },
        {
          theme: 'Team',
          tracks: [
            'before-a-difficult-conversation',
            'after-a-difficult-interaction',
            'between-back-to-back-meetings',
          ],
          prompts: [
            'Check in on one teammate, with no agenda.',
            'Name the extra load honestly.',
            'Share what you know, and what you do not.',
            'Thank someone for carrying more.',
            'Protect one meeting-free block for the team.',
            'Listen more than you fix today.',
            'Notice how the team held together.',
          ],
        },
        {
          theme: 'Looking ahead',
          tracks: [
            'start-your-day-with-clarity',
            'when-you-doubt-yourself',
            'end-of-the-day-leave-work-where-it-is',
          ],
          prompts: [
            'List three skills you have that travel anywhere.',
            'Reconnect with one person in your network.',
            'Plan one thing to learn this quarter.',
            'Decide your work hours and keep them.',
            'Do one thing outside work that grounds you.',
            'Write what you want the next year to look like.',
            'Notice your steadiness this month.',
          ],
        },
      ],
      ['Read back the month. You carried a lot.', 'Choose what you keep doing from here.']
    ),
  },
]

export const LIFE_TRACK_BY_ID: Record<string, LifeTrack> = Object.fromEntries(
  LIFE_TRACKS.map((t) => [t.id, t])
)
