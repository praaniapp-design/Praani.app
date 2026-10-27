import React from 'react'
import { StyleSheet, View } from 'react-native'
import Theme from '../../constants/theme'
import { Card, PressScale, Text } from '../ds'
import { LockGlyph } from '../../moment/components/LockGlyph'
import { useContentAccess } from '../../hooks/useContentAccess'
import { useTodayVoiceMove } from '../../hooks/useTodayVoiceMove'
import { voiceAccessId, formatSessionLength, type VoiceSession } from '../../data/yoga/voice/voiceSessions'
import { openMembershipScreen } from '../../services/billing/membershipNav'

const C = Theme.color

/**
 * Home: one time-matched Move card (docs/YOGA-EXPERIENCE-PLAN section 5.4). Desk sessions inside working hours,
 * Morning, Evening and Night sessions outside them. Hidden until at least one session is released.
 */
export function MoveCard({ now, onOpen }: { now: Date; onOpen: (sessionId: string, autostart: boolean) => void }) {
  const { pick, doneToday } = useTodayVoiceMove(now)
  const { canStartYogaCourse } = useContentAccess()
  if (!pick) return null
  const { hero, alternates, eyebrow } = pick
  const go = (s: VoiceSession) => {
    if (!canStartYogaCourse(voiceAccessId(s.id))) {
      openMembershipScreen()
      return
    }
    onOpen(s.id, s.id === hero.id)
  }
  const locked = !canStartYogaCourse(voiceAccessId(hero.id))
  return (
    <View testID="home-move">
      <Card onPress={() => go(hero)} accessibilityLabel={`${hero.name}, ${formatSessionLength(hero.totalSec)}. ${eyebrow.toLowerCase()}`} testID="home-move-card" style={s.card}>
        <View style={s.top}>
          <Text variant="eyebrow" tone="secondary">
            {eyebrow}
          </Text>
          {doneToday.includes(hero.id) ? (
            <Text variant="caption" tone="accent">
              Done today
            </Text>
          ) : null}
        </View>
        <View style={s.mid}>
          <View style={{ flex: 1 }}>
            <Text variant="heading" numberOfLines={2}>
              {hero.name}
            </Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              {formatSessionLength(hero.totalSec)} · {hero.place}
            </Text>
          </View>
          <View style={s.go}>
            {locked ? <LockGlyph color={C.onAccent} /> : null}
            <Text variant="caption" tone="onAccent" style={s.goText}>
              Begin
            </Text>
          </View>
        </View>
      </Card>
      {alternates.length ? (
        <View style={s.alts}>
          {alternates.slice(0, 2).map((a) => (
            <PressScale key={a.id} onPress={() => go(a)} accessibilityLabel={`${a.name}, ${formatSessionLength(a.totalSec)}`} style={s.alt}>
              <Text variant="caption" tone="secondary" numberOfLines={1}>
                {a.name} · {formatSessionLength(a.totalSec)}
              </Text>
            </PressScale>
          ))}
        </View>
      ) : null}
    </View>
  )
}

const s = StyleSheet.create({
  card: { padding: 20 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mid: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 10 },
  go: { flexDirection: 'row', gap: 8, minWidth: 76, height: 44, borderRadius: Theme.radius.pill, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  goText: { fontFamily: Theme.fonts.textSemiBold },
  alts: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  alt: { paddingHorizontal: 14, borderRadius: Theme.radius.pill, backgroundColor: C.chip, justifyContent: 'center', maxWidth: '100%' },
})
