import React from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import Theme from '../../../constants/theme'
import { useContentAccess } from '../../../hooks/useContentAccess'
import { useTodayVoiceMove } from '../../../hooks/useTodayVoiceMove'
import {
  formatSessionLength,
  VOICE_SESSIONS,
  voiceAccessId,
  type VoiceSession,
} from '../../../data/yoga/voice/voiceSessions'
import { LockGlyph } from '../../../moment/components/LockGlyph'
import { openMembershipScreen } from '../../../services/billing/membershipNav'
import { PressScale, Text } from '../../ds'
import { Glyph, PracticeArt } from './HomeGlyphs'

const C = Theme.color
const web = Platform.OS === 'web'

export type PracticeId = 'breathe' | 'yoga_sessions' | 'walk'

const PRACTICES: {
  id: PracticeId
  art: 'breathe' | 'yoga' | 'walk'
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
    art: 'yoga',
    title: 'Yoga',
    benefit: 'Desk-friendly stretches for neck, back and shoulders.',
    duration: 'Guided',
  },
  {
    id: 'walk',
    art: 'walk',
    title: 'Walk',
    benefit: 'Step outside and clear your head.',
    duration: '5–15 min',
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
  wide,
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
  return (
    <View testID="home-practices" style={[s.list, wide && s.listWide]}>
      {PRACTICES.map((p) => {
        const hero = p.id === 'yoga_sessions' ? pick?.hero : undefined
        const locked = hero ? !canStartYogaCourse(voiceAccessId(hero.id)) : false
        const duration = p.id === 'yoga_sessions' ? yogaRange() : p.duration
        return (
          <View key={p.id} style={[s.card, web ? (s.cardWeb as object) : null, wide && s.cardWide]}>
            <PressScale
              onPress={() => onOpen(p.id)}
              testID={`home-practice-${p.id}`}
              accessibilityLabel={`${p.title}. ${p.benefit} ${duration}`}
              style={[s.main, wide && s.mainWide]}
            >
              <PracticeArt kind={p.art} size={wide ? 88 : 84} />
              <View style={s.text}>
                <View style={s.titleRow}>
                  <Text variant="heading" style={s.title}>
                    {p.title}
                  </Text>
                  <View style={s.pill}>
                    <Glyph name="clock" size={13} color={C.textSecondary} />
                    <Text variant="caption" tone="secondary" style={s.pillText}>
                      {duration}
                    </Text>
                  </View>
                </View>
                <Text variant="caption" tone="secondary" style={s.benefit} numberOfLines={3}>
                  {p.benefit}
                </Text>
              </View>
              {!wide ? <Glyph name="chevron" size={20} color={C.textSecondary} /> : null}
            </PressScale>
            {hero && pick ? (
              <PressScale
                onPress={() => go(hero)}
                testID="home-move-card"
                accessibilityLabel={`${pick.eyebrow.toLowerCase()}: ${
                  hero.name
                }, ${formatSessionLength(hero.totalSec)}. Begin`}
                style={s.foot}
              >
                <View style={{ flex: 1 }}>
                  <Text variant="eyebrow" tone="accent">
                    {pick.eyebrow}
                    {doneToday.includes(hero.id) ? ' · done today' : ''}
                  </Text>
                  <Text variant="caption" numberOfLines={1} style={s.footName}>
                    {hero.name} · {formatSessionLength(hero.totalSec)}
                  </Text>
                </View>
                <View style={s.go}>
                  {locked ? <LockGlyph size={13} color={C.onAccent} /> : null}
                  <Text variant="caption" tone="onAccent" style={s.goText}>
                    Start
                  </Text>
                </View>
              </PressScale>
            ) : null}
          </View>
        )
      })}
    </View>
  )
}

const s = StyleSheet.create({
  list: { gap: 12 },
  listWide: { flexDirection: 'row', alignItems: 'stretch' },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.12)',
    backgroundColor: C.surface,
    overflow: 'hidden',
  },
  cardWide: { flex: 1 },
  cardWeb: {
    backgroundImage: 'linear-gradient(180deg,rgba(238,243,238,0.045) 0%,rgba(238,243,238,0) 70%)',
    boxShadow: '0 10px 28px rgba(5,10,8,.28)',
  } as object,
  main: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 14,
    paddingRight: 16,
    minHeight: 112,
  },
  mainWide: { flexDirection: 'column', alignItems: 'flex-start', padding: 18, flex: 1 },
  text: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  title: { fontSize: 22, lineHeight: 28 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: C.chip,
  },
  pillText: { fontSize: 12, lineHeight: 16 },
  benefit: { marginTop: 4 },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: C.hairline,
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
