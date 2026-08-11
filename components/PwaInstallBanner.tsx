import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { usePwaInstall } from '../hooks/usePwaInstall'
import AppTheme from '../constants/AppTheme'
import { AppConfig } from '../constants/AppConfig'

export function PwaInstallBanner() {
  const { showAndroidBanner, isInAppBrowser, dismiss, promptInstall } = usePwaInstall()

  if (Platform.OS !== 'web' || !showAndroidBanner) {
    return null
  }

  if (isInAppBrowser) {
    return (
      <View style={styles.banner}>
        <Text style={styles.title}>Open in your browser to install</Text>
        <Text style={styles.body}>
          In-app browsers cannot add {AppConfig.appName} to your home screen. Open this page in
          Chrome or Safari, then install the app.
        </Text>
        <Pressable style={styles.secondaryBtn} onPress={dismiss}>
          <Text style={styles.secondaryText}>Dismiss</Text>
        </Pressable>
      </View>
    )
  }

  return (
    <View style={styles.banner}>
      <Text style={styles.title}>Install {AppConfig.appName}</Text>
      <Text style={styles.body}>
        Add to your home screen for a full-screen app experience with faster launch and offline yoga
        and breathing.
      </Text>
      <View style={styles.actions}>
        <Pressable style={styles.primaryBtn} onPress={() => void promptInstall()}>
          <Text style={styles.primaryText}>Install</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={dismiss}>
          <Text style={styles.secondaryText}>Not now</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 88,
    zIndex: 1000,
    backgroundColor: AppTheme.colors.brand.primary,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  body: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  primaryText: {
    color: AppTheme.colors.brand.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  secondaryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  secondaryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
})
