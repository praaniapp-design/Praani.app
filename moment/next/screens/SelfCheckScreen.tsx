/**
 * WHO-5 and PHQ-4 self-checks. Honest score, plain meaning, never a diagnosis. Low wellbeing or
 * high strain always shows the one-tap Tele-MANAS card. Only the score is saved, on this phone.
 */
import React, { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { HeroArt, Panel } from '../components/kit'
import { TeleManasCard } from '../components/Safety'
import { NextShell, Rise, ui } from '../components/ui'
import {
  PHQ4_ITEMS,
  PHQ4_OPTIONS,
  WHO5_ITEMS,
  WHO5_OPTIONS,
  scorePhq4,
  scoreWho5,
  type SavedSelfCheck,
  type SelfCheckResult,
} from '../logic/selfCheck'
import { addSelfCheck, loadSelfChecks } from '../state/nextStore'

const C = Theme.color
type Kind = 'who5' | 'phq4'

const META: Record<
  Kind,
  { name: string; q: string; time: string; items: readonly string[]; opts: readonly string[] }
> = {
  who5: {
    name: 'WHO-5 Wellbeing',
    q: 'Over the last two weeks…',
    time: '5 questions · 1 minute',
    items: WHO5_ITEMS,
    opts: WHO5_OPTIONS,
  },
  phq4: {
    name: 'PHQ-4 Worry and mood',
    q: 'Over the last two weeks, how often have you been bothered by…',
    time: '4 questions · 1 minute',
    items: PHQ4_ITEMS,
    opts: PHQ4_OPTIONS,
  },
}

function Meter({ r }: { r: SelfCheckResult }) {
  // For WHO-5 higher is better; for PHQ-4 lower is better. Fill shows "wellbeing" either way.
  const pct = r.kind === 'who5' ? r.score / 100 : 1 - r.score / 12
  const col = r.band === 'good' ? C.accent : r.band === 'mid' ? C.warm : C.danger
  return (
    <View accessibilityLabel={`Score ${r.score} out of ${r.max}`}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
        <Text variant="price" style={{ fontSize: 54, lineHeight: 58 }}>
          {r.score}
        </Text>
        <Text variant="body" tone="secondary" style={{ marginBottom: 10 }}>
          / {r.max}
        </Text>
      </View>
      <View style={s.track}>
        <View style={[s.fill, { width: `${Math.max(4, pct * 100)}%`, backgroundColor: col }]} />
      </View>
      <Text variant="caption" tone="secondary" style={{ marginTop: 8 }}>
        {r.kind === 'who5'
          ? 'Higher is better. Under 52 means lower than usual wellbeing.'
          : 'Lower is better. 6 or more means a lot of strain.'}
      </Text>
    </View>
  )
}

export default function SelfCheckScreen(): React.ReactElement {
  const [kind, setKind] = useState<Kind | null>(null)
  const [ans, setAns] = useState<(number | null)[]>([])
  const [res, setRes] = useState<SelfCheckResult | null>(null)
  const [past, setPast] = useState<SavedSelfCheck[]>([])

  useEffect(() => {
    void loadSelfChecks().then(setPast)
  }, [res])

  const start = (k: Kind) => {
    setKind(k)
    setAns(META[k].items.map(() => null))
    setRes(null)
  }

  if (kind && res) {
    return (
      <NextShell
        eyebrow={META[kind].name}
        title={res.title}
        sub={res.body}
        back="Back"
        testID={`selfcheck-result-${res.band}`}
      >
        <Rise i={1} style={ui.section}>
          <Panel tone={res.band === 'good' ? 'accent' : 'warm'}>
            <Meter r={res} />
          </Panel>
        </Rise>
        {res.seekHelp ? (
          <Rise i={2} style={ui.section}>
            <TeleManasCard lead="Please talk to someone about this." testID="selfcheck-help" />
            <Text variant="caption" tone="secondary" style={{ marginTop: 12 }}>
              A family doctor is also a good first step. Take this score with you if it helps.
            </Text>
          </Rise>
        ) : null}
        <Rise i={3} style={[ui.section, { gap: 10 }]}>
          <Button
            label={kind === 'who5' ? 'Also take PHQ-4' : 'Also take WHO-5'}
            kind="secondary"
            onPress={() => start(kind === 'who5' ? 'phq4' : 'who5')}
          />
          <Button label="Done" kind="quiet" onPress={() => setKind(null)} />
        </Rise>
        <Text variant="caption" tone="secondary" style={{ marginTop: 18, textAlign: 'center' }}>
          Only the score is saved, on this phone.
        </Text>
      </NextShell>
    )
  }

  if (kind) {
    const m = META[kind]
    const done = ans.every((a) => a !== null)
    return (
      <NextShell
        eyebrow={m.name}
        title={m.q}
        sub="Pick what fits best. There are no right answers."
        back="Back"
        testID={`selfcheck-${kind}`}
      >
        {m.items.map((q, qi) => (
          <Rise key={q} i={Math.min(qi + 1, 6)} style={{ marginTop: qi ? 14 : 22 }}>
            <Panel style={{ padding: 16 }}>
              <Text variant="caption" tone="accent">{`${qi + 1} of ${m.items.length}`}</Text>
              <Text variant="body" style={{ marginTop: 6, fontFamily: Theme.fonts.textSemiBold }}>
                {q}
              </Text>
              <View style={s.opts} accessibilityRole="radiogroup">
                {m.opts.map((o, oi) => {
                  const on = ans[qi] === oi
                  return (
                    <PressScale
                      key={o}
                      onPress={() => setAns((a) => a.map((v, i) => (i === qi ? oi : v)))}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: on }}
                      aria-checked={on}
                      accessibilityLabel={o}
                      testID={`sc-${qi}-${oi}`}
                      style={[s.opt, on && s.optOn]}
                    >
                      <View style={[s.radio, on && s.radioOn]} />
                      <Text
                        variant="caption"
                        style={{ color: on ? C.textPrimary : C.textSecondary, flex: 1 }}
                      >
                        {o}
                      </Text>
                    </PressScale>
                  )
                })}
              </View>
            </Panel>
          </Rise>
        ))}
        <View style={ui.section}>
          <Button
            label={
              done
                ? 'See my score'
                : `Answer all (${ans.filter((a) => a !== null).length} of ${m.items.length})`
            }
            kind={done ? 'primary' : 'secondary'}
            testID="selfcheck-see"
            onPress={() => {
              if (!done) {
                return
              }
              const r = kind === 'who5' ? scoreWho5(ans as number[]) : scorePhq4(ans as number[])
              void addSelfCheck({ kind, at: Date.now(), score: r.score, band: r.band })
              setRes(r)
            }}
          />
        </View>
      </NextShell>
    )
  }

  const last = (k: Kind) => [...past].reverse().find((p) => p.kind === k)
  return (
    <NextShell title="" back="Back" testID="selfcheck-screen">
      <Rise i={1} style={{ marginTop: 4 }}>
        <HeroArt
          art="pulse"
          kicker="Self-checks · free, validated"
          title="A clear look at how you are doing."
          sub="Two short, widely used questionnaires. You get an honest score and what it means. Never a label."
        />
      </Rise>
      {(['who5', 'phq4'] as Kind[]).map((k, i) => {
        const l = last(k)
        return (
          <Rise key={k} i={2 + i} style={{ marginTop: i ? 14 : 28 }}>
            <PressScale
              onPress={() => start(k)}
              accessibilityLabel={`Start ${META[k].name}`}
              testID={`start-${k}`}
              style={s.card}
            >
              <View
                style={[
                  s.orb,
                  { backgroundColor: k === 'who5' ? C.accentSoft : 'rgba(168,112,28,0.14)' },
                ]}
              >
                <Text
                  variant="heading"
                  tone={k === 'who5' ? 'accent' : 'warm'}
                  style={{ fontSize: 18 }}
                >
                  {k === 'who5' ? '5' : '4'}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="heading" style={{ fontSize: 19 }}>
                  {META[k].name}
                </Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
                  {META[k].time}
                  {l
                    ? ` · last ${l.score}/${k === 'who5' ? 100 : 12} on ${new Date(
                        l.at
                      ).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                    : ''}
                </Text>
              </View>
              <Text variant="heading" tone="accent">
                →
              </Text>
            </PressScale>
          </Rise>
        )
      })}
      <Rise i={4} style={ui.section}>
        <Text variant="caption" tone="secondary">
          WHO-5 is from the World Health Organization. PHQ-4 is a free, public-domain screen. Both
          look at the last two weeks. Re-take every two weeks to see your trend.
        </Text>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    borderRadius: 22,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.hairline,
  },
  orb: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },
  opts: { marginTop: 12, gap: 8 },
  opt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
  },
  optOn: { borderColor: C.accent, backgroundColor: C.elevated },
  radio: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: C.textSecondary },
  radioOn: { borderColor: C.accent, backgroundColor: C.accent },
  track: {
    height: 10,
    borderRadius: 5,
    backgroundColor: C.chip,
    marginTop: 10,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 5 },
})
