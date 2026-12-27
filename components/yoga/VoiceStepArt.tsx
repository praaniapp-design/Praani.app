import React from 'react'
import { Image, StyleSheet, View } from 'react-native'
import Theme from '../../constants/night/theme'
import { Text } from '../ds'
import { PoseIllustration } from './PoseIllustration'
import { STRETCH_STILLS } from '../../data/yoga/voice/stretchStills'
import type { VoiceStep } from '../../data/yoga/voice/voiceSessions'

const C = Theme.color
const SIDE: Record<string, string> = { left: 'LEFT SIDE', right: 'RIGHT SIDE', both: 'BOTH SIDES' }

/**
 * The picture for a step.
 * `stage` sits inside the player ring: text and pose art share one circle, and the pose fills it.
 * `card` is the smaller overview disc.
 */
export function VoiceStepArt({
  step,
  size,
  place,
  variant = 'card',
}: {
  step: VoiceStep
  size: number
  place?: string
  variant?: 'card' | 'stage'
}) {
  const side = SIDE[step.side]
  const still = step.stretchStill ? STRETCH_STILLS[step.stretchStill] : undefined
  if (still) {
    return (
      <View
        style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
        testID="voice-stretch-still"
      >
        <Image
          source={still}
          accessibilityIgnoresInvertColors
          style={{
            width: size,
            height: size,
            transform: step.stretchFlip ? [{ scaleX: -1 }] : undefined,
          }}
          resizeMode="cover"
        />
      </View>
    )
  }
  if (variant === 'stage') {
    return (
      <View
        style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
        testID="voice-step-art"
      >
        {step.art ? (
          <PoseIllustration
            poseSlug={step.art}
            englishName={step.name}
            style={{ width: size * 1.18, height: size * 1.18 }}
            resizeMode="contain"
            contentPosition="center"
          />
        ) : (
          <View style={s.stageCopy}>
            {side ? (
              <Text variant="eyebrow" tone="accent" style={s.eyebrow}>
                {side}
              </Text>
            ) : null}
            <Text variant="title" style={s.name} numberOfLines={3} adjustsFontSizeToFit>
              {step.name}
            </Text>
          </View>
        )}
        {step.art && side ? (
          <View style={s.sideTag}>
            <Text variant="eyebrow" tone="accent">
              {side}
            </Text>
          </View>
        ) : null}
      </View>
    )
  }
  if (step.art) {
    return (
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <PoseIllustration
          poseSlug={step.art}
          englishName={step.name}
          style={{ width: size * 0.92, height: size * 0.92 }}
          resizeMode="contain"
          contentPosition="center"
        />
      </View>
    )
  }
  return (
    <View
      style={[s.card, { width: size, height: size, borderRadius: size / 2 }]}
      testID="voice-typo-card"
    >
      <Text variant="eyebrow" tone="secondary" style={s.eyebrow}>
        {(side ?? place ?? 'Move').toUpperCase()}
      </Text>
      <Text variant="title" style={s.name} numberOfLines={3} adjustsFontSizeToFit>
        {step.name}
      </Text>
      <View style={s.rule} />
    </View>
  )
}

const s = StyleSheet.create({
  card: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.hairline,
    paddingHorizontal: 36,
  },
  stageCopy: { paddingHorizontal: 28, alignItems: 'center' },
  eyebrow: { textAlign: 'center' },
  name: { textAlign: 'center', marginTop: 8 },
  rule: {
    width: 28,
    height: 2,
    borderRadius: 1,
    backgroundColor: C.accent,
    opacity: 0.7,
    marginTop: 16,
  },
  sideTag: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Theme.radius.pill,
    backgroundColor: C.accentSoft,
  },
})
