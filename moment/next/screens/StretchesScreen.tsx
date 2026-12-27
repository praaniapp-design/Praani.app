/**
 * Desk stretches with painted pictures, plus silent eye and posture breaks. No voice and no music:
 * a quiet ring counts down. Timers stop when you leave the screen.
 */
import { useFocusEffect } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Image, ScrollView, StyleSheet, View } from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import { Button, Night, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { STRETCHES, STRETCH_TOTAL_SEC } from '../content/stretches'
import { BREAKS, progress, startTimer, tick, type TimerState } from '../logic/breakTimer'
import { NextShell, Rise, ui } from '../components/ui'
import { logDesk } from '../state/nextStore'

const C = Theme.color

function useCountdown() {
  const [t, setT] = useState<TimerState | null>(null)
  const id = useRef<ReturnType<typeof setInterval> | null>(null)
  const stop = useCallback(() => {
    if (id.current) {
      clearInterval(id.current)
    }
    id.current = null
  }, [])
  const start = useCallback(
    (sec: number) => {
      stop()
      setT(startTimer(sec))
      id.current = setInterval(() => setT((p) => (p ? tick(p) : p)), 1000)
    },
    [stop]
  )
  useEffect(() => {
    if (t && !t.running) {
      stop()
    }
  }, [t, stop])
  useFocusEffect(useCallback(() => () => stop(), [stop]))
  useEffect(() => stop, [stop])
  return { t, start, stop, clear: () => (stop(), setT(null)) }
}

function RingTimer({ t, size = 132 }: { t: TimerState; size?: number }) {
  const r = size / 2 - 7
  const circ = 2 * Math.PI * r
  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessibilityLabel={`${t.left} seconds left`}
      accessibilityLiveRegion="polite"
    >
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="rgba(16,48,36,0.12)"
          strokeWidth={5}
          fill="#FFFFFF"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={C.accent}
          strokeWidth={5}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - progress(t))}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text variant="price" style={{ fontSize: 40, lineHeight: 44 }}>
        {t.left}
      </Text>
      <Text variant="caption" tone="secondary">
        {t.running ? 'seconds' : 'done'}
      </Text>
    </View>
  )
}

