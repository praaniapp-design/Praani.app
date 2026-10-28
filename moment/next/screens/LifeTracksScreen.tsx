/** Life-stage tracks — 30 days, one small step a day (a line to think about and a reset we already have). */
import { useFocusEffect } from '@react-navigation/native'
import React, { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, Card, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { RESET_BY_ID } from '../../content/resets'
import { LIFE_TRACKS, type LifeTrack } from '../content/lifeStage'
import { GuidedVoice } from '../components/GuidedVoice'
import { NextShell, Rise, ui } from '../components/ui'
import {
  loadTrackProgress,
  markTrackDay,
  setActiveTrack,
  type TrackProgress,
} from '../state/nextStore'

const C = Theme.color

export default function LifeTracksScreen(): React.ReactElement {
  const [prog, setProg] = useState<TrackProgress>({ done: {} })
  const [track, setTrack] = useState<LifeTrack | null>(null)
  const [playing, setPlaying] = useState(false)
  useFocusEffect(useCallback(() => void loadTrackProgress().then(setProg), []))

  if (track) {
    const done = new Set(prog.done[track.id] ?? [])
    const today = track.days.find((d) => !done.has(d.day)) ?? track.days[track.days.length - 1]
    const reset = RESET_BY_ID[today.trackId]
    return (
      <NextShell
        eyebrow={`${track.for} · 30 days`}
        title={track.title}
        back="Tracks"
        testID="life-track"
      >
        <Rise i={1} style={{ marginTop: 18 }}>
          <View style={s.dots} accessibilityLabel={`${done.size} of 30 days done`}>
            {track.days.map((d) => (
              <View
                key={d.day}
                style={[s.dot, done.has(d.day) && s.dotOn, d.day === today.day && s.dotNow]}
              />
            ))}
          </View>
        </Rise>
        <Rise i={2} style={{ marginTop: 18 }}>
          {playing ? (
            <GuidedVoice
              source={{ kind: 'reset', id: today.trackId }}
              onDone={() => {
                void markTrackDay(track.id, today.day).then(setProg)
                setPlaying(false)
              }}
            />
          ) : (
            <Card style={{ padding: 22 }} testID="life-today">
              <Text variant="eyebrow" tone="accent">
                Day {today.day} · {today.theme}
              </Text>
              <Text variant="heading" style={{ marginTop: 10, fontSize: 21, lineHeight: 29 }}>
                {today.prompt}
              </Text>
              {reset ? (
                <Button
                  label={reset.title}
                  play
                  meta={`${Math.round(reset.duration_sec)}s`}
                  style={{ marginTop: 18 }}
                  onPress={() => setPlaying(true)}
                  testID="life-play"
                />
              ) : null}
              <PressScale
                onPress={() => void markTrackDay(track.id, today.day).then(setProg)}
                accessibilityLabel="Mark today done"
                style={s.link}
              >
                <Text variant="caption" tone="secondary">
                  Did it my own way · mark done
                </Text>
              </PressScale>
            </Card>
          )}
        </Rise>
      </NextShell>
    )
  }

  return (
    <NextShell
      eyebrow="Life-stage tracks"
      title="For the season you are in"
      sub="Thirty days, about two minutes a day. Miss a day and it simply waits."
      testID="life-screen"
    >
      <Rise i={1} style={ui.section}>
        <View style={{ gap: 12 }}>
          {LIFE_TRACKS.map((t) => {
            const n = prog.done[t.id]?.length ?? 0
            return (
              <Card
                key={t.id}
                onPress={() => {
                  void setActiveTrack(t.id)
                  setTrack(t)
                }}
                accessibilityLabel={`${t.title}. ${t.promise}`}
                testID={`life-open-${t.id}`}
                style={{ padding: 20 }}
              >
                <Text variant="eyebrow" tone={n ? 'accent' : 'secondary'}>
                  {n ? `Day ${Math.min(30, n + 1)} of 30` : t.for}
                </Text>
                <Text variant="heading" style={{ marginTop: 6, fontSize: 21 }}>
                  {t.title}
                </Text>
                <Text variant="body" tone="secondary" style={{ marginTop: 4 }}>
                  {t.promise}
                </Text>
              </Card>
            )
          })}
        </View>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: C.chip,
    borderWidth: 1,
    borderColor: C.hairline,
  },
  dotOn: { backgroundColor: C.accent, borderColor: C.accent },
  dotNow: { borderColor: C.warm, borderWidth: 2 },
  link: { minHeight: 44, justifyContent: 'center', marginTop: 8 },
})
