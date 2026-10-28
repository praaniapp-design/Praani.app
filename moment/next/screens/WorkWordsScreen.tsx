/**
 * Work words kit — say no, soften a harsh email, ask for leave, push back. Runs fully on this phone
 * (templates + rule-based tone rewriting, no AI). Nothing is saved; drafts vanish when you leave.
 */
import React, { useMemo, useState } from 'react'
import { StyleSheet, TextInput, View } from 'react-native'
import { PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { logActivity } from '../../logic/activityStreak'
import { ChoiceCard, HeroArt, Panel, copyText, type Art } from '../components/kit'
import { NextShell, Pill, Rise, ui } from '../components/ui'
import {
  draftWords,
  harshness,
  softenEmail,
  type WordsInput,
  type WordsKind,
} from '../logic/workWords'

const C = Theme.color
type Mode = WordsKind | 'soften'

const MODES: { id: Mode; title: string; sub: string; art: Art }[] = [
  { id: 'no', title: 'Say no', sub: 'Kind, clear, no guilt', art: 'shield' },
  { id: 'soften', title: 'Soften an email', sub: 'Before you hit send', art: 'quill' },
  { id: 'leave', title: 'Ask for leave', sub: 'Short and professional', art: 'moon' },
  { id: 'pushback', title: 'Push back', sub: 'On a deadline or scope', art: 'pulse' },
]

const PROMPT: Record<WordsKind, { what: string; whatPh: string; offer: string; offerPh: string }> =
  {
    no: {
      what: 'What are they asking?',
      whatPh: 'e.g. the weekend client report',
      offer: 'What could you offer instead? (optional)',
      offerPh: 'e.g. review it on Monday',
    },
    leave: {
      what: 'Which dates?',
      whatPh: 'e.g. 14 and 15 November',
      offer: 'Handover plan (optional)',
      offerPh: 'e.g. Priya will cover the client calls',
    },
    pushback: {
      what: 'What is the ask?',
      whatPh: 'e.g. the full launch by Friday',
      offer: 'What can you commit to? (optional)',
      offerPh: 'e.g. move the date to next Wednesday',
    },
  }

function Meter({ label, v }: { label: string; v: number }) {
  return (
    <View style={{ flex: 1 }}>
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
      <View style={s.track}>
        <View
          style={[
            s.fill,
            {
              width: `${Math.max(6, v * 10)}%`,
              backgroundColor: v >= 6 ? C.danger : v >= 3 ? C.warm : C.accent,
            },
          ]}
        />
      </View>
    </View>
  )
}

function Draft({ text, i, onCopied }: { text: string; i: number; onCopied: () => void }) {
  const [done, setDone] = useState(false)
  return (
    <Panel
      style={{ padding: 18 }}
      tone={i === 0 ? 'accent' : undefined}
      testID={`words-draft-${i}`}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="eyebrow" tone={i === 0 ? 'accent' : 'secondary'}>
          {i === 0 ? 'Best fit' : i === 1 ? 'Another way' : 'Shorter'}
        </Text>
        <PressScale
          onPress={() =>
            void copyText(text).then((ok) => {
              setDone(ok)
              if (ok) onCopied()
              setTimeout(() => setDone(false), 1800)
            })
          }
          accessibilityLabel="Copy this draft"
          testID={`words-copy-${i}`}
          style={[s.copy, done && { backgroundColor: C.accent }]}
        >
          <Text
            variant="caption"
            style={{ color: done ? C.onAccent : C.textPrimary, fontFamily: Theme.fonts.textMedium }}
          >
            {done ? 'Copied' : 'Copy'}
          </Text>
        </PressScale>
      </View>
      <Text variant="body" style={{ marginTop: 10 }} selectable>
        {text}
      </Text>
    </Panel>
  )
}

export default function WorkWordsScreen(): React.ReactElement {
  const [mode, setMode] = useState<Mode | null>(null)
  const [to, setTo] = useState<WordsInput['to']>('manager')
  const [tone, setTone] = useState<WordsInput['tone']>('warm')
  const [what, setWhat] = useState('')
  const [offer, setOffer] = useState('')
  const [raw, setRaw] = useState('')
  const drafts = useMemo(
    () =>
      mode && mode !== 'soften' && what.trim() ? draftWords(mode, { to, tone, what, offer }) : [],
    [mode, to, tone, what, offer]
  )
  const soft = useMemo(() => (mode === 'soften' ? softenEmail(raw) : null), [mode, raw])
  const copied = () => void logActivity('words', mode ?? 'words')

  if (!mode) {
    return (
      <NextShell title="" testID="words-screen">
        <Rise i={1} style={{ marginTop: 4 }}>
          <HeroArt
            art="quill"
            kicker="Work words"
            title="The right words, without the knot in your stomach."
            sub="Pick one. Drafts are written on this phone and never saved."
          />
        </Rise>
        <Rise i={2} style={[ui.section, ui.grid]}>
          {MODES.map((m) => (
            <ChoiceCard
              key={m.id}
              art={m.art}
              title={m.title}
              sub={m.sub}
              onPress={() => setMode(m.id)}
              testID={`words-mode-${m.id}`}
              style={ui.half}
            />
          ))}
        </Rise>
      </NextShell>
    )
  }

  const meta = MODES.find((m) => m.id === mode)!
  return (
    <NextShell
      eyebrow="Work words"
      title={meta.title}
      sub={
        mode === 'soften'
          ? 'Paste your draft. We make it kinder, not weaker.'
          : 'Fill one line. Three drafts appear as you type.'
      }
      testID={`words-${mode}`}
    >
      <Rise i={1} style={{ marginTop: 14, flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {MODES.filter((m) => m.id !== mode).map((m) => (
          <Pill key={m.id} label={m.title} onPress={() => setMode(m.id)} />
        ))}
      </Rise>
      {mode === 'soften' ? (
        <>
          <Rise i={2} style={ui.section}>
            <TextInput
              value={raw}
              onChangeText={(t) => setRaw(t.slice(0, 2000))}
              placeholder="e.g. Why haven't you sent the numbers yet?? I need them ASAP!!"
              placeholderTextColor={C.textMuted}
              multiline
              style={[ui.input, { minHeight: 140, textAlignVertical: 'top' }]}
              testID="words-raw"
              accessibilityLabel="Your draft"
            />
          </Rise>
          {soft && soft.text ? (
            <>
              <Rise i={3} style={[ui.section, { flexDirection: 'row', gap: 16 }]}>
                <Meter label="Before" v={harshness(raw)} />
                <Meter label="After" v={harshness(soft.text)} />
              </Rise>
              <Rise i={4} style={{ marginTop: 16 }}>
                <Draft text={soft.text} i={0} onCopied={copied} />
                {soft.notes.length ? (
                  <Text variant="caption" tone="secondary" style={{ marginTop: 10 }}>
                    {soft.notes.join(' · ')}. Read it once before sending.
                  </Text>
                ) : null}
              </Rise>
            </>
          ) : null}
        </>
      ) : (
        <>
          <Rise i={2} style={ui.section}>
            <Text variant="eyebrow" tone="secondary">
              Who is it for
            </Text>
            <View style={s.row}>
              {(['manager', 'peer', 'client'] as const).map((w) => (
                <Pill
                  key={w}
                  label={w[0].toUpperCase() + w.slice(1)}
                  on={to === w}
                  onPress={() => setTo(w)}
                />
              ))}
            </View>
            <Text variant="eyebrow" tone="secondary" style={{ marginTop: 18 }}>
              Tone
            </Text>
            <View style={s.row}>
              <Pill label="Warm" on={tone === 'warm'} onPress={() => setTone('warm')} />
              <Pill
                label="Firm"
                on={tone === 'firm'}
                onPress={() => setTone('firm')}
                testID="words-firm"
              />
            </View>
            <Text variant="eyebrow" tone="secondary" style={{ marginTop: 20 }}>
              {PROMPT[mode].what}
            </Text>
            <TextInput
              value={what}
              onChangeText={(t) => setWhat(t.slice(0, 140))}
              placeholder={PROMPT[mode].whatPh}
              placeholderTextColor={C.textMuted}
              style={[ui.input, { marginTop: 10 }]}
              testID="words-what"
              accessibilityLabel={PROMPT[mode].what}
            />
            <Text variant="eyebrow" tone="secondary" style={{ marginTop: 18 }}>
              {PROMPT[mode].offer}
            </Text>
            <TextInput
              value={offer}
              onChangeText={(t) => setOffer(t.slice(0, 140))}
              placeholder={PROMPT[mode].offerPh}
              placeholderTextColor={C.textMuted}
              style={[ui.input, { marginTop: 10 }]}
              testID="words-offer"
              accessibilityLabel={PROMPT[mode].offer}
            />
          </Rise>
          {drafts.length ? (
            <Rise i={3} style={[ui.section, { gap: 12 }]}>
              {drafts.map((d, i) => (
                <Draft key={i} text={d} i={i} onCopied={copied} />
              ))}
            </Rise>
          ) : null}
        </>
      )}
      <Text variant="caption" tone="secondary" style={{ marginTop: 22, textAlign: 'center' }}>
        Written on this phone. Nothing is sent or saved.
      </Text>
    </NextShell>
  )
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10, alignItems: 'center' },
  div: { width: 1, height: 24, backgroundColor: C.border, marginHorizontal: 4 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.chip, marginTop: 8, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  copy: {
    minHeight: 34,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
  },
})
