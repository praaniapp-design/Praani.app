import React, { useMemo } from 'react'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HomeFonts } from '../../constants/HomeTypography'
import type { DayPhase } from '../../utils/homeTheme'
import type { MainStackParamList } from '../../types'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'

type QuickStartChip = {
  id: string
  label: string
  icon: IconName
  route: keyof Pick<
    MainStackParamList,
    'BreathingSession' | 'BreathingScreen' | 'YogaHome' | 'MeditoHome'
  >
  params?: MainStackParamList['BreathingSession']
  phases: DayPhase[]
}

const QUICK_START_CHIPS: QuickStartChip[] = [
  {
    id: 'box',
    label: 'Box breathing',
    icon: 'apps-outline',
    route: 'BreathingSession',
    params: { techniqueId: 'box' },
    phases: ['morning', 'afternoon', 'evening', 'night'],
  },
  {
    id: 'morning',
    label: 'Morning breathe',
    icon: 'sunny-outline',
    route: 'BreathingSession',
    params: { techniqueId: 'deep-calm' },
    phases: ['morning'],
  },
  {
    id: 'yoga-am',
    label: 'Morning flow',
    icon: 'body-outline',
    route: 'YogaHome',
    phases: ['morning', 'afternoon'],
  },
  {
    id: 'calm',
    label: 'Calm breath',
    icon: 'flame-outline',
    route: 'BreathingScreen',
    phases: ['evening', 'night'],
  },
  {
    id: 'yoga-eve',
    label: 'Evening unwind',
    icon: 'moon-outline',
    route: 'YogaHome',
    phases: ['evening', 'night'],
  },
  {
    id: 'meditate',
    label: 'Listen',
    icon: 'play-circle-outline',
    route: 'MeditoHome',
    phases: ['morning', 'afternoon', 'evening', 'night'],
  },
]

type Props = {
  phase: DayPhase
  navigation: StackNavigationProp<MainStackParamList>
}

export const HomeQuickStartStrip: React.FC<Props> = ({ phase, navigation }) => {
  const sorted = useMemo(() => {
    const active = QUICK_START_CHIPS.filter((c) => c.phases.includes(phase))
    const rest = QUICK_START_CHIPS.filter((c) => !c.phases.includes(phase))
    return [...active, ...rest]
  }, [phase])

  const handlePress = (chip: QuickStartChip) => {
    switch (chip.route) {
      case 'BreathingSession':
        navigation.navigate('BreathingSession', chip.params ?? { techniqueId: 'box' })
        return
      case 'BreathingScreen':
        navigation.navigate('BreathingScreen')
        return
      case 'YogaHome':
        navigation.navigate('YogaHome')
        return
      case 'MeditoHome':
        navigation.navigate('MeditoHome')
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
        const isActive = chip.phases.includes(phase)
        return (
          <TouchableOpacity
            key={chip.id}
            style={[styles.chip, isActive ? styles.chipActive : styles.chipGhost]}
            onPress={() => handlePress(chip)}
            activeOpacity={0.88}
            accessibilityRole="button"
            accessibilityLabel={chip.label}
          >
            <Icon
              name={chip.icon}
              size={14}
              color={isActive ? '#FFFFFF' : '#5C6B7E'}
              style={styles.chipIcon}
            />
            <Text style={[styles.chipLabel, isActive ? styles.chipLabelActive : null]}>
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
  },
  chipActive: {
    backgroundColor: '#1C1917',
  },
  chipGhost: {
    backgroundColor: '#F5F0EB',
    borderWidth: 1,
    borderColor: 'rgba(21, 34, 56, 0.06)',
  },
  chipLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: '#5C6B7E',
  },
  chipLabelActive: {
    color: '#FFFFFF',
  },
  chipIcon: {
    minWidth: 12,
  },
})