export default function StretchesScreen(): React.ReactElement {
  const [idx, setIdx] = useState<number | null>(null)
  const [brk, setBrk] = useState<(typeof BREAKS)[number] | null>(null)
  const cd = useCountdown()

  const open = (i: number) => {
    setIdx(i)
    cd.start(STRETCHES[i].hold)
  }

  if (brk) {
    return (
      <NextShell eyebrow={brk.rule} title={brk.title} back="Stretches" testID={`break-${brk.id}`}>
        <Rise i={1} style={[ui.section, { alignItems: 'center' }]}>
          <View style={s.breakGlow}>{cd.t ? <RingTimer t={cd.t} size={180} /> : null}</View>
        </Rise>
        <Rise i={2} style={ui.section}>
          {brk.steps.map((x, i) => (
            <View key={x} style={s.step}>
              <Text variant="caption" tone="accent" style={s.stepN}>
                {i + 1}
              </Text>
              <Text variant="body" style={{ flex: 1 }}>
                {x}
              </Text>
            </View>
          ))}
        </Rise>
        <Rise i={3} style={[ui.section, { gap: 10 }]}>
          {cd.t && !cd.t.running ? (
            <Button label="Again" kind="secondary" onPress={() => cd.start(brk.sec)} />
          ) : null}
          <Button
            label="Done"
            kind="quiet"
            onPress={() => (void logDesk(brk.id), cd.clear(), setBrk(null))}
          />
        </Rise>
      </NextShell>
    )
  }

  if (idx !== null) {
    const x = STRETCHES[idx]
    const last = idx === STRETCHES.length - 1
    return (
      <NextShell
        eyebrow={`${x.area} · ${idx + 1} of ${STRETCHES.length}`}
        title={x.title}
        back="Stretches"
        testID={`stretch-${x.id}`}
      >
        <Rise i={1} style={{ marginTop: 18 }}>
          <View style={s.bigArt}>
            <Image source={x.image} style={s.fill} resizeMode="cover" accessibilityLabel={x.alt} />
            <LinearGradient
              colors={['rgba(11,20,17,0)', 'rgba(11,20,17,0.85)']}
              style={s.artFade}
            />
            <View style={s.ringPos}>{cd.t ? <RingTimer t={cd.t} size={104} /> : null}</View>
          </View>
        </Rise>
        <Rise i={2} style={ui.section}>
          {x.steps.map((st, i) => (
            <View key={st} style={s.step}>
              <Text variant="caption" tone="accent" style={s.stepN}>
                {i + 1}
              </Text>
              <Text variant="body" style={{ flex: 1 }}>
                {st}
              </Text>
            </View>
          ))}
          <Text variant="caption" tone="warm" style={{ marginTop: 10 }}>
            {x.caution}
          </Text>
        </Rise>
        <Rise i={3} style={[ui.section, { gap: 10 }]}>
          <Button
            label={last ? 'Finish' : `Next: ${STRETCHES[idx + 1].title}`}
            testID="stretch-next"
            onPress={() => {
              void logDesk(`stretch-${x.id}`)
              if (last) {
                cd.clear()
                setIdx(null)
              } else {
                open(idx + 1)
              }
            }}
          />
          <Button
            label="Back to all stretches"
            kind="quiet"
            onPress={() => (cd.clear(), setIdx(null))}
          />
        </Rise>
      </NextShell>
    )
  }

  return (
    <NextShell
      eyebrow="Desk stretches"
      title="Undo the desk, in three minutes."
      sub="Six painted moves for neck, shoulders, back and wrists. No voice, no music. Just hold and breathe."
      testID="stretches-screen"
    >
      <Rise i={1} style={{ marginTop: 22, marginHorizontal: -4 }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 12, paddingHorizontal: 4 }}
        >
          {STRETCHES.map((x, i) => (
            <PressScale
              key={x.id}
              onPress={() => open(i)}
              accessibilityLabel={`${x.title}, ${x.area}, ${x.hold} seconds`}
              testID={`stretch-card-${x.id}`}
              style={s.card}
            >
              <Image source={x.image} style={s.fill} resizeMode="cover" accessible={false} />
              <LinearGradient
                colors={['rgba(11,20,17,0)', 'rgba(11,20,17,0.8)', 'rgba(11,20,17,0.95)']}
                style={s.cardFade}
              />
              <Night>
                <View style={s.cardText}>
                  <Text variant="eyebrow" tone="accent">
                    {x.area}
                  </Text>
                  <Text variant="heading" style={{ fontSize: 18, lineHeight: 23, marginTop: 4 }}>
                    {x.title}
                  </Text>
                  <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                    {x.hold} seconds
                  </Text>
                </View>
              </Night>
            </PressScale>
          ))}
        </ScrollView>
      </Rise>
      <Rise i={2} style={ui.section}>
        <Button
          label={`Do all six · ${Math.round(STRETCH_TOTAL_SEC / 60)} min`}
          play
          onPress={() => open(0)}
          testID="stretch-all"
        />
      </Rise>
      <Rise i={3} style={ui.section}>
        <Text variant="eyebrow" tone="secondary">
          Quick breaks
        </Text>
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
          {BREAKS.map((b) => (
            <PressScale
              key={b.id}
              onPress={() => (setBrk(b), cd.start(b.sec))}
              accessibilityLabel={`${b.title}, ${b.sec} seconds`}
              testID={`break-start-${b.id}`}
              style={s.breakCard}
            >
              <LinearGradient
                colors={b.id === 'eyes' ? ['#E3EFE6', '#FFFFFF'] : ['#FBF1DE', '#FFFFFF']}
                style={StyleSheet.absoluteFill}
              />
              <View style={[s.breakDot, { borderColor: b.id === 'eyes' ? C.accent : C.warm }]}>
                <Text
                  variant="caption"
                  style={{
                    color: b.id === 'eyes' ? C.accent : C.warm,
                    fontFamily: Theme.fonts.textSemiBold,
                  }}
                >
                  {b.sec}s
                </Text>
              </View>
              <Text variant="heading" style={{ fontSize: 17, marginTop: 14 }}>
                {b.title}
              </Text>
              <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                {b.rule}
              </Text>
            </PressScale>
          ))}
        </View>
        <Text variant="caption" tone="secondary" style={{ marginTop: 14 }}>
          Want a nudge every hour, even when Praani is closed? Turn on desk breaks in Reminders.
        </Text>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  card: {
    width: 188,
    height: 268,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.hairline,
    backgroundColor: C.surface,
  },
  cardFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '46%' },
  cardText: { position: 'absolute', left: 14, right: 14, bottom: 14 },
  bigArt: {
    width: '100%',
    aspectRatio: 3 / 4,
    maxHeight: 520,
    alignSelf: 'center',
    borderRadius: 26,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.hairline,
    backgroundColor: C.surface,
  },
  artFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '22%' },
  ringPos: { position: 'absolute', right: 14, top: 14 },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 8 },
  stepN: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: C.accentSoft,
    textAlign: 'center',
    lineHeight: 24,
    overflow: 'hidden',
  },
  breakCard: {
    flex: 1,
    padding: 18,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: C.hairline,
    minHeight: 150,
  },
  breakDot: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  breakGlow: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(27,107,77,0.042)',
    borderWidth: 1,
    borderColor: 'rgba(27,107,77,0.13)',
  },
})
