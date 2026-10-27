/** Premium gift-style card for the free Praani earbuds. No price is ever shown. Evergreen Night theme. */
import React from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { EarbudsArt } from './EarbudsArt'

type Props = {
  compact?: boolean
  line?: string
}

export function EarbudsGiftCard({
  compact,
  line = 'Delivered to your desk with the corporate employee plan.',
}: Props) {
  return (
    <View style={s.card} testID="earbuds-gift-card">
      <View style={s.glow} pointerEvents="none" />
      <View style={s.tag} testID="earbuds-free-tag" accessibilityLabel="Free">
        <Text style={s.tagT}>Free</Text>
      </View>
      <View style={s.art}>
        <EarbudsArt size={compact ? 150 : 200} />
      </View>
      <Text style={s.headline} accessibilityRole="header">
        Your Praani earbuds, on us
      </Text>
      <Text style={s.line}>{line}</Text>
    </View>
  )
}

const s = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 22,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#0F1C17',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.35)',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(90% 70% at 50% 30%, #2E5E4E 0%, #14261F 60%, #0B1411 100%)',
          boxShadow: '0 24px 60px rgba(14,42,33,.45), inset 0 1px 0 rgba(255,255,255,.08)',
        } as object)
      : {}),
  },
  glow: {
    position: 'absolute',
    top: -50,
    alignSelf: 'center',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(159,208,176,.08)',
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(233,201,139,.16)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.6)',
  },
  tagT: {
    color: '#E9C98B',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  art: { marginTop: 4, marginBottom: 8 },
  headline: {
    fontFamily: 'Fraunces_400Regular',
    fontSize: 23,
    lineHeight: 30,
    color: '#EEF3EE',
    textAlign: 'center',
  },
  line: {
    marginTop: 8,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
    lineHeight: 22,
    color: '#9DB0A6',
    textAlign: 'center',
  },
})
