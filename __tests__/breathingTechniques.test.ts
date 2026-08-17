import {
  BREATHE_DEFAULT_SESSION_SEC,
  BREATH_PROGRAMS,
  BREATHE_HIDDEN_TECHNIQUE_IDS,
  getAdvancedTechniques,
  getAllBreathPrograms,
  getAllTechniques,
  getBeginnerTechniques,
  getBreathProgramById,
  getBreatheFreeTechniqueIds,
  getBreathePaywallFreeIds,
  getIntermediateTechniques,
  getPopularTechniques,
  getSuggestedNextTechnique,
  getTechniqueById,
  getTechniqueByIdRaw,
  getTechniquesByGoalChip,
  getTechniquesByLevel,
  estimateBreathsInSession,
  MORNING_ROUTINE,
  QUICK_START_PRESETS,
} from '../data/breathingTechniques'
import { buildStepsMetadata } from '../data/breathingStepMetadata'

const PUBLIC_IDS = [
  'physiological-sigh',
  'box',
  'coherent',
  'deep-calm',
  'diaphragmatic',
  'long-exhale',
  'ujjayi',
  'bhramari',
].sort()

describe('breathingTechniques', () => {
  const all = getAllTechniques()
  const popular = getPopularTechniques()

  it('exposes 8 visible techniques in hub catalog', () => {
    expect(all).toHaveLength(8)
    expect(all.every((t) => t.visible)).toBe(true)
    expect(all.map((t) => t.id).sort()).toEqual(PUBLIC_IDS)
  })

  it('hides duplicate and unfinished techniques from getTechniqueById', () => {
    for (const id of BREATHE_HIDDEN_TECHNIQUE_IDS) {
      expect(getTechniqueById(id)).toBeUndefined()
      expect(getTechniqueByIdRaw(id)?.visible).toBe(false)
    }
    expect(getTechniqueById('alternate-nostril')).toBeUndefined()
    expect(getTechniqueById('lions-breath')).toBeUndefined()
  })

  it('lists all visible ids as free while paywall is off', () => {
    expect(getBreatheFreeTechniqueIds()).toHaveLength(8)
    expect(getBreatheFreeTechniqueIds()).toContain('box')
    expect(getBreatheFreeTechniqueIds()).toContain('physiological-sigh')
    expect(getBreatheFreeTechniqueIds()).not.toContain('kapalabhati')
    expect(getBreatheFreeTechniqueIds()).not.toContain('lions-breath')
  })

  it('limits paywall preview to accessTier free techniques', () => {
    expect(getBreathePaywallFreeIds().length).toBeGreaterThan(0)
    expect(getBreathePaywallFreeIds()).toContain('box')
    expect(getBreathePaywallFreeIds()).not.toContain('deep-calm')
  })

  it('has exactly 5 popular visible techniques', () => {
    expect(popular).toHaveLength(5)
    expect(popular.every((t) => t.isPopular)).toBe(true)
  })

  it('assigns level and defaultDurationSec to every visible technique', () => {
    for (const t of all) {
      expect(['beginner', 'intermediate', 'advanced']).toContain(t.level)
      expect(['gentle', 'moderate', 'energizing']).toContain(t.intensity)
      expect(t.defaultDurationSec).toBeGreaterThan(0)
      expect(t.suggestedDurationSec).toBe(t.defaultDurationSec)
    }
  })

  it('has expected visible level counts', () => {
    expect(getBeginnerTechniques()).toHaveLength(4)
    expect(getIntermediateTechniques()).toHaveLength(3)
    expect(getAdvancedTechniques()).toHaveLength(1)
    expect(getTechniquesByLevel('beginner')).toHaveLength(4)
  })

  it('gives each visible technique a unique benefit line', () => {
    const benefits = all.map((t) => t.benefit.trim().toLowerCase())
    expect(new Set(benefits).size).toBe(benefits.length)
  })

  it('gives each visible technique a unique step timing pattern', () => {
    const keys = all.map((t) => t.steps.join('-'))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('gives each visible technique four step values, all non-negative, with at least one phase > 0', () => {
    for (const t of all) {
      expect(t.steps).toHaveLength(4)
      t.steps.forEach((ms) => {
        expect(ms).toBeGreaterThanOrEqual(0)
      })
      expect(t.steps.some((ms) => ms > 0)).toBe(true)
    }
  })

  it('includes a timingLabel and benefit for every visible technique', () => {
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

  it('physiological sigh plays inhale twice then sighOut', () => {
    const sigh = getTechniqueById('physiological-sigh')
    expect(sigh?.stepLabels).toEqual(['Inhale', 'Inhale more', 'Sigh out', ''])
    expect(sigh?.stepAudioIds).toEqual(['inhale', 'inhale', 'sighOut', ''])
    expect(sigh?.defaultDurationSec).toBe(60)
    const meta = buildStepsMetadata(sigh!.steps, sigh!.stepLabels, sigh!.stepAudioIds).filter(
      (s) => !s.skipped
    )
    expect(meta[0].audioId).toBe('inhale')
    expect(meta[1].audioId).toBe('inhale')
    expect(meta[2].audioId).toBe('sighOut')
  })

  it('breath programs only reference visible techniques', () => {
    for (const program of BREATH_PROGRAMS) {
      for (const step of program.steps) {
        expect(getTechniqueById(step.techniqueId)).toBeDefined()
      }
    }
    const morning = getBreathProgramById('morning-clarity')
    expect(morning?.durationLabel).toBe('5 min · 3 techniques')
    expect(morning?.steps[0].techniqueId).toBe('physiological-sigh')
    const deep = getBreathProgramById('deep-calm-stack')
    expect(deep).toBeDefined()
    expect(getBreathProgramById('deep-calm')).toBeUndefined()
    const focus = getBreathProgramById('focus-sprint')
    expect(focus?.steps[2].techniqueId).toBe('coherent')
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

  it('popular ids match visible defaults', () => {
    const ids = popular.map((t) => t.id).sort()
    expect(ids).toEqual(['box', 'coherent', 'deep-calm', 'physiological-sigh', 'ujjayi'].sort())
  })

  it('resolves techniques by id', () => {
    expect(getTechniqueById('box')?.name).toBe('Box breathing')
    expect(getTechniqueById('missing')).toBeUndefined()
    expect(getTechniqueById('kapalabhati')).toBeUndefined()
  })

  it('filters by goal chip including calm+stress', () => {
    const calm = getTechniquesByGoalChip('calm')
    expect(calm.length).toBeGreaterThan(0)
    expect(calm.some((t) => t.tags.includes('stress'))).toBe(true)
    expect(getTechniquesByGoalChip('all')).toHaveLength(8)
  })

  it('defines quick start presets with one name each', () => {
    expect(QUICK_START_PRESETS).toHaveLength(3)
    const coherent60 = QUICK_START_PRESETS.find((p) => p.id === 'coherent-60')
    expect(coherent60?.techniqueId).toBe('coherent')
    expect(coherent60?.durationSec).toBe(60)
    expect(coherent60?.title).toBe('Soft rest')
    expect(coherent60?.subtitle).toBe('1 min · even mood')
    expect(QUICK_START_PRESETS.find((p) => p.id === 'box-120')?.techniqueId).toBe('box')
    const fourSevenEight = QUICK_START_PRESETS.find((p) => p.id === 'deep-calm-120')
    expect(fourSevenEight?.techniqueId).toBe('deep-calm')
    expect(fourSevenEight?.title).toBe('4-7-8')
  })

  it('estimates breath cycles for a session', () => {
    const box = getTechniqueById('box')!
    expect(estimateBreathsInSession(box, 120)).toBeGreaterThan(0)
  })
})
