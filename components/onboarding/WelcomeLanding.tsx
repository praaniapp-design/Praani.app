/** First screen for a new visitor: the promise, a photo, what is inside, and two ways in. */
import React, { useMemo } from 'react'
import { Image, StyleSheet, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Svg, { Path } from 'react-native-svg'
import Theme from '../../constants/theme'
import { COVER, COURSE_COVER } from '../../content/covers'
import { libraryFacts } from '../../content/libraryFacts'
import { PraaniLogo } from '../brand/PraaniLogo'
import { Button, Card, PressScale, Text } from '../ds'

const C = Theme.color

type Props = { onTryNow: () => void; onLookAround: () => void; onSignIn: () => void }

const PROMISES: { d: string; t: string; s: string }[] = [
  {
    d: 'M12 3l7 3v5.5c0 4.6-3 8.2-7 9.5-4-1.3-7-4.9-7-9.5V6zM9 12l2.2 2.2L15.5 10',
    t: 'Private',
    s: 'Your check-ins and notes stay with you. No ads, ever.',
  },
  {
    d: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
    t: 'Short on purpose',
    s: 'Most resets take about a minute. You can do one before your next call.',
  },
  {
    d: 'M5 4.5h9a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM9 9h4M9 13h4',
    t: 'Honest',
    s: 'We show our sources, and say when you should see a doctor instead.',
  },
]

export function WelcomeLanding({ onTryNow, onLookAround, onSignIn }: Props): React.ReactElement {
  const { width, height } = useWindowDimensions()
  const insets = useSafeAreaInsets()
  const wide = width >= 900
  const f = useMemo(libraryFacts, [])
  const photoH = wide ? 560 : Math.max(210, Math.min(300, height * 0.33))
  const inside = [
    {
      image: COVER.resets,
      n: f.resets,
      t: 'guided resets',
      s: 'For the hard call and the full inbox',
    },
    {
      image: COVER.yoga,
      n: f.yoga + f.flows,
      t: 'yoga classes and flows',
      s: 'At your desk or on a mat',
    },
    { image: COVER.sounds, n: f.sounds, t: 'soundscapes', s: 'For deep work and for sleep' },
    {
      image: COURSE_COVER['switch-off-after-work-5d'],
      n: f.courses,
      t: 'short courses',
      s: 'A few minutes a day',
    },
  ]

  const photo = (
    <Image
      source={COVER.stretch}
      style={[s.photo, { height: photoH }, wide && { flex: 1 }]}
      resizeMode="cover"
      accessibilityLabel="Someone stretching at their desk by a bright window"
    />
  )
  const copy = (
    <View style={wide ? { flex: 1, justifyContent: 'center' } : null}>
      <Text variant="display" style={[s.h1, wide && s.h1Wide]}>
        Feel better at work, one minute at a time.
      </Text>
      <Text variant="body" tone="secondary" style={s.sub}>
        Guided resets, breathing, yoga and sleep, made for the working day.
      </Text>
      <View testID="welcome-try-now" style={{ marginTop: 22 }}>
        <Button
          label="Try a 60-second reset"
          play
          onPress={onTryNow}
          accessibilityLabel="Try a 60 second reset now, no sign-up"
        />
      </View>
      <Button
        label="Look around first"
        kind="secondary"
        onPress={onLookAround}
        style={{ marginTop: 10 }}
        testID="welcome-look-around"
      />
      <Text variant="caption" tone="secondary" style={s.note}>
        No sign-up needed. No card.
      </Text>
    </View>
  )

  return (
    <View style={[s.root, { paddingBottom: insets.bottom + 40 }]} testID="welcome-start-gate">
      <View style={s.top}>
        <View style={s.brand}>
          <PraaniLogo size={30} />
          <Text variant="heading">praani</Text>
        </View>
        <PressScale
          onPress={onSignIn}
          accessibilityLabel="Already a member? Sign in"
          testID="welcome-sign-in"
          style={s.signIn}
        >
          <Text variant="caption" tone="accent" style={s.strong}>
            Sign in
          </Text>
        </PressScale>
      </View>

      <View style={wide ? s.heroWide : s.hero}>
        {wide ? copy : photo}
        {wide ? photo : copy}
      </View>

      <View style={s.section}>
        <Text variant="title" style={s.h2}>
          What is inside
        </Text>
        <View style={s.grid}>
          {inside.map((x) => (
            <View key={x.t} style={[s.cell, { width: wide ? '23.5%' : '47%' }]}>
              <Card style={s.tile}>
                <Image
                  source={x.image}
                  style={{ width: '100%', height: wide ? 150 : 104 }}
                  resizeMode="cover"
                  accessible={false}
                />
                <View style={{ padding: 14 }}>
                  <Text variant="title" tone="accent">
                    {x.n}
                  </Text>
                  <Text variant="body" style={s.strong}>
                    {x.t}
                  </Text>
                  <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                    {x.s}
                  </Text>
                </View>
              </Card>
            </View>
          ))}
        </View>
      </View>

      <View style={s.section}>
        <Text variant="title" style={s.h2}>
          Made to be trusted
        </Text>
        <View style={wide ? { flexDirection: 'row', gap: 24 } : { gap: 18 }}>
          {PROMISES.map((p) => (
            <View key={p.t} style={[s.promise, wide && { flex: 1 }]}>
              <View style={s.icon}>
                <Svg width={22} height={22} viewBox="0 0 24 24">
                  <Path
                    d={p.d}
                    stroke={C.accent}
                    strokeWidth={1.7}
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="heading">{p.t}</Text>
                <Text variant="body" tone="secondary" style={{ marginTop: 2 }}>
                  {p.s}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  root: { width: '100%', maxWidth: 1080, alignSelf: 'center', paddingHorizontal: 24 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  signIn: { justifyContent: 'center', paddingHorizontal: 8 },
  strong: { fontFamily: Theme.fonts.textSemiBold },
  hero: { gap: 24, marginTop: 6 },
  heroWide: { flexDirection: 'row', gap: 56, marginTop: 20 },
  photo: { width: '100%', borderRadius: 28 },
  h1: { fontSize: 36, lineHeight: 42 },
  h1Wide: { fontSize: 56, lineHeight: 62, letterSpacing: -1.2 },
  sub: { marginTop: 12, fontSize: 17, lineHeight: 26 },
  note: { marginTop: 12, textAlign: 'center' },
  section: { marginTop: 48 },
  h2: { marginBottom: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  cell: { flexGrow: 1 },
  tile: { padding: 0, borderRadius: 20, flex: 1 },
  promise: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
