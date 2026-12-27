/**
 * Learn more about using TypeScript with React Navigation:
 * https://reactnavigation.org/docs/typescript/
 */

import type { ScheduledPose, YogaProgramId } from './data/yoga-types'
import type { DailyRoutineStep } from './data/resetProtocols'
import type { ListenPlayerParams } from './types/listen'
import type { NavigatorScreenParams } from '@react-navigation/native'
import type { StackScreenProps } from '@react-navigation/stack'
import type { HomeMoodPillId } from './utils/homeMoodPills'

export type NO_PARAMS = undefined
export type RootStackParamList = {
  Root: NO_PARAMS
  NotFound: NO_PARAMS
}

export type GuidedSessionParams =
  | {
      courseId: string
      customSession?: undefined
      programId?: 'morning'
      programStepIndex?: number
      resetFlowId?: string
      resetStepIndex?: number
    }
  | {
      courseId?: undefined
      customSession: {
        sequence: ScheduledPose[]
        restBetweenPoses: number
        colorAccent: string
        title: string
        durationMinutes: number
        /** A Praani flow (data/yoga/poseFlows.ts) rather than one the member built. */
        flowId?: string
      }
    }

export type MainStackParamList = {
  Main: NavigatorScreenParams<BottomTabParamList>
  BreathingScreen: NO_PARAMS
  BreathingTechniqueDetail: { techniqueId: string }
  BreathingSession: {
    techniqueId: string
    durationSec?: number
    /** Multi-step breath program id (e.g. morning-clarity, deep-calm, or legacy morning). */
    programId?: string
    programStepIndex?: number
    /** Daily reset stack — advance to next modality when this step completes. */
    resetFlowId?: string
    resetStepIndex?: number
  }
  /** Moment sphere — routeReset guided resets (separate from Home scroll). */
  MomentHome:
    | { trackId?: string; chips?: boolean; resetFlowId?: string; resetStepIndex?: number }
    | undefined
  ResetExplore: undefined
  MindFlow: { entry?: 'moment' | 'home' | 'onboarding' } | undefined
  Program: { programId?: string } | undefined
  PrivacyPromise: undefined
  GetHelp: undefined
  Support: undefined
  SharedReset: { trackId: string }
  Reminders: undefined
  Offline: undefined
  /** Next-phase features (moment/next). */
  MomentNow: undefined
  Bookend: { kind: 'start' | 'close' } | undefined
  DeskBody: { move?: string } | undefined
  ParkThought: undefined
  MeetingCoach: undefined
  Recap: { span?: 'week' | 'month' | 'year' } | undefined
  Trust: undefined
  Security: undefined
  SelfCheck: undefined
  Stretches: undefined
  WorkWords: undefined
  SleepKit: undefined
  Focus: undefined
  EnergyCheckIn: undefined
  Pranayama: undefined
  LifeTracks: undefined
  VoiceLanguage: undefined
  /** New Praani Moment session player (time-based DEMO content). */
  MomentSession: { sessionId: string; t?: string }
  YogaHome: NO_PARAMS
  YogaBrowse: NO_PARAMS
  YogaExplore: { initialFilter?: string } | undefined
  YogaJourneyDetail: { programId: YogaProgramId }
  YogaCourseDetail: { courseId: string }
  GuidedSession: GuidedSessionParams
  YogaVoiceSession: { sessionId: string; autostart?: boolean }
  YogaSessionBuilder: NO_PARAMS
  PoseLibrary: { category?: string; officeChair?: boolean; seniorShortlist?: boolean }
  PoseDetail: { poseSlug: string }
  ListenHome: undefined
  ListenExplore: undefined
  ListenPackDetail: { packId: string }
  ListenTrackDetail: { trackId: string }
  ListenPlayer: ListenPlayerParams | undefined
  ListenBackgroundSounds: undefined
  ListenDownloads: undefined
  ListenFavorites: undefined
  SoundTherapy: undefined
  CheckIn: undefined
  MoodJourney: { pillId: HomeMoodPillId }
  /** Situation guidance: forced-choice questions → one resolved next move. */
  MindGuideHub: undefined
  MindGuideSession: { situationId: string }
  HabitsHome: NO_PARAMS
  HabitsDashboard: NO_PARAMS
  AddHabit: undefined
  WalkHome: NO_PARAMS
  WalkSession:
    | {
        targetMinutes?: number
        resetFlowId?: string
        resetStepIndex?: number
      }
    | undefined
  Reads: undefined
  Read: { readId: string }
  PoseFlow: { flowId: string }
  DailyResetPicker: undefined
  DailyRoutineEditor: { editorTarget?: 'dailyFlow' } | undefined
  /** Production Daily Flow path composer (Home Customize). */
  DailyFlowComposer: undefined
  DailyFlowAddSession: undefined
  DailyFlowContentStudio:
    | {
        modality?: 'breathe' | 'yoga' | 'listen' | 'walk' | 'guided_video'
        editIndex?: number
        seedStep?: DailyRoutineStep
      }
    | undefined
  JourneyBuilder: { journeyId?: string } | undefined
  GuidedVideoHome:
    | { playlistId?: string; library?: 'guided' | 'yoga' | 'stretch' | 'workout' | 'meditation' }
    | undefined
  GuidedVideoPlayer: {
    videoId: string
    resetFlowId?: string
    resetStepIndex?: number
  }
  KitJoin: { mode?: 'join' | 'signIn' | 'verifyMobile' | 'previewPostPay' } | undefined
  /**
   * Central OTP verification screen.
   * reason='signup'       — new user: creates member session, goes to returnTo or Home
   * reason='signin'       — existing member: loginMemberWithOtp, goes to returnTo or Home
   * reason='payment-gate' — verify before pay: on success goes to KitJoin
   */
  OtpVerify:
    | {
        phone?: string
        reason: 'signup' | 'signin' | 'payment-gate'
        /** Screen to navigate to after successful verification. Defaults to Home. */
        returnTo?: keyof MainStackParamList
      }
    | undefined
  /** Dedicated PWA install gateway — WhatsApp Smart Install Link. */
  JoinInstall: undefined
  HeadphoneClaim: undefined
  VerifyOrgEmail: { token?: string } | undefined
  LegalDocument: { doc: string }
}

export type RootTabScreenProps<T extends keyof MainStackParamList> = StackScreenProps<
  MainStackParamList,
  T
>

export type BottomTabParamList = {
  Home: NavigatorScreenParams<HomeParamList>
  Explore: NO_PARAMS
  /** Sounds page: no button of its own in the bar, opened from Explore and Home. */
  Sound: NO_PARAMS
  Progress: NO_PARAMS
  Profile: NO_PARAMS
}

export type HomeParamList = {
  HomeScreen: NO_PARAMS
}

export type StatsParamList = {
  StatsScreen: NO_PARAMS
}

export type ProfileParamList = {
  ProfileScreen: NO_PARAMS
  AboutScreen: NO_PARAMS
  ManageDataScreen: NO_PARAMS
}

/** @deprecated Use ProfileParamList */
export type SettingsParamList = ProfileParamList
