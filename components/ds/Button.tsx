import React from 'react'
import { Platform, StyleSheet, View, ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import Theme from '../../constants/theme'
import { PressScale } from './Pressable'
import { Text } from './Text'

const C = Theme.color

/** Primary = the one mint element on a screen. Secondary = hairline ghost. Quiet = text link. */
export function Button({
  label,
  onPress,
  kind = 'primary',
  play,
  meta,
  accessibilityLabel,
  style,
  testID,
}: {
  label: string
  onPress: () => void
  kind?: 'primary' | 'secondary' | 'quiet'
  play?: boolean
  meta?: string
  accessibilityLabel?: string
  style?: ViewStyle
  testID?: string
}) {
  const on = kind === 'primary'
  return (
    <PressScale
      onPress={onPress}
      testID={testID}
      accessibilityLabel={accessibilityLabel ?? (meta ? `${label}, ${meta}` : label)}
      style={[s.base, s[kind], on && Platform.OS === 'web' ? (s.glow as object) : null, style]}
    >
      <View style={s.row}>
        {play ? (
          <Svg width={12} height={13} viewBox="0 0 11 12">
            <Path
              d="M1.5 1.2v9.6c0 .5.5.8.9.5l7.4-4.8c.4-.3.4-.8 0-1.1L2.4.7c-.4-.3-.9 0-.9.5z"
              fill={on ? C.onAccent : C.textPrimary}
            />
          </Svg>
        ) : null}
        <Text
          variant="body"
          tone={on ? 'onAccent' : kind === 'quiet' ? 'secondary' : 'primary'}
          style={s.label}
        >
          {label}
        </Text>
        {meta ? (
          <Text
            variant="caption"
            tone={on ? 'onAccent' : 'secondary'}
            style={[s.meta, on && { opacity: 0.7 }]}
          >
            {meta}
          </Text>
        ) : null}
      </View>
    </PressScale>
  )
}

const s = StyleSheet.create({
  base: { minHeight: 52, borderRadius: 999, paddingHorizontal: 24, justifyContent: 'center' },
  primary: { backgroundColor: C.accent },
  secondary: { borderWidth: 1, borderColor: C.border, backgroundColor: 'transparent' },
  quiet: { paddingHorizontal: 12, minHeight: 44 },
  glow: { boxShadow: '0 8px 28px rgba(143,209,168,.22), inset 0 1px 0 rgba(255,255,255,.35)' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  label: { fontFamily: Theme.fonts.textSemiBold },
  meta: {},
})
