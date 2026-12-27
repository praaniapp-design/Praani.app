/**
 * Sleep kit: the 3am "can't sleep" button (existing calm reset audio + a slow breathing pacer),
 * a wind-down timer with a local chime, a day-sleep plan after a night shift, and a simple sleep log.
 * Everything stays on this phone. General guidance, not medical advice.
 */
import { useFocusEffect, useNavigation } from '@react-navigation/native'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import { Button, PressScale, Text, prefersReducedMotion } from '../../../components/ds'
import Theme from '../../../constants/night/theme'
import { logActivity } from '../../logic/activityStreak'
import { GuidedVoice } from '../components/GuidedVoice'
import { playChime } from '../components/chime'
import { ChoiceCard, Glyph, HeroArt, Panel } from '../components/kit'
import { Ring, mmss } from '../components/Ring'
import { NextShell, Pill, Rise, ui } from '../components/ui'
import { fmtClock, nightShiftPlan, sleepSummary, type SleepEntry } from '../logic/sleep'
import { addSleep, loadSleep, loadWindDown, localDay, saveWindDown } from '../state/nextStore'

const C = Theme.color
type View_ = 'home' | 'cant' | 'wind' | 'shift' | 'log' | 'down'
const CANT_RESET = 'before-sleep-park-tomorrow'

function BreathPacer() {
  const v = useRef(new Animated.Value(0)).current
  const [phase, setPhase] = useState<'in' | 'out'>('in')
  useEffect(() => {
    if (prefersReducedMotion()) {
      return
    }
    let alive = true
    const run = () => {
      if (!alive) {
        return
      }
      setPhase('in')
      Animated.timing(v, {
        toValue: 1,
        duration: 4000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }).start(() => {
        if (!alive) {
          return
        }
        setPhase('out')
        Animated.timing(v, {
          toValue: 0,
          duration: 6000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }).start(run)
      })
    }
    run()
    return () => {
      alive = false
      v.stopAnimation()
    }
  }, [v])
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.62, 1] })
  return (
    <View style={s.pacer} testID="sleep-pacer">
      <Animated.View style={[s.orb, { transform: [{ scale }] }]} />
      <Text variant="heading" style={{ position: 'absolute', color: C.textPrimary }}>
        {phase === 'in' ? 'Breathe in · 4' : 'Breathe out · 6'}
      </Text>
    </View>
  )
}

