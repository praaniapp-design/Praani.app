/**
 * Validates yoga catalog integrity. Run: npx ts-node scripts/validate-yoga-catalog.ts
 * Or: node -r ts-node/register scripts/validate-yoga-catalog.ts
 */
import { YOGA_COURSES } from '../data/yoga-courses'
import { POSE_MAP } from '../data/yoga/normalized-loader'
import { estimateSessionSeconds } from '../data/yoga/duration-policy'

const TOLERANCE = 0.12

function main(): void {
  const errors: string[] = []
  const ids = new Set<string>()

  for (const course of YOGA_COURSES) {
    if (ids.has(course.id)) {
      errors.push(`Duplicate course id: ${course.id}`)
    }
    ids.add(course.id)

    if (!course.collection_id) {
      errors.push(`${course.id}: missing collection_id`)
    }
    if (!course.benefit_headline) {
      errors.push(`${course.id}: missing benefit_headline`)
    }
    if (!course.session_kind) {
      errors.push(`${course.id}: missing session_kind`)
    }

    for (const s of course.scheduled) {
      if (!POSE_MAP[s.pose_slug]) {
        errors.push(`${course.id}: unknown pose slug "${s.pose_slug}"`)
      }
      if (s.duration_seconds < 10) {
        errors.push(`${course.id}: duration too short for ${s.pose_slug}`)
      }
    }

    const estimated = estimateSessionSeconds(course.scheduled, course.rest_between_poses)
    const target = course.duration_minutes * 60
    const drift = Math.abs(estimated - target) / target
    if (drift > TOLERANCE) {
      errors.push(
        `${course.id}: duration drift ${(drift * 100).toFixed(
          1
        )}% (est ${estimated}s vs ${target}s)`
      )
    }
  }

  console.log(`Courses validated: ${YOGA_COURSES.length}`)
  if (errors.length) {
    console.error('Validation failed:\n' + errors.join('\n'))
    process.exit(1)
  }
  console.log('All checks passed.')
}

main()
