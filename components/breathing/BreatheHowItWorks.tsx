import React, { useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import BreatheTheme from '../../constants/BreatheTheme'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { Icon } from '../ui/Icon'

const BULLETS = [
  'Follow the ring — it grows on inhale and softens on exhale.',
  'Breathe through your nose when comfortable; slow down if you feel dizzy.',
  'Stop anytime. Short sessions still help.',
]

export const BreatheHowItWorks: React.FC = () => {
  const [open, setOpen] = useState(false)

  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setOpen((o) => !o)}
        activeOpacity={0.8}
      >
        <Text style={styles.headerText}>How it works</Text>
        <Icon
          name={open ? 'chevron-up' : 'chevron-down'}
          size={20}
          color={BreatheTheme.textMuted}
        />
      </TouchableOpacity>
      {open ? (
        <View style={styles.body}>
          {BULLETS.map((line) => (
            <View key={line} style={styles.bulletRow}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>{line}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: BreatheTheme.surface,
    borderRadius: BreatheTheme.radius.lg,
    borderWidth: 1,
    borderColor: BreatheTheme.borderLight,
    overflow: 'hidden',
    ...BreatheTheme.shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: BreatheTheme.text,
  },
  body: { paddingHorizontal: 16, paddingBottom: 14, gap: 8 },
  bulletRow: { flexDirection: 'row', gap: 8 },
  bullet: { fontFamily: HomeFonts.bold, fontSize: 14, color: HomeStudioTheme.leaf },
  bulletText: {
    flex: 1,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: BreatheTheme.textSecondary,
    lineHeight: 20,
  },
})
