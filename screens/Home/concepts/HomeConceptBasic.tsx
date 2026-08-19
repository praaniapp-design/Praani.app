import { StackNavigationProp } from '@react-navigation/stack'
import React, { useCallback } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { HomeEveningHeader } from '../../../components/home/HomeEveningHeader'
import { HomeFonts } from '../../../constants/HomeTypography'
import { PraaniTheme } from '../../../constants/HomeStudioTheme'
import { useEntitlements } from '../../../hooks/useEntitlements'
import { useHomeConceptNav } from '../../../hooks/useHomeConceptNav'
import { useHomeConceptState } from '../../../hooks/useHomeConceptState'
import type { HomeParamList } from '../../../types'
import { Icon } from '../../../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<HomeParamList, 'HomeScreen'>
}

/**
 * Production Home — three doors only:
 * Morning yoga · Breathe · Meditate
 * Basic UI (no magazine tiles, no corporate journey card).
 */
export default function HomeConceptBasic({ navigation: _navigation }: Props): React.ReactElement {
  const insets = useSafeAreaInsets()
  const { displayName } = useEntitlements()
  const { navigateMain, openModality } = useHomeConceptNav()
  const { dayPhase, currentStreak, minutesToday, daysThisWeek } = useHomeConceptState()

  const startMorningYoga = useCallback(() => {
    navigateMain('GuidedSession', { courseId: 'morning-flow' })
  }, [navigateMain])

  const startBreathe = useCallback(() => {
    navigateMain('BreathingSession', { techniqueId: 'box', durationSec: 120 })
  }, [navigateMain])

  const openMeditate = useCallback(() => {
    openModality('meditate')
  }, [openModality])

  return (
    <View style={styles.root}>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <HomeEveningBackdrop phase={dayPhase} />
      </View>

      <HomeConceptShell
        backgroundColor="transparent"
        contentStyle={{ paddingTop: insets.top + 8, paddingBottom: 32 }}
      >
        <HomeEveningHeader
          dayPhase={dayPhase}
          displayName={displayName}
          currentStreak={currentStreak}
        />

        <Text style={styles.lead}>Simple wellness. Pick one and begin.</Text>

        <TouchableOpacity
          style={styles.primary}
          onPress={startMorningYoga}
          activeOpacity={0.88}
          accessibilityRole="button"
          accessibilityLabel="Start morning yoga"
        >
          <View style={styles.primaryIcon}>
            <Icon name="body-outline" size={22} color={PraaniTheme.ink} />
          </View>
          <View style={styles.primaryCopy}>
            <Text style={styles.primaryEyebrow}>AT HOME</Text>
            <Text style={styles.primaryTitle}>Morning yoga</Text>
            <Text style={styles.primarySub}>~12 min · beginner-friendly flow</Text>
          </View>
          <Icon name="chevron-forward" size={20} color={PraaniTheme.sub} />
        </TouchableOpacity>

        <View style={styles.row}>
          <TouchableOpacity
            style={styles.secondary}
            onPress={startBreathe}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Start box breathing"
          >
            <Icon name="apps-outline" size={20} color={PraaniTheme.primary} />
            <Text style={styles.secondaryTitle}>Breathe</Text>
            <Text style={styles.secondarySub}>2 min · box breath</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondary}
            onPress={openMeditate}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Open meditate"
          >
            <Icon name="leaf-outline" size={20} color={PraaniTheme.primary} />
            <Text style={styles.secondaryTitle}>Meditate</Text>
            <Text style={styles.secondarySub}>Calm · focus · sleep</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.browseLink}
          onPress={() => openModality('yoga')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Browse more yoga"
        >
          <Text style={styles.browseLinkText}>More yoga sessions</Text>
          <Icon name="chevron-forward" size={16} color={PraaniTheme.sub} />
        </TouchableOpacity>

        <View style={styles.progress}>
          <Text style={styles.progressLabel}>Today</Text>
          <Text style={styles.progressValue}>
            {minutesToday} min
            {daysThisWeek > 0
              ? ` · ${daysThisWeek} day${daysThisWeek === 1 ? '' : 's'} this week`
              : ''}
          </Text>
        </View>
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.sub,
    marginTop: 20,
    marginBottom: 22,
    lineHeight: 22,
  },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: PraaniTheme.card,
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  primaryIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: PraaniTheme.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCopy: { flex: 1 },
  primaryEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: PraaniTheme.sub,
    marginBottom: 4,
  },
  primaryTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: PraaniTheme.ink,
    letterSpacing: -0.3,
  },
  primarySub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: PraaniTheme.sub,
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  secondary: {
    flex: 1,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 14,
    gap: 8,
  },
  secondaryTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
  },
  secondarySub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: PraaniTheme.sub,
    lineHeight: 16,
  },
  browseLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    alignSelf: 'flex-start',
    marginTop: 18,
    paddingVertical: 6,
  },
  browseLinkText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  progress: {
    marginTop: 28,
    paddingTop: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: PraaniTheme.border,
  },
  progressLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: PraaniTheme.muted,
    marginBottom: 6,
  },
  progressValue: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
})
