/**
 * Studio bottom panel with raised center Walk action
 * (Home · Sound · Walk FAB · Progress · Profile).
 */
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import * as React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'

import { HomeFonts } from '../../constants/HomeTypography'
import {
  STUDIO_TAB_ACCENT,
  STUDIO_TAB_INACTIVE,
  STUDIO_TAB_PANEL_CONTENT_HEIGHT,
} from '../../constants/TabTheme'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { WalkCenterButton } from './WalkCenterButton'

type TabKey = 'Home' | 'Sound' | 'Progress' | 'Profile'

const TAB_META: Record<TabKey, { label: string; icon: IconName; iconActive: IconName }> = {
  Home: { label: 'Home', icon: 'home-outline', iconActive: 'home' },
  Sound: { label: 'Sound', icon: 'volume-high-outline', iconActive: 'volume-high' },
  Progress: { label: 'Progress', icon: 'stats-chart-outline', iconActive: 'stats-chart' },
  Profile: { label: 'Profile', icon: 'person-outline', iconActive: 'person' },
}

function PanelSurface({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.surface}>
      {Platform.OS === 'web' ? (
        <View style={[StyleSheet.absoluteFill, styles.webFill]} pointerEvents="none" />
      ) : (
        <BlurView intensity={64} tint="dark" style={StyleSheet.absoluteFill} />
      )}
      <LinearGradient
        colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0)']}
        style={styles.topSheen}
        pointerEvents="none"
      />
      {children}
    </View>
  )
}

function openWalkFromTabs(navigation: BottomTabBarProps['navigation']) {
  void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  const parent = navigation.getParent()
  if (parent) {
    parent.navigate('WalkHome' as never)
    return
  }
  // Fallback: treat tab nav as nested one level deeper
  const root = navigation.getParent()?.getParent?.()
  root?.navigate('WalkHome' as never)
}

export function StudioBottomPanel({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets()
  const bottomPad = Math.max(insets.bottom, 10)
  const panelHeight = STUDIO_TAB_PANEL_CONTENT_HEIGHT + bottomPad

  const routeByName = React.useMemo(() => {
    const map = new Map<string, { key: string; name: string; params?: object }>()
    state.routes.forEach((r) => map.set(r.name, r))
    return map
  }, [state.routes])

  const renderTab = (name: TabKey) => {
    const route = routeByName.get(name)
    if (!route) return null
    const index = state.routes.findIndex((r) => r.key === route.key)
    const focused = state.index === index
    const { options } = descriptors[route.key]
    const meta = TAB_META[name]
    const label =
      typeof options.tabBarLabel === 'string' ? options.tabBarLabel : meta.label
    const icon = focused ? meta.iconActive : meta.icon
    const color = focused ? STUDIO_TAB_ACCENT : STUDIO_TAB_INACTIVE

    return (
      <Pressable
        key={route.key}
        accessibilityRole="button"
        accessibilityState={focused ? { selected: true } : {}}
        accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          })
          if (!focused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params)
          }
        }}
        onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
        style={styles.tab}
      >
        <View style={styles.tabInner}>
          <View style={[styles.indicator, focused && styles.indicatorOn]} />
          <Icon name={icon} size={22} color={color} />
          <Text style={[styles.label, { color }, focused && styles.labelOn]} numberOfLines={1}>
            {label}
          </Text>
        </View>
      </Pressable>
    )
  }

  return (
    <View style={styles.root} pointerEvents="box-none">
      <LinearGradient
        colors={['rgba(10,11,20,0)', 'rgba(10,11,20,0.55)', 'rgba(10,11,20,0.92)']}
        locations={[0, 0.55, 1]}
        style={[styles.fade, { bottom: panelHeight }]}
        pointerEvents="none"
      />
      <PanelSurface>
        <View style={[styles.row, { paddingBottom: bottomPad, minHeight: panelHeight }]}>
          {renderTab('Home')}
          {renderTab('Sound')}
          <View style={styles.centerSlot}>
            <WalkCenterButton onPress={() => openWalkFromTabs(navigation)} />
            <Text style={styles.centerLabel}>Walk</Text>
          </View>
          {renderTab('Progress')}
          {renderTab('Profile')}
        </View>
      </PanelSurface>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40,
    elevation: 40,
  },
  fade: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 36,
  },
  surface: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.12)',
    backgroundColor: Platform.OS === 'web' ? 'transparent' : 'rgba(10, 12, 22, 0.72)',
    overflow: 'visible',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.35,
        shadowRadius: 16,
      },
      android: { elevation: 16 },
      web: {
        boxShadow: '0 -12px 32px rgba(0,0,0,0.45)',
      },
      default: {},
    }),
  },
  webFill: {
    backgroundColor: 'rgba(12, 15, 28, 0.94)',
  },
  topSheen: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 6,
    paddingHorizontal: 4,
    overflow: 'visible',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 4,
    minWidth: 56,
    paddingTop: 0,
  },
  centerSlot: {
    width: 76,
    alignItems: 'center',
    justifyContent: 'flex-start',
    overflow: 'visible',
    zIndex: 50,
  },
  centerLabel: {
    marginTop: 2,
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 0.2,
    color: STUDIO_TAB_ACCENT,
  },
  indicator: {
    width: 16,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'transparent',
    marginBottom: 6,
  },
  indicatorOn: {
    backgroundColor: STUDIO_TAB_ACCENT,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    letterSpacing: 0.15,
  },
  labelOn: {
    fontFamily: HomeFonts.bold,
  },
})
