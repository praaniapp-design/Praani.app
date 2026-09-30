import { createStackNavigator } from '@react-navigation/stack'
import React from 'react'
import BottomTabNavigator from './BottomTabNavigator'
import BreathingScreen from '../screens/BreathingScreen'
import BreathingSessionScreen from '../screens/BreathingSessionScreen'
import MomentHomeScreen from '../moment/screens/MomentHomeScreen'
import MomentSessionScreen from '../moment/screens/MomentSessionScreen'
import BreathingTechniqueDetailScreen from '../screens/BreathingTechniqueDetailScreen'
import { YogaHomeScreen } from '../screens/YogaHomeScreen'
import { YogaExploreScreen } from '../screens/YogaExploreScreen'
import { YogaCourseDetailScreen } from '../screens/YogaCourseDetailScreen'
import { GuidedSessionScreen } from '../screens/GuidedSessionScreen'
import { YogaSessionBuilderScreen } from '../screens/YogaSessionBuilderScreen'
import { YogaJourneyDetailScreen } from '../screens/YogaJourneyDetailScreen'
import { PoseLibraryScreen } from '../screens/PoseLibraryScreen'
import { PoseDetailScreen } from '../screens/PoseDetailScreen'
import { MeditoHomeScreen } from '../screens/MeditoHomeScreen'
import { MeditoExploreScreen } from '../screens/MeditoExploreScreen'
import { MeditoPackDetailScreen } from '../screens/MeditoPackDetailScreen'
import { MeditoTrackDetailScreen } from '../screens/MeditoTrackDetailScreen'
import { MeditoPlayerScreen } from '../screens/MeditoPlayerScreen'
import { MeditoBackgroundSoundsScreen } from '../screens/MeditoBackgroundSoundsScreen'
import { MeditoDownloadsScreen } from '../screens/MeditoDownloadsScreen'
import { MeditoFavoritesScreen } from '../screens/MeditoFavoritesScreen'
import SoundTherapyScreen from '../screens/SoundTherapyScreen'
import CheckInScreen from '../screens/CheckIn'
import MoodJourneyScreen from '../screens/MoodJourneyScreen'
import MindGuideHubScreen from '../screens/MindGuideHubScreen'
import MindGuideSessionScreen from '../screens/MindGuideSessionScreen'
import { HomeExploreScreen } from '../screens/HomeExploreScreen'
import DailyResetPickerScreen from '../screens/DailyResetPickerScreen'
import DailyRoutineEditorScreen from '../screens/DailyRoutineEditorScreen'
import DailyFlowComposerScreen from '../screens/DailyFlowComposerScreen'
import DailyFlowAddSessionScreen from '../screens/DailyFlowAddSessionScreen'
import DailyFlowContentStudioScreen from '../screens/DailyFlowContentStudioScreen'
import JourneyBuilderScreen from '../screens/JourneyBuilderScreen'
import { HabitsHomeScreen } from '../screens/HabitsHomeScreen'
import { HabitsDashboardScreen } from '../screens/HabitsDashboardScreen'
import { AddHabitScreen } from '../screens/AddHabitScreen'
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

const Stack = createStackNavigator<MainStackParamList>()

const sessionCardStyle = { flex: 1, backgroundColor: PraaniTheme.canvas }

const SafeBreathingSession = withSessionErrorBoundary(BreathingSessionScreen)
const SafeMomentSession = withSessionErrorBoundary(MomentSessionScreen)
const SafeGuidedSession = withSessionErrorBoundary(GuidedSessionScreen)
const SafeMeditoPlayer = withSessionErrorBoundary(MeditoPlayerScreen)
const SafeMeditoHome = withSessionErrorBoundary(MeditoHomeScreen)
const SafeMeditoExplore = withSessionErrorBoundary(MeditoExploreScreen)
const SafeMeditoPackDetail = withSessionErrorBoundary(MeditoPackDetailScreen)
const SafeWalkSession = withSessionErrorBoundary(WalkSessionScreen)
const SafeGuidedVideoPlayer = withSessionErrorBoundary(GuidedVideoPlayerScreen)
const SafeYogaJourneyDetail = withSessionErrorBoundary(YogaJourneyDetailScreen)
const SafeYogaCourseDetail = withSessionErrorBoundary(YogaCourseDetailScreen)
const SafeMindGuideSession = withSessionErrorBoundary(MindGuideSessionScreen)
const SafeMoodJourney = withSessionErrorBoundary(MoodJourneyScreen)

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
        component={MomentHomeScreen}
        options={{ headerShown: false }}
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
      <Stack.Screen name="MeditoHome" component={SafeMeditoHome} options={{ headerShown: false }} />
      <Stack.Screen
        name="MeditoExplore"
        component={SafeMeditoExplore}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MeditoPackDetail"
        component={SafeMeditoPackDetail}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MeditoTrackDetail"
        component={MeditoTrackDetailScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="MeditoBackgroundSounds"
        component={MeditoBackgroundSoundsScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="MeditoPlayer"
        component={SafeMeditoPlayer}
        options={{ headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen
        name="MeditoDownloads"
        component={MeditoDownloadsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MeditoFavorites"
        component={MeditoFavoritesScreen}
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
        component={SafeMoodJourney}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MindGuideHub"
        component={MindGuideHubScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="MindGuideSession"
        component={SafeMindGuideSession}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="HabitsHome"
        component={HabitsHomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="HabitsDashboard"
        component={HabitsDashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddHabit"
        component={AddHabitScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen name="WalkHome" component={WalkHomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="WalkSession"
        component={SafeWalkSession}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="HomeExplore"
        component={HomeExploreScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="DailyResetPicker"
        component={DailyResetPickerScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="DailyRoutineEditor"
        component={DailyRoutineEditorScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="DailyFlowComposer"
        component={DailyFlowComposerScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="DailyFlowAddSession"
        component={DailyFlowAddSessionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="DailyFlowContentStudio"
        component={DailyFlowContentStudioScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="JourneyBuilder"
        component={JourneyBuilderScreen}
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
