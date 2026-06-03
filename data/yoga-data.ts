export type {
  DifficultyLevel,
  DifficultyRank,
  YogaPoseSide,
  PostureFamily,
  PoseCategory,
  YogaPose,
  ScheduledPose,
  YogaCourse,
  YogaBodyArea,
  YogaHubTag,
  SessionKind,
  SessionRecipe,
  YogaCollection,
  SequenceGenerationConfig,
  CompletedSession,
  ActiveProgramState,
  YogaProgramId,
} from './yoga-types'

export {
  BODY_AREA_LABELS,
  MORNING_ROUTINE,
  courseUseWhen,
  enrichCourseHubMetadata,
} from './yoga/yoga-hub-taxonomy'

export type { YogaHubSectionId } from './yoga/yoga-hub-taxonomy'

export {
  CANONICAL_COURSE_IDS,
  DESK_SESSION_COURSE_IDS,
  YOGA_QUICK_START_PRESETS,
  YOGA_TIME_BUCKETS,
  DAILY_EVENING_PICK,
  DAILY_MORNING_ROUTINE,
  getCoursesByBodyArea,
  getCoursesByTimeBucket,
  isCanonicalCourseId,
} from './yoga/canonical-catalog'

export type { YogaTimeBucket, YogaQuickStartPreset } from './yoga/canonical-catalog'

export { SENIOR_POSE_SLUGS, isSeniorPoseSlug } from './yoga/senior-pose-shortlist'
export { YOGA_CLASS_PHASES } from './yoga/class-structure'

import {
  applyCourseDisplayOverrides,
  DESK_SESSION_COURSE_IDS,
  isCanonicalCourseId,
} from './yoga/canonical-catalog'
import {
  getCoursesForHubSection as getHubSection,
  getMorningRoutineCourses as getMorningCourses,
  getExploreCourses as sortExploreCourses,
  getCourseById as getCourseByIdImpl,
} from './yoga/yoga-hub-taxonomy'
import { YOGA_COURSES, YOGA_COURSES_ALL } from './yoga-courses'

export const getCoursesForHubSection = (section: Parameters<typeof getHubSection>[0]) =>
  getHubSection(section, YOGA_COURSES)

export const getMorningRoutineCourses = () => getMorningCourses(YOGA_COURSES)

export const getExploreCourses = () => sortExploreCourses(YOGA_COURSES)

export function getYogaCourseById(id: string) {
  const raw = getCourseByIdImpl(id, YOGA_COURSES_ALL)
  if (!raw) return undefined
  const loadable =
    isCanonicalCourseId(id) || (DESK_SESSION_COURSE_IDS as readonly string[]).includes(id)
  if (!loadable) return undefined
  return applyCourseDisplayOverrides(raw)
}

export { YOGA_COLLECTIONS, COLLECTION_BY_ID } from './yoga/collections'
export {
  OFFICE_CHAIR_POSES,
  OFFICE_CHAIR_POSE_SLUGS,
  OFFICE_CHAIR_POSE_COUNT,
  isOfficeChairPose,
} from './yoga/office-chair-poses'
export {
  LOCAL_PROGRAMS,
  getProgramById,
  nextUnlockedProgramDay,
  resolveProgramCourse,
  getProgramDayCourse,
} from './yoga/local-programs'
export type { LocalProgramDefinition, LocalProgramDay } from './yoga/local-programs'
export { EDITORIAL_COLLECTIONS, getEditorialCollection } from './yoga/editorial-collections'
export type { EditorialCollection, EditorialCollectionId } from './yoga/editorial-collections'

export {
  YOGA_POSES,
  POSE_MAP,
  POSES_BY_CATEGORY,
  FOUNDATION_SLUGS,
  SAVASANA_SLUG,
  getPoseBySlug,
  getPoseByRawName,
} from './yoga/normalized-loader'

export { getNeighbors, findPosePath, bridgePoseSequence } from './yoga/pose-graph'

export { YOGA_COURSES, YOGA_COURSES_ALL } from './yoga-courses'
export { YOGA_IMAGES, getYogaCourseCover } from './yoga-images'
