export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Expert'

export type DifficultyRank = 0 | 1 | 2

export type YogaPoseSide = 'none' | 'left' | 'right' | 'both'

export type PostureFamily =
  | 'warmup'
  | 'sun_salutation'
  | 'standing'
  | 'balance'
  | 'floor'
  | 'twist'
  | 'backbend'
  | 'inversion'
  | 'restorative'
  | 'neutral'

export type PoseCategory =
  | 'seated'
  | 'standing'
  | 'arm_leg_support'
  | 'supine'
  | 'prone'
  | 'arm_balance_and_inversion'

export interface YogaPose {
  slug: string
  raw_name: string
  english_name: string
  sanskrit_name: string
  sanskrit_name_adapted: string
  category: string
  category_label: string
  difficulty_level: DifficultyLevel
  difficulty_rank: DifficultyRank
  posture_family: PostureFamily
  side: YogaPoseSide
  is_backbend: boolean
  is_inversion: boolean
  is_transition: boolean
  pose_description: string
  pose_benefits: string
  alignment_cues: string[]
  instructions: string[]
  target_muscles: string[]
  contraindications: string[]
  breath_cue?: 'inhale' | 'exhale' | 'hold'
  modifications?: {
    easier: string
    standard: string
    harder: string
  }
  props_needed?: string[]
  image: string
  next_pose_slugs: string[]
  previous_pose_slugs: string[]
  variation_slugs: string[]
  related_slugs: string[]
}

export interface ScheduledPose {
  pose_slug: string
  duration_seconds: number
  transition_note?: string
}

export type SessionKind = 'express' | 'standard' | 'deep'

export type YogaBodyArea =
  | 'neck_shoulders'
  | 'back_spine'
  | 'hips_lower_back'
  | 'wrists_arms'
  | 'full_body'

export type YogaHubTag = 'morning' | 'chair' | 'express' | 'pre_meeting' | 'post_stress'

export interface YogaCourse {
  id: string
  name: string
  subtitle: string
  level: DifficultyLevel
  duration_minutes: number
  focus: string
  thumbnail_pose_slug: string
  color_accent: string
  scheduled: ScheduledPose[]
  rest_between_poses: number
  collection_id: string
  benefit_headline: string
  session_kind: SessionKind
  workplace_tag?: string
  /** When true, graph paths insert transition poses between anchors. */
  use_graph_transitions?: boolean
  /** Hub browse: body focus for area carousels */
  body_areas?: YogaBodyArea[]
  /** Hub browse: morning, chair, express, etc. */
  hub_tags?: YogaHubTag[]
}

export interface SessionRecipe {
  id: string
  name: string
  subtitle: string
  collection_id: string
  level: DifficultyLevel
  duration_minutes: 5 | 8 | 10 | 12 | 15 | 20 | 25 | 30
  session_kind: SessionKind
  benefit_headline: string
  workplace_tag?: string
  focus: string
  thumbnail_pose_slug: string
  color_accent: string
  anchor_slugs: string[]
  use_graph_transitions?: boolean
  max_difficulty_rank: DifficultyRank
  exclude_inversions?: boolean
}

export interface YogaCollection {
  id: string
  title: string
  description: string
  color_accent: string
}

export interface SequenceGenerationConfig {
  durationMinutes: number
  difficultyRank: DifficultyRank
  categories?: string[]
  collectionId?: string
  sessionKind?: SessionKind
}

export type YogaProgramId = 'starter-5'

export interface ActiveProgramState {
  id: YogaProgramId
  startedDay: string
  completedDays: string[]
}

export interface CompletedSession {
  courseId: string
  completedAt: string
  durationMinutes: number
  uniquePoseSlugs: number
  programCompleted?: boolean
  /** Defaults to yoga when omitted (legacy sessions). */
  modality?: 'yoga' | 'breathe' | 'meditate' | 'sound' | 'walk'
  /** Walk sessions only — estimated from on-device motion during an intentional session. */
  estimatedSteps?: number
  estimatedDistanceKm?: number
  avgCadenceSpm?: number
  /** 0–1 sensing confidence (motion SNR + carry mode / OS pedometer). */
  walkConfidence?: number
  /** Sensing source used for the session. */
  walkSource?: 'motion' | 'pedometer' | 'fused'
}
