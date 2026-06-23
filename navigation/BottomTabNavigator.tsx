import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import * as React from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import AppTheme from '../constants/AppTheme'
import { eveningTabBarStyle, eveningTabTheme } from '../constants/TabTheme'
import { HomeFonts } from '../constants/HomeTypography'
import HomeScreen from '../screens/Home'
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

function EveningTabBarBackground() {
  if (Platform.OS === 'web') {
    return <View style={[StyleSheet.absoluteFill, tabBarBgStyles.webFill]} />
  }
  return (
    <BlurView intensity={72} tint="dark" style={[StyleSheet.absoluteFill, tabBarBgStyles.blur]} />
  )
}

type TabName = 'Home' | 'Sound' | 'Progress' | 'Profile'

const TAB_ACCENTS: Record<TabName, string> = {
  Home: '#5CE1E6',
  Sound: '#A78BFA',
  Progress: '#34D399',
  Profile: '#C084FC',
}

function TabBarIcon({
  name,
  color,
  focused,
  tab,
}: {
  name: React.ComponentProps<typeof Icon>['name']
  color: string
  focused: boolean
  tab: TabName
}) {
  const accent = TAB_ACCENTS[tab]
  return (
    <View style={styles.iconWrapper}>
      <Icon name={name} size={21} color={focused ? accent : color} />
      {focused && <View style={[styles.dot, { backgroundColor: accent }]} />}
    </View>
  )
}

function TabBarLabel({ label, focused, tab }: { label: string; focused: boolean; tab: TabName }) {
  const accent = TAB_ACCENTS[tab]
  return (
    <Text
      style={[
        styles.tabLabel,
        {
          color: focused ? accent : eveningTabTheme.inactiveTint,
          fontFamily: focused ? HomeFonts.semiBold : HomeFonts.regular,
        },
      ]}
    >
      {label}
    </Text>
  )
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
  const insets = useSafeAreaInsets()
  const tabBottom = Math.max(insets.bottom, 16)

  return (
    <BottomTab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: eveningTabTheme.activeTint,
        tabBarInactiveTintColor: eveningTabTheme.inactiveTint,
        tabBarStyle: eveningTabBarStyle(tabBottom),
        tabBarHideOnKeyboard: true,
        tabBarShowLabel: true,
        tabBarBackground: () => <EveningTabBarBackground />,
      }}
      screenListeners={{ tabPress: () => tabHaptic() }}
    >
      <BottomTab.Screen
        name="Home"
        component={TabOneNavigator}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name={focused ? 'home' : 'home-outline'}
              color={color}
              focused={focused}
              tab="Home"
            />
          ),
          tabBarLabel: ({ focused }) => <TabBarLabel label="Home" focused={focused} tab="Home" />,
        }}
      />
      <BottomTab.Screen
        name="Sound"
        component={SoundTabScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name={focused ? 'musical-notes' : 'musical-notes-outline'}
              color={color}
              focused={focused}
              tab="Sound"
            />
          ),
          tabBarLabel: ({ focused }) => <TabBarLabel label="Sound" focused={focused} tab="Sound" />,
        }}
      />
      <BottomTab.Screen
        name="Progress"
        component={StatsNavigator}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name={focused ? 'stats-chart' : 'stats-chart-outline'}
              color={color}
              focused={focused}
              tab="Progress"
            />
          ),
          tabBarLabel: ({ focused }) => (
            <TabBarLabel label="Progress" focused={focused} tab="Progress" />
          ),
        }}
      />
      <BottomTab.Screen
        name="Profile"
        component={ProfileNavigator}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabBarIcon
              name={focused ? 'person' : 'person-outline'}
              color={color}
              focused={focused}
              tab="Profile"
            />
          ),
          tabBarLabel: ({ focused }) => (
            <TabBarLabel label="Profile" focused={focused} tab="Profile" />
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
          headerTintColor: '#fff',
          headerTitle: 'About',
          headerStyle: styles.header,
          headerTitleStyle: styles.headerTitle,
        }}
      />
    </ProfileStack.Navigator>
  )
}

const tabBarBgStyles = StyleSheet.create({
  webFill: {
    borderRadius: 34,
    borderWidth: 1,
    borderColor: eveningTabTheme.borderColor,
    backgroundColor: 'rgba(15, 16, 32, 0.93)',
  },
  blur: {
    borderRadius: 34,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: eveningTabTheme.borderColor,
  },
})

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
  iconWrapper: {
    alignItems: 'center',
    gap: 3,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  tabLabel: {
    fontSize: 10,
    letterSpacing: 0.1,
    marginTop: -1,
  },
})
