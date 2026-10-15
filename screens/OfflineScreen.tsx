/** You → Offline for the commute. Web/PWA: save resets so they play with no signal. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { BackLink } from '../components/common/BackLink'
import { Button, Card, PressScale, Screen, Text, useEntrance } from '../components/ds'
import Theme from '../constants/theme'
import { useEntitlement } from '../hooks/useEntitlement'
import { LockGlyph } from '../moment/components/LockGlyph'
import { RESETS, RESET_BY_ID } from '../moment/content/resets'
import { canPlayReset } from '../moment/logic/access'
import {
  offlineSupported,
  removeOffline,
  saveOffline,
  savedIds,
} from '../moment/state/offlineStore'
import { openMembershipScreen } from '../services/billing/membershipNav'
import { fmtDuration } from '../moment/utils/duration'
import { goBackOrHome } from '../utils/navigateToMain'

const C = Theme.color
/** The commute set: resets for the ride in and the ride home. */
const COMMUTE = [
  'start-your-day-with-clarity',
  'before-the-inbox-opens',
  'between-back-to-back-meetings',
  'end-of-the-day-leave-work-where-it-is',
  'on-the-way-home',
  'after-a-difficult-interaction',
]

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const a = useEntrance(i)
  return <Animated.View style={a}>{children}</Animated.View>
}

export default function OfflineScreen(): React.ReactElement {
  const navigation = useNavigation()
  const ent = useEntitlement()
  const supported = offlineSupported()
  const [saved, setSaved] = React.useState<Set<string>>(new Set())
  const [busy, setBusy] = React.useState<string | null>(null)
  const [msg, setMsg] = React.useState<string | null>(null)
  const ids = COMMUTE.filter((id) => RESET_BY_ID[id])
  const playable = (id: string) => canPlayReset(id, ent)

  React.useEffect(() => {
    void savedIds(ids).then(setSaved)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = async (id: string) => {
    if (!playable(id)) {
      openMembershipScreen()
      return
    }
    setBusy(id)
    setMsg(null)
    if (saved.has(id)) {
      await removeOffline(id)
      setSaved((s) => new Set([...s].filter((x) => x !== id)))
    } else {
      const ok = await saveOffline(id)
      if (ok) {
        setSaved((s) => new Set(s).add(id))
      } else {
        setMsg('Could not save that one. Check your connection and try again.')
      }
    }
    setBusy(null)
  }

  const saveAll = async () => {
    setBusy('all')
    setMsg(null)
    let failed = 0
    for (const id of ids.filter(playable)) {
      const ok = await saveOffline(id)
      if (ok) {
        setSaved((s) => new Set(s).add(id))
      } else {
        failed++
      }
    }
    setMsg(failed ? 'Some could not be saved. Check your connection and try again.' : null)
    setBusy(null)
  }

  const allSaved = ids.filter(playable).every((id) => saved.has(id))
  const totalSec = ids.reduce((n, id) => n + (RESET_BY_ID[id]?.duration_sec ?? 0), 0)

  return (
    <View style={{ flex: 1 }} testID="offline-screen">
      <Screen>
        <BackLink label="You" onPress={() => goBackOrHome(navigation as never)} />
        <Rise i={0}>
          <Text variant="title" style={{ marginTop: 16 }}>
            Offline for the commute
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
            Save these once on wifi. They play in a tunnel, a lift or a cab with no signal.
          </Text>
        </Rise>
        {!supported ? (
          <Rise i={1}>
            <Card style={s.card}>
              <Text variant="body">
                This browser can't save audio for offline use. Open Praani in Chrome or Safari, or
                add it to your home screen, and try again.
              </Text>
            </Card>
          </Rise>
        ) : (
          <>
            <Rise i={1}>
              <Button
                label={
                  allSaved ? 'All saved' : busy === 'all' ? 'Saving…' : `Save all ${ids.length}`
                }
                meta={fmtDuration(totalSec)}
                onPress={() => void saveAll()}
                style={{ marginTop: 24 }}
                testID="offline-save-all"
              />
            </Rise>
            <Rise i={2}>
              <Card style={s.list} testID="offline-list">
                {ids.map((id, i) => {
                  const t = RESET_BY_ID[id]
                  const locked = !playable(id)
                  const isSaved = saved.has(id)
                  return (
                    <PressScale
                      key={id}
                      onPress={() => void toggle(id)}
                      accessibilityLabel={`${t.title}, ${
                        locked
                          ? 'included with membership'
                          : isSaved
                          ? 'saved, tap to remove'
                          : 'tap to save'
                      }`}
                      style={[s.row, i > 0 && s.rowBorder]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text variant="heading" numberOfLines={2}>
                          {t.title}
                        </Text>
                        <Text variant="caption" tone="secondary">
                          {fmtDuration(t.duration_sec)}
                          {locked ? ' · included with membership' : ''}
                        </Text>
                      </View>
                      {locked ? (
                        <LockGlyph color={C.textSecondary} />
                      ) : (
                        <Text variant="caption" tone={isSaved ? 'accent' : 'secondary'}>
                          {busy === id ? '…' : isSaved ? 'Saved' : 'Save'}
                        </Text>
                      )}
                    </PressScale>
                  )
                })}
              </Card>
            </Rise>
          </>
        )}
        {msg ? (
          <Text variant="caption" tone="secondary" style={{ marginTop: 16 }}>
            {msg}
          </Text>
        ) : null}
        <Text variant="caption" tone="secondary" style={{ marginTop: 20 }}>
          Saved audio lives in this browser on this phone. Clearing site data removes it.{' '}
          {RESETS.length} resets in all; the rest still need a connection.
        </Text>
      </Screen>
    </View>
  )
}

const s = StyleSheet.create({
  card: { marginTop: 24 },
  list: { marginTop: 24, padding: 0 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    minHeight: 64,
  },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.border },
})
