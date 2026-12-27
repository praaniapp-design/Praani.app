/**
 * Deep linking for web PWA and native.
 * https://reactnavigation.org/docs/deep-linking
 */

import { AppConfig } from '../constants/AppConfig'
import { getStateFromPath, LinkingOptions } from '@react-navigation/native'
import * as Linking from 'expo-linking'

/** Map legacy /settings URLs to /profile (tab renamed Settings → Profile). */
function normalizeLegacyPath(path: string): string {
  const trimmed = path.replace(/^\//, '')
  if (trimmed === 'settings') {
    return 'profile'
  }
  if (trimmed.startsWith('settings/')) {
    return `profile/${trimmed.slice('settings/'.length)}`
  }
  if (trimmed === 'about') {
    return 'profile/about'
  }
  if (trimmed === 'Sound') {
    return 'sound'
  }
  // Bare player/session URLs have no payload — send people to the hub instead of a dead screen.
  if (trimmed === 'listen/player') {
    return 'listen'
  }
  if (trimmed === 'yoga/session') {
    return 'yoga'
  }
  if (
    trimmed === 'terms' ||
    trimmed === 'privacy' ||
    trimmed === 'refund' ||
    trimmed === 'shipping' ||
    trimmed === 'health'
  ) {
    return `legal/${trimmed}`
  }
  return path
}

const linkingScreens = {
  Root: {
    screens: {
      Main: {
        screens: {
          Home: {
            path: '',
            screens: {
              HomeScreen: '',
            },
          },
          Explore: 'explore',
          Sound: 'sound',
          Progress: {
            path: 'stats',
            screens: {
              StatsScreen: '',
            },
          },
          Profile: {
            screens: {
              ProfileScreen: 'profile',
              AboutScreen: 'profile/about',
              ManageDataScreen: 'profile/data',
            },
          },
        },
      },
      BreathingScreen: 'breathe',
      BreathingTechniqueDetail: 'breathe/technique/:techniqueId',
      BreathingSession: 'breathe/:techniqueId',
      MomentHome: 'moment',
      ResetExplore: 'resets',
      MindFlow: 'mind',
      Program: 'program/:programId?',
      PrivacyPromise: 'privacy-promise',
      GetHelp: 'help',
      Support: 'support',
      SharedReset: 'r/:trackId',
      Reminders: 'reminders',
      MomentNow: 'now',
      Bookend: 'day',
      DeskBody: 'desk',
      ParkThought: 'park',
      MeetingCoach: 'meeting',
      Recap: 'recap',
      Trust: 'trust',
      Security: 'security',
      SelfCheck: 'self-check',
      Stretches: 'stretches',
      WorkWords: 'words',
      SleepKit: 'sleep',
      Focus: 'focus',
      EnergyCheckIn: 'check-in',
      Pranayama: 'pranayama',
      LifeTracks: 'tracks',
      VoiceLanguage: 'voice-language',
      Offline: 'offline',
      MomentSession: 'moment/session/:sessionId',
      YogaHome: 'yoga',
      YogaBrowse: 'yoga/classes',
      YogaExplore: 'yoga/explore',
      YogaJourneyDetail: 'yoga/journey/:programId',
      YogaCourseDetail: 'yoga/course/:courseId',
      // The pose list travels in memory only: keep it out of the address bar.
      GuidedSession: {
        path: 'yoga/session',
        parse: { customSession: () => undefined },
        stringify: { customSession: () => 'undefined' },
      },
      YogaVoiceSession: 'yoga/move/:sessionId',
      YogaSessionBuilder: 'yoga/builder',
      PoseLibrary: 'yoga/poses',
      PoseDetail: 'yoga/pose/:poseSlug',
      ListenHome: 'listen',
      ListenExplore: 'listen/explore',
      ListenPackDetail: 'listen/pack/:packId',
      ListenTrackDetail: 'listen/track/:trackId',
      ListenBackgroundSounds: 'listen/backgrounds',
      ListenPlayer: 'listen/player',
      ListenDownloads: 'listen/downloads',
      ListenFavorites: 'listen/favorites',
      SoundTherapy: 'sound-therapy',
      CheckIn: 'checkin',
      MoodJourney: 'mood-journey',
      MindGuideHub: 'clear-head',
      MindGuideSession: 'clear-head/:situationId',
      HabitsHome: 'habits',
      HabitsDashboard: 'habits/insights',
      AddHabit: 'habits/add',
      WalkHome: 'walk',
      WalkSession: 'walk/session',
      Reads: 'reads',
      Read: 'reads/:readId',
      PoseFlow: 'yoga/flow/:flowId',
      DailyRoutineEditor: 'reset/edit',
      DailyFlowComposer: 'daily-flow',
      DailyFlowAddSession: 'daily-flow/add',
      DailyFlowContentStudio: 'daily-flow/studio',
      JourneyBuilder: 'journey/builder',
      DailyResetPicker: 'reset',
      GuidedVideoHome: 'video',
      GuidedVideoPlayer: 'video/player/:videoId',
      KitJoin: 'membership',
      OtpVerify: 'signin',
      JoinInstall: 'join',
      LegalDocument: {
        path: 'legal/:doc',
        parse: {
          doc: (doc: string) => doc,
        },
      },
      HeadphoneClaim: 'membership/headphones',
      VerifyOrgEmail: {
        path: 'membership/verify-email',
        parse: {
          token: (token: string) => token,
        },
      },
    },
  },
  NotFound: '*',
}

const LinkingConfiguration: LinkingOptions<{}> = {
  prefixes: [Linking.createURL('/'), AppConfig.siteUrl],
  config: {
    screens: linkingScreens,
  },
  getStateFromPath: (path, options) => getStateFromPath(normalizeLegacyPath(path), options),
}

export default LinkingConfiguration
