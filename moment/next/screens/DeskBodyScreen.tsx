/** Desk Body Timer — eyes, posture, water, stand. Each a 30-60s voiced move; nudges while Praani is open. */
import { useRoute, type RouteProp } from '@react-navigation/native'
import React, { useEffect, useState } from 'react'
import { StyleSheet, Switch, View } from 'react-native'
import { Button, Card, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { requestNotificationPermission } from '../../../services/notifications/pwaNotifications'
import type { MainStackParamList } from '../../../types'
import { DESK_INTERVALS, DESK_MOVES } from '../content/desk'
import { GuidedVoice, voiceDurationSec } from '../components/GuidedVoice'
import { NextShell, Pill, Rise, Tile, ui } from '../components/ui'
import { DEFAULT_DESK, loadDesk, logDesk, saveDesk, type DeskPrefs } from '../state/nextStore'

const C = Theme.color

export default function DeskBodyScreen(): React.ReactElement {
  const route = useRoute<RouteProp<MainStackParamList, 'DeskBody'>>()
  const [prefs, setPrefs] = useState<DeskPrefs>(DEFAULT_DESK)
  const [playing, setPlaying] = useState<string | null>(route.params?.move ?? null)
  const [done, setDone] = useState(false)
  useEffect(() => void loadDesk().then(setPrefs), [])
  const update = (p: DeskPrefs) => {
    setPrefs(p)
    void saveDesk(p)
  }

  if (playing) {
    const m = DESK_MOVES.find((x) => x.id === playing)!
    return (
      <NextShell eyebrow="Desk body" title={m.label} back="Desk body" testID="desk-playing">
        <Rise i={1} style={{ marginTop: 18 }}>
          <GuidedVoice
            source={{ kind: 'script', id: m.scriptId }}
            onDone={() => {
              void logDesk(m.id)
              setDone(true)
            }}
          />
          {done ? (
            <Button
              label="Back"
              kind="secondary"
              style={{ marginTop: 16 }}
              onPress={() => {
                setPlaying(null)
                setDone(false)
              }}
            />
          ) : null}
        </Rise>
      </NextShell>
    )
  }

  return (
    <NextShell
      eyebrow="Desk body timer"
      title="Small moves, every hour"
      sub="Your eyes, neck and back carry the workday. Praani reminds you, gently, while it is open."
      testID="desk-screen"
    >
      <Rise i={1} style={ui.section}>
        <View style={ui.grid}>
          {DESK_MOVES.map((m) => (
            <Tile
              key={m.id}
              title={m.label}
              sub={`${m.line} · ${Math.round(
                voiceDurationSec({ kind: 'script', id: m.scriptId })
              )}s`}
              onPress={() => setPlaying(m.id)}
              style={ui.half}
              testID={`desk-move-${m.id}`}
            />
          ))}
        </View>
      </Rise>
      <Rise i={2} style={ui.section}>
        <Card style={{ padding: 18 }}>
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text variant="heading">Remind me</Text>
              <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                {prefs.on ? `Every ${prefs.everyMin} minutes, rotating moves` : 'Off'}
              </Text>
            </View>
            <Switch
              value={prefs.on}
              onValueChange={(on) => {
                if (on) void requestNotificationPermission()
                update({ ...prefs, on })
              }}
              trackColor={{ true: C.accentDeep, false: C.chip }}
              thumbColor={prefs.on ? C.accent : C.textMuted}
              accessibilityLabel="Desk reminders"
              testID="desk-toggle"
            />
          </View>
          {prefs.on ? (
            <>
              <View style={[s.pills, { marginTop: 16 }]}>
                {DESK_INTERVALS.map((n) => (
                  <Pill
                    key={n}
                    label={`${n} min`}
                    on={prefs.everyMin === n}
                    onPress={() => update({ ...prefs, everyMin: n })}
                  />
                ))}
              </View>
              <View style={[s.pills, { marginTop: 12 }]}>
                {DESK_MOVES.map((m) => {
                  const on = prefs.moves.includes(m.id)
                  return (
                    <Pill
                      key={m.id}
                      label={m.label}
                      on={on}
                      onPress={() =>
                        update({
                          ...prefs,
                          moves: on
                            ? prefs.moves.filter((x) => x !== m.id)
                            : [...prefs.moves, m.id],
                        })
                      }
                    />
                  )
                })}
              </View>
              <Text variant="caption" tone="secondary" style={{ marginTop: 14 }}>
                Reminders work while Praani is open or installed and running. Your phone’s browser
                cannot wake a closed app.
              </Text>
            </>
          ) : null}
        </Card>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})
