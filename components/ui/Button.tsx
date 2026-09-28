import { LinearGradient } from 'expo-linear-gradient'
import React, { useRef } from 'react'
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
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
  const reducedMotion = usePrefersReducedMotion()
  const scale = useRef(new Animated.Value(1)).current
  const opacity = useRef(new Animated.Value(1)).current

  const pressTo = (nextScale: number, nextOpacity: number) => {
    if (reducedMotion || isDisabled) {
      return
    }
    Animated.parallel([
      Animated.timing(scale, {
        toValue: nextScale,
        duration: 120,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(opacity, {
        toValue: nextOpacity,
        duration: 120,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start()
  }

  if (variant === 'primary') {
    return (
      <Pressable
        onPress={onPress}
        onPressIn={() => pressTo(0.98, 0.92)}
        onPressOut={() => pressTo(1, 1)}
        disabled={isDisabled}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        accessibilityLabel={accessibilityLabel ?? label}
        style={[styles.wrap, fullWidth && styles.wrapFull, isDisabled && styles.dimmed, style]}
      >
        <Animated.View style={{ transform: [{ scale }], opacity }}>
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
                <Text style={styles.primaryText} maxFontSizeMultiplier={1.3}>
                  {label}
                </Text>
              </>
            )}
          </LinearGradient>
        </Animated.View>
      </Pressable>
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
    <Pressable
      onPress={onPress}
      onPressIn={() => pressTo(0.98, 0.92)}
      onPressOut={() => pressTo(1, 1)}
      disabled={isDisabled}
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
      <Animated.View style={{ transform: [{ scale }], opacity }}>
        {loading ? (
          <ActivityIndicator color={iconColor} />
        ) : (
          <View style={styles.row}>
            {icon ? <Icon name={icon} size={16} color={iconColor} /> : null}
            <Text style={textStyle} maxFontSizeMultiplier={1.3}>
              {label}
            </Text>
          </View>
        )}
      </Animated.View>
    </Pressable>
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
