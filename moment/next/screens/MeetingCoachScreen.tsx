/** Before-the-Meeting Coach — pick the meeting, write three short answers, get a ~60-90s voice prep and your own 3-line script. */
import React, { useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Button, Card, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { MEETING_TYPES, type MeetingType } from '../content/meeting'
import { GuidedVoice } from '../components/GuidedVoice'
import { NextShell, Rise, Tile, ui } from '../components/ui'
import { logMeeting } from '../state/nextStore'

const C = Theme.color

export default function MeetingCoachScreen(): React.ReactElement {
  const [type, setType] = useState<MeetingType | null>(null)
  const [answers, setAnswers] = useState<[string, string, string]>(['', '', ''])
  const [phase, setPhase] = useState<'pick' | 'write' | 'prep' | 'script'>('pick')
  const [saved, setSaved] = useState(false)

  if (!type || phase === 'pick') {
    return (
      <NextShell
        eyebrow="Before the meeting"
        title="What’s coming up?"
        sub="A short voice prep to steady yourself, and three lines in your own words to walk in with."
        testID="meeting-screen"
      >
        <Rise i={1} style={ui.section}>
          <View style={ui.grid}>
            {MEETING_TYPES.map((m) => (
              <Tile
                key={m.id}
                title={m.label}
                sub={m.sub}
                style={ui.half}
                testID={`meeting-${m.id}`}
                onPress={() => {
                  setType(m)
                  setPhase('write')
                  setAnswers(['', '', ''])
                }}
              />
            ))}
          </View>
        </Rise>
      </NextShell>
    )
  }

  const script = type.build(
    answers.map((a, i) => a.trim() || type.placeholders[i]) as [string, string, string]
  )

  if (phase === 'write') {
    return (
      <NextShell
        eyebrow={`Before a ${type.label.toLowerCase()}`}
        title="Three quick lines"
        sub="A few words each is enough. Skip any and we will use a gentle example."
        back="Meetings"
        testID="meeting-write"
      >
        <Rise i={1} style={ui.section}>
          {type.prompts.map((p, i) => (
            <View key={p} style={{ marginBottom: 16 }}>
              <Text variant="caption" tone="secondary" style={{ marginBottom: 6 }}>
                {p}
              </Text>
              <TextInput
                value={answers[i]}
                onChangeText={(t) => {
                  const n = [...answers] as [string, string, string]
                  n[i] = t.slice(0, 120)
                  setAnswers(n)
                }}
                placeholder={type.placeholders[i]}
                placeholderTextColor={C.textMuted}
                style={ui.input}
                accessibilityLabel={p}
                testID={`meeting-answer-${i}`}
              />
            </View>
          ))}
          <Button
            label="Start the voice prep"
            play
            onPress={() => setPhase('prep')}
            testID="meeting-start"
          />
          <PressScale
            onPress={() => setPhase('script')}
            accessibilityLabel="Just show my script"
            style={s.link}
          >
            <Text variant="caption" tone="secondary">
              No time? Just show my script →
            </Text>
          </PressScale>
        </Rise>
      </NextShell>
    )
  }

  if (phase === 'prep') {
    return (
      <NextShell
        eyebrow="Voice prep · about a minute"
        title={`Before a ${type.label.toLowerCase()}`}
        back="Meetings"
        testID="meeting-prep"
      >
        <Rise i={1} style={{ marginTop: 18 }}>
          <GuidedVoice
            source={
              type.resetId
                ? { kind: 'reset', id: type.resetId }
                : { kind: 'script', id: type.scriptId }
            }
            onDone={() => setPhase('script')}
          />
          <PressScale
            onPress={() => setPhase('script')}
            accessibilityLabel="Skip to my script"
            style={[s.link, { alignSelf: 'center' }]}
          >
            <Text variant="caption" tone="secondary">
              Skip to my script →
            </Text>
          </PressScale>
        </Rise>
      </NextShell>
    )
  }

  return (
    <NextShell
      eyebrow="Your script"
      title="Walk in with this."
      back="Meetings"
      testID="meeting-script"
    >
      <Rise i={1} style={{ marginTop: 18 }}>
        <Card style={{ padding: 22 }}>
          {script.map((l, i) => (
            <View key={i} style={[s.line, i > 0 && s.lineSep]}>
              <Text variant="eyebrow" tone="accent">
                {i + 1}
              </Text>
              <Text variant="heading" style={{ flex: 1, fontSize: 19, lineHeight: 27 }}>
                {l}
              </Text>
            </View>
          ))}
        </Card>
        <Text variant="caption" tone="secondary" style={{ marginTop: 10 }}>
          Breathe out before you speak. Slower than feels natural.
        </Text>
        <Button
          label={saved ? 'Saved on this phone' : 'Save my script'}
          kind="secondary"
          style={{ marginTop: 18 }}
          onPress={() => {
            if (!saved) {
              void logMeeting({ kind: type.id, at: Date.now(), script })
              setSaved(true)
            }
          }}
          testID="meeting-save"
        />
        <Button
          label="Prep another"
          kind="quiet"
          style={{ marginTop: 6 }}
          onPress={() => {
            setPhase('pick')
            setSaved(false)
          }}
        />
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  link: { minHeight: 44, justifyContent: 'center', marginTop: 10 },
  line: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', paddingVertical: 12 },
  lineSep: { borderTopWidth: 1, borderTopColor: C.hairline },
})
