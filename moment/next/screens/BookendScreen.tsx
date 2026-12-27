/**
 * Day Bookends — "Start my day" / "Close my day": a 60-second voice moment and a one-line note.
 * Shift-aware: the person sets their workday once (night shifts welcome); Home offers the right bookend.
 */
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native'
import React, { useEffect, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Button, Card, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/night/theme'
import type { MainStackParamList } from '../../../types'
import { goBackOrHome } from '../../../utils/navigateToMain'
import { dayKey } from '../../state/dayKey'
import { GuidedVoice } from '../components/GuidedVoice'
import { NextShell, Pill, Rise, ui } from '../components/ui'
import { fmtClock, workDayKey } from '../logic/bookends'
import {
  addBookend,
  DEFAULT_SHIFT,
  loadBookends,
  loadShift,
  saveShift,
  type Shift,
} from '../state/nextStore'

const C = Theme.color
const STARTS = [
  6 * 60,
  7 * 60,
  8 * 60,
  9 * 60,
  9 * 60 + 30,
  10 * 60,
  11 * 60,
  14 * 60,
  18 * 60,
  21 * 60,
  22 * 60,
]
const LENGTHS = [8, 9, 10, 12]

export default function BookendScreen(): React.ReactElement {
  const navigation = useNavigation()
  const route = useRoute<RouteProp<MainStackParamList, 'Bookend'>>()
  const kind = route.params?.kind ?? 'start'
  const [shift, setShift] = useState<Shift>(DEFAULT_SHIFT)
  const [phase, setPhase] = useState<'setup' | 'play' | 'note' | 'saved'>('play')
  const [note, setNote] = useState('')
  const [last, setLast] = useState<string | undefined>()

  useEffect(() => {
    void loadShift().then((s) => {
      setShift(s)
      if (!s.set) {
        setPhase('setup')
      }
    })
    // Close my day shows this morning's intention back to the person.
    void loadBookends().then((l) => {
      const want = kind === 'close' ? 'start' : 'close'
      const prev = [...l].reverse().find((e) => e.kind === want && e.note)
      setLast(prev?.note)
    })
  }, [kind])

  const isStart = kind === 'start'
  const title = isStart ? 'Start my day' : 'Close my day'
  const len = ((shift.end - shift.start + 1440) % 1440) / 60

  if (phase === 'setup') {
    return (
      <NextShell
        eyebrow="Your workday"
        title="When does your day start?"
        sub="Praani fits your shift, day or night. You can change it any time."
        testID="bookend-setup"
      >
        <Rise i={1} style={ui.section}>
          <Text variant="eyebrow" tone="secondary">
            Starts at
          </Text>
          <View style={[s.pills, { marginTop: 10 }]}>
            {STARTS.map((m) => (
              <Pill
                key={m}
                label={fmtClock(m)}
                on={shift.start === m}
                onPress={() => setShift({ ...shift, start: m, end: (m + len * 60) % 1440 })}
              />
            ))}
          </View>
          <Text variant="eyebrow" tone="secondary" style={{ marginTop: 22 }}>
            Hours
          </Text>
          <View style={[s.pills, { marginTop: 10 }]}>
            {LENGTHS.map((h) => (
              <Pill
                key={h}
                label={`${h} h`}
                on={Math.round(len) === h}
                onPress={() => setShift({ ...shift, end: (shift.start + h * 60) % 1440 })}
              />
            ))}
          </View>
          <Card style={{ marginTop: 22, padding: 18 }}>
            <Text variant="body">
              Start my day near{' '}
              <Text variant="body" tone="accent">
                {fmtClock(shift.start)}
              </Text>
              , close it near{' '}
              <Text variant="body" tone="accent">
                {fmtClock(shift.end)}
              </Text>
              .
            </Text>
          </Card>
          <Button
            label="Save and begin"
            style={{ marginTop: 22 }}
            onPress={() => {
              void saveShift(shift)
              setShift({ ...shift, set: true })
              setPhase('play')
            }}
            testID="bookend-save-shift"
          />
        </Rise>
      </NextShell>
    )
  }

  if (phase === 'play') {
    return (
      <NextShell
        eyebrow={isStart ? 'Morning bookend' : 'Evening bookend'}
        title={title}
        testID={`bookend-${kind}`}
      >
        {last && !isStart ? (
          <Rise i={1}>
            <Card style={{ marginTop: 16, padding: 16 }}>
              <Text variant="eyebrow" tone="warm">
                This morning you said
              </Text>
              <Text variant="body" italic style={{ marginTop: 6 }}>
                “{last}”
              </Text>
            </Card>
          </Rise>
        ) : null}
        <Rise i={2} style={{ marginTop: 18 }}>
          <GuidedVoice
            source={
              isStart
                ? { kind: 'script', id: 'start-my-day' }
                : { kind: 'reset', id: 'close-the-laptop' }
            }
            onDone={() => setPhase('note')}
          />
          <PressScale
            onPress={() => setPhase('note')}
            accessibilityLabel="Skip to note"
            style={s.skip}
          >
            <Text variant="caption" tone="secondary">
              Skip to the note →
            </Text>
          </PressScale>
        </Rise>
      </NextShell>
    )
  }

  if (phase === 'note') {
    return (
      <NextShell
        eyebrow={title}
        title={isStart ? 'Today’s one thing' : 'Leave it here'}
        sub={
          isStart
            ? 'One line. You will see it again when you close the day.'
            : 'One win, or one thing you are leaving for tomorrow.'
        }
        testID="bookend-note"
      >
        <Rise i={1} style={ui.section}>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder={isStart ? 'Finish the deck draft' : 'Sent the proposal. Bugs can wait.'}
            placeholderTextColor={C.textMuted}
            style={ui.input}
            maxLength={140}
            autoFocus
            accessibilityLabel="Your one line"
            testID="bookend-note-input"
          />
          <Text variant="caption" tone="secondary" style={{ marginTop: 8 }}>
            Only you see this. It stays on this phone.
          </Text>
          <Button
            label="Save"
            style={{ marginTop: 20 }}
            onPress={() => {
              const now = new Date()
              void addBookend({
                kind,
                day: shift.set ? workDayKey(shift, now) : dayKey(now),
                at: now.getTime(),
                note: note.trim() || undefined,
              })
              setPhase('saved')
            }}
            testID="bookend-note-save"
          />
        </Rise>
      </NextShell>
    )
  }

  return (
    <NextShell
      eyebrow={title}
      title={isStart ? 'Your day has a shape.' : 'Work is done for today.'}
      sub={
        isStart
          ? 'Come back at the end of your shift to close it.'
          : 'Rest well. Praani will be here at the start of your next shift.'
      }
      testID="bookend-saved"
    >
      <Rise i={1} style={ui.section}>
        <Button label="Back to Home" onPress={() => goBackOrHome(navigation as never)} />
        <PressScale
          onPress={() => setPhase('setup')}
          accessibilityLabel="Change my work hours"
          style={s.skip}
        >
          <Text variant="caption" tone="secondary">
            Work hours: {fmtClock(shift.start)} – {fmtClock(shift.end)} · Change
          </Text>
        </PressScale>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skip: { marginTop: 14, minHeight: 44, alignSelf: 'center', justifyContent: 'center' },
})
