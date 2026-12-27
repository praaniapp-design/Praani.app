/** Breathe — rebuilt on components/ds. One focal quick start, then a quiet list. */
import React, { useMemo } from 'react'
import { HealthNote } from '../moment/next/components/Safety'
import { Animated, Image, StyleSheet, useWindowDimensions, View } from 'react-native'
import { StackNavigationProp } from '@react-navigation/stack'
import { Button, Card, PressScale, Screen, SectionHead, Text, useEntrance } from '../components/ds'
import { StudioHubTabBar } from '../components/navigation/StudioHubTabBar'
import Theme from '../constants/theme'
import { getAllTechniques, getQuickStartPresets } from '../data/breathingTechniques'
import { useContentAccess } from '../hooks/useContentAccess'
import { COVER } from '../content/covers'
import type { MainStackParamList } from '../types'
import { navigateToMain } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'BreathingScreen'>
}

const C = Theme.color
/** Drop a leading "N min · " so the duration is shown once. */
const noDur = (t?: string) => {
  const x = (t ?? '').replace(/^\s*\d+\s*min\s*·\s*/i, '')
  return x.charAt(0).toUpperCase() + x.slice(1)
}
const mins = (sec: number) => `${Math.max(1, Math.round(sec / 60))} min`

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  return <Animated.View style={useEntrance(i)}>{children}</Animated.View>
}

export default function BreathingScreen({ navigation }: Props) {
  const { tryBreathingTechnique } = useContentAccess()
  const quick = useMemo(() => getQuickStartPresets(), [])
  const all = useMemo(() => getAllTechniques(), [])
  const hero = quick[0]
  const wide = useWindowDimensions().width >= 768

  const open = (techniqueId: string, durationSec: number) => {
    if (!tryBreathingTechnique(techniqueId)) {
      return
    }
    navigation.navigate('BreathingSession', { techniqueId, durationSec })
  }

  const rest = [
    ...quick.slice(1).map((q) => ({
      id: q.id,
      t: q.title,
      s: noDur(q.subtitle),
      tech: q.techniqueId,
      d: q.durationSec,
    })),
    ...all
      .filter((t) => !quick.some((q) => q.techniqueId === t.id))
      .map((t) => ({ id: t.id, t: t.name, s: t.useWhen || t.timingLabel, tech: t.id, d: 120 })),
  ]

  return (
    <View style={{ flex: 1 }}>
      <Screen>
        <View style={s.col}>
          <PressScale
            onPress={() => navigateToMain(navigation)}
            accessibilityLabel="Back to Home"
            style={s.back}
          >
            <Text variant="caption" tone="secondary">
              ‹ Home
            </Text>
          </PressScale>
          <Rise i={0}>
            <Text variant="display" style={{ marginTop: 8 }}>
              Breathe
            </Text>
            <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
              Follow the circle. Eyes open, at your desk or anywhere.
            </Text>
          </Rise>
          {hero ? (
            <Rise i={1}>
              <Card style={s.hero}>
                <Image
                  source={COVER.breathe}
                  style={{ width: '100%', height: wide ? 280 : 190 }}
                  resizeMode="cover"
                  accessible={false}
                />
                <View style={{ padding: 20 }}>
                  <Text variant="eyebrow" tone="accent">
                    Start here
                  </Text>
                  <Text variant="title" style={{ marginTop: 8 }}>
                    {hero.title}
                  </Text>
                  <Text variant="body" tone="secondary" style={{ marginTop: 4 }}>
                    {noDur(hero.subtitle)}
                  </Text>
                  <Button
                    label="Begin"
                    play
                    meta={mins(hero.durationSec)}
                    onPress={() => open(hero.techniqueId, hero.durationSec)}
                    style={{ marginTop: 24 }}
                    testID="breathe-begin"
                  />
                </View>
              </Card>
            </Rise>
          ) : null}
          <Rise i={2}>
            <View style={{ marginTop: 36 }}>
              <SectionHead title="Pick a pattern" sub="Each one suits a different moment." />
            </View>
            <View style={s.list}>
              {rest.map((r) => (
                <PressScale
                  key={r.id}
                  onPress={() => open(r.tech, r.d)}
                  accessibilityLabel={`${r.t}, ${mins(r.d)}`}
                  style={s.row}
                >
                  <View style={{ flex: 1 }}>
                    <Text variant="heading">{r.t}</Text>
                    <Text
                      variant="caption"
                      tone="secondary"
                      numberOfLines={1}
                      style={{ marginTop: 2 }}
                    >
                      {r.s}
                    </Text>
                  </View>
                  <Text variant="caption" tone="secondary">
                    {mins(r.d)}
                  </Text>
                </PressScale>
              ))}
            </View>
          </Rise>
          <PressScale
            onPress={() => navigation.navigate('Read', { readId: 'slow-breathing' })}
            style={s.read}
            testID="breathe-read"
          >
            <Text variant="heading">Why a slower breath settles you</Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              What the research says, in a minute.
            </Text>
          </PressScale>
          <HealthNote />
        </View>
      </Screen>
      <StudioHubTabBar />
    </View>
  )
}

const s = StyleSheet.create({
  back: { alignSelf: 'flex-start', justifyContent: 'center', paddingRight: 12 },
  col: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  hero: { padding: 0, marginTop: 24 },
  read: {
    marginTop: 28,
    padding: 18,
    borderRadius: 20,
    backgroundColor: C.elevated,
    justifyContent: 'center',
  },
  list: { borderTopWidth: 1, borderTopColor: C.hairline },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: C.hairline,
    minHeight: 64,
  },
})
