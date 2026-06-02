import {
  BREATHE_DEFAULT_SESSION_SEC,
  BREATH_PROGRAMS,
  getAdvancedTechniques,
  getAllBreathPrograms,
  getAllTechniques,
  getBeginnerTechniques,
  getBreathProgramById,
  getIntermediateTechniques,
  getPopularTechniques,
  getSuggestedNextTechnique,
  getTechniqueById,
  getTechniquesByGoalChip,
  getTechniquesByLevel,
  estimateBreathsInSession,
  MORNING_ROUTINE,
  QUICK_START_PRESETS,
} from '../data/breathingTechniques'
import { buildStepsMetadata } from '../data/breathingStepMetadata'

describe('breathingTechniques', () => {
  const all = getAllTechniques()
  const popular = getPopularTechniques()

  it('defines 14 library techniques', () => {
    expect(all).toHaveLength(14)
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

  it('has 6 beginner, 4 intermediate, 4 advanced techniques', () => {
    expect(getBeginnerTechniques()).toHaveLength(6)
    expect(getIntermediateTechniques()).toHaveLength(4)
    expect(getAdvancedTechniques()).toHaveLength(4)
    expect(getTechniquesByLevel('beginner')).toHaveLength(6)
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

  it('physiological sigh uses custom step labels, inhale audio on second slot, 60s default', () => {
    const sigh = getTechniqueById('physiological-sigh')
    expect(sigh?.stepLabels).toEqual(['Inhale', 'Inhale more', 'Sigh out', ''])
    expect(sigh?.stepAudioIds).toEqual(['inhale', 'inhale', 'exhale', ''])
    expect(sigh?.defaultDurationSec).toBe(60)
    const meta = buildStepsMetadata(sigh!.steps, sigh!.stepLabels, sigh!.stepAudioIds).filter(
      (s) => !s.skipped
    )
    expect(meta[1].audioId).toBe('inhale')
    expect(meta[1].id).toBe('hold')
  })

  it('includes new premium techniques', () => {
    expect(getTechniqueById('sama-vritti')?.level).toBe('beginner')
    expect(getTechniqueById('sitali')?.level).toBe('intermediate')
    expect(getTechniqueById('kapalabhati')?.level).toBe('advanced')
  })

  it('defines three curated breath programs', () => {
    expect(BREATH_PROGRAMS).toHaveLength(3)
    expect(getAllBreathPrograms()).toHaveLength(3)
    const focus = getBreathProgramById('focus-sprint')
    expect(focus?.steps).toHaveLength(3)
    expect(focus?.steps[0].techniqueId).toBe('physiological-sigh')
  })

  it('suggests a different technique as next step', () => {
    const next = getSuggestedNextTechnique('box')
    expect(next).toBeDefined()
    expect(next?.id).not.toBe('box')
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
    expect(getTechniquesByGoalChip('all')).toHaveLength(14)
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
