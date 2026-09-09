import {
  CHARACTER_GROUND_Y,
  contactShadowKindForPose,
  fitImmersiveCharacterStage,
} from '../yogaExerciseSceneLayout'

describe('fitImmersiveCharacterStage', () => {
  it('keeps the character inside the measured stage', () => {
    const fitted = fitImmersiveCharacterStage(360, 400)
    expect(fitted.characterHeight + fitted.characterBottom).toBeLessThanOrEqual(
      fitted.stageHeight + 0.5
    )
    expect(fitted.characterWidth).toBeLessThanOrEqual(fitted.stageWidth + 0.5)
  })

  it('shrinks on a short stage rather than overflowing', () => {
    const fitted = fitImmersiveCharacterStage(400, 180)
    expect(fitted.characterHeight).toBeLessThanOrEqual(180)
    expect(fitted.characterBottom).toBeGreaterThanOrEqual(0)
  })

  it('uses a larger character when the stage is tall', () => {
    const short = fitImmersiveCharacterStage(360, 220)
    const tall = fitImmersiveCharacterStage(360, 420)
    expect(tall.characterHeight).toBeGreaterThan(short.characterHeight)
  })

  it('anchors the figure to CHARACTER_GROUND_Y of the stage', () => {
    const fitted = fitImmersiveCharacterStage(360, 400)
    expect(fitted.groundY).toBeCloseTo(400 * CHARACTER_GROUND_Y, 5)
    expect(fitted.characterBottom).toBeLessThan(fitted.stageHeight - fitted.groundY + 1)
  })

  it('fits typical mobile stage boxes without overflowing', () => {
    const viewports = [
      { w: 320, h: 640, stageH: 220 },
      { w: 375, h: 667, stageH: 240 },
      { w: 390, h: 844, stageH: 320 },
      { w: 430, h: 932, stageH: 360 },
    ]
    for (const vp of viewports) {
      const fitted = fitImmersiveCharacterStage(vp.w - 32, vp.stageH)
      expect(fitted.characterWidth).toBeLessThanOrEqual(vp.w - 32 + 0.5)
      expect(fitted.characterHeight).toBeLessThanOrEqual(vp.stageH + 0.5)
    }
  })
})

describe('contactShadowKindForPose', () => {
  it('uses a standing shadow for upright poses', () => {
    expect(contactShadowKindForPose('mountain', 'standing')).toBe('standing')
    expect(contactShadowKindForPose('forward-bend', 'standing')).toBe('standing')
  })

  it('uses a floor shadow for cat / cow', () => {
    expect(contactShadowKindForPose('cat', 'arm_leg_support')).toBe('floor')
    expect(contactShadowKindForPose('dog', 'arm_leg_support')).toBe('floor')
  })

  it('uses a spanning shadow for downward dog', () => {
    expect(contactShadowKindForPose('downward-dog', 'arm_leg_support')).toBe('span')
  })
})
