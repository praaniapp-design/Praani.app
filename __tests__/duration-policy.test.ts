import {
  baseHoldSeconds,
  savasanaSeconds,
  restBetweenPosesForSession,
} from '../data/yoga/duration-policy'
import { POSE_MAP } from '../data/yoga/normalized-loader'

describe('duration-policy', () => {
  it('seated poses get longer holds than transitions', () => {
    const seated = POSE_MAP['bound-angle']
    const trans = POSE_MAP.cat
    expect(seated && trans).toBeTruthy()
    expect(baseHoldSeconds(seated!, 'standard')).toBeGreaterThan(
      baseHoldSeconds(trans!, 'standard')
    )
  })

  it('express sessions use shorter rest', () => {
    expect(restBetweenPosesForSession('express', 0)).toBe(4)
    expect(restBetweenPosesForSession('standard', 0)).toBe(6)
  })

  it('savasana scales with budget', () => {
    const short = savasanaSeconds(8 * 60, 'express')
    const long = savasanaSeconds(30 * 60, 'deep')
    expect(long).toBeGreaterThan(short)
  })
})
