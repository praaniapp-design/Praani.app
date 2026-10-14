/** Desk yoga hub — rebuilt on components/ds. Only workplace-relevant video courses; one focal pick. */
import React from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { Button, PressScale, Screen, Text, useEntrance } from '../ds'
import Theme from '../../constants/theme'
import {
  getGuidedPlaylist,
  playlistSessionSummary,
  type GuidedPlaylistId,
} from '../../data/guidedVideos'

export const DESK_PLAYLISTS: { id: GuidedPlaylistId; t: string; s: string }[] = [
  {
    id: 'yoga_office_break_playlist' as GuidedPlaylistId,
    t: 'Office break',
    s: 'Short, at your desk',
  },
  {
    id: 'yoga_neck_shoulder_playlist' as GuidedPlaylistId,
    t: 'Neck and shoulders',
    s: 'For screen days',
  },
  {
    id: 'yoga_seated_chair_playlist' as GuidedPlaylistId,
    t: 'Chair yoga',
    s: 'Without leaving your seat',
  },
  { id: 'yoga_back_pain_playlist' as GuidedPlaylistId, t: 'Lower back', s: 'After long sitting' },
  { id: 'yoga_stress_playlist' as GuidedPlaylistId, t: 'Stress', s: 'Slow the day down' },
  { id: 'stretch_mobility_playlist' as GuidedPlaylistId, t: 'Stretch', s: 'Loosen up' },
]

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  return <Animated.View style={useEntrance(i)}>{children}</Animated.View>
}

export function DeskMoveHub({
  onOpen,
  onBack,
}: {
  onOpen: (id: GuidedPlaylistId) => void
  onBack: () => void
}) {
  const list = DESK_PLAYLISTS.filter((p) => getGuidedPlaylist(p.id))
  const hero = list[0]
  const rest = list.slice(1)
  const meta = (id: GuidedPlaylistId) => {
    const m = playlistSessionSummary(id)
    return `${m.count} videos`
  }
  return (
    <Screen contentStyle={{ paddingTop: 16 }}>
      <PressScale onPress={onBack} accessibilityLabel="Back" style={s.back}>
        <Text variant="caption" tone="secondary">
          ‹ Back
        </Text>
      </PressScale>
      <Rise i={0}>
        <Text variant="display" style={{ marginTop: 24 }}>
          Desk yoga
        </Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
          Short videos you can do at work.
        </Text>
      </Rise>
      {hero ? (
        <Rise i={1}>
          <View style={{ marginTop: 40 }}>
            <Text variant="eyebrow" tone="secondary">
              Start here · {meta(hero.id)}
            </Text>
            <Text variant="title" style={{ marginTop: 8 }}>
              {hero.t}
            </Text>
            <Text variant="body" tone="secondary" style={{ marginTop: 4 }}>
              {hero.s}
            </Text>
            <Button
              label="Open"
              onPress={() => onOpen(hero.id)}
              style={{ marginTop: 24 }}
              testID="desk-open"
            />
          </View>
        </Rise>
      ) : null}
      <Rise i={2}>
        <View style={s.list}>
          {rest.map((p) => (
            <PressScale
              key={p.id}
              onPress={() => onOpen(p.id)}
              accessibilityLabel={p.t}
              style={s.row}
            >
              <View style={{ flex: 1 }}>
                <Text variant="heading">{p.t}</Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                  {p.s}
                </Text>
              </View>
              <Text variant="caption" tone="secondary">
                {meta(p.id)}
              </Text>
            </PressScale>
          ))}
        </View>
      </Rise>
    </Screen>
  )
}

const s = StyleSheet.create({
  back: { alignSelf: 'flex-start', justifyContent: 'center', paddingRight: 12 },
  list: { marginTop: 48, borderTopWidth: 1, borderTopColor: Theme.color.hairline },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.color.hairline,
    minHeight: 64,
  },
})
