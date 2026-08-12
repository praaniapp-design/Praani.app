import React from 'react'
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { GuidedSessionTheme } from '../../constants/GuidedSessionTheme'
import { HomeFonts } from '../../constants/HomeTypography'

const CRISIS_URL = 'https://www.iasp.info/suicidalthoughts/'

/** Shown for Psych Hub lesson on suicidal ideation — before and alongside playback. */
export function GuidedVideoCrisisDisclaimer(): React.ReactElement {
  return (
    <View style={styles.wrap} accessibilityRole="summary">
      <Text style={styles.kicker}>SENSITIVE TOPIC</Text>
      <Text style={styles.body}>
        This lesson discusses suicidal thoughts. If you or someone you know is in crisis, please
        seek help now.
      </Text>
      <Pressable
        onPress={() => {
          void Linking.openURL(CRISIS_URL)
        }}
        accessibilityRole="link"
        accessibilityLabel="Open crisis helpline resources"
        style={({ pressed }) => [styles.linkBtn, pressed && styles.pressed]}
      >
        <Text style={styles.linkText}>Find a crisis helpline</Text>
      </Pressable>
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
    fontSize: 10,
    letterSpacing: 1.2,
    color: '#F0A0A0',
    marginBottom: 6,
  },
  body: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    lineHeight: 18,
    color: GuidedSessionTheme.text,
    marginBottom: 10,
  },
  linkBtn: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(240,160,160,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(0,0,0,0.2)',
  },
  linkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: '#F5C4C4',
  },
  pressed: { opacity: 0.85 },
})
