/**
 * Reads: short articles for the working day. Text only.
 * House rules: every claim about evidence names its source and its limits; nothing promises a result;
 * nothing here is medical advice. Add a source before adding a claim.
 */
import type { MainStackParamList } from '../types'

export type ReadTopic = 'Stress' | 'Focus' | 'Sleep' | 'Meetings' | 'Body' | 'Switching off'

export type ReadSource = { label: string; url: string }
export type ReadBlock = { h?: string; p?: string; steps?: string[] }
type TryRoute =
  | 'MomentNow'
  | 'Pranayama'
  | 'ParkThought'
  | 'Focus'
  | 'SleepKit'
  | 'MeetingCoach'
  | 'WorkWords'
  | 'Bookend'
  | 'WalkHome'
  | 'DeskBody'
  | 'EnergyCheckIn'
  | 'BreathingScreen'

export type Read = {
  id: string
  topic: ReadTopic
  title: string
  /** One plain sentence for cards. */
  dek: string
  image: number
  body: ReadBlock[]
  sources: ReadSource[]
  tryIt: { label: string; route: TryRoute; params?: MainStackParamList[TryRoute] }
}

/* eslint-disable @typescript-eslint/no-var-requires */
export const READS: Read[] = [
  {
    id: 'slow-breathing',
    topic: 'Stress',
    title: 'Why a slower breath settles you',
    dek: 'It is the one part of the stress response you can steer by hand.',
    image: require('../assets/images/home/breathe-practice-bright.webp'),
    body: [
      {
        p: 'When a message lands badly, your heart speeds up and your breath goes short and high. You cannot tell your heart to slow down. You can slow your breath, and the heart tends to follow.',
      },
      {
        h: 'What the research says',
        p: 'A 2018 systematic review looked at breathing slower than ten breaths a minute in healthy people. It found higher heart rate variability, a sign of the body’s calming side at work, along with people reporting more comfort and less anxiety. Only fifteen studies met the bar, so treat it as promising rather than settled.',
      },
      {
        h: 'How to do it at your desk',
        steps: [
          'Let your shoulders drop and keep your eyes open.',
          'Breathe in through your nose for about four seconds.',
          'Breathe out for about six, without pushing.',
          'Repeat six times. That is one minute.',
        ],
      },
      {
        p: 'If you feel light-headed, stop and breathe normally. The breath should feel easy, never forced.',
      },
    ],
    sources: [
      {
        label: 'Zaccaro et al., 2018, Frontiers in Human Neuroscience',
        url: 'https://pubmed.ncbi.nlm.nih.gov/30245619/',
      },
    ],
    tryIt: { label: 'Breathe for a minute', route: 'BreathingScreen' },
  },
  {
    id: 'small-breaks',
    topic: 'Focus',
    title: 'Small breaks are part of the work',
    dek: 'Ten minutes or less can lift your energy. The hard tasks need longer.',
    image: require('../assets/images/daily-flow/meditate-stone.webp'),
    body: [
      {
        p: 'Many of us save rest for the end of the day, as a reward. By then there is not much left to restore.',
      },
      {
        h: 'What the research says',
        p: 'A 2022 review pooled 22 samples of people taking breaks of ten minutes or less. The breaks gave a small but real lift in energy and a small drop in tiredness. They did not reliably improve performance overall, and the authors suggest very draining work may need more than ten minutes.',
      },
      {
        h: 'Make the break count',
        steps: [
          'Take it before you are finished, not after.',
          'Change something: stand up, look out, move away from the screen.',
          'Leave the phone. Another feed is not a rest.',
          'After heavy work, take a longer one and do not feel bad about it.',
        ],
      },
    ],
    sources: [
      {
        label: 'Albulescu et al., 2022, PLOS ONE',
        url: 'https://pubmed.ncbi.nlm.nih.gov/36044424/',
      },
    ],
    tryIt: { label: 'Take one minute now', route: 'MomentNow' },
  },
  {
    id: 'unfinished-tasks',
    topic: 'Focus',
    title: 'Half your mind is still on the last task',
    dek: 'There is a name for that, and a one-minute note that helps.',
    image: require('../assets/images/home/habits-practice-bright.webp'),
    body: [
      {
        p: 'You are in the meeting, but part of you is still inside the document you left open. Researcher Sophie Leroy calls this attention residue: some of your attention stays behind when you switch.',
      },
      {
        h: 'What the research says',
        p: 'In four studies, Leroy and Theresa Glomb asked people who were interrupted to pause and note how they would come back to their task. Those people carried less residue into the next one. The note took less than a minute.',
      },
      {
        h: 'Write a “back to this” note',
        steps: [
          'Where I stopped.',
          'The very next step when I return.',
          'The one thing I must not forget.',
        ],
      },
      { p: 'Then close the tab. The note is holding it for you.' },
    ],
    sources: [
      {
        label: 'University of Washington on Leroy and Glomb, 2018',
        url: 'https://www.washington.edu/news/2018/01/16/task-interrupted-a-plan-for-returning-helps-you-move-on/',
      },
    ],
    tryIt: { label: 'Start a focus block', route: 'Focus' },
  },
  {
    id: 'list-before-bed',
    topic: 'Sleep',
    title: 'Write tomorrow down before you lie down',
    dek: 'Five minutes with a pen, so your head does not have to keep the list.',
    image: require('../assets/images/guided/cover-calm-mind.webp'),
    body: [
      {
        p: 'The light goes off and the list switches on. The reply you owe. The slide that is not ready.',
      },
      {
        h: 'What the research says',
        p: 'In a sleep-lab study, people spent five minutes writing before bed. Those who wrote a to-do list for the coming days fell asleep faster than those who wrote about what they had already finished. The more specific the list, the quicker it was. It was one night, with 57 healthy young adults, so it may not hold for everyone.',
      },
      {
        h: 'Try it tonight',
        steps: [
          'Use paper, away from the bed.',
          'Write what needs doing in the next few days.',
          'Be specific: “send Asha the draft”, not “project”.',
          'Close the notebook and leave it in another room.',
        ],
      },
    ],
    sources: [
      {
        label: 'Scullin et al., 2018, Journal of Experimental Psychology: General',
        url: 'https://pubmed.ncbi.nlm.nih.gov/29058942/',
      },
    ],
    tryIt: { label: 'Open the sleep kit', route: 'SleepKit' },
  },
  {
    id: 'evening-coffee',
    topic: 'Sleep',
    title: 'The 5 pm coffee and the 1 am ceiling',
    dek: 'Caffeine can take more sleep than you notice.',
    image: require('../assets/images/shelves/home.jpg'),
    body: [
      {
        p: 'The evening cup feels harmless when you still fall asleep. The cost can be hidden.',
      },
      {
        h: 'What the research says',
        p: 'In a small study of twelve healthy sleepers, a large dose of caffeine taken six hours before bed cut measured sleep by more than an hour. People mostly did not realise. The dose was 400 mg, which is several cups, so one small chai is not the same thing.',
      },
      {
        h: 'A gentle way to test it',
        steps: [
          'For one week, have your last coffee or strong tea by early afternoon.',
          'Keep the evening ritual. Change what is in the cup.',
          'See how you feel on waking, not just how fast you fall asleep.',
        ],
      },
    ],
    sources: [
      {
        label: 'Drake et al., 2013, Journal of Clinical Sleep Medicine',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807',
      },
    ],
    tryIt: { label: 'Open the sleep kit', route: 'SleepKit' },
  },
  {
    id: 'awake-at-night',
    topic: 'Sleep',
    title: 'Awake at 2 am? Stop trying to sleep',
    dek: 'Effort is the wrong tool for this one.',
    image: require('../assets/images/guided/cover-bedtime-yoga.webp'),
    body: [
      {
        p: 'Watching the clock turns lying awake into a task you are failing. Sleep does not come by trying harder.',
      },
      {
        h: 'What the NHS suggests',
        p: 'If you cannot sleep, try not to force it. Rest if you are comfortable. If not, get up and do something quiet somewhere comfortable, then go back to bed when you feel sleepier.',
      },
      {
        h: 'For tonight',
        steps: [
          'Turn the clock and the phone away.',
          'Let your out-breath be longer than your in-breath.',
          'Keep the lights low if you get up.',
          'Get up at your usual time tomorrow, even after a poor night.',
        ],
      },
      {
        p: 'If poor sleep goes on for weeks or is affecting your days, it is worth seeing a doctor. There is good help for it.',
      },
    ],
    sources: [
      {
        label: 'NHS Every Mind Matters: how to fall asleep faster and sleep better',
        url: 'https://www.nhs.uk/every-mind-matters/mental-wellbeing-tips/how-to-fall-asleep-faster-and-sleep-better/',
      },
    ],
    tryIt: { label: 'Open the sleep kit', route: 'SleepKit' },
  },
  {
    id: 'before-hard-meeting',
    topic: 'Meetings',
    title: 'Five minutes before a hard meeting',
    dek: 'You do not need to feel calm. You need a first sentence.',
    image: require('../assets/images/guided/cover-workplace-wellness.webp'),
    body: [
      {
        p: 'Nerves before a review or a difficult call are your body getting ready. The aim is not to remove them. It is to give them something useful to do.',
      },
      {
        h: 'Minute by minute',
        steps: [
          'One: feet flat, slow breath out, three times.',
          'Two: write the one thing you want them to remember.',
          'Three: write your first sentence, word for word.',
          'Four: write the question you are dreading, and a plain answer. “I will check and come back by Thursday” is a good answer.',
          'Five: water, shoulders down, join.',
        ],
      },
      {
        h: 'If your mind goes blank',
        p: 'Say “Let me take a second to think about that.” The pause feels long to you and short to everyone else.',
      },
    ],
    sources: [],
    tryIt: { label: 'Prepare for a meeting', route: 'MeetingCoach' },
  },
  {
    id: 'name-the-feeling',
    topic: 'Stress',
    title: 'Name it, and it loosens',
    dek: '“I am annoyed” is more useful than “I am fine”.',
    image: require('../assets/images/home/meditate-practice-bright.webp'),
    body: [
      {
        p: 'After a rough call, most of us either replay it or push it away. There is a third option: put one honest word on it.',
      },
      {
        h: 'What the research says',
        p: 'In a 2007 brain-imaging study, people looked at upsetting pictures. When they put the emotion into words, activity in the amygdala, a region tied to threat and alarm, went down compared with other ways of looking. It is a lab finding about pictures, not a treatment, but it fits what many people notice.',
      },
      {
        h: 'Try it now',
        steps: [
          'Finish the sentence: “Right now I feel…”',
          'Pick a precise word. Embarrassed, cornered, let down, tired.',
          'Add where you feel it: jaw, chest, stomach.',
          'Leave it there. You do not have to fix it yet.',
        ],
      },
    ],
    sources: [
      {
        label: 'Lieberman et al., 2007, Psychological Science',
        url: 'https://pubmed.ncbi.nlm.nih.gov/17576282/',
      },
    ],
    tryIt: { label: 'Check in, two taps', route: 'EnergyCheckIn' },
  },
  {
    id: 'sitting-all-day',
    topic: 'Body',
    title: 'If you sit all day, start small',
    dek: 'Light movement counts. So does the walk to the water filter.',
    image: require('../assets/images/daily-flow/walk-path.webp'),
    body: [
      {
        p: 'You do not need a gym bag to sit less. The useful question is where movement can hide in a day you already have.',
      },
      {
        h: 'What the WHO recommends',
        p: 'Adults should aim for 150 to 300 minutes of moderate activity a week, and sit less. Swapping sitting for movement of any intensity, even light, does some good. If you are far from that, start with small amounts and build up.',
      },
      {
        h: 'Places it can hide',
        steps: [
          'Take one call a day on your feet.',
          'Get off one stop early, or park at the far end.',
          'Walk for ten minutes after lunch, before the screen.',
          'Refill a small glass often, not a big bottle once.',
        ],
      },
      { p: 'If you have a health condition or pain, ask your doctor what suits you.' },
    ],
    sources: [
      {
        label: 'WHO fact sheet: physical activity',
        url: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
      },
    ],
    tryIt: { label: 'Start a short walk', route: 'WalkHome' },
  },
  {
    id: 'leave-work-at-work',
    topic: 'Switching off',
    title: 'Leaving work when work is in your pocket',
    dek: 'The commute used to do this for you. Now you have to build the door.',
    image: require('../assets/images/guided/cover-stress-restore.webp'),
    body: [
      {
        p: 'Closing the laptop is not the same as finishing. The thoughts walk to the dinner table with you.',
      },
      {
        h: 'What the research says',
        p: 'Researchers call it psychological detachment: being mentally away from work in your off hours. A 2016 meta-analysis found that people who detach more report less exhaustion, better sleep and higher life satisfaction. The link is moderate and does not prove cause, but it shows up again and again.',
      },
      {
        h: 'Build a small door',
        steps: [
          'Write tomorrow’s first task on paper.',
          'Say, out loud if you can, “That is it for today.”',
          'Do one thing that marks the change: change clothes, walk around the block, wash your face.',
          'Turn off work notifications until morning, if your role allows.',
        ],
      },
      {
        p: 'If your job really does need you on call, pick one protected hour instead of a perfect evening.',
      },
    ],
    sources: [
      {
        label: 'Wendsche and Lohmann-Haislah, 2017, Frontiers in Psychology',
        url: 'https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2016.02072/full',
      },
    ],
    tryIt: { label: 'Close my day', route: 'Bookend', params: { kind: 'close' } },
  },
  {
    id: 'saying-no',
    topic: 'Meetings',
    title: 'How to say no without a paragraph',
    dek: 'Short, warm and clear beats long and sorry.',
    image: require('../assets/images/daily-flow/breathe-stones.webp'),
    body: [
      {
        p: 'We over-explain because we feel guilty. The person reading only needs three things: what you can do, what you cannot, and when.',
      },
      {
        h: 'Three that work',
        steps: [
          '“I can do this by Friday, or the other one by Wednesday. Which matters more?”',
          '“I am full this week. I can look on Monday if that still helps.”',
          '“This one is not for me, but Ravi’s team handles it.”',
        ],
      },
      {
        h: 'When it is your manager',
        p: 'Offer the trade, not the refusal. “Happy to take this. I would need to move the report to next week. Is that okay?” You are being honest about time, which is part of doing the job well.',
      },
    ],
    sources: [],
    tryIt: { label: 'Find the words', route: 'WorkWords' },
  },
  {
    id: 'not-just-you',
    topic: 'Stress',
    title: 'It is not only you, and it is not only on you',
    dek: 'Sometimes the workload is the problem, not your resilience.',
    image: require('../assets/images/daily-flow/guided-practice.webp'),
    body: [
      {
        p: 'A breathing exercise can help you through an afternoon. It cannot fix a job with too few people in it.',
      },
      {
        h: 'What the WHO says',
        p: 'The World Health Organization lists excessive workload, low control over your work, job insecurity and discrimination as risks to mental health. Its first recommendation to employers is to change the conditions of work, not to tell people to cope better. It also estimates that 15% of working-age adults were living with a mental disorder in 2019.',
      },
      {
        h: 'Two questions worth asking',
        steps: [
          'Would this feel manageable with a fair workload? If yes, the workload is the thing to raise.',
          'Has it lasted more than two weeks, even on days off? If yes, talk to a doctor or a counsellor.',
        ],
      },
      {
        p: 'Needing help is common and nothing to be ashamed of. If you feel unsafe, please open Get real help in the You tab and call someone now.',
      },
    ],
    sources: [
      {
        label: 'WHO fact sheet: mental health at work',
        url: 'https://www.who.int/news-room/fact-sheets/detail/mental-health-at-work',
      },
    ],
    tryIt: { label: 'Park a thought', route: 'ParkThought' },
  },
]
/* eslint-enable @typescript-eslint/no-var-requires */

export const READ_BY_ID: Record<string, Read> = Object.fromEntries(READS.map((r) => [r.id, r]))

/** Real reading time at 200 words a minute, never below one minute. */
export function readMinutes(r: Read): number {
  const text = r.body.map((b) => [b.h, b.p, ...(b.steps ?? [])].filter(Boolean).join(' ')).join(' ')
  return Math.max(1, Math.round(text.split(/\s+/).length / 200))
}

/** Today's read: sleep pieces in the evening, otherwise one a day in order. */
export function readForNow(now: Date): Read {
  const h = now.getHours()
  const pool = h >= 20 || h < 5 ? READS.filter((r) => r.topic === 'Sleep') : READS
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000)
  return pool[day % pool.length]
}
