import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import * as React from 'react'
import { Platform, StyleSheet } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'

import AppTheme from '../constants/AppTheme'
import { getTabTheme } from '../constants/TabTheme'
import { HomeFonts } from '../constants/HomeTypography'
import useColorScheme from '../hooks/useColorScheme'
import HomeScreen from '../screens/Home'
import HomeDesignGallery from '../screens/Home/HomeDesignGallery'
import HomeConceptFitness from '../screens/Home/concepts/HomeConceptFitness'
import HomeConceptStudio from '../screens/Home/concepts/HomeConceptStudio'
import HomeConceptEditorial from '../screens/Home/concepts/HomeConceptEditorial'
import PlayScreen from '../screens/Play'
import ProfileScreen from '../screens/Profile'
import StatsScreen from '../screens/Stats'
import SoundTherapyScreen from '../screens/SoundTherapyScreen'
import AboutPage from '../screens/Settings/About'
import {
  BottomTabParamList,
  HomeParamList,
  MainStackParamList,
  ProfileParamList,
  StatsParamList,
} from '../types'
import { Icon } from '../components/ui/Icon'
import { stackScreenOptions } from './stackScreenOptions'

const BottomTab = createBottomTabNavigator<BottomTabParamList>()

function tabHaptic() {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
}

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
  const colorScheme = useColorScheme()
  const tabTheme = getTabTheme(colorScheme)
  const blurSupported = Platform.OS === 'ios' || Platform.OS === 'android'

  return (
    <BottomTab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tabTheme.activeTint,
        tabBarInactiveTintColor: tabTheme.inactiveTint,
        tabBarStyle: tabTheme.barStyle,
        tabBarLabelStyle: tabTheme.labelStyle,
        tabBarHideOnKeyboard: true,
        tabBarBackground: blurSupported
          ? () => (
              <BlurView
                intensity={80}
                tint={colorScheme === 'dark' ? 'dark' : 'light'}
                style={StyleSheet.absoluteFill}
              />
            )
          : undefined,
      }}
      screenListeners={{
        tabPress: () => tabHaptic(),
      }}
    >
      <BottomTab.Screen
        name="Home"
        component={TabOneNavigator}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'home' : 'home-outline'}
              size={24}
              color={color}
              style={styles.tabBarIcon}
            />
          ),
        }}
      />
      <BottomTab.Screen
        name="Sound"
        component={SoundTabScreen}
        options={{
          tabBarLabel: 'Sound',
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'musical-notes' : 'musical-notes-outline'}
              size={22}
              color={color}
              style={styles.tabBarIcon}
            />
          ),
        }}
      />
      <BottomTab.Screen
        name="Progress"
        component={StatsNavigator}
        options={{
          tabBarLabel: 'Progress',
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'stats-chart' : 'stats-chart-outline'}
              size={22}
              color={color}
              style={styles.tabBarIcon}
            />
          ),
        }}
      />
      <BottomTab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'person' : 'person-outline'}
              size={22}
              color={color}
              style={styles.tabBarIcon}
            />
          ),
        }}
      />
    </BottomTab.Navigator>
  )
}

const HomeStack = createStackNavigator<HomeParamList>()

function TabOneNavigator() {
  return (
    <HomeStack.Navigator screenOptions={stackScreenOptions}>
      <HomeStack.Screen name="HomeScreen" component={HomeScreen} options={{ headerShown: false }} />
      <HomeStack.Screen
        name="HomeDesignGallery"
        component={HomeDesignGallery}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="HomeConceptFitness"
        component={HomeConceptFitness}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="HomeConceptStudio"
        component={HomeConceptStudio}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="HomeConceptEditorial"
        component={HomeConceptEditorial}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="PlayScreen"
        component={PlayScreen}
        options={{
          headerBackTitle: 'Back',
          headerTitle: 'Play',
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
          headerTintColor: '#fff',
        }}
      />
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
        options={{
          headerShown: false,
        }}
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
          headerTintColor: '#fff',
          headerTitle: 'About',
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
        }}
      />
    </ProfileStack.Navigator>
  )
}

const styles = StyleSheet.create({
  headerTitle: {
    fontFamily: HomeFonts.semiBold,
    fontWeight: '600',
    color: '#fff',
    fontSize: 16,
  },
  header: {
    backgroundColor: AppTheme.hub.text,
  },
  tabBarIcon: {
    marginBottom: -2,
  },
})
