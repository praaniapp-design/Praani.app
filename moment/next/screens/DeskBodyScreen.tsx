/** Desk Body Timer — eyes, posture, water, stand. Each a 30-60s voiced move; nudges while Praani is open. */
import { SWITCH_WEB } from '../../../components/ds/switchWeb'
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { Image } from 'react-native'
import { PressScale } from '../../../components/ds'
import { Night } from '../../../components/ds/tone'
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
import { STRETCH_HOME_ENABLED } from '../../../constants/stretchGate'

const C = Theme.color

export default function DeskBodyScreen(): React.ReactElement {
  const route = useRoute<RouteProp<MainStackParamList, 'DeskBody'>>()
  const [prefs, setPrefs] = useState<DeskPrefs>(DEFAULT_DESK)
  const [playing, setPlaying] = useState<string | null>(route.params?.move ?? null)
  const [done, setDone] = useState(false)
  const nav = useNavigation() as unknown as { navigate: (r: string) => void }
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
      {STRETCH_HOME_ENABLED ? (
        <Rise i={1} style={ui.section}>
          <PressScale
            onPress={() => nav.navigate('Stretches')}
            accessibilityLabel="Desk stretches with pictures, three minutes"
            testID="desk-open-stretches"
            style={s.banner}
          >
            <Image
              source={require('../../../assets/images/stretches/reach.jpg')}
              style={s.fill}
              resizeMode="cover"
              accessible={false}
            />
            <LinearGradient
              colors={['rgba(11,20,17,0.1)', 'rgba(11,20,17,0.92)']}
              start={{ x: 0.3, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Night>
              <View style={{ marginLeft: 'auto', width: '58%' }}>
                <Text variant="eyebrow" tone="accent">
                  No voice · 3 min
                </Text>
                <Text variant="heading" style={{ marginTop: 6, fontSize: 20, lineHeight: 25 }}>
                  Desk stretches
                </Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
                  Six painted moves, plus eye and posture breaks.
                </Text>
              </View>
            </Night>
          </PressScale>
        </Rise>
      ) : null}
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
              {...SWITCH_WEB}
              value={prefs.on}
              onValueChange={(on) => {
                if (on) {
                  void requestNotificationPermission()
                }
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
                These nudges work while Praani is open. For desk breaks that reach you when Praani
                is closed, turn them on in You, Reminders.
              </Text>
            </>
          ) : null}
        </Card>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  banner: {
    height: 150,
    borderRadius: 24,
    overflow: 'hidden',
    padding: 18,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.hairline,
  },
})
