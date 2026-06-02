import React from 'react'
import { StyleSheet, Text, TextStyle, ViewStyle } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import YogaTheme from '../../constants/YogaTheme'

type Props = {
  children: string
  style?: TextStyle
  containerStyle?: ViewStyle
  inline?: boolean
}

export function SectionLabel({ children, style, containerStyle, inline }: Props) {
  return (
    <Text
      style={[styles.label, inline && styles.inline, style]}
      accessibilityRole="header"
      {...(containerStyle ? {} : {})}
    >
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: YogaTheme.textMuted,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: YogaTheme.spacing.lg,
    marginBottom: 6,
    marginTop: 8,
  },
  inline: {
    paddingHorizontal: 0,
    marginTop: 0,
  },
})
