import React, { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import Theme from '../../../constants/theme'
import { libraryFacts } from '../../../content/libraryFacts'
import { Button, Card, PressScale, Text } from '../../ds'

const C = Theme.color

/** How much is in the app, counted from the live catalogue. */
export function LibraryCard({ onPress }: { onPress: () => void }) {
  const f = useMemo(libraryFacts, [])
  const facts: [number, string][] = [
    [f.resets, 'guided resets'],
    [f.yoga + f.flows, 'yoga classes and flows'],
    [f.sounds, 'soundscapes'],
    [f.courses, 'short courses'],
  ]
  return (
    <Card style={{ padding: 20 }} testID="home-library">
      <Text variant="heading" accessibilityRole="header">
        There is more when you want it
      </Text>
      <View style={s.grid}>
        {facts.map(([n, label]) => (
          <View key={label} style={s.cell}>
            <Text variant="title" tone="accent">
              {n}
            </Text>
            <Text variant="caption" tone="secondary">
              {label}
            </Text>
          </View>
        ))}
      </View>
      <Button label="Explore the library" kind="secondary" onPress={onPress} />
    </Card>
  )
}

const PROMISES = [
  'What you do here stays private. Your employer never sees it.',
  'No ads, and we never sell your data.',
  'When we mention research, we show the source.',
]

/** Three plain promises, each one kept elsewhere in the app (Trust centre, Reads). */
export function PromiseStrip({ onOpen }: { onOpen: () => void }) {
  return (
    <View style={s.promise} testID="home-promises">
      {PROMISES.map((x) => (
        <View key={x} style={s.line}>
          <Svg width={16} height={16} viewBox="0 0 16 16" style={{ marginTop: 2 }}>
            <Path
              d="m3.2 8.4 3 3 6.6-7"
              fill="none"
              stroke={C.accent}
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
          <Text variant="caption" style={{ flex: 1 }}>
            {x}
          </Text>
        </View>
      ))}
      <PressScale onPress={onOpen} style={{ justifyContent: 'center' }} testID="home-trust">
        <Text variant="caption" tone="accent" style={{ fontFamily: Theme.fonts.textSemiBold }}>
          Read our privacy promise
        </Text>
      </PressScale>
    </View>
  )
}

const s = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginVertical: 16, rowGap: 14 },
  cell: { width: '50%', paddingRight: 8 },
  promise: {
    padding: 20,
    paddingBottom: 10,
    borderRadius: 24,
    backgroundColor: C.elevated,
    gap: 10,
  },
  line: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
})
