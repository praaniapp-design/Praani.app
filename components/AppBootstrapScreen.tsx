import * as React from 'react'
import { ActivityIndicator, StyleSheet, View } from 'react-native'
import { PraaniLogo } from './brand/PraaniLogo'
import YogaTheme from '../constants/YogaTheme'

/** Shown while fonts load or Redux rehydrates — avoids blank white flash. */
export function AppBootstrapScreen() {
  return (
    <View style={styles.root} accessibilityRole="progressbar" accessibilityLabel="Loading app">
      <PraaniLogo size={88} />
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
  spinner: {
    marginTop: 28,
  },
})
