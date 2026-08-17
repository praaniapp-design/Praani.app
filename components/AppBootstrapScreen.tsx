import * as React from 'react'
import { ActivityIndicator, Image, StyleSheet, View } from 'react-native'
import { AppConfig } from '../constants/AppConfig'
import { PraaniWordmark } from './brand/PraaniWordmark'
import YogaTheme from '../constants/YogaTheme'

/** Shown while fonts load or Redux rehydrates — avoids blank white flash. */
export function AppBootstrapScreen() {
  return (
    <View style={styles.root} accessibilityRole="progressbar" accessibilityLabel="Loading app">
      <Image
        source={require('../assets/images/icon.png')}
        style={styles.logo}
        accessibilityLabel={AppConfig.appName}
      />
      <View style={styles.brand}>
        <PraaniWordmark fontSize={28} color={YogaTheme.text} />
      </View>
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
  logo: {
    width: 72,
    height: 72,
    borderRadius: 18,
    marginBottom: 16,
  },
  brand: {
    marginBottom: 24,
  },
  spinner: {
    marginTop: 8,
  },
})
