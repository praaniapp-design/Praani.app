/** Yoga hub on components/ds: Move now (time-matched), At your desk, Full sessions, desk time, then classes and videos. */
import React, { useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { Button, PressScale, Screen, Text, useEntrance } from '../ds'
import Theme from '../../constants/theme'
import { LockGlyph } from '../../moment/components/LockGlyph'
import { useContentAccess } from '../../hooks/useContentAccess'
import { WorkHoursSheet } from '../voice/WorkHoursSheet'
import { useWorkHours } from '../../hooks/useWorkHours'
import { useTodayVoiceMove } from '../../hooks/useTodayVoiceMove'
import { describeWorkHours } from '../../services/voice/workHours'
import {
  DESK_VOICE_SESSIONS,
  FULL_VOICE_SESSIONS,
  VOICE_SESSIONS,
  voiceAccessId,
  formatSessionLength,
  type VoiceSession,
} from '../../data/yoga/voice/voiceSessions'
import { openMembershipScreen } from '../../services/billing/membershipNav'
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
  onOpenVoice,
}: {
  onOpen: (id: GuidedPlaylistId) => void
  onBack: () => void
  /** Opens an illustrated yoga session (course detail). */
  onOpenSession?: (courseId: string) => void
  /** Opens a guided yoga session. */
  onOpenVoice?: (sessionId: string, autostart: boolean) => void
}) {
  const [hoursOpen, setHoursOpen] = useState(false)
  const wh = useWorkHours()
  const { pick } = useTodayVoiceMove(new Date())
  const openVoice = (v: VoiceSession, auto = false) => {
    if (!canStartYogaCourse(voiceAccessId(v.id))) {
      openMembershipScreen()
      return
    }
    onOpenVoice?.(v.id, auto)
  }
  const voiceRow = (v: VoiceSession) => {
    const open = canStartYogaCourse(voiceAccessId(v.id))
    return (
      <PressScale
        key={v.id}
        onPress={() => openVoice(v)}
        accessibilityLabel={`${v.name}, ${formatSessionLength(v.totalSec)}${open ? '' : ', included with membership'}`}
        style={s.row}
        testID={`move-${v.id}`}
      >
        <View style={{ flex: 1 }}>
          <Text variant="heading" numberOfLines={1}>
            {v.name}
          </Text>
          <Text variant="caption" tone="secondary" numberOfLines={1} style={{ marginTop: 2 }}>
            {open ? v.summary : 'Included with membership'}
          </Text>
        </View>
        {open ? null : <LockGlyph color={Theme.color.textSecondary} />}
        <Text variant="caption" tone="secondary">
          {formatSessionLength(v.totalSec)}
        </Text>
      </PressScale>
    )
  }
  const hasVoice = !!onOpenVoice && VOICE_SESSIONS.length > 0
  const heroV = pick?.hero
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
          Yoga
        </Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
          {hasVoice
            ? 'Guided sessions for your desk, your morning and your evening. Pick one and follow along.'
            : 'Short videos you can do at work. Free videos from Yoga With Adriene and other creators on YouTube, picked for the workday.'}
        </Text>
      </Rise>
      {hasVoice && heroV ? (
        <Rise i={1}>
          <View style={{ marginTop: 40 }} testID="yoga-move-now">
            <Text variant="eyebrow" tone="secondary">
              {pick!.eyebrow}
            </Text>
            <Text variant="title" style={{ marginTop: 8 }}>
              {heroV.name}
            </Text>
            <Text variant="body" tone="secondary" style={{ marginTop: 4 }}>
              {formatSessionLength(heroV.totalSec)} · {heroV.place}. {heroV.summary}
            </Text>
            <Button label="Begin" onPress={() => openVoice(heroV, true)} style={{ marginTop: 24 }} testID="move-now-begin" />
          </View>
          <Text variant="eyebrow" tone="secondary" style={{ marginTop: 48 }}>
            At your desk
          </Text>
          <View style={[s.list, { marginTop: 12 }]}>{DESK_VOICE_SESSIONS.map(voiceRow)}</View>
          {FULL_VOICE_SESSIONS.length ? (
            <>
              <Text variant="eyebrow" tone="secondary" style={{ marginTop: 40 }}>
                Full sessions
              </Text>
              <View style={[s.list, { marginTop: 12 }]}>{FULL_VOICE_SESSIONS.map(voiceRow)}</View>
            </>
          ) : null}
          <PressScale onPress={() => setHoursOpen(true)} accessibilityLabel="Change desk time" style={[s.row, { marginTop: 24, borderTopWidth: 1, borderTopColor: Theme.color.hairline }]} testID="desk-time-row">
            <View style={{ flex: 1 }}>
              <Text variant="heading">Desk time</Text>
              <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                {describeWorkHours(wh.wh)}
              </Text>
            </View>
            <Text variant="caption" tone="accent">
              Change
            </Text>
          </PressScale>
          <WorkHoursSheet visible={hoursOpen} onClose={() => setHoursOpen(false)} wh={wh.wh} onChange={wh.update} />
        </Rise>
      ) : null}
      {hero ? (
        <Rise i={1}>
          <View style={{ marginTop: 40 }}>
            <Text variant="eyebrow" tone="secondary">
              {hasVoice ? 'Watch and follow' : 'Start here'} · {meta(hero.id)}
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
            More classes · {sessions.length}
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
            Pose-by-pose class guides with timing, made for desk days.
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
