/**
 * Studio bottom panel with raised center Moment action
 * (Home · Explore · Moment FAB · Progress · You).
 * Walk lives on Home modality row + Daily Flow — not the center FAB.
 */
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import * as Haptics from 'expo-haptics'
import * as React from 'react'
import { Platform } from 'react-native'
import { StudioTabBarView } from './StudioTabBarView'
import type { StudioTabId } from './StudioTabBarView'

function openMomentFromTabs(navigation: BottomTabBarProps['navigation']) {
  if (Platform.OS !== 'web') {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }
  const parent = navigation.getParent()
  if (parent) {
    parent.navigate('MomentHome' as never)
    return
  }
  const root = navigation.getParent()?.getParent?.()
  root?.navigate('MomentHome' as never)
}

export function StudioBottomPanel({ state, navigation }: BottomTabBarProps) {
  const focusedRoute = state.routes[state.index]?.name
  const focused: StudioTabId | null =
    focusedRoute === 'Home' ||
    focusedRoute === 'Explore' ||
    focusedRoute === 'Progress' ||
    focusedRoute === 'Profile'
      ? focusedRoute
      : focusedRoute === 'Sound'
      ? 'Explore'
      : null

  return (
    <StudioTabBarView
      focused={focused}
      onPressTab={(name) => {
        const route = state.routes.find((r) => r.name === name)
        if (!route) {
          return
        }
        const index = state.routes.findIndex((r) => r.key === route.key)
        const isFocused = state.index === index
        const event = navigation.emit({
          type: 'tabPress',
          target: route.key,
          canPreventDefault: true,
        })
        if (!isFocused && !event.defaultPrevented) {
          navigation.navigate(route.name, route.params)
        }
      }}
      onPressMoment={() => openMomentFromTabs(navigation)}
    />
  )
}
