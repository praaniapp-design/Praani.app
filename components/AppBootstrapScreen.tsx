import * as React from 'react'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../constants/AppConfig'
import { HomeFonts } from '../constants/HomeTypography'
import YogaTheme from '../constants/YogaTheme'

/** Shown while fonts load or Redux rehydrates — avoids blank white flash. */
export function AppBootstrapScreen() {
  return (
    <View style={styles.root} accessibilityRole="progressbar" accessibilityLabel="Loading app">
      <Text style={styles.brand}>{AppConfig.appName}</Text>
      <ActivityIndicator size="large" color={YogaTheme.accent} style={styles.spinner} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: YogaTheme.canvas,
  },
  brand: {
    fontFamily: HomeFonts.extraBold,
    fontSize: 28,
    color: YogaTheme.text,
    letterSpacing: -0.6,
    marginBottom: 24,
  },
  spinner: {
    marginTop: 8,
  },
})
