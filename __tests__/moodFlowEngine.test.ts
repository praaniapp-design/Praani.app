import { effectIdForStep, getContentEffect } from '../data/contentEffects'
import { MOOD_FLOWS, getMoodFlowForPill, getHighStressMoodFlow } from '../data/moodFlows'
import { HOME_MOOD_PILLS } from '../utils/homeMoodPills'
import {
  getMoodPrescription,
  resolveMoodFlowForCheckin,
  scoreMoodFlow,
} from '../utils/moodFlowEngine'
import { moodPillToCheckin } from '../utils/homeMoodPills'

describe('content effect profiles', () => {
  it('covers every Mood Flow step', () => {
    const missing: string[] = []
    for (const flow of MOOD_FLOWS) {
      for (const step of flow.steps) {
        const id = effectIdForStep(step)
        if (!id || !getContentEffect(id)) {
          missing.push(`${flow.id}:${id ?? JSON.stringify(step)}`)
        }
      }
    }
    expect(missing).toEqual([])
  })
})

describe('mood flow mapping', () => {
  it('maps each home pill to its curated flow id', () => {
    expect(getMoodFlowForPill('calm').id).toBe('mood-calm')
    expect(getMoodFlowForPill('tired').id).toBe('mood-tired')
    expect(getMoodFlowForPill('anxious').id).toBe('mood-anxious')
    expect(getMoodFlowForPill('focused').id).toBe('mood-focused')
    expect(getMoodFlowForPill('sleepy').id).toBe('mood-sleepy')
  })

  it('uses high-stress override when stress >= 8', () => {
    const { flow, pillId } = resolveMoodFlowForCheckin({
      mood: 3,
      energy: 5,
      stress: 9,
      primaryNeed: 'calm',
    })
    expect(pillId).toBe('high-stress')
    expect(flow.id).toBe('mood-high-stress')
  })

  it('never starts high-stress flow with activating yoga or walk', () => {
    const flow = getHighStressMoodFlow()
    const first = flow.steps[0]
    expect(first.modality).toBe('breathe')
    for (const step of flow.steps) {
      if (step.modality === 'walk') {
        throw new Error('high-stress flow must not include walk')
      }
      if (step.modality === 'yoga') {
        const id = effectIdForStep(step)!
        const profile = getContentEffect(id)!
        expect(profile.intensity).not.toBe('activating')
        expect(profile.avoidWhen?.includes('high_stress') ?? false).toBe(false)
      }
    }
  })

  it('winding-down flow has no walk step', () => {
    const flow = getMoodFlowForPill('sleepy')
    expect(flow.steps.some((s) => s.modality === 'walk')).toBe(false)
  })

  it('returns prescription with flow + quick for every pill', () => {
    for (const pill of HOME_MOOD_PILLS) {
      const base = moodPillToCheckin(pill.id)
      const rx = getMoodPrescription({
        checkin: { ...base, pillId: pill.id },
        hour: 10,
      })
      expect(rx.flow.steps.length).toBeGreaterThanOrEqual(2)
      expect(rx.quick.route).toBeTruthy()
      expect(rx.stepWhys.length).toBe(rx.flow.steps.length)
    }
  })

  it('scores matching pill flow higher than mismatched', () => {
    const tired = getMoodFlowForPill('tired')
    const sleepy = getMoodFlowForPill('sleepy')
    const scoreTired = scoreMoodFlow(tired, 'tired', [])
    const scoreSleepyAsTired = scoreMoodFlow(sleepy, 'tired', [])
    expect(scoreTired).toBeGreaterThan(scoreSleepyAsTired)
  })
})
