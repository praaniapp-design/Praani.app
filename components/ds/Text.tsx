import React from 'react'
import { StyleSheet, Text as RNText, TextProps } from 'react-native'
import Theme from '../../constants/theme'
import { usePalette } from './tone'

type Variant = 'display' | 'title' | 'heading' | 'body' | 'caption' | 'eyebrow' | 'price'

/** Design-system text. Fraunces for display/title/heading/price, Inter for the rest. */
export function Text({
  variant = 'body',
  tone = 'primary',
  italic,
  style,
  ...rest
}: TextProps & {
  variant?: Variant
  tone?: 'primary' | 'secondary' | 'accent' | 'warm' | 'onAccent'
  italic?: boolean
}) {
  const C = usePalette()
  const color = {
    primary: C.textPrimary,
    secondary: C.textSecondary,
    accent: C.accent,
    warm: C.warm,
    onAccent: C.onAccent,
  }[tone]
  return (
    <RNText
      accessibilityRole={variant === 'display' || variant === 'title' ? 'header' : undefined}
      {...rest}
      style={[s[variant], { color }, italic && s.italic, style]}
    />
  )
}

const s = StyleSheet.create({
  display: { fontFamily: Theme.fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.5 },
  title: { fontFamily: Theme.fonts.display, fontSize: 28, lineHeight: 34, letterSpacing: -0.4 },
  heading: { fontFamily: Theme.fonts.display, fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  price: { fontFamily: Theme.fonts.display, fontSize: 44, lineHeight: 48, letterSpacing: -0.8 },
  body: { fontFamily: Theme.fonts.text, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: Theme.fonts.textMedium, fontSize: 14, lineHeight: 20 },
  eyebrow: {
    fontFamily: Theme.fonts.textSemiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  italic: { fontFamily: Theme.fonts.displayItalic, fontStyle: 'italic' },
})
