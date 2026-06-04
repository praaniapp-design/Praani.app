import React, { useMemo } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import AppTheme from '../../constants/AppTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { DayPhase } from '../../utils/homeTheme'
import type { MainStackParamList } from '../../types'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'

type QuickStartModality = 'breathe' | 'yoga' | 'listen'

type QuickStartChip = {
  id: string
  label: string
  icon: IconName
  modality: QuickStartModality
  route: keyof Pick<
    MainStackParamList,
    | 'BreathingSession'
    | 'BreathingScreen'
    | 'YogaHome'
    | 'MeditoHome'
    | 'SoundTherapy'
    | 'GuidedSession'
  >
  params?: MainStackParamList['BreathingSession'] | MainStackParamList['GuidedSession']
  phases: DayPhase[]
}

/** Soft pill styling — same treatment for every chip (no solid vs white split). */
const MODALITY_CHIP: Record<
  QuickStartModality,
  { bg: string; border: string; text: string; accent: string }
> = {
  breathe: {
    bg: '#E6F7F5',
    border: '#7DD3C7',
    text: '#0F5C55',
    accent: AppTheme.colors.modality.breathe,
  },
  yoga: {
    bg: '#E8F5EE',
    border: '#86C9A8',
    text: '#145A3A',
    accent: AppTheme.colors.modality.yoga,
  },
  listen: {
    bg: '#EEEBFA',
    border: '#A89EE8',
    text: '#4338A8',
    accent: AppTheme.colors.modality.meditate,
  },
}

const QUICK_START_CHIPS: QuickStartChip[] = [
  {
    id: 'desk-reset',
    label: 'Desk reset · 2m',
    icon: 'briefcase-outline',
    modality: 'breathe',
    route: 'BreathingSession',
    params: { techniqueId: 'physiological-sigh', durationSec: 120 },
    phases: ['morning', 'afternoon'],
  },
  {
    id: 'desk-yoga',
    label: 'Desk yoga · 10m',
    icon: 'body-outline',
    modality: 'yoga',
    route: 'GuidedSession',
    params: { courseId: 'chair-professional-10' },
    phases: ['morning', 'afternoon', 'evening'],
  },
  {
    id: 'box',
    label: 'Box breathing',
    icon: 'apps-outline',
    modality: 'breathe',
    route: 'BreathingSession',
    params: { techniqueId: 'box' },
    phases: ['morning', 'afternoon', 'evening', 'night'],
  },
  {
    id: 'morning',
    label: 'Morning box · 2m',
    icon: 'sunny-outline',
    modality: 'breathe',
    route: 'BreathingSession',
    params: { techniqueId: 'box', durationSec: 120 },
    phases: ['morning'],
  },
  {
    id: 'yoga-am',
    label: 'Morning yoga · 12m',
    icon: 'body-outline',
    modality: 'yoga',
    route: 'GuidedSession',
    params: { courseId: 'morning-flow' },
    phases: ['morning', 'afternoon'],
  },
  {
    id: 'calm',
    label: 'Long exhale · 2m',
    icon: 'flame-outline',
    modality: 'breathe',
    route: 'BreathingSession',
    params: { techniqueId: 'long-exhale', durationSec: 120 },
    phases: ['evening', 'night'],
  },
  {
    id: 'yoga-eve',
    label: 'Evening unwind · 15m',
    icon: 'moon-outline',
    modality: 'yoga',
    route: 'GuidedSession',
    params: { courseId: 'evening-unwind' },
    phases: ['evening', 'night'],
  },
  {
    id: 'meditate',
    label: 'Listen',
    icon: 'play-circle-outline',
    modality: 'listen',
    route: 'MeditoHome',
    phases: ['morning', 'afternoon', 'evening', 'night'],
  },
]

type Props = {
  phase: DayPhase
  navigation: StackNavigationProp<MainStackParamList>
  theme?: 'light' | 'dark'
}

const DARK_CHIP = {
  bg: 'rgba(255,255,255,0.06)',
  border: 'rgba(255,255,255,0.08)',
  text: '#D1D5DB',
  activeBorder: '#5CE1E6',
  activeBg: 'rgba(92,225,230,0.15)',
  activeText: '#E0FEFF',
}

export const HomeQuickStartStrip: React.FC<Props> = ({ phase, navigation, theme = 'light' }) => {
  const sorted = useMemo(() => {
    const active = QUICK_START_CHIPS.filter((c) => c.phases.includes(phase))
    const rest = QUICK_START_CHIPS.filter((c) => !c.phases.includes(phase))
    return [...active, ...rest]
  }, [phase])

  const handlePress = (chip: QuickStartChip) => {
    switch (chip.route) {
      case 'BreathingSession': {
        const p = chip.params as MainStackParamList['BreathingSession'] | undefined
        navigation.navigate('BreathingSession', p ?? { techniqueId: 'box' })
        return
      }
      case 'BreathingScreen':
        navigation.navigate('BreathingScreen')
        return
      case 'YogaHome':
        navigation.navigate('YogaHome')
        return
      case 'MeditoHome':
        navigation.navigate('MeditoHome')
        return
      case 'SoundTherapy':
        navigation.navigate('SoundTherapy')
        return
      case 'GuidedSession':
        navigation.navigate(
          'GuidedSession',
          (chip.params ?? {
            courseId: 'chair-professional-10',
          }) as MainStackParamList['GuidedSession']
        )
        return
      default:
        return
    }
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {sorted.map((chip) => {
        const isPhaseMatch = chip.phases.includes(phase)
        const palette = MODALITY_CHIP[chip.modality]
        const isDark = theme === 'dark'

        return (
          <TouchableOpacity
            key={chip.id}
            style={[
              styles.chip,
              isDark
                ? {
                    backgroundColor: isPhaseMatch ? DARK_CHIP.activeBg : DARK_CHIP.bg,
                    borderColor: isPhaseMatch ? DARK_CHIP.activeBorder : DARK_CHIP.border,
                    borderWidth: 1,
                  }
                : {
                    backgroundColor: palette.bg,
                    borderColor: isPhaseMatch ? palette.accent : palette.border,
                    borderWidth: isPhaseMatch ? 2 : 1.5,
                  },
            ]}
            onPress={() => handlePress(chip)}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel={chip.label}
          >
            <Icon
              name={chip.icon}
              size={14}
              color={isDark ? (isPhaseMatch ? DARK_CHIP.activeText : DARK_CHIP.text) : palette.text}
              style={styles.chipIcon}
            />
            <Text
              style={[
                styles.chipLabel,
                {
                  color: isDark
                    ? isPhaseMatch
                      ? DARK_CHIP.activeText
                      : DARK_CHIP.text
                    : palette.text,
                },
              ]}
            >
              {chip.label}
            </Text>
          </TouchableOpacity>
        )
      })}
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
  scrollEnd: {
    width: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  chipLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
  },
  chipIcon: {
    minWidth: 12,
  },
})