export default function SleepKitScreen(): React.ReactElement {
  const navigation = useNavigation() as unknown as { navigate: (r: string, p?: object) => void }
  const [view, setView] = useState<View_>('home')
  const [windMin, setWindMin] = useState(30)
  const [windEnd, setWindEnd] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [shiftEnd, setShiftEnd] = useState(7 * 60)
  const [commute, setCommute] = useState(30)
  const [log, setLog] = useState<SleepEntry[]>([])
  const [hours, setHours] = useState(7)
  const [quality, setQuality] = useState<1 | 2 | 3>(2)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    void loadWindDown().then((w) => setWindMin(w.min))
    void loadSleep().then(setLog)
  }, [])
  useEffect(() => {
    if (!windEnd) {
      return
    }
    const t = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(t)
  }, [windEnd])
  useFocusEffect(useCallback(() => () => setWindEnd(null), []))
  const windLeft = windEnd ? (windEnd - now) / 1000 : 0
  useEffect(() => {
    if (windEnd && windLeft <= 0) {
      void playChime(0.45)
      void logActivity('sleep', 'wind-down')
      setWindEnd(null)
      setView('down')
    }
  }, [windEnd, windLeft])

  if (view === 'down') {
    return (
      <NextShell title="" back="Sleep kit" testID="sleep-down">
        <Rise i={1} style={{ marginTop: 60, alignItems: 'center' }}>
          <View style={[s.moonDot, { width: 96, height: 96, borderRadius: 48 }]} />
          <Text variant="title" style={{ marginTop: 28, textAlign: 'center' }}>
            Phone down. Goodnight.
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 10, textAlign: 'center' }}>
            Whatever is left can wait for the morning.
          </Text>
          <PressScale
            onPress={() => setView('cant')}
            accessibilityLabel="Can't sleep"
            style={s.link}
          >
            <Text variant="caption" tone="secondary">
              Mind still racing? Breathe for a minute
            </Text>
          </PressScale>
        </Rise>
      </NextShell>
    )
  }

  if (view === 'cant') {
    return (
      <NextShell
        eyebrow="Can't sleep"
        title="You don't have to sleep yet. Just rest."
        sub="Keep the screen low. Breathe with the circle, or let the voice talk you down."
        back="Sleep kit"
        testID="sleep-cant"
      >
        <Rise i={1} style={{ marginTop: 22 }}>
          <BreathPacer />
        </Rise>
        <Rise i={2} style={{ marginTop: 22 }}>
          <GuidedVoice
            source={{ kind: 'reset', id: CANT_RESET }}
            autoStart={false}
            onDone={() => void logActivity('sleep', 'cant-sleep')}
          />
        </Rise>
        <Rise i={3} style={ui.section}>
          <Panel>
            <Text variant="eyebrow" tone="warm">
              If you are still awake in 20 minutes
            </Text>
            {[
              'Get up, keep the lights dim and do something dull: fold clothes, read paper pages.',
              'No email, no news. Tomorrow’s problems are not solved at 3am.',
              'Go back to bed when you feel sleepy, not before.',
            ].map((t) => (
              <View key={t} style={s.tip}>
                <View style={s.dot} />
                <Text variant="caption" tone="secondary" style={s.tipText}>
                  {t}
                </Text>
              </View>
            ))}
          </Panel>
        </Rise>
        <PressScale
          onPress={() => navigation.navigate('GetHelp')}
          accessibilityLabel="Talk to a real person"
          style={s.link}
        >
          <Text variant="caption" tone="secondary">
            Feeling unsafe or very low? Talk to a real person now.
          </Text>
        </PressScale>
      </NextShell>
    )
  }

  if (view === 'wind') {
    const running = windEnd !== null
    const total = windMin * 60
    const step = running ? Math.min(2, Math.floor(((total - windLeft) / total) * 3)) : -1
    const steps = [
      'Screens dim, last messages sent',
      'Close my day: leave work at work',
      'Phone face down, lights low',
    ]
    return (
      <NextShell
        eyebrow="Wind-down"
        title={running ? 'Slowing down.' : 'How long before bed?'}
        back="Sleep kit"
        testID="sleep-wind"
      >
        {running ? (
          <Rise i={1} style={{ marginTop: 26 }}>
            <Ring
              frac={windLeft / total}
              label={mmss(windLeft)}
              sub="until lights out"
              tone="warm"
            />
          </Rise>
        ) : (
          <Rise i={1} style={{ marginTop: 18, flexDirection: 'row', gap: 8 }}>
            {[15, 30, 45, 60].map((m) => (
              <Pill
                key={m}
                label={`${m} min`}
                on={windMin === m}
                onPress={() => setWindMin(m)}
                testID={`wind-${m}`}
              />
            ))}
          </Rise>
        )}
        <Rise i={2} style={ui.section}>
          <Panel tone="warm">
            {steps.map((t, i) => (
              <View key={t} style={[s.stepRow, i > 0 && s.sep]}>
                <View
                  style={[s.stepDot, i <= step && { backgroundColor: C.warm, borderColor: C.warm }]}
                />
                <Text variant="body" tone={i <= step ? 'primary' : 'secondary'} style={{ flex: 1 }}>
                  {t}
                </Text>
              </View>
            ))}
          </Panel>
        </Rise>
        <Rise i={3} style={ui.section}>
          {running ? (
            <Button label="Stop wind-down" kind="quiet" onPress={() => setWindEnd(null)} />
          ) : (
            <Button
              label={`Start ${windMin}-minute wind-down`}
              play
              testID="wind-start"
              onPress={() => {
                void saveWindDown(windMin)
                setNow(Date.now())
                setWindEnd(Date.now() + windMin * 60000)
              }}
            />
          )}
          <Text variant="caption" tone="secondary" style={{ marginTop: 12, textAlign: 'center' }}>
            A soft bell rings at the end. Keep this screen open.
          </Text>
        </Rise>
      </NextShell>
    )
  }

  if (view === 'shift') {
    const plan = nightShiftPlan(shiftEnd, commute)
    return (
      <NextShell
        eyebrow="After a night shift"
        title="Your day-sleep plan"
        sub="Tell us when your shift ends. General guidance, not medical advice."
        back="Sleep kit"
        testID="sleep-shift"
      >
        <Rise i={1} style={{ marginTop: 16 }}>
          <Text variant="eyebrow" tone="secondary">
            Shift ends
          </Text>
          <View style={s.pills}>
            {[4, 5, 6, 7, 8].map((h) => (
              <Pill
                key={h}
                label={fmtClock(h * 60)}
                on={shiftEnd === h * 60}
                onPress={() => setShiftEnd(h * 60)}
              />
            ))}
          </View>
          <Text variant="eyebrow" tone="secondary" style={{ marginTop: 16 }}>
            Commute home
          </Text>
          <View style={s.pills}>
            {[15, 30, 45, 60].map((m) => (
              <Pill key={m} label={`${m} min`} on={commute === m} onPress={() => setCommute(m)} />
            ))}
          </View>
        </Rise>
        <Rise i={2} style={ui.section}>
          <View>
            {plan.map((p, i) => (
              <View key={p.title} style={s.tl}>
                <View style={s.tlRail}>
                  <View style={[s.tlDot, i === 3 && { backgroundColor: C.warm }]} />
                  {i < plan.length - 1 ? <View style={s.tlLine} /> : null}
                </View>
                <View style={{ flex: 1, paddingBottom: 18 }}>
                  <Text
                    variant="caption"
                    tone={i === 3 ? 'warm' : 'accent'}
                    style={{ fontFamily: Theme.fonts.textSemiBold }}
                  >
                    {p.at}
                  </Text>
                  <Text variant="heading" style={{ fontSize: 17, marginTop: 2 }}>
                    {p.title}
                  </Text>
                  <Text variant="caption" tone="secondary" style={[s.tipText, { marginTop: 4 }]}>
                    {p.detail}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </Rise>
      </NextShell>
    )
  }

  if (view === 'log') {
    const last7 = [...Array(7)].map((_, i) => {
      const d = new Date()
      d.setDate(d.getDate() - (6 - i))
      const k = localDay(d)
      return { k, label: 'SMTWTFS'[d.getDay()], e: log.find((x) => x.day === k) }
    })
    const sum = sleepSummary(log)
    return (
      <NextShell
        eyebrow="Sleep log"
        title="How did you sleep?"
        sub="One tap each morning. Only you see this."
        back="Sleep kit"
        testID="sleep-log"
      >
        <Rise i={1} style={ui.section}>
          <Panel>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <PressScale
                onPress={() => setHours((h) => Math.max(0, h - 0.5))}
                accessibilityLabel="Less"
                style={s.step}
              >
                <Text variant="heading">−</Text>
              </PressScale>
              <View style={{ alignItems: 'center' }}>
                <Text variant="price">{hours % 1 ? hours.toFixed(1) : hours}</Text>
                <Text variant="caption" tone="secondary">
                  hours last night
                </Text>
              </View>
              <PressScale
                onPress={() => setHours((h) => Math.min(14, h + 0.5))}
                accessibilityLabel="More"
                style={s.step}
              >
                <Text variant="heading">+</Text>
              </PressScale>
            </View>
            <View style={[s.pills, { justifyContent: 'center', marginTop: 18 }]}>
              {(
                [
                  [1, 'Rough'],
                  [2, 'Okay'],
                  [3, 'Rested'],
                ] as const
              ).map(([q, l]) => (
                <Pill key={q} label={l} on={quality === q} onPress={() => setQuality(q)} />
              ))}
            </View>
            <Button
              label={saved ? 'Saved for today' : 'Save last night'}
              style={{ marginTop: 18 }}
              testID="sleep-save"
              onPress={() =>
                void addSleep({ day: localDay(), at: Date.now(), hours, quality }).then((l) => {
                  setLog(l)
                  setSaved(true)
                  void logActivity('sleep', 'log')
                })
              }
            />
          </Panel>
        </Rise>
        <Rise i={2} style={ui.section}>
          <Text variant="eyebrow" tone="secondary">
            Last 7 nights
          </Text>
          <View style={s.bars}>
            {last7.map((d) => (
              <View key={d.k} style={{ alignItems: 'center', flex: 1 }}>
                <View style={s.barTrack}>
                  {d.e ? (
                    <View
                      style={[
                        s.bar,
                        {
                          height: `${Math.min(100, (d.e.hours / 10) * 100)}%`,
                          backgroundColor:
                            d.e.quality === 3
                              ? C.accent
                              : d.e.quality === 2
                              ? C.accentDeep
                              : C.warm,
                        },
                      ]}
                    />
                  ) : null}
                </View>
                <Text variant="caption" tone="secondary" style={{ marginTop: 6 }}>
                  {d.label}
                </Text>
              </View>
            ))}
          </View>
          {sum ? (
            <Text variant="caption" tone="secondary" style={{ marginTop: 12 }}>
              {sum.nights} {sum.nights === 1 ? 'night' : 'nights'} logged · average {sum.avgHours} h
              · {sum.rested} rested
            </Text>
          ) : (
            <Text variant="caption" tone="secondary" style={{ marginTop: 12 }}>
              Your nights appear here once you log them.
            </Text>
          )}
        </Rise>
      </NextShell>
    )
  }

  const night = new Date().getHours() >= 22 || new Date().getHours() < 5
  return (
    <NextShell title="" testID="sleep-screen">
      <Rise i={1} style={{ marginTop: 4 }}>
        <HeroArt
          art="moon"
          tone="warm"
          kicker="Sleep kit"
          title={night ? 'Still awake? Let’s make this easier.' : 'Better nights start before bed.'}
          sub="For racing minds, late shifts and the 3am wake-up."
        />
      </Rise>
      <Rise i={2} style={{ marginTop: 14 }}>
        <PressScale
          onPress={() => setView('cant')}
          accessibilityLabel="Can't sleep. Breathe and rest now."
          testID="sleep-cant-btn"
          style={s.cant}
        >
          <Glyph art="moon" tone="warm" size={52} />
          <View style={{ flex: 1 }}>
            <Text variant="heading" style={{ fontSize: 20 }}>
              Can’t sleep
            </Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              Dim screen, slow breathing, a calm voice. Tap and rest.
            </Text>
          </View>
        </PressScale>
      </Rise>
      <Rise i={3} style={[ui.section, ui.grid]}>
        <ChoiceCard
          art="focus"
          tone="warm"
          title="Wind-down"
          sub="15 to 60 min, a bell at the end"
          meta={`${windMin} min`}
          onPress={() => setView('wind')}
          testID="sleep-wind-btn"
          style={ui.half}
        />
        <ChoiceCard
          art="moon"
          tone="warm"
          title="After a night shift"
          sub="Your day-sleep plan"
          onPress={() => setView('shift')}
          testID="sleep-shift-btn"
          style={ui.half}
        />
        <ChoiceCard
          art="pulse"
          title="Sleep log"
          sub="One tap each morning"
          meta={log.length ? `${log.length} logged` : undefined}
          onPress={() => setView('log')}
          testID="sleep-log-btn"
          style={ui.half}
        />
        <ChoiceCard
          art="quill"
          title="Close my day"
          sub="Leave work at work"
          onPress={() => navigation.navigate('Bookend', { kind: 'close' })}
          style={ui.half}
        />
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  pacer: { height: 240, alignItems: 'center', justifyContent: 'center' },
  orb: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(233,201,139,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(233,201,139,0.35)',
  },
  tip: { flexDirection: 'row', gap: 10, marginTop: 12, alignItems: 'flex-start' },
  tipText: { flex: 1, fontSize: 14, lineHeight: 20 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: C.warm, marginTop: 7 },
  link: { marginTop: 22, alignSelf: 'center', paddingVertical: 10 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  sep: { borderTopWidth: 1, borderTopColor: C.hairline },
  stepDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.5, borderColor: C.border },
  tl: { flexDirection: 'row', gap: 14 },
  tlRail: { width: 14, alignItems: 'center' },
  tlDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: C.accent, marginTop: 3 },
  tlLine: { flex: 1, width: 1.5, backgroundColor: C.border, marginTop: 4 },
  step: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bars: { flexDirection: 'row', marginTop: 12, height: 130, alignItems: 'flex-end', gap: 8 },
  barTrack: {
    width: '100%',
    height: 110,
    borderRadius: 10,
    backgroundColor: C.chip,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  bar: { width: '100%', borderRadius: 10 },
  cant: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: 24,
    backgroundColor: '#1A2A22',
    borderWidth: 1,
    borderColor: 'rgba(233,201,139,0.28)',
  },
  moonDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.warm,
    shadowColor: C.warm,
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
})
