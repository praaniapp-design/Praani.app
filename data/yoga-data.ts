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
  START_HERE_IDS,
  DAILY_ROUTINE_IDS,
} from './yoga/canonical-catalog'

export type { YogaTimeBucket, YogaQuickStartPreset } from './yoga/canonical-catalog'

export { SENIOR_POSE_SLUGS, isSeniorPoseSlug } from './yoga/senior-pose-shortlist'
export { YOGA_CLASS_PHASES } from './yoga/class-structure'

import { isCanonicalCourseId } from './yoga/canonical-catalog'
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
  if (!isCanonicalCourseId(id)) {
    return undefined
  }
  return getCourseByIdImpl(id, YOGA_COURSES_ALL)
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
  getProgramAverageMinutes,
} from './yoga/local-programs'
export type { LocalProgramDefinition, LocalProgramDay } from './yoga/local-programs'
export { EDITORIAL_COLLECTIONS, getEditorialCollection } from './yoga/editorial-collections'
export type { EditorialCollection, EditorialCollectionId } from './yoga/editorial-collections'
export {
  STUDIO_SESSIONS,
  STUDIO_SESSION_IDS,
  STUDIO_CATEGORIES,
  getStudioSession,
  getStudioSessionMeta,
  getStudioCategoryLabel,
  YOGA_BEGINNER_PICKS,
  YOGA_HUB_PROGRAM_ID,
  YOGA_HUB_PROGRAM_COPY,
  getYogaHubDisplay,
  heroCourseIdForHour,
  heroEyebrowForHour,
} from './yoga/studio-library'
export type { StudioCategory, StudioSessionMeta } from './yoga/studio-library'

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
