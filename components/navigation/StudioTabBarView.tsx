/**
 * Studio bottom chrome — 5 equal tabs (Home, Explore, Practice, Progress, Profile).
 * Light surface matching premium design system.
 */
import * as Haptics from 'expo-haptics'
import * as React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeFonts } from '../../constants/HomeTypography'
import {
  STUDIO_TAB_ACCENT,
  STUDIO_TAB_INACTIVE,
  STUDIO_TAB_PANEL_CONTENT_HEIGHT,
  eveningTabTheme,
} from '../../constants/TabTheme'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { WalkCenterButton } from './WalkCenterButton'

export type StudioTabId = 'Home' | 'Sound' | 'Walk' | 'Progress' | 'Profile'

type SideTab = Exclude<StudioTabId, 'Walk'>

const TAB_META: Record<SideTab, { label: string; icon: IconName; iconActive: IconName }> = {
  Home: { label: 'Home', icon: 'home-outline', iconActive: 'home' },
  Sound: { label: 'Explore', icon: 'compass', iconActive: 'compass' },
  Progress: { label: 'Progress', icon: 'stats-chart-outline', iconActive: 'stats-chart' },
  Profile: { label: 'Profile', icon: 'person-outline', iconActive: 'person' },
}

type Props = {
  focused: StudioTabId | null
  onPressTab: (id: SideTab) => void
  onPressWalk: () => void
}

export function StudioTabBarView({ focused, onPressTab, onPressWalk }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const bottomPad = Math.max(insets.bottom, 10)
  const panelHeight = STUDIO_TAB_PANEL_CONTENT_HEIGHT + bottomPad

  const renderTab = (name: SideTab) => {
    const meta = TAB_META[name]
    const isFocused = focused === name
    const color = isFocused ? STUDIO_TAB_ACCENT : STUDIO_TAB_INACTIVE
    const icon = isFocused ? meta.iconActive : meta.icon

    return (
      <Pressable
        key={name}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={meta.label}
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
          onPressTab(name)
        }}
        style={styles.tab}
      >
        <View style={styles.tabInner}>
          <Icon name={icon} size={24} color={color} />
          <Text style={[styles.label, { color }, isFocused && styles.labelOn]} numberOfLines={1}>
            {meta.label}
          </Text>
        </View>
      </Pressable>
    )
  }

  return (
    <View style={styles.root} pointerEvents="box-none">
      <View style={styles.surface}>
        <View style={[styles.row, { paddingBottom: bottomPad, minHeight: panelHeight }]}>
          {renderTab('Home')}
          {renderTab('Sound')}
          <View style={styles.centerSlot}>
            <WalkCenterButton onPress={onPressWalk} active={focused === 'Walk'} />
          </View>
          {renderTab('Progress')}
          {renderTab('Profile')}
        </View>
      </View>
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
  surface: {
    borderTopWidth: 1,
    borderTopColor: eveningTabTheme.borderColor,
    backgroundColor: eveningTabTheme.background,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 8,
    paddingHorizontal: 4,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    zIndex: 2,
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 4,
    minWidth: 56,
    paddingTop: 2,
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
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
