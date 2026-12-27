/**
 * Park the Thought — say or type a worry, get one calm line back, and it waits here until Friday.
 * Speech uses the browser's own speech-to-text where available (Chrome/Android); otherwise typing.
 * Only you see this list. Crisis wording never gets a calm line: it goes straight to real people.
 */
import { useNavigation } from '@react-navigation/native'
import React, { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Platform, StyleSheet, TextInput, View } from 'react-native'
import { Button, Card, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { parkThought } from '../../../services/park/parkThought'
import { NextShell, Pill, Rise, ui } from '../components/ui'
import { dueForRevisit } from '../logic/park'
import {
  addParked,
  deleteAllParked,
  loadParked,
  saveParked,
  type ParkedThought,
} from '../state/nextStore'

const C = Theme.color

type SR = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void
  onend: () => void
  onerror: () => void
  start: () => void
  stop: () => void
}
function speechCtor(): (new () => SR) | null {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return null
  }
  const w = window as unknown as {
    SpeechRecognition?: new () => SR
    webkitSpeechRecognition?: new () => SR
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export default function ParkThoughtScreen(): React.ReactElement {
  const navigation = useNavigation() as unknown as { navigate: (r: string) => void }
  const [text, setText] = useState('')
  const [list, setList] = useState<ParkedThought[]>([])
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<ParkedThought | null>(null)
  const [crisis, setCrisis] = useState(false)
  const [listening, setListening] = useState(false)
  const rec = useRef<SR | null>(null)
  const Ctor = speechCtor()

  useEffect(() => void loadParked().then(setList), [])
  useEffect(() => () => rec.current?.stop(), [])

  const listen = () => {
    if (!Ctor) {
      return
    }
    if (listening) {
      rec.current?.stop()
      return
    }
    const r = new Ctor()
    r.lang = 'en-IN'
    r.interimResults = true
    r.continuous = true
    const base = text ? text + ' ' : ''
    r.onresult = (e) => {
      let t = ''
      for (let i = 0; i < e.results.length; i++) {
        t += e.results[i][0].transcript
      }
      setText((base + t).slice(0, 600))
    }
    r.onend = () => setListening(false)
    r.onerror = () => setListening(false)
    rec.current = r
    setListening(true)
    r.start()
    setTimeout(() => r.stop(), 20000)
  }

  const park = async () => {
    const t = text.trim()
    if (!t) {
      return
    }
    rec.current?.stop()
    setBusy(true)
    const res = await parkThought(t)
    setBusy(false)
    if (res.crisis) {
      setCrisis(true)
      return
    }
    const item: ParkedThought = {
      id: `p${Date.now()}`,
      at: Date.now(),
      text: t,
      calm: res.calm,
      tag: res.tag,
    }
    setList(await addParked(item))
    setResult(item)
    setText('')
  }

  const revisit = async (id: string, v: 'lighter' | 'same' | 'done') => {
    const next = list.map((p) => (p.id === id ? { ...p, revisited: v } : p))
    setList(next)
    await saveParked(next)
  }

  const due = dueForRevisit(list, new Date())
  const recent = [...list].reverse().slice(0, 12)

  if (crisis) {
    return (
      <NextShell
        eyebrow="You matter"
        title="This sounds really heavy."
        sub="A one-minute reset is not the right help for this. Please talk to a real person now. These services are free and confidential."
        testID="park-crisis"
      >
        <Rise i={1} style={ui.section}>
          <Button
            label="See who to call"
            onPress={() => navigation.navigate('GetHelp')}
            testID="park-crisis-help"
          />
          <Text variant="caption" tone="secondary" style={{ marginTop: 14 }}>
            If you are in immediate danger, call 112. Tele-MANAS is free on 14416, any time.
          </Text>
          <PressScale onPress={() => setCrisis(false)} accessibilityLabel="Back" style={s.link}>
            <Text variant="caption" tone="secondary">
              Back
            </Text>
          </PressScale>
        </Rise>
      </NextShell>
    )
  }

  return (
    <NextShell
      eyebrow="Park the thought"
      title="Put it down here."
      sub="Say or type what is on your mind. You get one calm line back, and it waits here until Friday."
      testID="park-screen"
    >
      {due.length ? (
        <Rise i={1} style={{ marginTop: 18 }}>
          <Card style={{ padding: 18 }} testID="park-friday">
            <Text variant="eyebrow" tone="warm">
              Friday look-back · {due.length} parked this week
            </Text>
            <Text variant="body" style={{ marginTop: 8 }}>
              “{due[0].text}”
            </Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 10 }}>
              How does it feel now?
            </Text>
            <View style={[s.row, { marginTop: 10 }]}>
              <Pill label="Lighter" onPress={() => void revisit(due[0].id, 'lighter')} />
              <Pill label="Sorted" onPress={() => void revisit(due[0].id, 'done')} />
              <Pill label="Still there" onPress={() => void revisit(due[0].id, 'same')} />
            </View>
          </Card>
        </Rise>
      ) : null}

      <Rise i={2} style={{ marginTop: 20 }}>
        {result ? (
          <Card style={s.calm} testID="park-result">
            <Text variant="eyebrow" tone="accent">
              Parked
            </Text>
            <Text variant="heading" style={{ marginTop: 10, fontSize: 21, lineHeight: 30 }}>
              {result.calm}
            </Text>
            <Button
              label="Park another"
              kind="secondary"
              style={{ marginTop: 18 }}
              onPress={() => setResult(null)}
            />
          </Card>
        ) : (
          <>
            <TextInput
              value={text}
              onChangeText={(t) => setText(t.slice(0, 600))}
              placeholder="What if the client hates the demo tomorrow…"
              placeholderTextColor={C.textMuted}
              multiline
              style={[ui.input, { minHeight: 120, textAlignVertical: 'top' }]}
              accessibilityLabel="Your thought"
              testID="park-input"
            />
            <View style={[s.row, { marginTop: 12 }]}>
              {Ctor ? (
                <PressScale
                  onPress={listen}
                  accessibilityLabel={listening ? 'Stop listening' : 'Speak your thought'}
                  style={[s.mic, listening && s.micOn]}
                  testID="park-mic"
                >
                  <Text variant="body" style={{ color: listening ? C.onAccent : C.textPrimary }}>
                    {listening ? '● Listening' : '🎙 Speak'}
                  </Text>
                </PressScale>
              ) : null}
              <View style={{ flex: 1 }}>
                {busy ? (
                  <ActivityIndicator color={C.accent} />
                ) : (
                  <Button label="Park it" onPress={() => void park()} testID="park-submit" />
                )}
              </View>
            </View>
            <Text variant="caption" tone="secondary" style={{ marginTop: 10 }}>
              Only you see this. It stays on this phone. Praani is not therapy.
            </Text>
          </>
        )}
      </Rise>

      {recent.length ? (
        <Rise i={3} style={ui.section}>
          <Text variant="eyebrow" tone="secondary">
            Your parked thoughts
          </Text>
          <View style={{ marginTop: 10, gap: 10 }}>
            {recent.map((p) => (
              <View key={p.id} style={s.item}>
                <Text variant="body" numberOfLines={2}>
                  {p.text}
                </Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
                  {new Date(p.at).toLocaleDateString('en-IN', {
                    weekday: 'short',
                    day: 'numeric',
                    month: 'short',
                  })}
                  {p.revisited
                    ? ` · ${
                        p.revisited === 'same'
                          ? 'still there'
                          : p.revisited === 'done'
                          ? 'sorted'
                          : 'lighter'
                      }`
                    : ''}
                </Text>
              </View>
            ))}
          </View>
          <PressScale
            onPress={() => void deleteAllParked().then(() => setList([]))}
            accessibilityLabel="Delete all parked thoughts"
            style={s.link}
          >
            <Text variant="caption" tone="secondary">
              Delete all
            </Text>
          </PressScale>
        </Rise>
      ) : null}
    </NextShell>
  )
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  calm: { padding: 22, borderColor: 'rgba(27,107,77,0.15)' },
  mic: {
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
  },
  micOn: { backgroundColor: C.accent, borderColor: C.accent },
  item: {
    padding: 14,
    borderRadius: 18,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.hairline,
  },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 8 },
})
