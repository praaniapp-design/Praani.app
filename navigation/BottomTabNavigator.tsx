import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import * as React from 'react'
import { StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'

import { HomeFonts } from '../constants/HomeTypography'
import { PraaniTheme } from '../constants/HomeStudioTheme'
import { StudioBottomPanel } from '../components/navigation/StudioBottomPanel'
import HomeScreen from '../screens/Home'
import ProfileScreen from '../screens/Profile'
import ManageDataScreen from '../screens/Profile/ManageDataScreen'
import StatsScreen from '../screens/Stats'
import SoundTherapyScreen from '../screens/SoundTherapyScreen'
import AboutPage from '../screens/Settings/About'
import { MembershipNavBinder } from '../components/billing/MembershipNavBinder'
import {
  BottomTabParamList,
  HomeParamList,
  MainStackParamList,
  ProfileParamList,
  StatsParamList,
} from '../types'
import { stackScreenOptions } from './stackScreenOptions'

const BottomTab = createBottomTabNavigator<BottomTabParamList>()

function SoundTabScreen() {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  const parent = navigation.getParent<StackNavigationProp<MainStackParamList>>()
  const stackNav = parent ?? navigation
  return (
    <SoundTherapyScreen
      navigation={stackNav as StackNavigationProp<MainStackParamList, 'SoundTherapy'>}
    />
  )
}

export default function BottomTabNavigator() {
  return (
    <>
      <MembershipNavBinder />
      <BottomTab.Navigator
        initialRouteName="Home"
        tabBar={(props) => <StudioBottomPanel {...props} />}
        screenOptions={{
          headerShown: false,
        }}
      >
        <BottomTab.Screen name="Home" component={TabOneNavigator} options={{ title: 'Home' }} />
        <BottomTab.Screen name="Sound" component={SoundTabScreen} options={{ title: 'Sounds' }} />
        <BottomTab.Screen
          name="Progress"
          component={StatsNavigator}
          options={{ title: 'Progress' }}
        />
        <BottomTab.Screen
          name="Profile"
          component={ProfileNavigator}
          options={{ title: 'Profile' }}
        />
      </BottomTab.Navigator>
    </>
  )
}

const HomeStack = createStackNavigator<HomeParamList>()
function TabOneNavigator() {
  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions}>
      <HomeStack.Screen name="HomeScreen" component={HomeScreen} options={{ headerShown: false }} />
    </HomeStack.Navigator>
  )
}

const StatsStack = createStackNavigator<StatsParamList>()
function StatsNavigator() {
  return (
    <StatsStack.Navigator screenOptions={stackScreenOptions}>
      <StatsStack.Screen
        name="StatsScreen"
        component={StatsScreen}
        options={{ headerShown: false }}
      />
    </StatsStack.Navigator>
  )
}

const ProfileStack = createStackNavigator<ProfileParamList>()
function ProfileNavigator() {
  return (
    <ProfileStack.Navigator screenOptions={stackScreenOptions}>
      <ProfileStack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={{ headerShown: false }}
      />
      <ProfileStack.Screen
        name="AboutScreen"
        component={AboutPage}
        options={{
          headerBackTitle: 'Back',
          headerTintColor: PraaniTheme.primary,
          headerTitle: 'About',
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
        }}
      />
      <ProfileStack.Screen
        name="ManageDataScreen"
        component={ManageDataScreen}
        options={{ headerShown: false }}
      />
    </ProfileStack.Navigator>
  )
}

const styles = StyleSheet.create({
  headerTitle: {
    fontFamily: HomeFonts.semiBold,
    fontWeight: '600',
    color: PraaniTheme.ink,
    fontSize: 16,
  },
  header: {
    backgroundColor: PraaniTheme.card,
  },
})
