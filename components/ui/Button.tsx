import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { Icon } from './Icon'
import type { IconName } from './Icon'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive'
export type ButtonSize = 'md' | 'lg'

type Props = {
  label: string
  onPress: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  disabled?: boolean
  fullWidth?: boolean
  icon?: IconName
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  fullWidth = false,
  icon,
  accessibilityLabel,
  style,
}: Props): React.ReactElement {
  const isDisabled = disabled || loading
  const padV = size === 'lg' ? 16 : 12

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        accessibilityLabel={accessibilityLabel ?? label}
        style={[styles.wrap, fullWidth && styles.wrapFull, isDisabled && styles.dimmed, style]}
      >
        <LinearGradient
          colors={HomeStudioTheme.playGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.inner, { paddingVertical: padV }, fullWidth && styles.innerFull]}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              {icon ? <Icon name={icon} size={16} color="#FFFFFF" /> : null}
              <Text style={styles.primaryText}>{label}</Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    )
  }

  const outline =
    variant === 'secondary'
      ? styles.secondary
      : variant === 'destructive'
      ? styles.destructive
      : styles.ghost
  const textStyle =
    variant === 'secondary'
      ? styles.secondaryText
      : variant === 'destructive'
      ? styles.destructiveText
      : styles.ghostText
  const iconColor = variant === 'destructive' ? PraaniTheme.danger : PraaniTheme.primary

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        styles.wrap,
        styles.flat,
        outline,
        { paddingVertical: padV },
        fullWidth && styles.wrapFull,
        isDisabled && styles.dimmed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={iconColor} />
      ) : (
        <View style={styles.row}>
          {icon ? <Icon name={icon} size={16} color={iconColor} /> : null}
          <Text style={textStyle}>{label}</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'flex-start',
    borderRadius: 22,
    overflow: 'hidden',
  },
  wrapFull: { alignSelf: 'stretch' },
  dimmed: { opacity: 0.45 },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  innerFull: {},
  flat: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  primaryText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: '#FFFFFF',
  },
  secondary: {
    borderWidth: 1.5,
    borderColor: PraaniTheme.primary,
    backgroundColor: PraaniTheme.card,
  },
  secondaryText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: PraaniTheme.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  destructive: {
    borderWidth: 1.5,
    borderColor: PraaniTheme.danger,
    backgroundColor: PraaniTheme.dangerSoft,
  },
  destructiveText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: PraaniTheme.danger,
  },
})
