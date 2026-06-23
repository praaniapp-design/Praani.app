import normalizedJson from './normalized_poses.json'
import { breathCueForPose, contraindicationsForPose } from './pose-safety'
import type { DifficultyLevel, DifficultyRank, PostureFamily, YogaPose } from '../yoga-types'

export interface NormalizedPoseRaw {
  slug: string
  raw_name: string
  display_name: string
  category: string
  difficulty: 'beginner' | 'intermediate' | 'expert'
  description: string
  benefits: string | null
  next_poses: string[] | null
  previous_poses: string[] | null
  variations: string[] | null
  image: string
}

const RAW = normalizedJson as NormalizedPoseRaw[]

const DIFFICULTY_LEVEL: Record<NormalizedPoseRaw['difficulty'], DifficultyLevel> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  expert: 'Expert',
}

const DIFFICULTY_RANK: Record<NormalizedPoseRaw['difficulty'], DifficultyRank> = {
  beginner: 0,
  intermediate: 1,
  expert: 2,
}

/** Poses that run left then right in a guided session. */
const BILATERAL_SLUGS = new Set([
  'eagle',
  'knee-pile-eagle',
  'knee-pile-eagle-forward',
  'tree',
  'triangle',
  'triangle-revolved',
  'warrior-i',
  'warrior-ii',
  'warrior-iii',
  'warrior-ii-forward',
  'warrior-ii-forward-arm-forward',
  'half-moon',
  'half-moon-revolved',
  'lunge',
  'lunge-crescent',
  'gate',
  'gate-reverse',
  'pigeon',
  'supine-spinal-twist',
  'supine-belly-twist',
  'head-to-knee',
  'head-to-knee-ii',
  'head-to-knee-iii',
])

const CATEGORY_FAMILY: Record<string, PostureFamily> = {
  seated: 'floor',
  standing: 'standing',
  arm_leg_support: 'sun_salutation',
  supine: 'floor',
  prone: 'floor',
  arm_balance_and_inversion: 'inversion',
}

function isTransitionPose(p: NormalizedPoseRaw): boolean {
  const name = p.display_name.toLowerCase()
  if (name.includes('preparation') || name.includes('mid-point') || name.includes('mid point')) {
    return true
  }
  if (p.description?.toLowerCase().includes('transitional pose')) {
    return true
  }
  return false
}

function isBackbend(p: NormalizedPoseRaw): boolean {
  if (p.category === 'prone') {
    return true
  }
  const s = `${p.slug} ${p.display_name}`.toLowerCase()
  return /camel|bow|bridge|wheel|cobra|locust|fish/.test(s)
}

function isInversion(p: NormalizedPoseRaw): boolean {
  if (p.category !== 'arm_balance_and_inversion') {
    return false
  }
  const s = p.slug.toLowerCase()
  return /headstand|handstand|shoulderstand|forearm|plow|feathered|crow|pincha/.test(s)
}

function splitDescriptionSteps(description: string): string[] {
  return description
    .split(/\.\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20)
}

function parseInlinePoseRefs(text: string): string[] {
  const refs: string[] = []
  const re = /\/\/([A-Za-z0-9]+)\/\//g
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    refs.push(m[1])
  }
  return refs
}

function toYogaPose(p: NormalizedPoseRaw, slugByRawName: Map<string, string>): YogaPose {
  const steps = splitDescriptionSteps(p.description)
  const inlineRefs = parseInlinePoseRefs(p.description)
  const safetyInput = {
    slug: p.slug,
    category: p.category,
    is_backbend: isBackbend(p),
    is_inversion: isInversion(p),
    difficulty_rank: DIFFICULTY_RANK[p.difficulty],
  }
  const relatedSlugs = [
    ...((p.next_poses ?? []).map((r) => slugByRawName.get(r)).filter(Boolean) as string[]),
    ...((p.previous_poses ?? []).map((r) => slugByRawName.get(r)).filter(Boolean) as string[]),
    ...(inlineRefs.map((r) => slugByRawName.get(r)).filter(Boolean) as string[]),
  ]

  return {
    slug: p.slug,
    raw_name: p.raw_name,
    english_name: p.display_name,
    sanskrit_name: '',
    sanskrit_name_adapted: '',
    category: p.category,
    category_label: formatCategory(p.category),
    difficulty_level: DIFFICULTY_LEVEL[p.difficulty],
    difficulty_rank: DIFFICULTY_RANK[p.difficulty],
    posture_family: CATEGORY_FAMILY[p.category] ?? 'floor',
    side: BILATERAL_SLUGS.has(p.slug) ? 'both' : 'none',
    is_backbend: isBackbend(p),
    is_inversion: isInversion(p),
    is_transition: isTransitionPose(p),
    pose_description: p.description.replace(/\/\/[A-Za-z0-9]+\/\//g, '').trim(),
    pose_benefits: p.benefits ?? '',
    alignment_cues: [],
    instructions: steps,
    target_muscles: [],
    contraindications: contraindicationsForPose(safetyInput),
    breath_cue: breathCueForPose(safetyInput),
    image: p.image,
    next_pose_slugs: (p.next_poses ?? [])
      .map((r) => slugByRawName.get(r))
      .filter((s): s is string => !!s),
    previous_pose_slugs: (p.previous_poses ?? [])
      .map((r) => slugByRawName.get(r))
      .filter((s): s is string => !!s),
    variation_slugs: (p.variations ?? [])
      .map((r) => slugByRawName.get(r))
      .filter((s): s is string => !!s),
    related_slugs: [...new Set(relatedSlugs)],
  }
}

function formatCategory(cat: string): string {
  return cat
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

const slugByRawName = new Map<string, string>()
for (const p of RAW) {
  slugByRawName.set(p.raw_name, p.slug)
}

export const YOGA_POSES: YogaPose[] = RAW.map((p) => toYogaPose(p, slugByRawName))

export const POSE_MAP: Record<string, YogaPose> = Object.fromEntries(
  YOGA_POSES.map((p) => [p.slug, p])
)

export const POSES_BY_CATEGORY: Record<string, YogaPose[]> = YOGA_POSES.reduce((acc, p) => {
  if (!acc[p.category]) {
    acc[p.category] = []
  }
  acc[p.category].push(p)
  return acc
}, {} as Record<string, YogaPose[]>)

/** Foundation slugs for session builder (warm-up → flow → close). */
export const FOUNDATION_SLUGS: string[] = [
  'easy',
  'child',
  'cat',
  'dog',
  'seated-forward-bend',
  'mountain',
  'forward-bend',
  'forward-bend-half-way',
  'downward-dog',
  'plank',
  'four-limbed-staff',
  'upward-dog',
  'warrior-i',
  'warrior-ii',
  'triangle',
  'chair',
  'pigeon',
  'bridge',
  'sphinx',
  'corpse',
]

export const SAVASANA_SLUG = 'corpse'

export function getPoseBySlug(slug: string): YogaPose | undefined {
  return POSE_MAP[slug]
}

export function getPoseByRawName(rawName: string): YogaPose | undefined {
  const slug = slugByRawName.get(rawName)
  return slug ? POSE_MAP[slug] : undefined
}

export { slugByRawName as RAW_NAME_TO_SLUG }
