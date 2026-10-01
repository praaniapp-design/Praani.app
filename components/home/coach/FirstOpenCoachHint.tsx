/**
 * One-time soft coach line — clarifies Daily Flow vs green Moment FAB
 * without changing Home layout chrome.
 */
import AsyncStorage from '@react-native-async-storage/async-storage'
import React, { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../../../constants/HomeTypography'
import { Icon } from '../../ui/Icon'

const STORAGE_KEY = '@praani/first_open_coach_hint_v1'

type Props = {
  compact?: boolean
}

export function FirstOpenCoachHint({ compact = false }: Props): React.ReactElement | null {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let cancelled = false
    void AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (!cancelled && v !== '1') {
        setVisible(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  const dismiss = () => {
    setVisible(false)
    void AsyncStorage.setItem(STORAGE_KEY, '1')
  }

  if (!visible) {
    return null
  }

  return (
    <View
      style={[styles.wrap, compact && styles.wrapCompact]}
      accessibilityRole="summary"
      accessibilityLabel="Tip: One Moment for right now. Green Moment is ~90 sec. Today's plan supports the day."
    >
      <View style={styles.iconWrap}>
        <Icon name="sparkles" size={16} color={HomeStudioTheme.forest} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>One Moment for right now.</Text>
        <Text style={styles.body}>
          Tap the green Moment button for ~90 sec. Today's plan below supports the day — Walk stays on Home.
        </Text>
      </View>
      <Pressable
        onPress={dismiss}
        hitSlop={10}
        accessibilityRole="button"
        accessibilityLabel="Dismiss tip"
        style={styles.dismiss}
      >
        <Icon name="close" size={16} color={HomeStudioTheme.textSecondary} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 10,
    marginTop: 2,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: PraaniTheme.radius.card,
    backgroundColor: HomeStudioTheme.accentWash,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  wrapCompact: {
    paddingVertical: 10,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: HomeStudioTheme.cream,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  copy: { flex: 1 },
  title: {
    fontFamily: DisplayFonts.regular,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.25,
    color: HomeStudioTheme.ink,
    marginBottom: 3,
  },
  body: {
    fontFamily: HomeFonts.regular,
    fontSize: 13,
    lineHeight: 18,
    color: HomeStudioTheme.textSecondary,
  },
  dismiss: {
    padding: 2,
  },
})
