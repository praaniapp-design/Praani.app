/** Silent countdown used by stretches and the eye / posture breaks. Pure tick maths for tests. */
export interface TimerState {
  total: number
  left: number
  running: boolean
}
export const startTimer = (total: number): TimerState => ({ total, left: total, running: true })
export function tick(s: TimerState, dt = 1): TimerState {
  if (!s.running) return s
  const left = Math.max(0, s.left - dt)
  return { ...s, left, running: left > 0 }
}
export const progress = (s: TimerState) => (s.total ? 1 - s.left / s.total : 0)

export const BREAKS = [
  {
    id: 'eyes',
    title: 'Eye break',
    rule: '20-20-20',
    sec: 20,
    steps: [
      'Look at something about 20 feet (6 m) away.',
      'Let your eyes go soft. Blink slowly.',
      'Stay there until the ring closes.',
    ],
  },
  {
    id: 'posture',
    title: 'Posture reset',
    rule: '30 seconds',
    sec: 30,
    steps: [
      'Feet flat, hips to the back of the chair.',
      'Screen at eye level, shoulders down and back.',
      'Chin gently in. Three slow breaths.',
    ],
  },
] as const
