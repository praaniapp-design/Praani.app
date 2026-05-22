import {
  BREATHE_DEFAULT_SESSION_SEC,
  getAdvancedTechniques,
  getAllTechniques,
  getBeginnerTechniques,
  getIntermediateTechniques,
  getPopularTechniques,
  getTechniqueById,
  getTechniquesByGoalChip,
  getTechniquesByLevel,
  estimateBreathsInSession,
  MORNING_ROUTINE,
  QUICK_START_PRESETS,
} from '../data/breathingTechniques'

describe('breathingTechniques', () => {
  const all = getAllTechniques()
  const popular = getPopularTechniques()

  it('defines 11 library techniques', () => {
    expect(all).toHaveLength(11)
  })

  it('has exactly 5 popular techniques', () => {
    expect(popular).toHaveLength(5)
    expect(popular.every((t) => t.isPopular)).toBe(true)
  })

  it('assigns level and defaultDurationSec to every technique', () => {
    for (const t of all) {
      expect(['beginner', 'intermediate', 'advanced']).toContain(t.level)
      expect(['gentle', 'moderate', 'energizing']).toContain(t.intensity)
      expect(t.defaultDurationSec).toBeGreaterThan(0)
      expect(t.suggestedDurationSec).toBe(t.defaultDurationSec)
    }
  })

  it('has 5 beginner, 3 intermediate, 3 advanced techniques', () => {
    expect(getBeginnerTechniques()).toHaveLength(5)
    expect(getIntermediateTechniques()).toHaveLength(3)
    expect(getAdvancedTechniques()).toHaveLength(3)
    expect(getTechniquesByLevel('beginner')).toHaveLength(5)
  })

  it('gives each technique four step values, all non-negative, with at least one phase > 0', () => {
    for (const t of all) {
      expect(t.steps).toHaveLength(4)
      t.steps.forEach((ms) => {
        expect(ms).toBeGreaterThanOrEqual(0)
      })
      expect(t.steps.some((ms) => ms > 0)).toBe(true)
    }
  })

  it('includes a timingLabel and benefit for every technique', () => {
    for (const t of all) {
      expect(t.timingLabel.length).toBeGreaterThan(0)
      expect(t.benefit.length).toBeGreaterThan(0)
      expect(t.useWhen.length).toBeGreaterThan(0)
    }
  })

  it('uses a standard 2-minute default session constant', () => {
    expect(BREATHE_DEFAULT_SESSION_SEC).toBe(120)
  })

  it('defines a morning routine with two steps', () => {
    expect(MORNING_ROUTINE.steps).toHaveLength(2)
    expect(MORNING_ROUTINE.steps[0].durationSec).toBe(120)
  })

  it('physiological sigh uses custom step labels and 60s default', () => {
    const sigh = getTechniqueById('physiological-sigh')
    expect(sigh?.stepLabels).toEqual(['Inhale', 'Inhale more', 'Sigh out', ''])
    expect(sigh?.defaultDurationSec).toBe(60)
  })

  it('popular ids match plan defaults', () => {
    const ids = popular.map((t) => t.id).sort()
    expect(ids).toEqual(['box', 'coherent', 'deep-calm', 'physiological-sigh', 'ujjayi'].sort())
  })

  it('resolves techniques by id', () => {
    expect(getTechniqueById('box')?.name).toBe('Box breathing')
    expect(getTechniqueById('missing')).toBeUndefined()
  })

  it('filters by goal chip including calm+stress', () => {
    const calm = getTechniquesByGoalChip('calm')
    expect(calm.length).toBeGreaterThan(0)
    expect(calm.some((t) => t.tags.includes('stress'))).toBe(true)
    expect(getTechniquesByGoalChip('all')).toHaveLength(11)
  })

  it('defines quick start presets', () => {
    expect(QUICK_START_PRESETS).toHaveLength(2)
    expect(QUICK_START_PRESETS[0].techniqueId).toBe('physiological-sigh')
    expect(QUICK_START_PRESETS[0].durationSec).toBe(60)
  })

  it('estimates breath cycles for a session', () => {
    const box = getTechniqueById('box')!
    expect(estimateBreathsInSession(box, 120)).toBeGreaterThan(0)
  })
})
