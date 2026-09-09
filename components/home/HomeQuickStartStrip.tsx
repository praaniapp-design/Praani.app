import React from 'react'
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HomeFonts } from '../../constants/HomeTypography'
import type { DayPhase } from '../../utils/homeTheme'
import type { MainStackParamList } from '../../types'
import type { PrimaryNeed } from '../../redux/moodSlice'
import { Icon } from '../ui/Icon'
import {
  getBundledEssentialsCatalog,
  getEssentialSessionById,
} from '../../services/listen/listenEssentialsLoader'
import { playEssentialsSession } from '../../services/listen/playEssentialsSession'
import {
  requireBreathingTechnique,
  requireYogaCourse,
} from '../../services/billing/requireMembershipAccess'

// ─── Exactly three fixed chips — breathe / sleep meditation / yoga ─────────────
// Props kept for API compatibility (phase, primaryNeed are no longer used)
type Props = {
  phase: DayPhase
  navigation: StackNavigationProp<MainStackParamList>
  theme?: 'light' | 'dark'
  primaryNeed?: PrimaryNeed
}

const DARK_CHIP = {
  bg: 'rgba(255,255,255,0.08)',
  border: 'rgba(255,255,255,0.18)',
  text: '#FFFFFF',
  activeBg: 'rgba(92,225,230,0.22)',
  activeBorder: 'rgba(92,225,230,0.65)',
  activeText: '#FFFFFF',
}

export const HomeQuickStartStrip: React.FC<Props> = ({ navigation }) => {
  const handleMorningYoga = () => {
    if (!requireYogaCourse('morning-flow')) {
      return
    }
    navigation.navigate('GuidedSession', { courseId: 'morning-flow' })
  }

  const handleBoxBreathe = () => {
    if (!requireBreathingTechnique('box')) {
      return
    }
    navigation.navigate('BreathingSession', { techniqueId: 'box', durationSec: 120 })
  }

  const handleSleepMeditation = () => {
    const catalog = getBundledEssentialsCatalog()
    const session = getEssentialSessionById(catalog, 'legacy-deep-sleep')
    if (!session) {
      navigation.navigate('MeditoHome')
      return
    }
    const result = playEssentialsSession(navigation, session)
    if (!result.ok) {
      // Membership redirect already handled inside playEssentialsSession.
      if (result.message !== 'Membership required.') {
        Alert.alert('Unable to play', result.message)
        navigation.navigate('MeditoHome')
      }
    }
  }

  const CHIPS = [
    {
      id: 'box-breathe',
      icon: 'apps-outline' as const,
      label: 'Box breathing · 2m',
      onPress: handleBoxBreathe,
    },
    {
      id: 'sleep-meditation',
      icon: 'moon-outline' as const,
      label: 'Sleep meditation · 8m',
      onPress: handleSleepMeditation,
    },
    {
      id: 'morning-yoga',
      icon: 'body-outline' as const,
      label: 'Morning yoga · 12m',
      onPress: handleMorningYoga,
    },
  ]

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {CHIPS.map((chip) => (
        <TouchableOpacity
          key={chip.id}
          style={styles.chip}
          onPress={chip.onPress}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={chip.label}
        >
          <Icon name={chip.icon} size={14} color={DARK_CHIP.activeText} style={styles.chipIcon} />
          <Text style={styles.chipLabel}>{chip.label}</Text>
        </TouchableOpacity>
      ))}
      <View style={styles.scrollEnd} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingRight: 4,
    gap: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  scrollEnd: { width: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: DARK_CHIP.activeBg,
    borderColor: DARK_CHIP.activeBorder,
    borderWidth: 1,
  },
  chipLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: DARK_CHIP.activeText,
  },
  chipIcon: { minWidth: 12 },
})
