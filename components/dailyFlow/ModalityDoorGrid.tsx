import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'
import type { IconName } from '../ui/Icon'
import type { DailyRoutineStep } from '../../data/resetProtocols'

export type ComposerModality = DailyRoutineStep['modality']

type Door = {
  modality: ComposerModality
  title: string
  intent: string
  icon: IconName
}

const DOORS: Door[] = [
  {
    modality: 'breathe',
    title: 'Breathe',
    intent: 'Pick a technique and how long',
    icon: 'ellipse-outline',
  },
  {
    modality: 'yoga',
    title: 'Yoga',
    intent: 'Filter by focus, then choose a class',
    icon: 'body-outline',
  },
  {
    modality: 'listen',
    title: 'Meditate',
    intent: 'Guided audio by intent and length',
    icon: 'play-circle-outline',
  },
  {
    modality: 'walk',
    title: 'Walk',
    intent: 'Set your outdoor minutes',
    icon: 'walk-outline',
  },
  {
    modality: 'guided_video',
    title: 'Guided video',
    intent: 'Yoga, stretch, workout, or meditation video',
    icon: 'videocam-outline',
  },
]

type Props = {
  onSelect: (modality: ComposerModality) => void
}

export function ModalityDoorGrid({ onSelect }: Props): React.ReactElement {
  return (
    <View style={styles.grid}>
      {DOORS.map((door) => (
        <TouchableOpacity
          key={door.modality}
          style={styles.door}
          onPress={() => onSelect(door.modality)}
          accessibilityRole="button"
          accessibilityLabel={`${door.title}. ${door.intent}`}
        >
          <View style={styles.iconWrap}>
            <Icon name={door.icon} size={22} color={HomeStudioTheme.leaf} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.title}>{door.title}</Text>
            <Text style={styles.intent}>{door.intent}</Text>
          </View>
          <Icon name="chevron-forward" size={18} color={HomeStudioTheme.textSecondary} />
        </TouchableOpacity>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    gap: 10,
  },
  door: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.accentWash,
  },
  copy: {
    flex: 1,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 18,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  intent: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
})
