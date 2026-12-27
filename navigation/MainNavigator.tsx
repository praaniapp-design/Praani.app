import { createStackNavigator } from '@react-navigation/stack'
import React from 'react'
import BottomTabNavigator from './BottomTabNavigator'
import BreathingScreen from '../screens/BreathingScreen'
import BreathingSessionScreen from '../screens/BreathingSessionScreen'
import MomentHomeScreen from '../moment/screens/MomentHomeScreen'
import MomentSessionScreen from '../moment/screens/MomentSessionScreen'
import BreathingTechniqueDetailScreen from '../screens/BreathingTechniqueDetailScreen'
import { YogaCourseDetailScreen } from '../screens/YogaCourseDetailScreen'
import { GuidedSessionScreen } from '../screens/GuidedSessionScreen'
import { YogaSessionBuilderScreen } from '../screens/YogaSessionBuilderScreen'
import { YogaJourneyDetailScreen } from '../screens/YogaJourneyDetailScreen'
import { PoseLibraryScreen } from '../screens/PoseLibraryScreen'
import { PoseDetailScreen } from '../screens/PoseDetailScreen'
import ResetExploreScreen from '../moment/screens/ResetExploreScreen'
import MindFlowScreen from '../moment/screens/MindFlowScreen'
import ProgramScreen from '../moment/screens/ProgramScreen'
import PrivacyPromiseScreen from '../screens/PrivacyPromiseScreen'
import GetHelpScreen from '../screens/GetHelpScreen'
import SupportScreen from '../screens/SupportScreen'
import SharedResetScreen from '../screens/SharedResetScreen'
import RemindersScreen from '../screens/RemindersScreen'
import OfflineScreen from '../screens/OfflineScreen'
import MomentNowScreen from '../moment/next/screens/MomentNowScreen'
import BookendScreen from '../moment/next/screens/BookendScreen'
import DeskBodyScreen from '../moment/next/screens/DeskBodyScreen'
import ParkThoughtScreen from '../moment/next/screens/ParkThoughtScreen'
import MeetingCoachScreen from '../moment/next/screens/MeetingCoachScreen'
import RecapScreen from '../moment/next/screens/RecapScreen'
import TrustScreen from '../moment/next/screens/TrustScreen'
import SelfCheckScreen from '../moment/next/screens/SelfCheckScreen'
import StretchesScreen from '../moment/next/screens/StretchesScreen'
import SecurityScreen from '../moment/next/screens/SecurityScreen'
import WorkWordsScreen from '../moment/next/screens/WorkWordsScreen'
import SleepKitScreen from '../moment/next/screens/SleepKitScreen'
import FocusScreen from '../moment/next/screens/FocusScreen'
import EnergyCheckInScreen from '../moment/next/screens/CheckInScreen'
import PranayamaScreen from '../moment/next/screens/PranayamaScreen'
import LifeTracksScreen from '../moment/next/screens/LifeTracksScreen'
import VoiceLanguageScreen from '../moment/next/screens/VoiceLanguageScreen'
import { YogaHomeScreen } from '../screens/YogaHomeScreen'
import { YogaBrowseScreen } from '../screens/YogaBrowseScreen'
import { YogaExploreScreen } from '../screens/YogaExploreScreen'
import { LegacyListenRedirect, RedirectToHome, RedirectToMind } from './LegacyListenRedirect'
import YogaVoiceSessionScreen from '../screens/YogaVoiceSessionScreen'
import SoundTherapyScreen from '../screens/SoundTherapyScreen'
import { ReadsScreen } from '../screens/ReadsScreen'
import { ReadScreen } from '../screens/ReadScreen'
import { PoseFlowScreen } from '../screens/PoseFlowScreen'
import CheckInScreen from '../screens/CheckIn/RedirectToMind'
import { WalkHomeScreen } from '../screens/WalkHomeScreen'
import { WalkSessionScreen } from '../screens/WalkSessionScreen'
import { GuidedVideoHomeScreen } from '../screens/GuidedVideoHomeScreen'
import { GuidedVideoPlayerScreen } from '../screens/GuidedVideoPlayerScreen'
import { KitJoinScreen } from '../screens/KitJoinScreen'
import { OtpVerifyScreen } from '../screens/OtpVerifyScreen'
import JoinInstallScreen from '../screens/JoinInstallScreen'
import { HeadphoneClaimScreen } from '../screens/HeadphoneClaimScreen'
import { VerifyOrgEmailScreen } from '../screens/VerifyOrgEmailScreen'
import { LegalDocumentScreen } from '../screens/LegalDocumentScreen'
import { MainStackParamList } from '../types'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { stackScreenOptions, webSafeModalOptions } from './stackScreenOptions'
import { withSessionErrorBoundary } from './withSessionErrorBoundary'
import { withHeadphonesGate } from '../components/ds/HeadphonesGate'
import { withNight } from '../components/ds/tone'
import NightTheme from '../constants/night/theme'

