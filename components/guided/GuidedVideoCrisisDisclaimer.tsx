import React from 'react'
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import { SAFETY_SCREENS } from '../../data/mindGuide/safety'

/** India helplines — same source of truth as Mind Guide safety screens. */
const CRISIS_RESOURCES = SAFETY_SCREENS.self_harm.resources.filter((r) => r.phone)

/** Shown for Psych Hub lesson on suicidal ideation — before and alongside playback. */
export function GuidedVideoCrisisDisclaimer(): React.ReactElement {
  return (
    <View style={styles.wrap} accessibilityRole="summary">
      <Text style={styles.kicker}>SENSITIVE TOPIC</Text>
      <Text style={styles.body}>
        This lesson discusses suicidal thoughts. If you are in crisis in India, call Tele-MANAS
        (14416), AASRA, or 112 for emergencies.
      </Text>
      {CRISIS_RESOURCES.map((r) => (
        <Pressable
          key={r.phone}
          onPress={() => {
            void Linking.openURL(`tel:${r.phone}`)
          }}
          accessibilityRole="link"
          accessibilityLabel={`Call ${r.name} at ${r.phone}`}
          style={({ pressed }) => [styles.linkBtn, pressed && styles.pressed]}
        >
          <Text style={styles.linkText}>
            {r.name} · {r.phone}
          </Text>
          <Text style={styles.linkDetail}>{r.detail}</Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginBottom: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(232, 120, 120, 0.45)',
    backgroundColor: 'rgba(232, 120, 120, 0.12)',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  kicker: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: '#F2A097',
    marginBottom: 6,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 18,
    color: GuidedSessionTheme.text,
    marginBottom: 10,
  },
  linkBtn: {
    alignSelf: 'stretch',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(240,160,160,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(0,0,0,0.2)',
    marginBottom: 6,
  },
  linkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#F2A097',
  },
  linkDetail: {
    fontFamily: HomeFonts.regular,
    fontSize: 11,
    color: 'rgba(242,160,151,0.75)',
    marginTop: 2,
  },
  pressed: { opacity: 0.85 },
})
