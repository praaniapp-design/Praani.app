import React from 'react'
import { TouchableOpacity, StyleSheet, Platform, ViewStyle } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { ComponentProps } from 'react'
import YogaTheme from '../../constants/YogaTheme'

export interface SessionHeaderButtonProps {
  icon: ComponentProps<typeof Ionicons>['name']
  onPress: () => void
  accessibilityLabel: string
  iconColor?: string
  /** Icon only on canvas — no circle, border, or shadow */
  bare?: boolean
  style?: ViewStyle
}

export const SessionHeaderButton: React.FC<SessionHeaderButtonProps> = ({
  icon,
  onPress,
  accessibilityLabel,
  iconColor = YogaTheme.textSecondary,
  bare = false,
  style,
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[bare ? styles.btnBare : styles.btn, style]}
    accessibilityLabel={accessibilityLabel}
    accessibilityRole="button"
    activeOpacity={0.75}
  >
    <Ionicons name={icon} size={bare ? 26 : 22} color={iconColor} />
  </TouchableOpacity>
)

const shadow = Platform.select({
  ios: {
    shadowColor: YogaTheme.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  android: { elevation: 2 },
  default: {},
})

const styles = StyleSheet.create({
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: YogaTheme.surface,
    borderWidth: 1,
    borderColor: YogaTheme.borderLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  btnBare: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
