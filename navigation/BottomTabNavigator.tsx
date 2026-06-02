import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import * as React from 'react'
import { StyleSheet } from 'react-native'

import { getTabTheme } from '../constants/TabTheme'
import YogaTheme from '../constants/YogaTheme'
import { HomeFonts } from '../constants/HomeTypography'
import useColorScheme from '../hooks/useColorScheme'
import HomeScreen from '../screens/Home'
import PlayScreen from '../screens/Play'
import ProfileScreen from '../screens/Profile'
import StatsScreen from '../screens/Stats'
import AboutPage from '../screens/Settings/About'
import { BottomTabParamList, HomeParamList, ProfileParamList, StatsParamList } from '../types'
import { Icon } from '../components/ui/Icon'
import { stackScreenOptions } from './stackScreenOptions'

const BottomTab = createBottomTabNavigator<BottomTabParamList>()

export default function BottomTabNavigator() {
  const colorScheme = useColorScheme()
  const tabTheme = getTabTheme(colorScheme)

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
        name="Progress"
        component={StatsNavigator}
        options={{
          tabBarLabel: 'Progress',
          tabBarIcon: ({ color, focused }) => (
            <Icon
              name={focused ? 'checkmark-circle' : 'ellipse-outline'}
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
              name={focused ? 'settings-outline' : 'information-circle-outline'}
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
    backgroundColor: YogaTheme.text,
  },
  tabBarIcon: {
    marginBottom: -2,
  },
})
