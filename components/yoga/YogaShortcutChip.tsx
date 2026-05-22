import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  title: string
  icon: keyof typeof Ionicons.glyphMap
  onPress: () => void
  highlighted?: boolean
}

const CHIP_SIZE = 72

export const YogaShortcutChip: React.FC<Props> = ({
  title,
  icon,
  onPress,
  highlighted = false,
}) => (
  <TouchableOpacity style={styles.wrapper} onPress={onPress} activeOpacity={0.85}>
    <View style={[styles.iconBox, highlighted && styles.iconBoxHighlighted]}>
      <Ionicons name={icon} size={28} color={YogaTheme.accent} />
    </View>
    <Text style={styles.title} numberOfLines={2}>
      {title}
    </Text>
  </TouchableOpacity>
)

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
