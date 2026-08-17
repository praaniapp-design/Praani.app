import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { Icon } from '../ui/Icon'

/** Compact white install popup. Unmounts after install so Home does not leave a gap. */
export function HomeInstallPromptCard() {
  const { isInAppBrowser, requestInstall, openInstallGuide, showHomeInstallCard } = usePwaInstall()

  if (!showHomeInstallCard) {
    return null
  }

  const onPress = () => {
    if (isInAppBrowser) {
      openInstallGuide()
      return
    }
    void requestInstall()
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Add to Home Screen"
    >
      <View style={styles.iconWell}>
        <Icon name="download-outline" size={18} color="#0F766E" />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>Add to Home Screen</Text>
        <Text style={styles.body} numberOfLines={1}>
          Open it like an app. Faster launch, full screen.
        </Text>
      </View>
      <View style={styles.cta}>
        <Text style={styles.ctaText}>Add</Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.08)',
    ...Platform.select({
      web: {
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.28)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.22,
        shadowRadius: 16,
        elevation: 8,
      },
    }),
  },
  pressed: { opacity: 0.94, transform: [{ scale: 0.99 }] },
  iconWell: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(45, 212, 191, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#0A0B14',
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: '#5B6475',
  },
  cta: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#2DD4D8',
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#0A0B14',
  },
})
