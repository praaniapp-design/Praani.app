import { GUIDE_CARDS, getGuideCard } from '../data/mindGuide/cards'
import { GUIDE_QUESTIONS } from '../data/mindGuide/questions'
import { SITUATIONS } from '../data/mindGuide/situations'
import { SAFETY_SCREENS } from '../data/mindGuide/safety'
import type { AxisState, ControlAxis, IntensityAxis, TargetAxis } from '../data/mindGuide/types'
import {
  applyAnswer,
  initialAxis,
  questionsForSituation,
  resolveGuide,
} from '../utils/mindGuideEngine'

const CONTROLS: ControlAxis[] = ['act_now', 'act_later', 'no_control']
const INTENSITIES: IntensityAxis[] = ['steady', 'activated', 'flooded']
const TARGETS: TargetAxis[] = ['self', 'person', 'task', 'unknown']

function everyAxis(): AxisState[] {
  const out: AxisState[] = []
  for (const control of CONTROLS) {
    for (const intensity of INTENSITIES) {
      for (const target of TARGETS) {
        out.push({ control, intensity, target })
      }
    }
  }
  return out
}

describe('mind guide content integrity', () => {
  it('every situation references questions that exist', () => {
    for (const s of SITUATIONS) {
      const resolved = questionsForSituation(s)
      expect(resolved).toHaveLength(s.questions.length)
    }
  })

  it('every situation card pool references real cards', () => {
    for (const s of SITUATIONS) {
      for (const id of s.cardPool) {
        expect(getGuideCard(id)).toBeDefined()
      }
    }
  })

  it('every situation lead is in its pool', () => {
    for (const s of SITUATIONS) {
      expect(s.cardPool).toContain(s.lead)
      expect(getGuideCard(s.lead)?.slot).toBe('now')
    }
  })

  it('every situation pool contains at least one now card', () => {
    for (const s of SITUATIONS) {
      const hasNow = s.cardPool.some((id) => getGuideCard(id)?.slot === 'now')
      expect(hasNow).toBe(true)
    }
  })

  it('boost keys point at cards inside the pool', () => {
    for (const s of SITUATIONS) {
      for (const id of Object.keys(s.boost ?? {})) {
        expect(s.cardPool).toContain(id)
      }
    }
  })

  it('card ids are unique', () => {
    const ids = GUIDE_CARDS.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('situation ids are unique', () => {
    const ids = SITUATIONS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('mind guide writing rules', () => {
  it('titles stay short and scannable', () => {
    for (const c of GUIDE_CARDS) {
      expect(c.title.split(' ').length).toBeLessThanOrEqual(5)
    }
  })

  it('actions are a single sentence', () => {
    for (const c of GUIDE_CARDS) {
      const sentences = c.action.split('. ').filter(Boolean)
      expect(sentences.length).toBeLessThanOrEqual(2)
    }
  })

  it('never lists more than three steps', () => {
    for (const c of GUIDE_CARDS) {
      expect(c.steps?.length ?? 0).toBeLessThanOrEqual(3)
    }
  })

  it('only say cards carry scripts', () => {
    for (const c of GUIDE_CARDS) {
      if (c.script?.length) {
        expect(c.slot).toBe('say')
      }
    }
  })

  it('every card declares provenance and a time cost', () => {
    for (const c of GUIDE_CARDS) {
      expect(c.sourceNote.length).toBeGreaterThan(10)
      expect(c.timeMin).toBeGreaterThan(0)
    }
  })

  it('option labels stay short', () => {
    for (const q of GUIDE_QUESTIONS) {
      for (const o of q.options) {
        expect(o.label.split(' ').length).toBeLessThanOrEqual(6)
      }
    }
  })
})

describe('resolver always answers', () => {
  it('produces a now card for every situation across every axis vector', () => {
    for (const s of SITUATIONS) {
      for (const axis of everyAxis()) {
        const result = resolveGuide(s.id, axis)
        expect(result).not.toBeNull()
        expect(result?.now).toBeDefined()
        expect(result?.now.slot).toBe('now')
      }
    }
  })

  it('is deterministic', () => {
    const axis: AxisState = { control: 'act_now', intensity: 'steady', target: 'person' }
    const a = resolveGuide('hard-feedback', axis)
    const b = resolveGuide('hard-feedback', axis)
    expect(a?.now.id).toBe(b?.now.id)
  })

  it('only offers a script when another person is involved', () => {
    for (const s of SITUATIONS) {
      for (const axis of everyAxis()) {
        const result = resolveGuide(s.id, axis)
        if (result?.say) {
          expect(axis.target).toBe('person')
        }
      }
    }
  })

  it('never repeats the now card in the later slot', () => {
    for (const s of SITUATIONS) {
      for (const axis of everyAxis()) {
        const result = resolveGuide(s.id, axis)
        if (result?.later) {
          expect(result.later.id).not.toBe(result.now.id)
        }
      }
    }
  })

  it('hard feedback offers the feedback lead, not a generic task card', () => {
    const axis: AxisState = { control: 'act_now', intensity: 'steady', target: 'person' }
    const result = resolveGuide('hard-feedback', axis)
    expect(result?.now.id).toBe('lead-feedback')
  })

  it('putting it off starts with opening the work', () => {
    const axis: AxisState = { control: 'act_now', intensity: 'steady', target: 'task' }
    const result = resolveGuide('putting-it-off', axis)
    expect(result?.now.id).toBe('lead-put-off')
  })

  it('regulates first when the person is flooded', () => {
    const axis: AxisState = { control: 'act_now', intensity: 'flooded', target: 'person' }
    const result = resolveGuide('angry-now', axis)
    expect(result?.now.id).toBe('wait-before-reply')
  })

  it('parks instead of pushing action when nothing can be controlled', () => {
    const axis: AxisState = { control: 'no_control', intensity: 'steady', target: 'unknown' }
    const result = resolveGuide('cant-stop-worrying', axis)
    expect(['name-uncontrollable', 'most-likely-not-worst']).toContain(result?.now.id)
  })

  it('returns null for an unknown situation', () => {
    expect(resolveGuide('does-not-exist', initialAxis())).toBeNull()
  })
})

describe('axis application', () => {
  it('merges answers without dropping untouched axes', () => {
    const start = initialAxis()
    const next = applyAnswer(start, { intensity: 'flooded' })
    expect(next.intensity).toBe('flooded')
    expect(next.control).toBe(start.control)
    expect(next.target).toBe(start.target)
  })
})

describe('safety gate', () => {
  it('every safety screen has a reachable resource', () => {
    for (const screen of Object.values(SAFETY_SCREENS)) {
      expect(screen.resources.length).toBeGreaterThan(0)
      expect(screen.resources.some((r) => r.phone)).toBe(true)
    }
  })

  it('every SAFETY_SCREENS kind is reachable from at least one question option', () => {
    const reachable = new Set(
      GUIDE_QUESTIONS.flatMap((q) =>
        q.options.filter((o) => o.safety).map((o) => o.safety as string)
      )
    )
    for (const kind of Object.keys(SAFETY_SCREENS)) {
      expect(reachable.has(kind)).toBe(true)
    }
  })
})
