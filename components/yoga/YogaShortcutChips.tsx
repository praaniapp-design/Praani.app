import React from 'react'
import { ScrollView, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import YogaTheme from '../../constants/YogaTheme'
import { YogaShortcutChip } from './YogaShortcutChip'

export type YogaShortcutAction = 'morning' | 'standing' | 'builder' | 'programs' | 'poses'

type Props = {
  onAction: (action: YogaShortcutAction) => void
}

const SHORTCUTS: {
  id: YogaShortcutAction
  title: string
  icon: keyof typeof Ionicons.glyphMap
  highlighted?: boolean
}[] = [
  { id: 'morning', title: 'Morning', icon: 'sunny-outline', highlighted: true },
  { id: 'standing', title: 'Standing', icon: 'body-outline' },
  { id: 'builder', title: 'Build', icon: 'construct-outline' },
  { id: 'programs', title: 'Programs', icon: 'calendar-outline' },
  { id: 'poses', title: 'Poses', icon: 'body-outline' },
]

export const YogaShortcutChips: React.FC<Props> = ({ onAction }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
    {SHORTCUTS.map((s) => (
      <YogaShortcutChip
        key={s.id}
        title={s.title}
        icon={s.icon}
        highlighted={s.highlighted}
        onPress={() => onAction(s.id)}
      />
    ))}
  </ScrollView>
)

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: YogaTheme.spacing.lg,
    paddingBottom: 8,
  },
})
