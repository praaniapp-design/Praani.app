/**
 * Shared studio bottom chrome (Home · Sound · Walk FAB · Progress · Profile).
 * Used by the tab navigator and modality hub stack screens.
 */
import { BlurView } from 'expo-blur'
import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import * as React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeFonts } from '../../constants/HomeTypography'
import {
  STUDIO_TAB_ACCENT,
  STUDIO_TAB_INACTIVE,
  STUDIO_TAB_PANEL_CONTENT_HEIGHT,
} from '../../constants/TabTheme'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { WalkCenterButton } from './WalkCenterButton'

export type StudioTabId = 'Home' | 'Sound' | 'Walk' | 'Progress' | 'Profile'

type SideTab = Exclude<StudioTabId, 'Walk'>

const TAB_META: Record<SideTab, { label: string; icon: IconName; iconActive: IconName }> = {
  Home: { label: 'Home', icon: 'home-outline', iconActive: 'home' },
  Sound: { label: 'Sound', icon: 'volume-high-outline', iconActive: 'volume-high' },
  Progress: { label: 'Progress', icon: 'stats-chart-outline', iconActive: 'stats-chart' },
  Profile: { label: 'Profile', icon: 'person-outline', iconActive: 'person' },
}

type Props = {
  focused: StudioTabId | null
  onPressTab: (id: SideTab) => void
  onPressWalk: () => void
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
          <View style={[styles.indicator, isFocused && styles.indicatorOn]} />
          <Icon name={icon} size={22} color={color} />
          <Text style={[styles.label, { color }, isFocused && styles.labelOn]} numberOfLines={1}>
            {meta.label}
          </Text>
        </View>
      </Pressable>
    )
  }

  return (
    <View style={styles.root} pointerEvents="box-none">
      <LinearGradient
        colors={['rgba(11,20,18,0)', 'rgba(11,20,18,0.28)', 'rgba(11,20,18,0.72)']}
        locations={[0, 0.55, 1]}
        style={[styles.fade, { bottom: panelHeight }]}
        pointerEvents="none"
      />
      <PanelSurface>
        <View style={[styles.row, { paddingBottom: bottomPad, minHeight: panelHeight }]}>
          {renderTab('Home')}
          {renderTab('Sound')}
          <View style={styles.centerSlot}>
            <WalkCenterButton onPress={onPressWalk} />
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
    borderTopColor: 'rgba(255,255,255,0.08)',
    backgroundColor: Platform.OS === 'web' ? 'transparent' : 'rgba(11, 20, 18, 0.62)',
    overflow: 'visible',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -8 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
      },
      android: { elevation: 16 },
      web: {
        boxShadow: '0 -6px 18px rgba(0,0,0,0.22)',
      },
      default: {},
    }),
  },
  webFill: {
    backgroundColor: 'rgba(11, 20, 18, 0.82)',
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
    zIndex: 2,
  },
  tabInner: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 4,
    minWidth: 56,
    paddingTop: 0,
  },
  centerSlot: {
    width: 72,
    alignItems: 'center',
    justifyContent: 'flex-start',
    overflow: 'visible',
    zIndex: 50,
  },
  centerLabel: {
    marginTop: 4,
    fontFamily: HomeFonts.semiBold,
    fontSize: 11,
    letterSpacing: 0.2,
    color: '#FFFFFF',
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
