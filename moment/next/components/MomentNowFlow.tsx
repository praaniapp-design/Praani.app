/**
 * Moment Button flow — "I need a minute now". Tap 1 opened it; tap 2 picks a feeling (or "Just play");
 * the reset starts at once. Then one "Better?" tap. Works offline once the five tracks are cached
 * (warmMomentTracks), and paces a breathing guide on screen if audio cannot load at all.
 */
import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/night/theme'
import { RESET_BY_ID } from '../../content/resets'
import { recordCompletion, recordOutcome } from '../../state/resetStore'
import { saveOffline } from '../../state/offlineStore'
import { MOMENT_FEELINGS, MOMENT_QUICK_TRACK, MOMENT_TRACK_IDS } from '../content/momentNow'
import { GuidedVoice } from './GuidedVoice'
import { Rise, ui } from './ui'

const C = Theme.color

/** Save the Moment Button tracks for offline use (web). Safe to call often; skips what is cached. */
export function warmMomentTracks(): void {
  MOMENT_TRACK_IDS.forEach((id) => void saveOffline(id).catch(() => false))
}

type Phase =
  | { k: 'pick' }
  | { k: 'play'; id: string; feeling?: string }
  | { k: 'after'; id: string; at: number }

export function MomentNowFlow({
  firstTime,
  onClose,
  onMore,
  onHelp,
}: {
  firstTime?: boolean
  onClose: () => void
  /** After "Better": what comes next (first-time: save your day). */
  onMore?: () => void
  onHelp?: () => void
}) {
  const [phase, setPhase] = useState<Phase>({ k: 'pick' })

  if (phase.k === 'play') {
    return (
      <View style={s.center} testID="moment-now-playing">
        <GuidedVoice
          source={{ kind: 'reset', id: phase.id }}
          onDone={(sec) => {
            const at = new Date()
            void recordCompletion(phase.id, at, { sec, moodBefore: phase.feeling })
            setPhase({ k: 'after', id: phase.id, at: at.getTime() })
          }}
        />
        <PressScale onPress={onClose} accessibilityLabel="Stop and close" style={s.quiet}>
          <Text variant="caption" tone="secondary">
            Stop
          </Text>
        </PressScale>
      </View>
    )
  }

  if (phase.k === 'after') {
    const related = RESET_BY_ID[phase.id]?.related.find((r) => r !== phase.id && RESET_BY_ID[r])
    const rate = (o: 'better' | 'same') => void recordOutcome(phase.id, o)
    return (
      <Rise i={0} style={s.after}>
        <Text variant="eyebrow" tone="accent" testID="moment-now-done">
          {firstTime ? 'You just did your first reset' : 'One minute, done'}
        </Text>
        <Text variant="title" style={{ marginTop: 10 }}>
          Feeling a little better?
        </Text>
        <View style={{ marginTop: 22, gap: 12 }}>
          <Button
            label="Yes, better"
            onPress={() => {
              rate('better')
              ;(onMore ?? onClose)()
            }}
            testID="moment-now-better"
          />
          <Button
            label={related ? 'Not yet, one more' : 'Not yet'}
            kind="secondary"
            onPress={() => {
              rate('same')
              if (related) {
                setPhase({ k: 'play', id: related })
              } else {
                onClose()
              }
            }}
          />
        </View>
        {onHelp ? (
          <PressScale
            onPress={onHelp}
            accessibilityLabel="Need more than a minute? Get real help"
            style={s.help}
          >
            <Text variant="caption" tone="secondary">
              Need more than a minute? Talk to a real person, free →
            </Text>
          </PressScale>
        ) : null}
      </Rise>
    )
  }

  return (
    <View testID="moment-now-pick">
      <Rise i={0}>
        <Text variant="eyebrow" tone="accent">
          {firstTime ? 'Try it now · no sign-up' : 'I need a minute'}
        </Text>
        <Text variant="display" style={{ marginTop: 10 }}>
          {firstTime ? 'How’s work right now?' : 'What’s loudest right now?'}
        </Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
          Tap one. A calm voice starts straight away. About a minute.
        </Text>
      </Rise>
      <Rise i={1} style={{ marginTop: 22 }}>
        <View style={ui.grid}>
          {MOMENT_FEELINGS.map((f) => (
            <View key={f.id} style={ui.half}>
              <PressScale
                onPress={() => setPhase({ k: 'play', id: f.trackId, feeling: f.id })}
                accessibilityLabel={`${f.label}. ${f.hint}. Plays a ${Math.round(
                  RESET_BY_ID[f.trackId]?.duration_sec ?? 60
                )} second reset`}
                style={s.feel}
                testID={`moment-feel-${f.id}`}
              >
                <View style={[s.dot, { backgroundColor: DOT[f.id] }]} />
                <Text variant="heading" style={{ marginTop: 14 }}>
                  {f.label}
                </Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                  {f.hint}
                </Text>
              </PressScale>
            </View>
          ))}
        </View>
      </Rise>
      <Rise i={2} style={{ marginTop: 16 }}>
        <Button
          label="Just play something calm"
          play
          meta={`${Math.round(RESET_BY_ID[MOMENT_QUICK_TRACK]?.duration_sec ?? 60)}s`}
          onPress={() => setPhase({ k: 'play', id: MOMENT_QUICK_TRACK })}
          testID="moment-now-quick"
        />
      </Rise>
    </View>
  )
}

const DOT: Record<string, string> = {
  overwhelmed: C.warm,
  anxious: C.accent,
  upset: C.danger,
  drained: C.textSecondary,
}

const s = StyleSheet.create({
  center: { alignItems: 'center', paddingTop: 12 },
  quiet: { marginTop: 14, minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 },
  after: { paddingTop: 24 },
  help: { marginTop: 22, minHeight: 44, justifyContent: 'center' },
  feel: {
    minHeight: 124,
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.hairline,
    backgroundColor: C.surface,
    justifyContent: 'flex-end',
  },
  dot: { width: 10, height: 10, borderRadius: 5, opacity: 0.9 },
})
