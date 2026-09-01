import { bridgePoseSequence } from '../data/yoga/pose-graph'
import {
  estimateSessionSeconds,
  holdForPose,
  restBetweenPosesForSession,
  savasanaSeconds,
} from '../data/yoga/duration-policy'
import { isOfficeChairPose } from '../data/yoga/office-chair-poses'
import { POSE_MAP, SAVASANA_SLUG } from '../data/yoga/normalized-loader'
import type { ScheduledPose, SessionRecipe, YogaCourse } from '../data/yoga-types'

function filterAnchors(recipe: SessionRecipe): string[] {
  return recipe.anchor_slugs.filter((slug) => {
    const p = POSE_MAP[slug]
    if (!p) {
      return false
    }
    if (p.difficulty_rank > recipe.max_difficulty_rank) {
      return false
    }
    if (recipe.exclude_inversions && p.is_inversion) {
      return false
    }
    if (recipe.collection_id === 'chair-at-desk' && !isOfficeChairPose(slug)) {
      return false
    }
    return true
  })
}

function buildScheduledSlugs(recipe: SessionRecipe): string[] {
  const anchors = filterAnchors(recipe)
  if (anchors.length === 0) {
    return [SAVASANA_SLUG]
  }

  if (recipe.use_graph_transitions) {
    return bridgePoseSequence(anchors, {
      maxDepth: 4,
      preferMainPoses: true,
      maxDifficultyRank: recipe.max_difficulty_rank,
    })
  }
  return anchors
}

/** Build a full course from a recipe with category-aware timing. */
/** Scale pose holds so total session (incl. rests) matches advertised minutes. */
export function normalizeCourseDuration(course: YogaCourse): YogaCourse {
  const target = course.duration_minutes * 60
  let estimated = estimateSessionSeconds(course.scheduled, course.rest_between_poses)
  if (estimated <= 0) {
    return course
  }

  let ratio = target / estimated
  if (Math.abs(1 - ratio) <= 0.04) {
    return course
  }

  let scheduled = course.scheduled.map((s) => ({
    ...s,
    duration_seconds: Math.max(12, Math.round(s.duration_seconds * ratio)),
  }))

  for (let pass = 0; pass < 4; pass++) {
    estimated = estimateSessionSeconds(scheduled, course.rest_between_poses)
    const diff = target - estimated
    if (Math.abs(diff) <= target * 0.04) {
      break
    }
    const savIdx = scheduled.findIndex((s) => s.pose_slug === SAVASANA_SLUG)
    const adjustIdx = savIdx > 0 ? savIdx : scheduled.length - 1
    scheduled = scheduled.map((s, i) =>
      i === adjustIdx ? { ...s, duration_seconds: Math.max(45, s.duration_seconds + diff) } : s
    )
  }

  return { ...course, scheduled }
}

export function buildCourseFromRecipe(recipe: SessionRecipe): YogaCourse {
  const totalBudget = recipe.duration_minutes * 60
  const seniorFriendly = recipe.max_difficulty_rank === 0
  const holdOpts = { sessionKind: recipe.session_kind, seniorFriendly }
  const restBetweenPoses = restBetweenPosesForSession(
    recipe.session_kind,
    recipe.max_difficulty_rank
  )
  const savSec = savasanaSeconds(totalBudget, recipe.session_kind)

  const closeSlug = recipe.collection_id === 'chair-at-desk' ? 'easy' : SAVASANA_SLUG
  let slugs = buildScheduledSlugs(recipe).filter((s) => s !== SAVASANA_SLUG && s !== 'easy')
  if (recipe.collection_id === 'chair-at-desk') {
    slugs = slugs.filter((s) => isOfficeChairPose(s))
  }
  let remaining = totalBudget - savSec

  const scheduled: ScheduledPose[] = []
  const durationByAnchor = Object.fromEntries(
    recipe.anchor_slugs.map((slug) => [slug, holdForPose(slug, totalBudget, holdOpts)])
  )

  for (const slug of slugs) {
    if (remaining <= 0) {
      break
    }
    const pose = POSE_MAP[slug]
    if (!pose) {
      continue
    }

    const isAnchor = recipe.anchor_slugs.includes(slug)
    const dur = isAnchor
      ? Math.min(durationByAnchor[slug] ?? holdForPose(slug, remaining, holdOpts), remaining)
      : holdForPose(slug, remaining, holdOpts)

    if (dur >= 12) {
      scheduled.push({
        pose_slug: slug,
        duration_seconds: dur,
        // No canned note — the live coach falls back to the pose's breath cue.
      })
      remaining -= dur
    }
  }

  scheduled.push({
    pose_slug: closeSlug,
    duration_seconds: Math.min(savSec, remaining + savSec),
    transition_note:
      closeSlug === 'easy'
        ? 'Remain seated. Quiet breath before returning to work.'
        : 'Final rest — let the body integrate.',
  })

  return normalizeCourseDuration({
    id: recipe.id,
    name: recipe.name,
    subtitle: recipe.subtitle,
    level: recipe.level,
    duration_minutes: recipe.duration_minutes,
    focus: recipe.focus,
    thumbnail_pose_slug: recipe.thumbnail_pose_slug,
    color_accent: recipe.color_accent,
    scheduled,
    rest_between_poses: restBetweenPoses,
    collection_id: recipe.collection_id,
    benefit_headline: recipe.benefit_headline,
    session_kind: recipe.session_kind,
    workplace_tag: recipe.workplace_tag,
    use_graph_transitions: recipe.use_graph_transitions,
  })
}

export function buildCoursesFromRecipes(recipes: SessionRecipe[]): YogaCourse[] {
  return recipes.map(buildCourseFromRecipe)
}

export function mergeCourseCatalog(flagship: YogaCourse[], generated: YogaCourse[]): YogaCourse[] {
  const byId = new Map<string, YogaCourse>()
  for (const c of generated) {
    byId.set(c.id, c)
  }
  for (const c of flagship.map(normalizeCourseDuration)) {
    byId.set(c.id, c)
  }
  return Array.from(byId.values())
}
