/** Desk yoga hub — rebuilt on components/ds. Only workplace-relevant video courses; one focal pick. */
import React, { useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { Button, PressScale, Screen, Text, useEntrance } from '../ds'
import Theme from '../../constants/theme'
import { LockGlyph } from '../../moment/components/LockGlyph'
import { useContentAccess } from '../../hooks/useContentAccess'
import { YOGA_COURSES } from '../../data/yoga-courses'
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
  onOpenSession,
}: {
  onOpen: (id: GuidedPlaylistId) => void
  onBack: () => void
  /** Opens an illustrated yoga session (course detail). */
  onOpenSession?: (courseId: string) => void
}) {
  const { canStartYogaCourse } = useContentAccess()
  const [allSessions, setAllSessions] = useState(false)
  const sessions = YOGA_COURSES
  const shown = allSessions ? sessions : sessions.slice(0, 4)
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
          Short videos you can do at work. Free videos from Yoga With Adriene and other creators on
          YouTube, picked for the workday.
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
      {onOpenSession && sessions.length ? (
        <Rise i={3}>
          <Text variant="eyebrow" tone="secondary" style={{ marginTop: 48 }}>
            Illustrated sessions · {sessions.length}
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
            Pose-by-pose guides with timing, made for desk days.
          </Text>
          <View style={[s.list, { marginTop: 16 }]}>
            {shown.map((c) => {
              const open = canStartYogaCourse(c.id)
              return (
                <PressScale
                  key={c.id}
                  onPress={() => onOpenSession(c.id)}
                  accessibilityLabel={`${c.name}, ${c.duration_minutes} minutes${
                    open ? '' : ', included with membership'
                  }`}
                  style={s.row}
                  testID={`session-${c.id}`}
                >
                  <View style={{ flex: 1 }}>
                    <Text variant="heading" numberOfLines={1}>
                      {c.name}
                    </Text>
                    <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                      {open ? 'Free to try' : 'Included with membership'}
                    </Text>
                  </View>
                  {open ? null : <LockGlyph color={Theme.color.textSecondary} />}
                  <Text variant="caption" tone="secondary">
                    {c.duration_minutes} min
                  </Text>
                </PressScale>
              )
            })}
          </View>
          {sessions.length > 4 ? (
            <PressScale
              onPress={() => setAllSessions((v) => !v)}
              accessibilityLabel={
                allSessions ? 'Show fewer sessions' : `See all ${sessions.length} sessions`
              }
              style={s.more}
            >
              <Text variant="body" tone="accent">
                {allSessions ? 'Show fewer' : `See all ${sessions.length}`}
              </Text>
            </PressScale>
          ) : null}
        </Rise>
      ) : null}
    </Screen>
  )
}

const s = StyleSheet.create({
  back: { alignSelf: 'flex-start', justifyContent: 'center', paddingRight: 12 },
  more: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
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
