/**
 * Voice guidance for the 16 visible Yoga classes (/yoga/classes): the plan, the timer and the art must agree.
 */
import fs from 'fs'
import path from 'path'
import {
  STUDIO_VOICE_CLIPS,
  STUDIO_VOICE_COURSES,
  STUDIO_VOICE_COURSE_IDS,
  STUDIO_VOICE_RULES,
} from '../data/yoga/voice/studioYogaVoice'
import { STUDIO_YOGA_AUDIO } from '../data/yoga/voice/studioYogaAudio'
import { YOGA_SILENT_CATEGORIES, yogaSilentCourseIds } from '../data/yoga/silentCategories'
import { getStudioSession, STUDIO_SESSION_IDS } from '../data/yoga/studio-library'
import { estimateSessionSeconds } from '../data/yoga/duration-policy'
import { POSE_MAP } from '../data/yoga/normalized-loader'
import { POSE_ILLUSTRATION_BY_SLUG } from '../data/yoga-pose-illustrations.generated'

const { GAP, SETTLE, BUF } = STUDIO_VOICE_RULES
const EPS = 0.011
const root = path.join(__dirname, '..')

describe('visible Yoga voice plan', () => {
  it('covers exactly the 16 classes users can open, and nothing hidden', () => {
    expect([...STUDIO_VOICE_COURSE_IDS].sort()).toEqual([...yogaSilentCourseIds()].sort())
    expect(STUDIO_VOICE_COURSE_IDS).toHaveLength(16)
    expect(STUDIO_VOICE_COURSE_IDS).not.toContain('strength-core-15')
    expect(YOGA_SILENT_CATEGORIES).toHaveLength(8)
    const flag = fs.readFileSync(path.join(root, 'constants/stretchGate.ts'), 'utf8')
    expect(flag).toMatch(/STRETCH_HOME_ENABLED = false/)
  })

  it('keeps unvoiced studio classes (Core & strength) on their old schedule', () => {
    const hidden = STUDIO_SESSION_IDS.filter((id) => !STUDIO_VOICE_COURSES[id])
    expect(hidden).toContain('strength-core-15')
    const core = getStudioSession('strength-core-15')!
    expect(core.duration_minutes).toBe(15)
    expect(core.scheduled.map((s) => s.pose_slug)).toContain('chair')
  })

  it.each(STUDIO_VOICE_COURSE_IDS.map((id) => [id]))(
    '%s: timer schedule == voice schedule, label is the true length',
    (id) => {
      const plan = STUDIO_VOICE_COURSES[id]
      const course = getStudioSession(id)!
      expect(course).toBeDefined()
      expect(course.scheduled.map((s) => s.pose_slug)).toEqual(plan.poses.map((p) => p.slug))
      expect(course.scheduled.map((s) => s.duration_seconds)).toEqual(
        plan.poses.map((p) => p.seconds)
      )
      expect(course.rest_between_poses).toBe(plan.rest)
      const total = estimateSessionSeconds(course.scheduled, course.rest_between_poses)
      expect(total).toBe(plan.totalSec)
      expect(course.duration_minutes).toBe(Math.round(total / 60))
      expect(course.subtitle).toContain(`${course.duration_minutes} min`)
    }
  )

  it.each(STUDIO_VOICE_COURSE_IDS.map((id) => [id]))(
    '%s: every cue follows the timing rules',
    (id) => {
      const problems: string[] = []
      STUDIO_VOICE_COURSES[id].poses.forEach((p, pi) => {
        const tag = `${id}#${pi} ${p.slug}`
        const cues = p.cues
        const sorted = [...cues].sort((a, b) => a.at - b.at)
        if (JSON.stringify(sorted) !== JSON.stringify(cues))
          problems.push(`${tag}: cues out of order`)
        if (cues[0]?.role !== 'enter' || cues[0].at !== 0)
          problems.push(`${tag}: must open with enter at 0`)
        if (cues.filter((c) => c.role === 'enter').length !== 1) problems.push(`${tag}: one enter`)
        const exits = cues.filter((c) => c.role === 'exit')
        if (exits.length !== 1 || cues[cues.length - 1].role !== 'exit')
          problems.push(`${tag}: one exit, last`)
        cues.forEach((c, i) => {
          const clip = STUDIO_VOICE_CLIPS[c.clip]
          if (!clip) {
            problems.push(`${tag}: unknown clip ${c.clip}`)
            return
          }
          const end = c.at + clip.sec
          if (end > p.seconds + EPS) problems.push(`${tag}: ${c.clip} runs past the pose`)
          const next = cues[i + 1]
          if (!next) return
          const need =
            c.role === 'enter' || c.role === 'switch' ? GAP : c.role === 'hold' ? SETTLE : 0
          if (next.at + EPS < end + need)
            problems.push(
              `${tag}: ${next.clip} at ${next.at} < ${c.clip} end ${end.toFixed(2)} + ${need}`
            )
        })
        const exit = exits[0]
        if (exit) {
          const exitEnd = exit.at + STUDIO_VOICE_CLIPS[exit.clip].sec
          if (Math.abs(p.seconds - BUF - exitEnd) > 0.02)
            problems.push(`${tag}: exit ends ${exitEnd.toFixed(2)}, want ${p.seconds - BUF}`)
        }
        const sw = cues.filter((c) => c.role === 'switch')
        if (sw.length > 1) problems.push(`${tag}: more than one switch`)
        // Halfway: each side gets the same time, from its setup cue to the exit cue.
        if (sw[0] && exit && Math.abs(sw[0].at - exit.at / 2) > 0.02)
          problems.push(`${tag}: switch at ${sw[0].at}, halfway is ${exit.at / 2}`)
      })
      expect(problems).toEqual([])
    }
  )

  it('maps every cue to a bundled mp3 (voice only, no intro / outro / music)', () => {
    const used = new Set<string>()
    Object.values(STUDIO_VOICE_COURSES).forEach((c) =>
      c.poses.forEach((p) => p.cues.forEach((q) => used.add(q.clip)))
    )
    expect(used.size).toBe(78)
    expect(Object.keys(STUDIO_VOICE_CLIPS).sort()).toEqual([...used].sort())
    for (const id of used) {
      expect(STUDIO_YOGA_AUDIO[id]).toBeDefined()
      expect(id).not.toMatch(/^(i|o)-|bed|music/)
      const f = path.join(root, 'assets/audio', STUDIO_VOICE_CLIPS[id].file)
      const buf = fs.readFileSync(f)
      expect(buf.length).toBeGreaterThan(8000)
      const id3 = buf.slice(0, 3).toString('latin1') === 'ID3'
      const frame = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0
      expect(id3 || frame).toBe(true)
    }
    // Seated twist uses the corrected v2 clips (foot flat beside the knee), never v1.
    expect(used.has('y-seattwist-in-r')).toBe(false)
    expect(used.has('y-seattwist-switch-l')).toBe(false)
    expect(used.has('y-seattwist-in-r-v2')).toBe(true)
    expect(used.has('y-seattwist-switch-l-v2')).toBe(true)
  })

  it('shows the art and name that match the voice', () => {
    const slugs = new Set(
      STUDIO_VOICE_COURSE_IDS.flatMap((id) =>
        getStudioSession(id)!.scheduled.map((s) => s.pose_slug)
      )
    )
    expect(slugs.size).toBe(23)
    // Upward Dog clips teach Low Cobra; pigeon clips teach Half Pigeon.
    expect(slugs.has('upward-dog')).toBe(false)
    expect(slugs.has('pigeon')).toBe(false)
    expect(POSE_MAP.cobra.english_name).toBe('Low Cobra')
    expect(POSE_MAP['pigeon-half'].english_name).toBe('Half Pigeon')
    expect(POSE_ILLUSTRATION_BY_SLUG.cobra).toBeDefined()
    expect(POSE_ILLUSTRATION_BY_SLUG['pigeon-half']).toBeDefined()
    expect(getStudioSession('energy-sun-12')!.scheduled[3].pose_slug).toBe('cobra')
    expect(getStudioSession('hip-opener')!.thumbnail_pose_slug).toBe('pigeon-half')
    // Tree voice: one foot to ankle/calf, arms up. tree.png ("Tree with Arms Up") is the arms-up art.
    expect(slugs.has('tree')).toBe(true)
    expect(POSE_MAP.tree.english_name).toBe('Tree with Arms Up')
    for (const s of slugs) {
      expect(POSE_MAP[s]).toBeDefined()
      expect(POSE_ILLUSTRATION_BY_SLUG[s]).toBeDefined()
    }
  })
})
