/**
 * Studio bottom chrome — Home · Explore · Moment FAB · Progress · You.
 * Light surface matching premium design system. Center FAB = Moment (forest green).
 * Walk is reachable from Home modality row + Daily Flow, not this center slot.
 */
import * as Haptics from 'expo-haptics'
import * as React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import {
  STUDIO_TAB_ACCENT,
  STUDIO_TAB_INACTIVE,
  STUDIO_TAB_PANEL_CONTENT_HEIGHT,
} from '../../constants/TabTheme'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import { MomentCenterButton } from './WalkCenterButton'
import { useEarbudsPromo } from '../../hooks/useEarbudsPromo'

export type StudioTabId = 'Home' | 'Explore' | 'Moment' | 'Progress' | 'Profile'

type SideTab = Exclude<StudioTabId, 'Moment'>

const TAB_META: Record<SideTab, { label: string; icon: IconName; iconActive: IconName }> = {
  Home: { label: 'Home', icon: 'home-outline', iconActive: 'home' },
  Explore: { label: 'Explore', icon: 'compass-outline', iconActive: 'compass' },
  Progress: { label: 'Progress', icon: 'stats-chart-outline', iconActive: 'stats-chart' },
  Profile: { label: 'You', icon: 'person-outline', iconActive: 'person' },
}

type Props = {
  focused: StudioTabId | null
  onPressTab: (id: SideTab) => void
  onPressMoment: () => void
  /** Always show Moment FAB (unlike Walk, which hid on desktop without motion). */
  showMoment?: boolean
  /** @deprecated Use onPressMoment */
  onPressWalk?: () => void
  /** @deprecated Use showMoment */
  showWalk?: boolean
  /** Dark-glass variant for the Moment screen. */
  dark?: boolean
}

export function StudioTabBarView({
  focused,
  onPressTab,
  onPressMoment,
  showMoment = true,
  onPressWalk,
  showWalk,
  dark = false,
}: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const bottomPad = Math.max(insets.bottom, 10)
  const panelHeight = STUDIO_TAB_PANEL_CONTENT_HEIGHT + bottomPad
  const visible = showWalk ?? showMoment
  const pressCenter = onPressMoment ?? onPressWalk ?? (() => undefined)
  const promo = useEarbudsPromo()

  const renderTab = (name: SideTab) => {
    const meta = TAB_META[name]
    const isFocused = focused === name
    const color = dark
      ? isFocused
        ? '#8FD1A8'
        : 'rgba(225,236,226,.62)'
      : isFocused
      ? STUDIO_TAB_ACCENT
      : STUDIO_TAB_INACTIVE
    const icon = isFocused ? meta.iconActive : meta.icon

    return (
      <Pressable
        key={name}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        aria-current={isFocused ? 'page' : undefined}
        accessibilityLabel={meta.label}
        onPress={() => {
          if (Platform.OS !== 'web') {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
          }
          onPressTab(name)
        }}
        style={styles.tab}
      >
        <View style={styles.tabInner}>
          <View style={[styles.iconWell, isFocused && styles.iconWellOn]}>
            <Icon name={icon} size={22} color={color} />
            {name === 'Profile' && promo !== 'none' ? (
              <View
                style={styles.giftDot}
                testID="tab-gift-dot"
                accessibilityLabel="1 gift waiting"
              />
            ) : null}
          </View>
          <Text style={[styles.label, { color }, isFocused && styles.labelOn]} numberOfLines={1}>
            {meta.label}
          </Text>
          <View style={[styles.activeDot, !isFocused && styles.activeDotHidden]} />
        </View>
      </Pressable>
    )
  }

  return (
    <View style={styles.root} pointerEvents="box-none">
      <View style={[styles.surface, dark && styles.surfaceDark]}>
        <View style={[styles.row, { paddingBottom: bottomPad, minHeight: panelHeight }]}>
          {renderTab('Home')}
          {renderTab('Explore')}
          <View style={styles.centerSlot}>
            {visible ? (
              <>
                <MomentCenterButton onPress={pressCenter} active={focused === 'Moment'} />
                <Text
                  style={[
                    styles.centerLabel,
                    focused === 'Moment' && styles.centerLabelOn,
                    dark && { color: focused === 'Moment' ? '#8FD1A8' : 'rgba(225,236,226,.62)' },
                  ]}
                >
                  Moment
                </Text>
              </>
            ) : (
              <View style={styles.centerSpacer} />
            )}
          </View>
          {renderTab('Progress')}
          {renderTab('Profile')}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  giftDot: {
    position: 'absolute',
    top: 2,
    right: 6,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#8A5A12',
    borderWidth: 1.5,
    borderColor: '#EDF2ED',
  },
  root: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40,
    elevation: 40,
  },
  surface: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: PraaniTheme.border,
    backgroundColor: PraaniTheme.card,
    maxWidth: 440,
    width: '100%',
    alignSelf: 'center',
    borderTopLeftRadius: PraaniTheme.radius.nav,
    borderTopRightRadius: PraaniTheme.radius.nav,
    ...Platform.select({
      ios: {
        shadowColor: PraaniTheme.ink,
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.08,
        shadowRadius: 18,
      },
      android: { elevation: 12 },
      web: {
        boxShadow: `0 -6px 24px ${PraaniTheme.shadow}`,
      },
      default: {},
    }),
  },
  surfaceDark: {
    backgroundColor: 'rgba(8,20,16,.78)',
    borderTopColor: 'rgba(225,236,226,.14)',
    ...Platform.select({
      web: {
        backdropFilter: 'blur(18px) saturate(140%)',
        WebkitBackdropFilter: 'blur(18px) saturate(140%)',
        boxShadow: '0 -10px 40px rgba(5,10,8,.4), inset 0 1px 0 rgba(255,255,255,.06)',
      },
      default: {},
    }),
  } as object,
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingTop: 6,
    paddingHorizontal: 6,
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
    gap: 2,
    minWidth: 56,
    paddingTop: 4,
  },
  iconWell: {
    width: 40,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWellOn: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: HomeStudioTheme.accentLine,
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 2,
  },
  centerSpacer: {
    width: 56,
    height: 40,
  },
  centerLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    letterSpacing: 0.2,
    color: STUDIO_TAB_INACTIVE,
    marginTop: 2,
  },
  centerLabelOn: {
    fontFamily: HomeFonts.bold,
    color: STUDIO_TAB_ACCENT,
  },
  label: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    letterSpacing: 0.2,
  },
  labelOn: {
    fontFamily: HomeFonts.bold,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: STUDIO_TAB_ACCENT,
    marginTop: 1,
  },
  activeDotHidden: {
    opacity: 0,
  },
})
