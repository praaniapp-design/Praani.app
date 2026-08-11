import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { AppConfig } from '../constants/AppConfig'
import { usePwaInstall } from '../hooks/usePwaInstall'

export function IosAddToHomeSheet() {
  const { showIosCoachmark, isInAppBrowser, dismiss } = usePwaInstall()

  if (Platform.OS !== 'web' || !showIosCoachmark) {
    return null
  }

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      <Pressable style={styles.backdrop} onPress={dismiss}>
        <View style={styles.sheet} onStartShouldSetResponder={() => true}>
          <Text style={styles.title}>Add {AppConfig.appName} to Home Screen</Text>
          {isInAppBrowser ? (
            <Text style={styles.step}>
              1. Tap the menu (⋯) and choose &quot;Open in Safari&quot;
            </Text>
          ) : null}
          <Text style={styles.step}>
            {isInAppBrowser ? '2' : '1'}. Tap the Share button{' '}
            <Text style={styles.iconHint}>(square with arrow up)</Text>
          </Text>
          <Text style={styles.step}>
            {isInAppBrowser ? '3' : '2'}. Scroll and tap &quot;Add to Home Screen&quot;
          </Text>
          <Text style={styles.step}>
            {isInAppBrowser ? '4' : '3'}. Tap Add — {AppConfig.appName} will open full screen like
            a native app
          </Text>
          <Pressable style={styles.btn} onPress={dismiss}>
            <Text style={styles.btnText}>Got it</Text>
          </Pressable>
        </View>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2000,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    paddingBottom: 36,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
    color: '#152238',
  },
  step: {
    fontSize: 15,
    lineHeight: 22,
    color: '#333',
    marginBottom: 10,
  },
  iconHint: {
    fontWeight: '600',
  },
  btn: {
    marginTop: 16,
    backgroundColor: '#6b9bd1',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
})