const Stack = createStackNavigator<MainStackParamList>()

const pageCardStyle = { flex: 1, backgroundColor: PraaniTheme.canvas }
const sessionCardStyle = { flex: 1, backgroundColor: NightTheme.color.bg }

const NightMomentHome = withNight(MomentHomeScreen)
const NightMindFlow = withNight(MindFlowScreen)
const NightSharedReset = withNight(SharedResetScreen)
const NightProgram = withNight(ProgramScreen)

const SafeBreathingSession = withSessionErrorBoundary(
  withNight(withHeadphonesGate(BreathingSessionScreen))
)
const SafeYogaVoiceSession = withSessionErrorBoundary(
  withNight(withHeadphonesGate(YogaVoiceSessionScreen))
)
const SafeMomentSession = withSessionErrorBoundary(
  withNight(withHeadphonesGate(MomentSessionScreen))
)
const SafeGuidedSession = withSessionErrorBoundary(withNight(GuidedSessionScreen))
const SafeWalkSession = withSessionErrorBoundary(withNight(WalkSessionScreen))
const SafeGuidedVideoPlayer = withSessionErrorBoundary(withNight(GuidedVideoPlayerScreen))
const SafeYogaJourneyDetail = withSessionErrorBoundary(YogaJourneyDetailScreen)
const SafeYogaCourseDetail = withSessionErrorBoundary(YogaCourseDetailScreen)
const SafeMomentNowScreen = withSessionErrorBoundary(withNight(MomentNowScreen))
const SafeBookendScreen = withSessionErrorBoundary(withNight(BookendScreen))
const SafeDeskBodyScreen = withSessionErrorBoundary(DeskBodyScreen)
const SafeSleepKitScreen = withSessionErrorBoundary(withNight(SleepKitScreen))
const SafeFocusScreen = withSessionErrorBoundary(FocusScreen)
const SafeMeetingCoachScreen = withSessionErrorBoundary(MeetingCoachScreen)
const SafePranayamaScreen = withSessionErrorBoundary(withNight(PranayamaScreen))
const SafeLifeTracksScreen = withSessionErrorBoundary(LifeTracksScreen)

