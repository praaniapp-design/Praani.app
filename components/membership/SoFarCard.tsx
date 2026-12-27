/**
 * You tab: what this person has actually got out of Praani so far, and the reset that helps them most.
 * Real on-device activity only. Hidden until there is something true to show.
 */
import { useFocusEffect } from '@react-navigation/native'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { ProductCopy } from '../../constants/ProductCopy'
import Theme from '../../constants/theme'
import { useAppSelector } from '../../hooks/useAppSelector'
import { useEntitlement } from '../../hooks/useEntitlement'
import { RESET_BY_ID } from '../../moment/content/resets'
import { canPlayReset } from '../../moment/logic/access'
import { activityDays, loadActivity } from '../../moment/logic/activityStreak'
import { availableAt } from '../../moment/logic/routeReset'
import { soFar } from '../../moment/next/logic/todayPlan'
import { loadBookends, loadDeskLog, loadMeetings } from '../../moment/next/state/nextStore'
import { loadResetLog, type ResetEntry } from '../../moment/state/resetStore'
import { Button, Card, Text } from '../ds'

const P = ProductCopy.profile

function Num({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }} accessible accessibilityLabel={`${value} ${label}`}>
      <Text variant="title">{value}</Text>
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
    </View>
  )
}

export function SoFarCard({
  member,
  onRecap,
  onPlay,
}: {
  member: boolean
  onRecap: () => void
  onPlay: (trackId: string) => void
}): React.ReactElement | null {
  const sessions = useAppSelector((s) => s.yoga?.completedSessions)
  const ent = useEntitlement()
  const [log, setLog] = React.useState<ResetEntry[]>([])
  const [other, setOther] = React.useState<number[]>([])
  useFocusEffect(
    React.useCallback(() => {
      let live = true
      void Promise.all([
        loadResetLog(),
        loadActivity(),
        loadBookends(),
        loadDeskLog(),
        loadMeetings(),
      ]).then(([l, a, b, d, m]) => {
        if (!live) return
        setLog(l)
        setOther([...a, ...b, ...d, ...m].map((x) => x.at))
      })
      return () => {
        live = false
      }
    }, [])
  )
  const sum = React.useMemo(() => {
    const list = sessions ?? []
    const days = activityDays(
      list.map((x) => x.completedAt),
      log.map((x) => x.at),
      other
    )
    return soFar(log, list, days.size, (id) => RESET_BY_ID[id]?.duration_sec ?? 0)
  }, [log, sessions, other])

  if (sum.days === 0) return null
  const best = sum.helpful ? RESET_BY_ID[sum.helpful.id] : undefined
  const canPlay = !!best && availableAt(best, new Date()) && canPlayReset(best.id, ent)
  return (
    <Card style={s.card} testID="profile-so-far">
      <Text variant="eyebrow" tone="secondary">
        {member ? P.soFarMember : P.soFarGuest}
      </Text>
      <View style={s.nums}>
        {sum.minutes > 0 ? (
          <Num value={String(sum.minutes)} label={sum.minutes === 1 ? 'minute' : 'minutes'} />
        ) : null}
        <Num value={String(sum.days)} label={sum.days === 1 ? 'day' : 'days'} />
        {sum.rated > 0 ? <Num value={`${sum.better}/${sum.rated}`} label={P.soFarBetter} /> : null}
      </View>
      {best && sum.helpful ? (
        <View style={s.best} testID="profile-helps-most">
          <Text variant="caption" tone="secondary">
            {P.soFarBest}
          </Text>
          <Text variant="heading" style={{ marginTop: 2 }}>
            {best.title}
          </Text>
          <Text variant="caption" tone="accent" style={{ marginTop: 2 }}>
            Better {sum.helpful.better} of {sum.helpful.rated} times
          </Text>
        </View>
      ) : null}
      {canPlay ? (
        <Button
          label={P.soFarPlay}
          play
          onPress={() => onPlay(best!.id)}
          accessibilityLabel={`Play ${best!.title}`}
          style={{ marginTop: 16 }}
        />
      ) : null}
      <Button label={P.soFarRecap} kind="secondary" onPress={onRecap} style={{ marginTop: 12 }} />
    </Card>
  )
}

const s = StyleSheet.create({
  card: { padding: 18, marginBottom: 8 },
  nums: { flexDirection: 'row', gap: 12, marginTop: 12 },
  best: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Theme.color.hairline,
  },
})
