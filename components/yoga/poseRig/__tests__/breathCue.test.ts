import { breathAt, breathPlan, CUE_START_MS } from '../breathCue'

describe('breath cue timing', () => {
  const text = 'Reach both arms up. Breathe in, and lean to the right. Hips stay steady.'
  test('places "breathe in" by word position inside the clip', () => {
    const plan = breathPlan(text, 6)
    expect(plan).toHaveLength(1)
    expect(plan[0].phase).toBe('in')
    expect(plan[0].atMs).toBeGreaterThan(CUE_START_MS + 1000)
    expect(plan[0].atMs).toBeLessThan(CUE_START_MS + 3000)
  })
  test('a longer clip pushes the phrase later', () => {
    expect(breathPlan(text, 9)[0].atMs).toBeGreaterThan(breathPlan(text, 6)[0].atMs)
  })
  test('estimates duration when the clip is not rendered', () => {
    expect(breathPlan(text, 0)[0].atMs).toBeGreaterThan(CUE_START_MS)
  })
  test('"breathe out" at the end of a cue lands late; none before it is spoken', () => {
    const plan = breathPlan(
      'Ear toward your right shoulder. Keep the left shoulder heavy. Breathe out slowly.',
      6
    )
    expect(plan[0].phase).toBe('out')
    expect(breathAt(plan, 500)).toBeNull()
    expect(breathAt(plan, plan[0].atMs + 100)?.phase).toBe('out')
    expect(breathAt(plan, plan[0].atMs + 7000)).toBeNull()
  })
  test('cues without a breath word give no tag', () => {
    expect(breathPlan('Now the left side. Ear toward your left shoulder.', 4)).toEqual([])
  })
})
