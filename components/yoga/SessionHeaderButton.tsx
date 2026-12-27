import React from 'react'
import { TouchableOpacity, StyleSheet, Platform, ViewStyle } from 'react-native'
import type { ComponentProps } from 'react'
import YogaTheme from '../../constants/night/YogaTheme'
import YogaSessionTheme from '../../constants/YogaSessionTheme'
import { PraaniTheme } from '../../constants/night/HomeStudioTheme'
import { Icon } from '../ui/Icon'

export interface SessionHeaderButtonProps {
  icon: ComponentProps<typeof Icon>['name']
  onPress: () => void
  accessibilityLabel: string
  iconColor?: string
  /** bare = icon only; chrome = outdoor-readable disc; default = soft card */
  variant?: 'default' | 'bare' | 'chrome'
  /** @deprecated use variant="bare" */
  bare?: boolean
  style?: ViewStyle
}

export const SessionHeaderButton: React.FC<SessionHeaderButtonProps> = ({
  icon,
  onPress,
  accessibilityLabel,
  iconColor,
  variant,
  bare = false,
  style,
}) => {
  const mode = variant ?? (bare ? 'bare' : 'default')
  const resolvedColor =
    iconColor ?? (mode === 'chrome' ? YogaSessionTheme.chromeInk : YogaTheme.textSecondary)
  const btnStyle =
    mode === 'bare' ? styles.btnBare : mode === 'chrome' ? styles.btnChrome : styles.btn
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[btnStyle, style]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      activeOpacity={0.75}
    >
      <Icon name={icon} size={mode === 'bare' ? 26 : 22} color={resolvedColor} />
    </TouchableOpacity>
  )
}

const shadow = Platform.select({
  ios: {
    shadowColor: YogaTheme.shadows.card.shadowColor,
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
  btnChrome: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: YogaSessionTheme.chromeBg,
    borderWidth: 2,
    borderColor: YogaSessionTheme.chromeBorder,
    alignItems: 'center',
    justifyContent: 'center',
    ...PraaniTheme.shadowCard,
  },
  btnBare: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
