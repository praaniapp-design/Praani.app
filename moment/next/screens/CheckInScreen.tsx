/**
 * Two-tap check-in: mood, then energy, saved on this phone. An optional one-line note works as a tiny
 * journal. The week card names a drain day only after enough real check-ins. The burnout self-check is
 * a reflection with safe wording, never a diagnosis, and heavy answers always show real people to call.
 */
import { useNavigation } from '@react-navigation/native'
import React, { useEffect, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { Button, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { logActivity } from '../../logic/activityStreak'
import { HeroArt, Panel } from '../components/kit'
import { TeleManasCard } from '../components/Safety'
import { needsHelpLink } from '../logic/checkinTrend'
import { NextShell, Rise, ui } from '../components/ui'
import { BURNOUT_QS, reflect, weekPattern, type CheckIn, type Freq } from '../logic/checkin'
import { addCheckIn, loadCheckIns, localDay } from '../state/nextStore'

const C = Theme.color
const MOOD = ['Low', 'Meh', 'Okay', 'Good', 'Great']
const ENERGY = ['Empty', 'Tired', 'Steady', 'Charged', 'Full']
const FREQ = ['Never', 'Sometimes', 'Often', 'Almost always']
const DOW = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

function Scale({
  labels,
  value,
  onPick,
  tone,
  id,
}: {
  labels: string[]
  value: number
  onPick: (v: number) => void
  tone: 'accent' | 'warm'
  id: string
}) {
  const col = tone === 'warm' ? C.warm : C.accent
  return (
    <View style={s.scale}>
      {labels.map((l, i) => {
        const on = value === i + 1
        const size = 30 + i * 5
        return (
          <PressScale
            key={l}
            onPress={() => onPick(i + 1)}
            accessibilityLabel={l}
            testID={`${id}-${i + 1}`}
            style={s.scaleItem}
          >
            <View style={s.dotWrap}>
              <View
                style={{
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: on
                    ? col
                    : `rgba(${tone === 'warm' ? '233,201,139' : '143,209,168'},${0.08 + i * 0.05})`,
                  borderWidth: 1,
                  borderColor: on ? col : C.border,
                }}
              />
            </View>
            <Text variant="caption" tone={on ? 'primary' : 'secondary'} style={{ marginTop: 8 }}>
              {l}
            </Text>
          </PressScale>
        )
      })}
    </View>
  )
}

export default function CheckInScreen(): React.ReactElement {
  const navigation = useNavigation() as unknown as { navigate: (r: string) => void }
  const [list, setList] = useState<CheckIn[]>([])
  const [mood, setMood] = useState(0)
  const [energy, setEnergy] = useState(0)
  const [note, setNote] = useState('')
  const [saved, setSaved] = useState(false)
  const [mode, setMode] = useState<'check' | 'self' | 'result'>('check')
  const [ans, setAns] = useState<(Freq | null)[]>(BURNOUT_QS.map(() => null))

  useEffect(() => {
    void loadCheckIns().then((l) => {
      setList(l)
      const t = l.find((c) => c.day === localDay())
      if (t) {
        setMood(t.mood)
        setEnergy(t.energy)
        setNote(t.note ?? '')
        setSaved(true)
      }
    })
  }, [])

  const save = async (m: number, e: number, n = note) => {
    const l = await addCheckIn({
      day: localDay(),
      at: Date.now(),
      mood: m,
      energy: e,
      note: n.trim() || undefined,
    })
    setList(l)
    if (!saved) void logActivity('checkin', 'two-tap')
    setSaved(true)
  }

  if (mode === 'self' || mode === 'result') {
    const done = ans.every((a) => a !== null)
    const r = done ? reflect(ans as Freq[]) : null
    if (mode === 'result' && r) {
      return (
        <NextShell
          eyebrow="Your reflection"
          title={r.title}
          sub={r.body}
          back="Check-in"
          testID={`burnout-${r.level}`}
        >
          {r.handoff ? (
            <Rise i={1} style={ui.section}>
              <TeleManasCard lead="Talk it through with a real person." testID="burnout-handoff" />
            </Rise>
          ) : null}
          <Rise i={2} style={[ui.section, { gap: 10 }]}>
            <Button
              label="I need a minute"
              play
              kind={r.handoff ? 'secondary' : 'primary'}
              onPress={() => navigation.navigate('MomentNow')}
            />
            <Button label="Back to check-in" kind="quiet" onPress={() => setMode('check')} />
          </Rise>
          <Text variant="caption" tone="secondary" style={{ marginTop: 18, textAlign: 'center' }}>
            Your answers are not saved anywhere.
          </Text>
        </NextShell>
      )
    }
    return (
      <NextShell
        eyebrow="Burnout self-check"
        title="How has work felt, the last two weeks?"
        sub="Six questions. A reflection for you, not a test or a diagnosis. Answers are not saved."
        back="Check-in"
        testID="burnout-screen"
      >
        {BURNOUT_QS.map((q, qi) => (
          <Rise key={q} i={Math.min(qi + 1, 6)} style={{ marginTop: qi ? 14 : 22 }}>
            <Panel style={{ padding: 16 }}>
              <Text variant="body">{q}</Text>
              <View style={s.freq}>
                {FREQ.map((f, fi) => (
                  <PressScale
                    key={f}
                    onPress={() => setAns((a) => a.map((v, i) => (i === qi ? (fi as Freq) : v)))}
                    accessibilityLabel={f}
                    testID={`bq-${qi}-${fi}`}
                    style={[s.fq, ans[qi] === fi && s.fqOn]}
                  >
                    <Text
                      variant="caption"
                      style={{
                        color: ans[qi] === fi ? C.onAccent : C.textPrimary,
                        textAlign: 'center',
                      }}
                    >
                      {f}
                    </Text>
                  </PressScale>
                ))}
              </View>
            </Panel>
          </Rise>
        ))}
        <View style={ui.section}>
          <Button
            label={
              done
                ? 'See my reflection'
                : `Answer all six (${ans.filter((a) => a !== null).length} of 6)`
            }
            kind={done ? 'primary' : 'secondary'}
            onPress={() => done && setMode('result')}
            testID="burnout-see"
          />
        </View>
      </NextShell>
    )
  }

  const p = weekPattern(list)
  const max = 5
  return (
    <NextShell title="" testID="checkin-screen">
      <Rise i={1} style={{ marginTop: 4 }}>
        <HeroArt
          art="pulse"
          kicker="Check-in · 10 seconds"
          title={saved ? 'Noted. Thank you for checking in.' : 'How are you, really?'}
          sub="Mood, then energy. Over a few weeks you will see which days drain you."
        />
      </Rise>
      <Rise i={2} style={ui.section}>
        <Panel>
          <Text variant="eyebrow" tone="accent">
            Mood
          </Text>
          <Scale
            labels={MOOD}
            value={mood}
            tone="accent"
            id="mood"
            onPick={(v) => (setMood(v), energy && void save(v, energy))}
          />
          <Text variant="eyebrow" tone="warm" style={{ marginTop: 22 }}>
            Energy
          </Text>
          <Scale
            labels={ENERGY}
            value={energy}
            tone="warm"
            id="energy"
            onPick={(v) => (setEnergy(v), mood && void save(mood, v))}
          />
          {mood && energy ? (
            <TextInput
              value={note}
              onChangeText={(t) => setNote(t.slice(0, 120))}
              onBlur={() => void save(mood, energy)}
              placeholder="One line about today (optional, stays on this phone)"
              placeholderTextColor={C.textMuted}
              style={[ui.input, { marginTop: 20 }]}
              testID="checkin-note"
              accessibilityLabel="One line about today"
            />
          ) : null}
        </Panel>
      </Rise>
      {saved && needsHelpLink(mood) ? (
        <Rise i={2} style={ui.section}>
          <TeleManasCard lead="A low day is worth saying out loud." testID="checkin-help" />
        </Rise>
      ) : null}
      <Rise i={3} style={ui.section}>
        <Panel tone="accent" testID="checkin-week">
          <Text variant="eyebrow" tone="secondary">
            Your week pattern
          </Text>
          <View style={s.bars}>
            {p.byDay.map((v, i) => (
              <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                <View style={s.barTrack}>
                  {v !== null ? (
                    <View
                      style={[
                        s.bar,
                        {
                          height: `${(v / max) * 100}%`,
                          backgroundColor: v < 2.5 ? C.warm : v < 3.5 ? C.accentDeep : C.accent,
                        },
                      ]}
                    />
                  ) : null}
                </View>
                <Text variant="caption" tone="secondary" style={{ marginTop: 6 }}>
                  {DOW[i]}
                </Text>
              </View>
            ))}
          </View>
          <Text variant="body" style={{ marginTop: 14 }}>
            {p.drainDay
              ? `${p.drainDay}s drain you most. ${p.bestDay}s feel best.`
              : p.count
              ? `${p.count} check-in${
                  p.count === 1 ? '' : 's'
                } so far. Your pattern shows after 5, across 3 different days.`
              : 'Your pattern appears after a few check-ins.'}
          </Text>
          {p.drainDay ? (
            <Text
              variant="caption"
              tone="secondary"
              style={{ marginTop: 6, fontSize: 14, lineHeight: 20 }}
            >
              Try a Start my day and a focus block early on {p.drainDay}, and keep that evening
              light.
            </Text>
          ) : null}
        </Panel>
      </Rise>
      <Rise i={4} style={ui.section}>
        <PressScale
          onPress={() => setMode('self')}
          accessibilityLabel="Burnout self-check"
          testID="checkin-burnout"
          style={s.self}
        >
          <View style={{ flex: 1 }}>
            <Text variant="heading" style={{ fontSize: 18 }}>
              Burnout self-check
            </Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
              Six questions, two minutes. A reflection, not a diagnosis.
            </Text>
          </View>
          <Text variant="heading" tone="accent">
            →
          </Text>
        </PressScale>
        <PressScale
          onPress={() => navigation.navigate('SelfCheck')}
          accessibilityLabel="Wellbeing self-checks, WHO-5 and PHQ-4"
          testID="checkin-selfcheck"
          style={[s.self, { marginTop: 12 }]}
        >
          <View style={{ flex: 1 }}>
            <Text variant="heading" style={{ fontSize: 18 }}>
              Wellbeing self-checks
            </Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
              WHO-5 and PHQ-4. Honest scores, no diagnosis.
            </Text>
          </View>
          <Text variant="heading" tone="accent">
            →
          </Text>
        </PressScale>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  scale: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  scaleItem: { alignItems: 'center', flex: 1 },
  dotWrap: { height: 54, justifyContent: 'center', alignItems: 'center' },
  bars: { flexDirection: 'row', gap: 8, marginTop: 14, alignItems: 'flex-end' },
  barTrack: {
    width: '100%',
    height: 90,
    borderRadius: 10,
    backgroundColor: C.chip,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: { width: '100%', borderRadius: 10 },
  freq: { flexDirection: 'row', gap: 6, marginTop: 12 },
  fq: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  fqOn: { backgroundColor: C.accent, borderColor: C.accent },
  self: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 18,
    borderRadius: 22,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.hairline,
  },
})
