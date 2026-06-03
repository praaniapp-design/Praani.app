import { createStackNavigator } from '@react-navigation/stack'
import React from 'react'
import { StyleSheet } from 'react-native'
import BottomTabNavigator from './BottomTabNavigator'
import CompletedScreen from '../screens/Completed'
import BreathingScreen from '../screens/BreathingScreen'
import BreathingSessionScreen from '../screens/BreathingSessionScreen'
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
import { HomeExploreScreen } from '../screens/HomeExploreScreen'
import DailyResetPickerScreen from '../screens/DailyResetPickerScreen'
import DailyRoutineEditorScreen from '../screens/DailyRoutineEditorScreen'
import Colors from '../constants/Colors'
import { MainStackParamList } from '../types'
import { stackScreenOptions, webSafeModalOptions } from './stackScreenOptions'

const Stack = createStackNavigator<MainStackParamList>()

export default function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, ...stackScreenOptions }}>
      <Stack.Screen name="Main" component={BottomTabNavigator} />
      <Stack.Screen
        name="CompletedScreen"
        component={CompletedScreen}
        options={{
          headerShown: false,
          headerBackTitle: 'Back',
          headerTitle: 'Completed',
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
          headerTintColor: Colors.light.white,
        }}
      />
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
        component={BreathingSessionScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
          gestureEnabled: false,
          ...webSafeModalOptions,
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
        component={YogaJourneyDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="YogaCourseDetail"
        component={YogaCourseDetailScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="YogaSessionBuilder"
        component={YogaSessionBuilderScreen}
        options={{ headerShown: false, presentation: 'modal', ...webSafeModalOptions }}
      />
      <Stack.Screen
        name="GuidedSession"
        component={GuidedSessionScreen}
        options={{ headerShown: false, gestureEnabled: false }}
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
        name="MeditoHome"
        component={MeditoHomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MeditoExplore"
        component={MeditoExploreScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MeditoPackDetail"
        component={MeditoPackDetailScreen}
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
        component={MeditoPlayerScreen}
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
    </Stack.Navigator>
  )
}

const styles = StyleSheet.create({
  headerTitle: {
    fontWeight: '600',
    color: Colors.light.white,
    fontSize: 16,
  },
  header: {
    backgroundColor: Colors.light.primary,
  },
})
