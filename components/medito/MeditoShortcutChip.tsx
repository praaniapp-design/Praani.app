import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import YogaTheme from '../../constants/YogaTheme'
import type { MeditoShortcut } from '../../types/medito'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { meditoShortcutIconName } from '../../utils/meditoShortcutIcons'

type Props = {
  shortcut: MeditoShortcut
  onPress: () => void
}

const CHIP_SIZE = 72

export const MeditoShortcutChip: React.FC<Props> = ({ shortcut, onPress }) => {
  const iconName = meditoShortcutIconName(shortcut.icon)

  return (
    <TouchableOpacity style={styles.wrapper} onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.iconBox, shortcut.isHighlighted && styles.iconBoxHighlighted]}>
        <Ionicons name={iconName} size={28} color={YogaTheme.accent} />
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {displaySessionTitle(shortcut.title ?? '')}
      </Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    width: CHIP_SIZE + 8,
    marginRight: 12,
    alignItems: 'center',
  },
  iconBox: {
    width: CHIP_SIZE,
    height: CHIP_SIZE,
    borderRadius: 20,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  iconBoxHighlighted: {
    borderColor: YogaTheme.accent,
    backgroundColor: YogaTheme.accentSoft,
  },
  title: {
    fontSize: 11,
    fontWeight: '600',
    color: YogaTheme.textSecondary,
    textAlign: 'center',
    lineHeight: 14,
  },
})
