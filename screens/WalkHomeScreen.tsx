import * as Haptics from 'expo-haptics'
import { HealthNote } from '../moment/next/components/Safety'
import { LinearGradient } from 'expo-linear-gradient'
import { Button, Text as DsText } from '../components/ds'
import Theme from '../constants/theme'
import React, { useMemo } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { HabitTheme } from '../constants/HabitTheme'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts, NumericFonts } from '../constants/HomeTypography'
import { useAppSelector } from '../hooks/useAppSelector'
import type { MainStackParamList } from '../types'
import { navigateToMain } from '../utils/navigateToMain'
import { practiceDayKey } from '../utils/practiceDayKey'
import { isoDay } from '../engine/streakEngine'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'WalkHome'>
}

const WALK_CTA = PraaniTheme.primary

function formatWalkWhen(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) {
    return ''
  }
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export function WalkHomeScreen({ navigation }: Props): React.ReactElement {
  const completedSessions = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const tabPad = useStudioHubTabBarPadding()

  const walks = useMemo(
    () =>
      completedSessions
        .filter((s) => s.modality === 'walk')
        .slice()
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
    [completedSessions]
  )

  const recent = walks.slice(0, 8)
  const walksThisWeek = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 6)
    cutoff.setHours(0, 0, 0, 0)
    const key = practiceDayKey(cutoff)
    return walks.filter((s) => isoDay(s.completedAt) >= key).length
  }, [walks])

  const onStart = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    navigation.navigate('WalkSession')
  }

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[HabitTheme.bgElevated, HabitTheme.bg, HabitTheme.bg]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <HeaderBackButton onPress={() => navigateToMain(navigation)} color={HabitTheme.text} />
        </View>

        <ScreenScrollView contentContainerStyle={[styles.scroll, { paddingBottom: tabPad }]}>
          <DsText variant="display" style={{ marginTop: 8 }}>
            Walk
          </DsText>
          <DsText variant="body" tone="secondary" style={{ marginTop: 8 }}>
            A short walk with gentle voice cues so you can keep your eyes up and your screen off.
          </DsText>
          <Button
            label="Start walk"
            onPress={onStart}
            accessibilityLabel="Start walk session"
            style={{ marginTop: 32, marginBottom: 32 }}
          />

          {walks.length > 0 ? (
            <DsText variant="caption" tone="secondary">
              {walksThisWeek} this week · {walks.length} in total
            </DsText>
          ) : null}

          {recent.length > 0 ? (
            <View style={styles.dsList}>
              {recent.map((w, i) => (
                <View key={`${w.completedAt}-${i}`} style={styles.dsRow}>
                  <View style={{ flex: 1 }}>
                    <DsText variant="heading">{formatWalkWhen(w.completedAt)}</DsText>
                    <DsText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                      {w.durationMinutes} min
                      {w.estimatedSteps != null
                        ? ` · about ${w.estimatedSteps.toLocaleString()} steps`
                        : ''}
                    </DsText>
                  </View>
                </View>
              ))}
            </View>
          ) : null}
          <HealthNote style={{ marginHorizontal: 20, marginBottom: 24 }} />
        </ScreenScrollView>
        <StudioHubTabBar />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  dsList: { marginTop: 32, borderTopWidth: 1, borderTopColor: Theme.color.hairline },
  dsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.color.hairline,
    minHeight: 64,
  },
  root: { flex: 1, backgroundColor: HabitTheme.bg },
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 12,
    paddingTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  scroll: { paddingHorizontal: 20 },
  dateLine: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HabitTheme.accent,
    letterSpacing: 0.2,
    marginTop: 4,
  },
  heroTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 36,
    color: HabitTheme.text,
    letterSpacing: -0.8,
    marginTop: 4,
  },
  heroSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HabitTheme.textSecondary,
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 24,
  },
  pressed: { opacity: 0.88 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: PraaniTheme.radius.button,
    paddingVertical: 18,
    marginBottom: 16,
    backgroundColor: WALK_CTA,
    ...PraaniTheme.shadowCard,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: '#0B1411',
    letterSpacing: -0.2,
  },
  guideCard: { padding: 18, marginBottom: 16 },
  guideTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: HabitTheme.accent,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  guideLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textSecondary,
    lineHeight: 22,
  },
  statRow: { flexDirection: 'row', gap: 10, marginBottom: 22 },
  statTile: { flex: 1, paddingVertical: 16, alignItems: 'center' },
  statValue: {
    fontFamily: NumericFonts.bold,
    fontSize: 26,
    color: HabitTheme.text,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 4,
  },
  sectionLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: HabitTheme.accent,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  emptyCard: { padding: 18 },
  emptyTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: HabitTheme.text,
    marginBottom: 6,
  },
  emptyBody: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    lineHeight: 20,
  },
  listCard: { paddingHorizontal: 14, paddingVertical: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
  },
  rowBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: HabitTheme.hairline,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: HabitTheme.accentSoft,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowMeta: { flex: 1 },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HabitTheme.text,
  },
  rowSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  rowTime: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HabitTheme.textSecondary,
  },
})