export default function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, ...stackScreenOptions }}>
      <Stack.Screen name="Main" component={BottomTabNavigator} />
      <Stack.Screen
        name="BreathingScreen"
        component={BreathingScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
          ...webSafeModalOptions,
        }}
      />
      <Stack.Screen
        name="BreathingTechniqueDetail"
        component={BreathingTechniqueDetailScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
          ...webSafeModalOptions,
        }}
      />
      <Stack.Screen
        name="BreathingSession"
        component={SafeBreathingSession}
        options={{
          headerShown: false,
          presentation: 'modal',
          gestureEnabled: false,
          ...webSafeModalOptions,
          cardStyle: sessionCardStyle,
        }}
      />
      <Stack.Screen
        name="MomentHome"
        component={NightMomentHome}
        options={{ headerShown: false, cardStyle: sessionCardStyle }}
      />
      <Stack.Screen
        name="MomentSession"
        component={SafeMomentSession}
        options={{
          headerShown: false,
          presentation: 'modal',
          gestureEnabled: false,
          ...webSafeModalOptions,
          cardStyle: sessionCardStyle,
        }}
      />
      <Stack.Screen name="YogaHome" component={YogaHomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="YogaBrowse"
        component={YogaBrowseScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="YogaExplore"
        component={YogaExploreScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="YogaJourneyDetail"
        component={SafeYogaJourneyDetail}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="YogaCourseDetail"
        component={SafeYogaCourseDetail}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="YogaSessionBuilder"
        component={YogaSessionBuilderScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="YogaVoiceSession"
        component={SafeYogaVoiceSession}
        options={{ headerShown: false, gestureEnabled: false, cardStyle: sessionCardStyle }}
      />
      <Stack.Screen
        name="GuidedSession"
        component={SafeGuidedSession}
        options={{ headerShown: false, gestureEnabled: false, cardStyle: sessionCardStyle }}
      />
      <Stack.Screen
        name="PoseLibrary"
        component={PoseLibraryScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="PoseDetail"
        component={PoseDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MindFlow"
        component={NightMindFlow}
        options={{ headerShown: false, cardStyle: sessionCardStyle }}
      />
      <Stack.Screen
        name="Program"
        component={NightProgram}
        options={{ headerShown: false, cardStyle: sessionCardStyle }}
      />
      <Stack.Screen
        name="PrivacyPromise"
        component={PrivacyPromiseScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="GetHelp" component={GetHelpScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Support" component={SupportScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="SharedReset"
        component={NightSharedReset}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Reminders" component={RemindersScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Offline" component={OfflineScreen} options={{ headerShown: false }} />
      {/* Moment Button skips the earbuds screen on purpose: in a hard moment, play first. */}
      <Stack.Screen
        name="MomentNow"
        component={SafeMomentNowScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
          gestureEnabled: false,
          ...webSafeModalOptions,
          cardStyle: sessionCardStyle,
        }}
      />
      <Stack.Screen
        name="Bookend"
        component={SafeBookendScreen}
        options={{ headerShown: false, cardStyle: sessionCardStyle }}
      />
      <Stack.Screen
        name="DeskBody"
        component={SafeDeskBodyScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="ParkThought"
        component={ParkThoughtScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="MeetingCoach"
        component={SafeMeetingCoachScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="Recap"
        component={RecapScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="Trust"
        component={TrustScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="Security"
        component={SecurityScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="SelfCheck"
        component={SelfCheckScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="Stretches"
        component={StretchesScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="WorkWords"
        component={WorkWordsScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="SleepKit"
        component={SafeSleepKitScreen}
        options={{ headerShown: false, cardStyle: sessionCardStyle }}
      />
      <Stack.Screen
        name="Focus"
        component={SafeFocusScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="EnergyCheckIn"
        component={EnergyCheckInScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="Pranayama"
        component={SafePranayamaScreen}
        options={{ headerShown: false, cardStyle: sessionCardStyle }}
      />
      <Stack.Screen
        name="LifeTracks"
        component={SafeLifeTracksScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="VoiceLanguage"
        component={VoiceLanguageScreen}
        options={{ headerShown: false, cardStyle: pageCardStyle }}
      />
      <Stack.Screen
        name="ResetExplore"
        component={ResetExploreScreen}
        options={{ headerShown: false }}
      />
      {/* Legacy listen routes → Explore (old deep links / callers keep working). */}
      <Stack.Screen
        name="ListenHome"
        component={LegacyListenRedirect}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ListenExplore"
        component={LegacyListenRedirect}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ListenPackDetail"
        component={LegacyListenRedirect}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ListenTrackDetail"
        component={LegacyListenRedirect}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ListenBackgroundSounds"
        component={LegacyListenRedirect}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ListenPlayer"
        component={LegacyListenRedirect}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ListenDownloads"
        component={LegacyListenRedirect}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ListenFavorites"
        component={LegacyListenRedirect}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SoundTherapy"
        component={SoundTherapyScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CheckIn"
        component={CheckInScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="MoodJourney"
        component={RedirectToMind}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MindGuideHub"
        component={RedirectToMind}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="MindGuideSession"
        component={RedirectToMind}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="HabitsHome" component={RedirectToHome} options={{ headerShown: false }} />
      <Stack.Screen
        name="HabitsDashboard"
        component={RedirectToHome}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddHabit"
        component={RedirectToHome}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen name="WalkHome" component={WalkHomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="WalkSession"
        component={SafeWalkSession}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Reads" component={ReadsScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Read" component={ReadScreen} options={{ headerShown: false }} />
      <Stack.Screen name="PoseFlow" component={PoseFlowScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="DailyResetPicker"
        component={RedirectToHome}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="DailyRoutineEditor"
        component={RedirectToHome}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="DailyFlowComposer"
        component={RedirectToHome}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="DailyFlowAddSession"
        component={RedirectToHome}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DailyFlowContentStudio"
        component={RedirectToHome}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="JourneyBuilder"
        component={RedirectToHome}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="GuidedVideoHome"
        component={GuidedVideoHomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="GuidedVideoPlayer"
        component={SafeGuidedVideoPlayer}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen name="KitJoin" component={KitJoinScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="OtpVerify"
        component={OtpVerifyScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="JoinInstall"
        component={JoinInstallScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="HeadphoneClaim"
        component={HeadphoneClaimScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="VerifyOrgEmail"
        component={VerifyOrgEmailScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="LegalDocument"
        component={LegalDocumentScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  )
}
