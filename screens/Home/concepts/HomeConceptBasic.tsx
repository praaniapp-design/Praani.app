import { StackNavigationProp } from '@react-navigation/stack'
import React, { useCallback } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { HomeConceptShell } from '../../../components/home/concepts/HomeConceptShell'
import { HomeEveningBackdrop } from '../../../components/home/HomeEveningBackdrop'
import { HomeEveningHeader } from '../../../components/home/HomeEveningHeader'
import { HomeFonts } from '../../../constants/HomeTypography'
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
            <Icon name="body-outline" size={22} color="#0A0B14" />
          </View>
          <View style={styles.primaryCopy}>
            <Text style={styles.primaryEyebrow}>AT HOME</Text>
            <Text style={styles.primaryTitle}>Morning yoga</Text>
            <Text style={styles.primarySub}>~12 min · beginner-friendly flow</Text>
          </View>
          <Icon name="chevron-forward" size={20} color="rgba(10,11,20,0.55)" />
        </TouchableOpacity>

        <View style={styles.row}>
          <TouchableOpacity
            style={styles.secondary}
            onPress={startBreathe}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel="Start box breathing"
          >
            <Icon name="apps-outline" size={20} color="#5CE1E6" />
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
            <Icon name="leaf-outline" size={20} color="#A78BFA" />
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
          <Icon name="chevron-forward" size={16} color="rgba(255,255,255,0.45)" />
        </TouchableOpacity>

        <View style={styles.progress}>
          <Text style={styles.progressLabel}>Today</Text>
          <Text style={styles.progressValue}>
            {minutesToday} min
            {daysThisWeek > 0 ? ` · ${daysThisWeek} day${daysThisWeek === 1 ? '' : 's'} this week` : ''}
          </Text>
        </View>
      </HomeConceptShell>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0A0B14' },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: 'rgba(255,255,255,0.72)',
    marginTop: 20,
    marginBottom: 22,
    lineHeight: 22,
  },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#F4F7F5',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  primaryIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(10,11,20,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryCopy: { flex: 1 },
  primaryEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: 'rgba(10,11,20,0.5)',
    marginBottom: 4,
  },
  primaryTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 20,
    color: '#0A0B14',
    letterSpacing: -0.3,
  },
  primarySub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: 'rgba(10,11,20,0.55)',
    marginTop: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  secondary: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 14,
    gap: 8,
  },
  secondaryTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: '#FFFFFF',
  },
  secondarySub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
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
    color: 'rgba(255,255,255,0.55)',
  },
  progress: {
    marginTop: 28,
    paddingTop: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  progressLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: 'rgba(255,255,255,0.4)',
    marginBottom: 6,
  },
  progressValue: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: 'rgba(255,255,255,0.78)',
  },
})
