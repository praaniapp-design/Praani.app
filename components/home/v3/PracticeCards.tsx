import React from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Image, Platform, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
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
import { LockGlyph } from '../../../moment/components/LockGlyph'
import { openMembershipScreen } from '../../../services/billing/membershipNav'
import { PressScale, Text } from '../../ds'
import { Glyph } from './HomeGlyphs'
import { STRETCH_HOME_ENABLED } from '../../../constants/stretchGate'

const C = Theme.color
const web = Platform.OS === 'web'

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
    benefit: 'Voice-guided classes by category.',
    duration: '7–13 min',
  },
]

/** Real length range of the released yoga sessions, e.g. "3–12 min". */
function yogaRange(): string {
  const secs = VOICE_SESSIONS.map((x) => x.totalSec)
  if (!secs.length) return 'Guided'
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
      <View key={p.id} style={big ? null : { flex: 1 }}>
        <PressScale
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
          style={[s.card, big ? s.big : s.small, web ? (s.cardWeb as object) : null]}
        >
          <Image
            source={ART[p.art]}
            style={FILL}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
          <LinearGradient
            colors={['rgba(11,20,17,0)', 'rgba(11,20,17,0.5)', 'rgba(11,20,17,0.95)']}
            locations={[0.42, 0.72, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={[s.chip, web ? (s.frost as object) : null]}>
            <Glyph name="clock" size={12} color={C.textPrimary} />
            <Text variant="caption" style={s.chipText}>
              {duration}
            </Text>
          </View>
          <View style={s.body}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text variant="title" style={big ? s.titleBig : s.title}>
                {p.title}
              </Text>
              <Text variant="caption" tone="secondary" style={s.benefit} numberOfLines={2}>
                {benefit}
              </Text>
            </View>
            {big || yogaStarts ? (
              <View style={[s.play, web ? (s.frost as object) : null]}>
                {locked ? (
                  <LockGlyph size={14} color={C.textPrimary} />
                ) : (
                  <Svg width={16} height={16} viewBox="0 0 24 24">
                    <Path d="M8 5.5v13l10.5-6.5z" fill={C.textPrimary} />
                  </Svg>
                )}
              </View>
            ) : null}
          </View>
        </PressScale>
      </View>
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
  breathe: require('../../../assets/images/practices/breathe.jpg'),
  stretch: require('../../../assets/images/practices/stretch.jpg'),
  yoga: require('../../../assets/images/practices/yoga.jpg'),
  walk: require('../../../assets/images/practices/walk.jpg'),
}

const FILL = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' } as const

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12 },
  card: {
    borderRadius: 26,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.14)',
    backgroundColor: C.surface,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  big: { height: 210 },
  small: { height: 236 },
  cardWeb: { boxShadow: '0 14px 34px rgba(5,10,8,.38)' } as object,
  frost: { backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)' } as object,
  chip: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(11,20,17,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(238,243,238,0.14)',
  },
  chipText: {
    fontSize: 12,
    lineHeight: 16,
    color: C.textPrimary,
    fontFamily: Theme.fonts.textMedium,
  },
  body: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, padding: 16 },
  titleBig: { fontSize: 30, lineHeight: 34 },
  title: { fontSize: 24, lineHeight: 28 },
  benefit: { marginTop: 4, color: 'rgba(238,243,238,0.78)' },
  play: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(238,243,238,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(238,243,238,0.25)',
  },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.18)',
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
