import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { createStackNavigator } from '@react-navigation/stack'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import * as React from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import AppTheme from '../constants/AppTheme'
import { eveningTabBarStyle, eveningTabTheme } from '../constants/TabTheme'
import { HomeFonts } from '../constants/HomeTypography'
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

function EveningTabBarBackground() {
  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          StyleSheet.absoluteFill,
          tabBarBgStyles.webFill,
          { backgroundColor: 'rgba(15, 16, 32, 0.92)' },
        ]}
      />
    )
  }
  return (
    <BlurView intensity={72} tint="dark" style={[StyleSheet.absoluteFill, tabBarBgStyles.blur]} />
  )
}

function TabBarIcon({
  name,
  color,
  focused,
  size,
}: {
  name: React.ComponentProps<typeof Icon>['name']
  color: string
  focused: boolean
  size: number
}) {
  return (
    <View style={focused ? tabBarBgStyles.iconGlow : undefined}>
      <Icon name={name} size={size} color={color} style={styles.tabBarIcon} />
    </View>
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
        tabBarLabelStyle: eveningTabTheme.labelStyle,
        tabBarHideOnKeyboard: true,
        tabBarShowLabel: true,
        tabBarBackground: () => <EveningTabBarBackground />,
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
            <TabBarIcon
              name={focused ? 'home' : 'home-outline'}
              size={22}
              color={color}
              focused={focused}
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
            <TabBarIcon
              name={focused ? 'musical-notes' : 'musical-notes-outline'}
              size={22}
              color={color}
              focused={focused}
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
            <TabBarIcon
              name={focused ? 'stats-chart' : 'stats-chart-outline'}
              size={22}
              color={color}
              focused={focused}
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
            <TabBarIcon
              name={focused ? 'person' : 'person-outline'}
              size={22}
              color={color}
              focused={focused}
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

const tabBarBgStyles = StyleSheet.create({
  webFill: {
    borderRadius: 34,
    borderWidth: 1,
    borderColor: eveningTabTheme.borderColor,
  },
  blur: {
    borderRadius: 34,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: eveningTabTheme.borderColor,
  },
  iconGlow: Platform.select({
    ios: {
      shadowColor: '#5CE1E6',
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.45,
      shadowRadius: 8,
    },
    web: {
      filter: 'drop-shadow(0 0 8px rgba(92, 225, 230, 0.45))',
    },
    default: {},
  }),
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
  tabBarIcon: {
    marginBottom: -2,
  },
})
