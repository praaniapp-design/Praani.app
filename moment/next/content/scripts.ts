/**
 * Voice scripts for the next-phase features (Day Bookends, Desk Body Timer, Meeting Coach, Pranayama,
 * Moment fallback). One sentence per line. Each script also works as on-screen text when its clip is not
 * rendered yet (see GuidedVoice). Clip ids match scripts/build_next_voice.py and docs/NEXT-VOICE-QUEUE.md.
 * Target lengths: bookends ~60s, desk moves 30-60s, meeting prep ~90s, pranayama intros ~45-60s.
 */
export interface VoiceScript {
  id: string
  title: string
  /** Seconds per line when we pace the text without audio. */
  lineSec: number
  lines: string[]
}

export const SCRIPTS: Record<string, VoiceScript> = {
  'start-my-day': {
    id: 'start-my-day',
    title: 'Start my day',
    lineSec: 6,
    lines: [
      'Before the first message, take one minute that is only yours.',
      'Sit back. Let both feet find the floor.',
      'Breathe in slowly through your nose, and let it go a little longer.',
      'Once more. In, and a long, easy out.',
      'Now think of today. Not all of it. Just the one thing that matters most.',
      'Say it to yourself in a few plain words.',
      'Whatever else happens today, that one thing gets your best hour.',
      'Notice one thing you are looking forward to, even if it is small.',
      'Shoulders down. Jaw soft.',
      'You are ready enough. Let us begin the day.',
    ],
  },
  'close-my-day': {
    id: 'close-my-day',
    title: 'Close my day',
    lineSec: 6,
    lines: [
      'The workday is closing. Let us close it properly.',
      'Take a breath in, and let a slow breath out.',
      'Name one thing you got done today. It counts, however small.',
      'Now name one thing that is still open.',
      'Picture writing it down for tomorrow, and leaving it there.',
      'It will still be there in the morning. You do not need to carry it tonight.',
      'Let your hands rest. Let your eyes soften.',
      'One more slow breath out.',
      'Work is done for today. The rest of the evening is yours.',
    ],
  },
  'desk-eyes': {
    id: 'desk-eyes',
    title: 'Eyes: 20-20-20',
    lineSec: 5,
    lines: [
      'Look away from the screen.',
      'Find something far away, at least twenty feet. A window, a wall, a door.',
      'Rest your eyes on it, and let them go soft.',
      'Blink slowly a few times.',
      'Keep looking far for a few more breaths.',
      'Now close your eyes for a moment, and open them gently. Back to work.',
    ],
  },
  'desk-posture': {
    id: 'desk-posture',
    title: 'Posture reset',
    lineSec: 6,
    lines: [
      'Sit to the back of your chair, both feet flat.',
      'Grow tall through the top of your head.',
      'Roll your shoulders up, back, and let them drop.',
      'Tuck your chin a little, as if making a soft double chin. Hold, and release.',
      'Turn your head slowly to the right, then to the left.',
      'Let your back rest against the chair. That is your posture for the next hour.',
    ],
  },
  'desk-water': {
    id: 'desk-water',
    title: 'Water break',
    lineSec: 6,
    lines: [
      'Time for water.',
      'Stand up if you can, and walk to fill your glass or bottle.',
      'Drink slowly. A few sips, not a gulp.',
      'Notice the cool water, and one slow breath out.',
      'Afternoon headaches often start with too little water. This one is for later you.',
    ],
  },
  'desk-stand': {
    id: 'desk-stand',
    title: 'Stand and stretch',
    lineSec: 6,
    lines: [
      'Stand up beside your desk.',
      'Reach both arms up high, and stretch tall.',
      'Lean gently to the right, then to the left.',
      'Lower your arms and roll your shoulders back twice.',
      'Rise onto your toes, and lower down. Once more.',
      'Shake out your hands. Good. Sit down a little fresher.',
    ],
  },
  'meeting-review': {
    id: 'meeting-review',
    title: 'Before a review',
    lineSec: 7,
    lines: [
      'A review is a conversation about the work, not a verdict on you.',
      'Breathe in for four, and out for six.',
      'Again. In for four, out for six.',
      'Think of the one result you are proudest of. Have it ready in one sentence.',
      'Think of one thing you would do differently. Saying it first shows you see clearly.',
      'If you hear something hard, you can say: let me think about that, and come back.',
      'Feet on the floor. Voice a little slower than feels natural.',
      'You know your work better than anyone in that room. Go in steady.',
    ],
  },
  'meeting-one-on-one': {
    id: 'meeting-one-on-one',
    title: 'Before a one-on-one',
    lineSec: 7,
    lines: [
      'This time is for you, so it helps to arrive with one thing to ask.',
      'Breathe in slowly, and let a longer breath out.',
      'Pick the one topic that matters most this week.',
      'Say it plainly in your head, in one line.',
      'Think of what would help you: a decision, advice, or simply being heard.',
      'Shoulders down. A long breath out.',
      'Walk in with your one line ready. The rest can follow.',
    ],
  },
  'meeting-client': {
    id: 'meeting-client',
    title: 'Before a client call',
    lineSec: 7,
    lines: [
      'The client wants the work to go well, just like you.',
      'Breathe in for four, and out for six.',
      'Think of the one outcome you want from this call.',
      'Think of the question they are most likely to ask, and your honest short answer.',
      'If you do not know something, it is fine to say: I will confirm and get back to you today.',
      'Sit tall, smile a little before you speak. It warms your voice.',
      'Go in prepared, not perfect.',
    ],
  },
  'meeting-hard-talk': {
    id: 'meeting-hard-talk',
    title: 'Before a hard conversation',
    lineSec: 7,
    lines: [
      'Hard conversations go better when you start calm and short.',
      'Breathe in, and let a long slow breath out. Once more.',
      'Name what happened, in plain facts, without blame.',
      'Name how it affected the work, or you.',
      'Name the one thing you would like next.',
      'Then pause, and let the other person speak. Listening is half of it.',
      'If it gets heated, you can say: let us take a minute, and continue.',
      'You can be kind and clear at the same time.',
    ],
  },
  'pranayama-nadi': {
    id: 'pranayama-nadi',
    title: 'Nadi shodhana',
    lineSec: 7,
    lines: [
      'Nadi shodhana, alternate nostril breathing. It helps a busy mind settle.',
      'Sit tall. Rest your left hand on your knee.',
      'With your right thumb, gently close your right nostril. Breathe in through the left.',
      'Close the left with your ring finger, release the thumb, and breathe out through the right.',
      'Breathe in through the right. Close it, and breathe out through the left.',
      'That is one round. Follow the circle on screen, slow and easy.',
      'If you feel light-headed at any point, simply breathe normally.',
    ],
  },
  'pranayama-bhramari': {
    id: 'pranayama-bhramari',
    title: 'Bhramari',
    lineSec: 7,
    lines: [
      'Bhramari, the humming bee breath. The gentle hum can quiet the mind.',
      'Sit comfortably and close your eyes if you like.',
      'Breathe in slowly through your nose.',
      'As you breathe out, make a soft, low hum, like a bee, with your lips closed.',
      'Feel the hum in your face and head.',
      'If you are at your desk, you can hum very quietly. It still works.',
      'Follow the circle: breathe in as it grows, hum as it settles.',
    ],
  },
  'pranayama-sheetali': {
    id: 'pranayama-sheetali',
    title: 'Sheetali',
    lineSec: 7,
    lines: [
      'Sheetali, the cooling breath. Useful when you feel heated, or after a tense call.',
      'Roll your tongue into a tube, or if you cannot, rest it behind slightly parted teeth.',
      'Breathe in slowly through the mouth, and feel the cool air.',
      'Close your mouth, and breathe out gently through the nose.',
      'Keep it slow. There is no hurry.',
      'Follow the circle on screen for a few rounds.',
      'Skip this one if you have a cold, or the air around you is very cold.',
    ],
  },
}
