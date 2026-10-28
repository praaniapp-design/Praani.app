/** Pranayama Studio — Nadi shodhana, Bhramari, Sheetali: a voice (or read-along) intro, then visual pacing. */
import React, { useEffect, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import { Button, Card, Text, prefersReducedMotion } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { PRANAYAMA, type Pranayama } from '../content/pranayama'
import { GuidedVoice } from '../components/GuidedVoice'
import { logActivity } from '../../logic/activityStreak'
import { NextShell, Rise, ui } from '../components/ui'

const C = Theme.color

function Pacer({ p, onDone }: { p: Pranayama; onDone: () => void }) {
  const v = useRef(new Animated.Value(0)).current
  const [round, setRound] = useState(1)
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in')
  useEffect(() => {
    let live = true
    const reduced = prefersReducedMotion()
    const step = (r: number) => {
      if (!live) return
      if (r > p.rounds) return onDone()
      setRound(r)
      setPhase('in')
      Animated.timing(v, {
        toValue: 1,
        duration: p.pace.in * 1000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
        isInteraction: false,
      }).start(() => {
        if (!live) return
        setPhase(p.pace.hold ? 'hold' : 'out')
        setTimeout(() => {
          if (!live) return
          setPhase('out')
          Animated.timing(v, {
            toValue: 0,
            duration: p.pace.out * 1000,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
            isInteraction: false,
          }).start(() => step(r + 1))
        }, p.pace.hold * 1000)
      })
      if (reduced) v.setValue(0.5)
    }
    step(1)
    return () => {
      live = false
      v.stopAnimation()
    }
  }, [p, v, onDone])
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1] })
  return (
    <View style={{ alignItems: 'center', marginTop: 12 }} testID="pranayama-pacer">
      <View style={s.ring}>
        <Animated.View style={[s.fill, { transform: [{ scale }] }]} />
        <View style={StyleSheet.absoluteFill as object} pointerEvents="none">
          <View style={s.center}>
            <Text variant="heading" style={{ textAlign: 'center' }}>
              {phase === 'in' ? p.pace.label.in : phase === 'hold' ? 'Hold' : p.pace.label.out}
            </Text>
          </View>
        </View>
      </View>
      <Text variant="caption" tone="secondary" style={{ marginTop: 16 }}>
        Round {round} of {p.rounds}
      </Text>
    </View>
  )
}

export default function PranayamaScreen(): React.ReactElement {
  const [sel, setSel] = useState<Pranayama | null>(null)
  const [phase, setPhase] = useState<'intro' | 'pace' | 'done'>('intro')

  if (sel) {
    return (
      <NextShell
        eyebrow={sel.meaning}
        title={sel.name}
        back="Pranayama"
        testID={`pranayama-${sel.id}`}
      >
        <Rise i={1} style={{ marginTop: 18 }}>
          {phase === 'intro' ? (
            <>
              <GuidedVoice
                source={{ kind: 'script', id: sel.scriptId }}
                onDone={() => setPhase('pace')}
              />
              <Button
                label="Skip to breathing"
                kind="quiet"
                style={{ marginTop: 6 }}
                onPress={() => setPhase('pace')}
              />
            </>
          ) : phase === 'pace' ? (
            <Pacer
              p={sel}
              onDone={() => {
                void logActivity('pranayama', sel.id)
                setPhase('done')
              }}
            />
          ) : (
            <Card style={{ padding: 22 }}>
              <Text variant="heading">Done. Notice how you feel.</Text>
              <Text variant="body" tone="secondary" style={{ marginTop: 6 }}>
                {sel.benefit}.
              </Text>
              <Button
                label="Back to Pranayama"
                kind="secondary"
                style={{ marginTop: 16 }}
                onPress={() => {
                  setSel(null)
                  setPhase('intro')
                }}
              />
            </Card>
          )}
          <Text variant="caption" tone="secondary" style={{ marginTop: 18, textAlign: 'center' }}>
            {sel.caution}
          </Text>
        </Rise>
      </NextShell>
    )
  }

  return (
    <NextShell
      eyebrow="Pranayama studio"
      title="Breathing, the Indian way"
      sub="Three classic practices, made desk-friendly. Each about three minutes."
      testID="pranayama-screen"
    >
      <Rise i={1} style={ui.section}>
        <View style={{ gap: 12 }}>
          {PRANAYAMA.map((p) => (
            <Card
              key={p.id}
              onPress={() => setSel(p)}
              accessibilityLabel={`${p.name}, ${p.meaning}. ${p.benefit}`}
              testID={`pranayama-open-${p.id}`}
              style={{ padding: 20 }}
            >
              <Text variant="eyebrow" tone="accent">
                {p.meaning}
              </Text>
              <Text variant="heading" style={{ marginTop: 6, fontSize: 22 }}>
                {p.name}
              </Text>
              <Text variant="body" tone="secondary" style={{ marginTop: 4 }}>
                {p.benefit}
              </Text>
            </Card>
          ))}
        </View>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  ring: {
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 1.5,
    borderColor: 'rgba(143,209,168,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fill: { width: 250, height: 250, borderRadius: 125, backgroundColor: 'rgba(143,209,168,0.16)' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
})
