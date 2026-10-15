import React from 'react'
import { StyleSheet, View } from 'react-native'
import Theme from '../../constants/theme'
import { Text } from '../ds'
import { PoseIllustration } from './PoseIllustration'
import type { VoiceStep } from '../../data/yoga/voice/voiceSessions'

const C = Theme.color
const SIDE: Record<string, string> = { left: 'LEFT SIDE', right: 'RIGHT SIDE', both: 'BOTH SIDES' }

/**
 * The picture for a step. A pose with real art shows that art. A movement with no suitable art shows a
 * clean theme-A typographic card instead of a wrong image (art gaps are logged in docs/YOGA-EXPERIENCE-PLAN).
 */
export function VoiceStepArt({ step, size, place }: { step: VoiceStep; size: number; place?: string }) {
  if (step.art) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <PoseIllustration
          poseSlug={step.art}
          englishName={step.name}
          style={{ width: size * 0.9, height: size * 0.9 }}
          resizeMode="contain"
          contentPosition="center"
        />
        {SIDE[step.side] ? (
          <View style={s.sideTag}>
            <Text variant="eyebrow" tone="accent">
              {SIDE[step.side]}
            </Text>
          </View>
        ) : null}
      </View>
    )
  }
  return (
    <View style={[s.card, { width: size, height: size, borderRadius: size / 2 }]} testID="voice-typo-card">
      <Text variant="eyebrow" tone="secondary" style={s.eyebrow}>
        {(SIDE[step.side] ?? place ?? 'MOVE').toUpperCase()}
      </Text>
      <Text variant="title" style={s.name} numberOfLines={3} adjustsFontSizeToFit>
        {step.name}
      </Text>
      <View style={s.rule} />
    </View>
  )
}

const s = StyleSheet.create({
  card: { alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface, borderWidth: 1, borderColor: C.hairline, paddingHorizontal: 36 },
  eyebrow: { textAlign: 'center' },
  name: { textAlign: 'center', marginTop: 10 },
  rule: { width: 28, height: 2, borderRadius: 1, backgroundColor: C.accent, opacity: 0.7, marginTop: 16 },
  sideTag: { position: 'absolute', bottom: 0, alignSelf: 'center', paddingHorizontal: 12, paddingVertical: 4, borderRadius: Theme.radius.pill, backgroundColor: C.accentSoft },
})
