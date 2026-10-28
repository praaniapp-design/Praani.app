/** Desk stretches with painted pictures. No voice, no music: read, hold, breathe. */
/* eslint-disable @typescript-eslint/no-var-requires */
export interface Stretch {
  id: string
  title: string
  area: string
  hold: number
  steps: string[]
  caution: string
  image: number
  alt: string
}

export const STRETCHES: readonly Stretch[] = [
  {
    id: 'neck',
    title: 'Side neck release',
    area: 'Neck',
    hold: 30,
    steps: [
      'Sit tall, feet flat.',
      'Tilt your right ear toward your right shoulder.',
      'Rest your right hand lightly on your head. Do not pull.',
      'Breathe slowly. Switch sides halfway.',
    ],
    caution: 'Stop if you feel tingling or pain down the arm.',
    image: require('../../../assets/images/stretches/neck.jpg'),
    alt: 'A seated figure tilting the head to one side with a hand resting on it',
  },
  {
    id: 'shoulders',
    title: 'Shoulder rolls',
    area: 'Shoulders',
    hold: 30,
    steps: [
      'Let your arms hang loose.',
      'Lift both shoulders up to your ears.',
      'Roll them back and down, slowly.',
      'Repeat about eight times.',
    ],
    caution: 'Keep it small if a shoulder is injured.',
    image: require('../../../assets/images/stretches/shoulders.jpg'),
    alt: 'A seated figure rolling both shoulders back',
  },
  {
    id: 'twist',
    title: 'Seated twist',
    area: 'Upper back',
    hold: 30,
    steps: [
      'Sit near the front of the chair.',
      'Place your left hand on your right knee.',
      'Turn your chest to the right, hand on the backrest.',
      'Grow tall as you breathe in. Switch sides halfway.',
    ],
    caution: 'Twist gently. Skip it with a recent back injury.',
    image: require('../../../assets/images/stretches/twist.jpg'),
    alt: 'A seated figure twisting the upper body, one hand on the chair back',
  },
  {
    id: 'chest',
    title: 'Chest opener',
    area: 'Chest and posture',
    hold: 30,
    steps: [
      'Stand or sit at the edge of your chair.',
      'Clasp your hands behind your back.',
      'Draw your shoulders back and lift your chest.',
      'Look straight ahead and breathe.',
    ],
    caution: 'Use a towel between your hands if they do not meet.',
    image: require('../../../assets/images/stretches/chest.jpg'),
    alt: 'A standing figure with hands clasped behind, chest lifted',
  },
  {
    id: 'wrists',
    title: 'Wrist and forearm',
    area: 'Wrists',
    hold: 30,
    steps: [
      'Stretch your right arm forward, palm out.',
      'With the left hand, ease the fingers back.',
      'Hold, then point the fingers down and repeat.',
      'Switch hands halfway.',
    ],
    caution: 'Gentle pressure only. Stop with sharp pain or numbness.',
    image: require('../../../assets/images/stretches/wrists.jpg'),
    alt: 'A figure at a laptop stretching one wrist with the other hand',
  },
  {
    id: 'reach',
    title: 'Standing reach',
    area: 'Whole body',
    hold: 30,
    steps: [
      'Stand up beside your desk.',
      'Interlace your fingers and reach overhead.',
      'Lengthen from heels to fingertips.',
      'Lean a little left, then right.',
    ],
    caution: 'Hold the desk if you feel unsteady.',
    image: require('../../../assets/images/stretches/reach.jpg'),
    alt: 'A standing figure reaching both arms overhead beside a chair',
  },
]

export const STRETCH_TOTAL_SEC = STRETCHES.reduce((s, x) => s + x.hold, 0)
