import React from 'react'
import { Platform, ScrollView, StyleSheet, View, ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Theme from '../../constants/theme'

/** Deep-forest screen: subtle radial glow + 2–3% grain (web), 24px margins. */
export function Atmosphere() {
  return (
    <View
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: Theme.color.bg }]}
    >
      {Platform.OS === 'web' ? (
        <>
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundImage:
                  'radial-gradient(120% 55% at 50% 0%,#1A3529 0%,rgba(11,20,17,0) 62%)',
              } as object,
            ]}
          />
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: 0.025,
                backgroundImage:
                  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
              } as object,
            ]}
          />
        </>
      ) : null}
    </View>
  )
}

export function Screen({
  children,
  scroll = true,
  contentStyle,
  bottomInset = 120,
}: {
  children: React.ReactNode
  scroll?: boolean
  contentStyle?: ViewStyle
  bottomInset?: number
}) {
  const insets = useSafeAreaInsets()
  const pad = {
    paddingTop: insets.top + 16,
    paddingBottom: insets.bottom + bottomInset,
    paddingHorizontal: 24,
  }
  return (
    <View style={s.root}>
      <Atmosphere />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[pad, contentStyle]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[s.root, pad, contentStyle]}>{children}</View>
      )}
    </View>
  )
}

const s = StyleSheet.create({ root: { flex: 1, backgroundColor: Theme.color.bg } })
