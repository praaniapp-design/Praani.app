/** Explore: the whole library on one page, so people can see how much there is and go straight to it. */
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useMemo } from 'react'
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native'
import { PhotoTile, Rail, Screen, SectionHead, Text, useEntrance } from '../components/ds'
import { STRETCH_HOME_ENABLED } from '../constants/stretchGate'
import { COURSE_COVER, COVER } from '../content/covers'
import { libraryFacts } from '../content/libraryFacts'
import { READS, readMinutes } from '../content/reads'
import { flowMinutes, POSE_FLOWS } from '../data/yoga/poseFlows'
import { useEntitlement } from '../hooks/useEntitlement'
import { releasedPrograms } from '../moment/content/programs'
import { entitlementOpen, freeDaysFor } from '../moment/logic/access'
import { PRANAYAMA } from '../moment/next/content/pranayama'
import { ToolsRow } from '../moment/next/components/HomeNext'
import { qaNow } from '../moment/utils/qaNow'
import type { MainStackParamList } from '../types'

function Rise({ i, children, style }: { i: number; children: React.ReactNode; style?: object }) {
  const a = useEntrance(i)
  return <Animated.View style={[a, style]}>{children}</Animated.View>
}

export default function ExploreScreen(): React.ReactElement {
  const navigation = useNavigation<StackNavigationProp<MainStackParamList>>()
  const { width } = useWindowDimensions()
  const wide = width >= 768
  const f = useMemo(libraryFacts, [])
  const open = entitlementOpen(useEntitlement())
  const go = navigation.navigate as unknown as (r: string, p?: object) => void
  const courses = releasedPrograms()
    .slice()
    .sort((a, b) => a.order - b.order)

  const areas = [
    {
      id: 'resets',
      title: 'Resets',
      sub: 'A guided minute for the moment you are in',
      meta: `${f.resets} resets`,
      go: () => go('ResetExplore'),
    },
    {
      id: 'yoga',
      title: 'Yoga',
      sub: 'Voice-guided classes and short flows',
      meta: `${f.yoga} classes · ${f.flows} flows`,
      go: () => go('YogaBrowse'),
    },
    {
      id: 'breathe',
      title: 'Breathe',
      sub: 'Paced breathing, eyes open',
      meta: `${f.breathe} patterns`,
      go: () => go('BreathingScreen'),
    },
    {
      id: 'sounds',
      title: 'Sounds',
      sub: 'Rain, waves and hum for work or rest',
      meta: `${f.sounds} soundscapes`,
      go: () => go('Main', { screen: 'Sound' }),
    },
    {
      id: 'sleep',
      title: 'Sleep',
      sub: 'Wind down, or settle at 2 am',
      meta: 'Sleep kit',
      go: () => go('SleepKit'),
    },
    {
      id: 'walk',
      title: 'Walk',
      sub: 'Screen off, eyes up, gentle cues',
      meta: 'Any length',
      go: () => go('WalkHome'),
    },
    {
      id: 'pranayama',
      title: 'Pranayama',
      sub: 'Traditional breathing, taught gently',
      meta: `${PRANAYAMA.length} practices`,
      go: () => go('Pranayama'),
    },
    {
      id: 'stretch',
      title: 'Desk stretches',
      sub: 'Neck, shoulders, back and wrists',
      meta: '3 min',
      go: () => go('Stretches'),
    },
    {
      id: 'reads',
      title: 'Reads',
      sub: 'Short, sourced pieces on working life',
      meta: `${f.reads} reads`,
      go: () => go('Reads'),
    },
  ].filter((a) => a.id !== 'stretch' || STRETCH_HOME_ENABLED) as {
    id: keyof typeof COVER
    title: string
    sub: string
    meta: string
    go: () => void
  }[]

  return (
    <View style={{ flex: 1 }} testID="explore-screen">
      <Screen>
        <View style={s.col}>
          <Rise i={0}>
            <Text variant="display">Explore</Text>
            <Text variant="body" tone="secondary" style={{ marginTop: 6 }}>
              Everything in Praani, in one place.
            </Text>
          </Rise>

          <Rise i={1} style={s.grid}>
            {areas.map((a) => (
              <PhotoTile
                key={a.id}
                image={COVER[a.id]}
                title={a.title}
                sub={a.sub}
                meta={a.meta}
                onPress={a.go}
                photoHeight={wide ? 140 : 112}
                containerStyle={{ width: wide ? '23.6%' : '48.2%' }}
                testID={`explore-${a.id}`}
              />
            ))}
          </Rise>

          <Rise i={2} style={s.section}>
            <SectionHead title="Short courses" sub="A few minutes a day, one step at a time." />
            <Rail>
              {courses.map((p) => (
                <PhotoTile
                  key={p.id}
                  image={COURSE_COVER[p.id] ?? COVER.resets}
                  title={p.title}
                  sub={p.goal}
                  meta={p.sub}
                  locked={!open && freeDaysFor(p.id) === 0}
                  onPress={() => go('Program', { programId: p.id })}
                  containerStyle={s.railCard}
                  testID={`explore-course-${p.id}`}
                />
              ))}
            </Rail>
          </Rise>

          <Rise i={3} style={s.section}>
            <SectionHead
              title="Yoga flows"
              sub="Follow the pose and the timer. No voice."
              action="See all"
              onAction={() => go('YogaBrowse')}
            />
            <Rail>
              {POSE_FLOWS.map((x) => (
                <PhotoTile
                  key={x.id}
                  image={x.image}
                  title={x.title}
                  sub={x.line}
                  meta={`${flowMinutes(x)} min`}
                  locked={!open && !x.free}
                  onPress={() => go('PoseFlow', { flowId: x.id })}
                  containerStyle={s.railCard}
                  testID={`explore-flow-${x.id}`}
                />
              ))}
            </Rail>
          </Rise>

          <Rise i={4} style={s.section}>
            <SectionHead title="Tools for the workday" sub="For the moments in between." />
            <ToolsRow now={qaNow() ?? undefined} onOpen={(id) => go(id)} />
          </Rise>

          <Rise i={5} style={s.section}>
            <SectionHead
              title="Worth two minutes"
              sub="Short reads, with their sources."
              action="See all"
              onAction={() => go('Reads')}
            />
            <Rail>
              {READS.slice(0, 6).map((r) => (
                <PhotoTile
                  key={r.id}
                  image={r.image}
                  title={r.title}
                  meta={`${r.topic} · ${readMinutes(r)} min`}
                  onPress={() => go('Read', { readId: r.id })}
                  containerStyle={s.railCard}
                />
              ))}
            </Rail>
          </Rise>
        </View>
      </Screen>
    </View>
  )
}

const s = StyleSheet.create({
  col: { width: '100%', maxWidth: 1040, alignSelf: 'center' },
  grid: {
    marginTop: 24,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  section: { marginTop: 36 },
  railCard: { width: 216 },
})
