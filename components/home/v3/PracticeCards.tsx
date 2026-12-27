import React from 'react'
import { StyleSheet, View } from 'react-native'
import Theme from '../../../constants/theme'
import { useContentAccess } from '../../../hooks/useContentAccess'
import { useTodayVoiceMove } from '../../../hooks/useTodayVoiceMove'
import { sessionIdForOneTap } from '../../../data/yoga/voice/deskPractice'
import {
  formatSessionLength,
  getVoiceSession,
  VOICE_SESSIONS,
  voiceAccessId,
  type VoiceSession,
} from '../../../data/yoga/voice/voiceSessions'
import { openMembershipScreen } from '../../../services/billing/membershipNav'
import { COVER } from '../../../content/covers'
import { PhotoTile, PressScale, Text } from '../../ds'
import { STRETCH_HOME_ENABLED } from '../../../constants/stretchGate'

const C = Theme.color

export type PracticeId = 'breathe' | 'yoga_sessions' | 'yoga' | 'walk'

const PRACTICES: {
  id: PracticeId
  art: 'breathe' | 'stretch' | 'yoga' | 'walk'
  title: string
  benefit: string
  duration: string
}[] = [
  {
    id: 'breathe',
    art: 'breathe',
    title: 'Breathe',
    benefit: 'Slow your breath and settle a racing mind.',
    duration: '2 min',
  },
  {
    id: 'yoga_sessions',
    art: 'stretch',
    title: 'Stretch',
    benefit: 'A short stretch at your desk.',
    duration: 'Guided',
  },
  {
    id: 'walk',
    art: 'walk',
    title: 'Walk',
    benefit: 'Step outside and clear your head.',
    duration: '5–15 min',
  },
  {
    id: 'yoga',
    art: 'yoga',
    title: 'Yoga',
    benefit: 'Guided classes, mat to bedtime.',
    duration: '7–13 min',
  },
]

/** Real length range of the released yoga sessions, e.g. "3–12 min". */
function yogaRange(): string {
  const secs = VOICE_SESSIONS.map((x) => x.totalSec)
  if (!secs.length) {
    return 'Guided'
  }
  const lo = formatSessionLength(Math.min(...secs))
  const hi = formatSessionLength(Math.max(...secs))
  return lo === hi ? lo : `${lo.replace(' min', '')}–${hi}`
}

/**
 * "Your practices": Breathe, Yoga and Walk as three rich, tappable cards, placed high on Home.
 * Yoga also carries the time-matched desk/morning/evening session as a one-tap start (the old Move card).
 */
export function PracticeCards({
  now,
  wide: _wide,
  onOpen,
  onOpenSession,
}: {
  now: Date
  wide: boolean
  onOpen: (id: PracticeId) => void
  onOpenSession: (sessionId: string, autostart: boolean) => void
}) {
  const { pick, doneToday } = useTodayVoiceMove(now)
  const { canStartYogaCourse } = useContentAccess()
  const go = (sess: VoiceSession) => {
    if (!canStartYogaCourse(voiceAccessId(sess.id))) {
      openMembershipScreen()
      return
    }
    onOpenSession(sess.id, true)
  }
  const startId = pick
    ? sessionIdForOneTap(pick, (id) => canStartYogaCourse(voiceAccessId(id)))
    : null
  const hero = (startId ? getVoiceSession(startId) : undefined) ?? pick?.hero
  const locked = hero ? !canStartYogaCourse(voiceAccessId(hero.id)) : false
  const card = (p: (typeof PRACTICES)[number], big: boolean) => {
    let duration = p.duration
    if (p.id === 'yoga_sessions') {
      duration = hero ? formatSessionLength(hero.totalSec) : yogaRange()
    }
    const benefit = p.id === 'yoga_sessions' && hero ? hero.name : p.benefit
    const yogaStarts = p.id === 'yoga_sessions' && !!hero
    return (
      <PhotoTile
        key={p.id}
        image={ART[p.art]}
        title={p.title}
        sub={benefit}
        meta={duration}
        locked={yogaStarts && locked}
        photoHeight={big ? 170 : 128}
        containerStyle={big ? undefined : { flex: 1 }}
        onPress={() => {
          if (yogaStarts && hero) {
            go(hero)
            return
          }
          onOpen(p.id)
        }}
        testID={`home-practice-${p.id}`}
        accessibilityLabel={
          yogaStarts && hero
            ? `Start ${hero.name}, ${duration}`
            : `${p.title}. ${benefit} ${duration}`
        }
      />
    )
  }
  const stretch = PRACTICES[1]
  const walk = PRACTICES[2]
  const yoga = PRACTICES[3]
  return (
    <View testID="home-practices" style={{ gap: 12 }}>
      {card(PRACTICES[0], true)}
      <View style={s.row}>
        {STRETCH_HOME_ENABLED ? card(stretch, false) : card(yoga, false)}
        {card(walk, false)}
      </View>
      {STRETCH_HOME_ENABLED ? card(yoga, true) : null}
      {STRETCH_HOME_ENABLED && hero && pick ? (
        <PressScale
          onPress={() => onOpen('yoga_sessions')}
          testID="home-move-card"
          accessibilityLabel="Open Stretch. What needs attention."
          style={s.foot}
        >
          <View style={{ flex: 1 }}>
            <Text variant="eyebrow" tone="accent">
              {pick.eyebrow}
              {doneToday.includes(hero.id) ? ' · done today' : ''}
            </Text>
            <Text variant="caption" numberOfLines={1} style={s.footName}>
              Neck, shoulders, wrists, eyes, back, hips
            </Text>
          </View>
          <View style={s.go}>
            <Text variant="caption" tone="onAccent" style={s.goText}>
              Open
            </Text>
          </View>
        </PressScale>
      ) : null}
    </View>
  )
}

const ART = {
  breathe: COVER.breathe,
  stretch: COVER.stretch,
  yoga: COVER.yoga,
  walk: COVER.walk,
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(27,107,77,0.18)',
    backgroundColor: C.accentSoft,
    minHeight: 60,
  },
  footName: { marginTop: 2 },
  go: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: C.accent,
    justifyContent: 'center',
  },
  goText: { fontFamily: Theme.fonts.textSemiBold },
})
