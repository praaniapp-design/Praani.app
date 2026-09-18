import * as Haptics from 'expo-haptics'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useMemo } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HabitGlassCard } from '../components/habits/HabitGlassCard'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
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
import { formatHomeDate } from '../utils/homeMoodPills'
import { navigateToMain } from '../utils/navigateToMain'
import { practiceDayKey } from '../utils/practiceDayKey'
import { isoDay } from '../engine/streakEngine'
import { formatElapsed } from '../engine/walk/walkMetrics'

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
          <Text style={styles.dateLine}>{formatHomeDate()}</Text>
          <Text style={styles.heroTitle}>Walk</Text>
          <Text style={styles.heroSub}>
            An intentional session — not a day-long step count. Start when you mean to move.
          </Text>

          <Pressable
            onPress={onStart}
            style={({ pressed }) => [styles.cta, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel="Start walk session"
          >
            <Icon name="walk-outline" size={22} color="#FFFFFF" />
            <Text style={styles.ctaText}>Start walk</Text>
          </Pressable>

          <HabitGlassCard style={styles.guideCard}>
            <Text style={styles.guideTitle}>Before you begin</Text>
            <Text style={styles.guideLine}>
              Best accuracy in a pocket; hand works when you walk naturally.
            </Text>
            <Text style={styles.guideLine}>Leave this screen open while you walk.</Text>
            <Text style={styles.guideLine}>
              Steps and distance are estimated with a confidence score.
            </Text>
          </HabitGlassCard>

          <View style={styles.statRow}>
            <HabitGlassCard style={styles.statTile}>
              <Text style={styles.statValue}>{walksThisWeek}</Text>
              <Text style={styles.statLabel}>This week</Text>
            </HabitGlassCard>
            <HabitGlassCard style={styles.statTile}>
              <Text style={styles.statValue}>{walks.length}</Text>
              <Text style={styles.statLabel}>All sessions</Text>
            </HabitGlassCard>
          </View>

          <Text style={styles.sectionLabel}>Recent</Text>
          {recent.length === 0 ? (
            <HabitGlassCard style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No walks yet</Text>
              <Text style={styles.emptyBody}>
                When you finish a session, it appears here and on Progress.
              </Text>
            </HabitGlassCard>
          ) : (
            <HabitGlassCard style={styles.listCard}>
              {recent.map((w, i) => (
                <View key={`${w.completedAt}-${i}`} style={[styles.row, i > 0 && styles.rowBorder]}>
                  <View style={styles.rowIcon}>
                    <Icon name="walk-outline" size={18} color={HabitTheme.accent} />
                  </View>
                  <View style={styles.rowMeta}>
                    <Text style={styles.rowTitle}>{formatWalkWhen(w.completedAt)}</Text>
                    <Text style={styles.rowSub}>
                      {w.durationMinutes} min
                      {w.estimatedSteps != null
                        ? ` · ${w.estimatedSteps.toLocaleString()} estimated steps`
                        : ''}
                    </Text>
                  </View>
                  <Text style={styles.rowTime}>
                    {formatElapsed((w.durationMinutes ?? 0) * 60_000)}
                  </Text>
                </View>
              ))}
            </HabitGlassCard>
          )}
        </ScreenScrollView>
        <StudioHubTabBar walkActive />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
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
    fontSize: 13,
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
    color: '#FFFFFF',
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
    fontSize: 12,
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
    fontSize: 12,
    color: HabitTheme.textMuted,
    marginTop: 2,
  },
  rowTime: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HabitTheme.textSecondary,
  },
})
