/**
 * Deep-work focus blocks: 25, 50 or 90 minutes, then a 5, 10 or 15 minute break. A local chime marks
 * the start, the break and the end. Finished blocks count in the recap and the streak. On-device only.
 */
import { useFocusEffect } from '@react-navigation/native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Button, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { logActivity } from '../../logic/activityStreak'
import { playChime } from '../components/chime'
import { ChoiceCard, HeroArt, Panel } from '../components/kit'
import { Ring, mmss } from '../components/Ring'
import { NextShell, Rise, ui } from '../components/ui'
import { loadFocus, logFocus, type FocusDone } from '../state/nextStore'

const C = Theme.color
export const BLOCKS = [
  { min: 25, brk: 5, title: 'Sprint', sub: 'One clear task' },
  { min: 50, brk: 10, title: 'Deep work', sub: 'Real progress' },
  { min: 90, brk: 15, title: 'Flow block', sub: 'Your hardest thing' },
] as const

type Phase = 'pick' | 'focus' | 'break' | 'done'

export default function FocusScreen(): React.ReactElement {
  const [phase, setPhase] = useState<Phase>('pick')
  const [block, setBlock] = useState<(typeof BLOCKS)[number]>(BLOCKS[0])
  const [label, setLabel] = useState('')
  const [endAt, setEndAt] = useState(0)
  const [pausedLeft, setPausedLeft] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [today, setToday] = useState<FocusDone[]>([])
  const tick = useRef<ReturnType<typeof setInterval> | null>(null)

  const refresh = () =>
    void loadFocus().then((l) => {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      setToday(l.filter((f) => f.at >= d.getTime()))
    })
  useEffect(refresh, [])
  useEffect(() => {
    tick.current = setInterval(() => setNow(Date.now()), 500)
    return () => {
      if (tick.current) clearInterval(tick.current)
    }
  }, [])
  // Leaving the screen ends the block quietly (no background timer, no sound).
  useFocusEffect(useCallback(() => () => setPhase((p) => (p === 'done' ? p : 'pick')), []))

  const left = pausedLeft ?? (endAt - now) / 1000
  useEffect(() => {
    if (pausedLeft !== null || left > 0) return
    if (phase === 'focus') {
      void playChime()
      void logFocus({ at: Date.now(), min: block.min, label: label.trim() || undefined }).then(
        refresh
      )
      void logActivity('focus', `focus-${block.min}`)
      setEndAt(Date.now() + block.brk * 60000)
      setPhase('break')
    } else if (phase === 'break') {
      void playChime(0.5)
      setPhase('done')
    }
  }, [left, phase, pausedLeft, block, label])

  const start = (b = block) => {
    setBlock(b)
    setPausedLeft(null)
    setEndAt(Date.now() + b.min * 60000)
    setPhase('focus')
    void playChime(0.5)
  }

  if (phase === 'focus' || phase === 'break') {
    const total = (phase === 'focus' ? block.min : block.brk) * 60
    const brk = phase === 'break'
    return (
      <NextShell
        eyebrow={brk ? 'Break' : `${block.title} · ${block.min} min`}
        title={brk ? 'Stand up. Look far away.' : label.trim() || 'One thing, nothing else.'}
        sub={
          brk
            ? 'Water, a stretch, a window. Your next block can wait.'
            : 'Notifications off if you can. We chime when it is time.'
        }
        back="End"
        testID={brk ? 'focus-break' : 'focus-running'}
      >
        <Rise i={1} style={{ marginTop: 34 }}>
          <Ring
            frac={left / total}
            label={mmss(left)}
            sub={pausedLeft !== null ? 'Paused' : brk ? 'of your break' : 'left in this block'}
            tone={brk ? 'warm' : 'accent'}
          />
        </Rise>
        <Rise i={2} style={{ marginTop: 18, alignItems: 'center' }}>
          <Text variant="caption" tone="secondary">
            {brk
              ? `Next: another ${block.min}-minute block, when you are ready`
              : `Then a ${block.brk}-minute break`}
          </Text>
        </Rise>
        <Rise i={2} style={{ marginTop: 26, flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Button
              label={pausedLeft !== null ? 'Resume' : 'Pause'}
              kind="secondary"
              onPress={() => {
                if (pausedLeft !== null) {
                  setEndAt(Date.now() + pausedLeft * 1000)
                  setPausedLeft(null)
                } else setPausedLeft(Math.max(0, left))
              }}
              testID="focus-pause"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Button
              label={brk ? 'Skip break' : 'End block'}
              kind="quiet"
              onPress={() => {
                setPausedLeft(null)
                setPhase(brk ? 'done' : 'pick')
              }}
            />
          </View>
        </Rise>
      </NextShell>
    )
  }

  if (phase === 'done') {
    return (
      <NextShell title="" testID="focus-done">
        <Rise i={1}>
          <HeroArt
            art="focus"
            kicker="Block complete"
            title={`${block.min} minutes of real work.`}
            sub={`That is ${today.length} ${
              today.length === 1 ? 'block' : 'blocks'
            } today. It counts in Your week.`}
          />
        </Rise>
        <Rise i={2} style={[ui.section, { gap: 10 }]}>
          <Button label={`Another ${block.min} minutes`} play onPress={() => start()} />
          <Button label="Done for now" kind="quiet" onPress={() => setPhase('pick')} />
        </Rise>
      </NextShell>
    )
  }

  const mins = today.reduce((a, f) => a + f.min, 0)
  return (
    <NextShell title="" testID="focus-screen">
      <Rise i={1} style={{ marginTop: 4 }}>
        <HeroArt
          art="focus"
          kicker="Focus blocks"
          title="Protect one hour from everything else."
          sub="Pick a block. A soft chime starts it, calls the break and ends it."
        >
          {today.length ? (
            <Text variant="caption" tone="accent" style={{ marginTop: 12 }}>
              Today: {today.length} {today.length === 1 ? 'block' : 'blocks'} · {mins} min
            </Text>
          ) : null}
        </HeroArt>
      </Rise>
      <Rise i={2} style={ui.section}>
        <Text variant="eyebrow" tone="secondary">
          What are you working on? (optional)
        </Text>
        <TextInput
          value={label}
          onChangeText={(t) => setLabel(t.slice(0, 60))}
          placeholder="e.g. Q3 deck, first draft"
          placeholderTextColor={C.textMuted}
          style={[ui.input, { marginTop: 10 }]}
          accessibilityLabel="What are you working on"
          testID="focus-label"
        />
      </Rise>
      <Rise i={3} style={[ui.section, { flexDirection: 'row', gap: 10 }]}>
        {BLOCKS.map((b) => (
          <ChoiceCard
            key={b.min}
            art="focus"
            title={`${b.min} min`}
            sub={`${b.title} · ${b.brk} min break`}
            onPress={() => start(b)}
            testID={`focus-${b.min}`}
            style={{ flex: 1 }}
          />
        ))}
      </Rise>
      <Rise i={4} style={ui.section}>
        <Panel>
          <Text variant="eyebrow" tone="warm">
            Make it work
          </Text>
          {[
            'Close chat and mail tabs for the block. They will still be there.',
            'Write the next tiny step before you start.',
            'Keep this screen open: leaving it ends the block.',
          ].map((t) => (
            <View key={t} style={s.tip}>
              <View style={s.dot} />
              <Text
                variant="caption"
                tone="secondary"
                style={{ flex: 1, fontSize: 14, lineHeight: 20 }}
              >
                {t}
              </Text>
            </View>
          ))}
        </Panel>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  tip: { flexDirection: 'row', gap: 10, marginTop: 12, alignItems: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.warm, marginTop: 7 },
})
