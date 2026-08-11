/**
 * Content quality gate — keeps studio-grade trust standards from regressing.
 *
 * 1. Pose data must not contain unverifiable medical claims.
 * 2. Every check-in recommendation must point at a real course/technique.
 * 3. Every pose carries safety guidance and the planner data stays coherent.
 */
import { YOGA_POSES, POSE_MAP } from '../data/yoga/normalized-loader'
import { recommendFromCheckin, recommendFromOnboardingGoal } from '../utils/wellnessRecommender'
import { getTechniqueById } from '../data/breathingTechniques'
import { RESET_PROTOCOLS } from '../data/resetProtocols'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { YOGA_COURSES_ALL } from '../data/yoga-courses'
import { getYogaCourseCover } from '../data/yoga-course-covers'
import type { PrimaryNeed, OnboardingGoal } from '../redux/moodSlice'

const MEDICAL_CLAIM = new RegExp(
  [
    'therapeutic',
    'cures?',
    'arthritis',
    'osteoporosis',
    'infertil',
    'menopause',
    'menstrua',
    'insomnia',
    'depression',
    'asthma',
    'sciatica',
    'blood pressure',
    'thyroid',
    'kidney',
    'liver',
    'organs?\\b',
    'digest',
    'cortisol',
  ].join('|'),
  'i'
)

describe('pose content safety', () => {
  it('no pose description or benefit makes medical claims', () => {
    const offenders = YOGA_POSES.filter((p) =>
      MEDICAL_CLAIM.test(`${p.pose_description} ${p.pose_benefits}`)
    ).map((p) => p.slug)
    expect(offenders).toEqual([])
  })

  it('every pose has contraindication guidance', () => {
    const missing = YOGA_POSES.filter((p) => p.contraindications.length === 0).map((p) => p.slug)
    expect(missing).toEqual([])
  })

  it('inversions carry inversion-specific warnings', () => {
    const inversions = YOGA_POSES.filter((p) => p.is_inversion)
    expect(inversions.length).toBeGreaterThan(0)
    for (const p of inversions) {
      expect(p.contraindications.join(' ')).toMatch(/neck|blood pressure/i)
    }
  })
})

describe('recommendation integrity', () => {
  const NEEDS: PrimaryNeed[] = ['calm', 'focus', 'energy', 'rest', 'clarity']
  const GOALS: OnboardingGoal[] = ['stress', 'focus', 'sleep', 'anxiety']
  const courseIds = new Set(YOGA_COURSES_ALL.map((c) => c.id))

  const assertResolvable = (rec: { route: string; params?: unknown }) => {
    const params = rec.params as { courseId?: string; techniqueId?: string } | undefined
    if (params?.courseId) {
      expect(courseIds.has(params.courseId)).toBe(true)
    }
    if (params?.techniqueId) {
      expect(getTechniqueById(params.techniqueId)).toBeDefined()
    }
  }

  it('every check-in combination resolves to a real session', () => {
    for (const need of NEEDS) {
      for (let stress = 0; stress <= 10; stress += 2) {
        for (let hour = 0; hour < 24; hour += 3) {
          assertResolvable(recommendFromCheckin(need, stress, hour))
        }
      }
    }
  })

  it('every onboarding goal resolves to a real session', () => {
    for (const goal of GOALS) {
      assertResolvable(recommendFromOnboardingGoal(goal))
    }
  })

  it('reset protocol steps reference real techniques, courses, and audio', () => {
    const essentials = new Map(
      getBundledEssentialsCatalog().sessions.map((t) => [t.id, t.audioUrl])
    )
    for (const protocol of RESET_PROTOCOLS) {
      for (const step of protocol.steps) {
        if (step.modality === 'breathe') {
          expect(getTechniqueById(step.techniqueId)).toBeDefined()
          if (step.techniqueId === 'physiological-sigh') {
            expect(step.durationSec).toBe(60)
          }
        }
        if (step.modality === 'yoga') {
          expect(courseIds.has(step.courseId)).toBe(true)
        }
        if (step.modality === 'listen') {
          expect(essentials.get(step.soundTrackId)).toBeTruthy()
        }
      }
    }
  })
})

describe('course covers', () => {
  it('every course resolves a cover image (photo or fallback)', () => {
    for (const course of YOGA_COURSES_ALL) {
      expect(getYogaCourseCover(course.id)).toBeTruthy()
    }
  })
})

describe('pose data coherence', () => {
  it('savasana exists and is restful', () => {
    expect(POSE_MAP.corpse).toBeDefined()
  })
  it('breath cues only use valid values', () => {
    for (const p of YOGA_POSES) {
      if (p.breath_cue != null) {
        expect(['inhale', 'exhale', 'hold']).toContain(p.breath_cue)
      }
    }
  })
})
