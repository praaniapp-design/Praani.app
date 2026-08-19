import React, { createElement } from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { usePwaInstall } from '../../hooks/usePwaInstall'
import { Icon } from '../ui/Icon'

const WEB_BUTTON_RESET = {
  display: 'block',
  width: '100%',
  border: 'none',
  background: 'transparent',
  padding: 0,
  margin: 0,
  cursor: 'pointer',
  textAlign: 'left' as const,
  font: 'inherit',
}

/** Compact install prompt — forest/cream, matches Praani home. */
export function HomeInstallPromptCard() {
  const { requestInstall, showHomeInstallCard } = usePwaInstall()

  if (!showHomeInstallCard) {
    return null
  }

  const onPress = () => {
    void requestInstall()
  }

  const inner = (
    <>
      <View style={styles.iconWell}>
        <Icon name="download-outline" size={18} color={HomeStudioTheme.cream} />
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
    </>
  )

  if (Platform.OS === 'web') {
    return createElement(
      'button',
      {
        type: 'button',
        onClick: onPress,
        'aria-label': 'Add to Home Screen',
        style: WEB_BUTTON_RESET,
      },
      <View style={styles.card}>{inner}</View>
    )
  }

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Add to Home Screen"
    >
      {inner}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(30, 107, 87, 0.18)',
    borderRadius: 16,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(251, 246, 236, 0.12)',
    ...Platform.select({
      web: {
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.28)',
      },
      default: {
        shadowColor: HomeStudioTheme.ink,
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
    backgroundColor: 'rgba(30, 107, 87, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HomeStudioTheme.cream,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    color: HomeStudioTheme.textMuted,
  },
  cta: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: HomeStudioTheme.leaf,
  },
  ctaText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: HomeStudioTheme.ink,
  },
})
