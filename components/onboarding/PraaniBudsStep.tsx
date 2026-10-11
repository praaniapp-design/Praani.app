/** Onboarding, corporate members: "Your Praani buds" — pair once, then every reset plays close and private. */
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { EarbudsArt } from '../earbuds/EarbudsArt'

const STEPS = [
  'Open the case near your phone',
  'Pick "Praani" in Bluetooth settings',
  'Put them in before your first reset',
]

export function PraaniBudsStep({ onDone }: { onDone: () => void }) {
  return (
    <View style={s.card} testID="praani-buds-step">
      <Text style={s.eyebrow}>Included with your membership</Text>
      <View style={s.art}>
        <EarbudsArt size={210} />
      </View>
      <Text style={s.h} accessibilityRole="header">
        Your <Text style={s.hi}>Praani buds</Text>
      </Text>
      <Text style={s.sub}>
        Pair your earbuds for the best experience. Resets sound closer and stay private at your
        desk.
      </Text>
      <View style={s.steps}>
        {STEPS.map((t, i) => (
          <View key={t} style={s.step}>
            <View style={s.n}>
              <Text style={s.nT}>{i + 1}</Text>
            </View>
            <Text style={s.stepT}>{t}</Text>
          </View>
        ))}
      </View>
      <Text style={s.note}>Not arrived yet? Track your kit any time in You → Membership.</Text>
      <Pressable
        onPress={onDone}
        accessibilityRole="button"
        style={({ pressed }) => [s.cta, pressed && { transform: [{ scale: 0.98 }] }]}
        testID="buds-continue"
      >
        <Text style={s.ctaT}>Continue</Text>
      </Pressable>
    </View>
  )
}

const s = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    alignItems: 'center',
    borderRadius: 30,
    padding: 22,
    overflow: 'hidden',
    backgroundColor: '#0E2A21',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.18)',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(110% 70% at 50% 18%, #2E5E4E 0%, #0E2A21 58%, #08120E 100%)',
          boxShadow: '0 30px 70px rgba(14,42,33,.35), inset 0 1px 0 rgba(255,255,255,.08)',
        } as object)
      : {}),
  },
  eyebrow: {
    color: 'rgba(214,196,170,.85)',
    fontFamily: 'Inter_700Bold',
    fontSize: 10,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  art: { marginTop: 6 },
  h: {
    color: '#F1F5EE',
    fontFamily: 'Fraunces_400Regular',
    fontSize: 30,
    letterSpacing: -0.7,
    textAlign: 'center',
  },
  hi: { fontFamily: 'Fraunces_400Regular_Italic', fontStyle: 'italic', color: '#BFDCC7' },
  sub: {
    color: 'rgba(225,236,226,.74)',
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 10,
  },
  steps: { alignSelf: 'stretch', marginTop: 18, gap: 10 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  n: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(214,196,170,.6)',
  },
  nT: { color: '#E8D7BC', fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  stepT: { color: '#F1F5EE', fontFamily: 'Inter_500Medium', fontSize: 14, flex: 1 },
  note: {
    color: 'rgba(225,236,226,.55)',
    fontFamily: 'Inter_500Medium',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 16,
  },
  cta: {
    marginTop: 16,
    alignSelf: 'stretch',
    minHeight: 52,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4E9474',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage: 'linear-gradient(180deg,#5FA483,#2E5E4E)',
          boxShadow: '0 10px 30px rgba(111,162,133,.35), inset 0 1px 0 rgba(255,255,255,.25)',
        } as object)
      : {}),
  },
  ctaT: { color: '#F7FBF5', fontFamily: 'Fraunces_400Regular', fontSize: 18 },
})
