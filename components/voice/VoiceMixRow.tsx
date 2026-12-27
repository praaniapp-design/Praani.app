import React from 'react'
import { StyleSheet, View } from 'react-native'
import Theme from '../../constants/theme'
import { PressScale, Text } from '../ds'
import type { VoiceMix } from '../../services/voice/voiceMix'

const C = Theme.color

/** Voice · Chime: quiet toggles (Music under voice was removed; it masked the voice). Used by the yoga player and Breathe. */
export function VoiceMixRow({
  mix,
  onChange,
  show = ['voice', 'chime', 'music'],
  compact,
}: {
  mix: VoiceMix
  onChange: (patch: Partial<VoiceMix>) => void
  show?: ('voice' | 'chime' | 'music')[]
  compact?: boolean
}) {
  const label = { voice: 'Voice', chime: 'Chime', music: 'Music' } as const
  return (
    <View style={s.row} accessibilityRole="toolbar">
      {show
        .filter((k) => k !== 'music')
        .map((k) => {
          const on = mix[k]
          return (
            <PressScale
              key={k}
              onPress={() => onChange({ [k]: !on })}
              accessibilityLabel={`${label[k]} ${on ? 'on' : 'off'}. Tap to turn ${
                on ? 'off' : 'on'
              }`}
              accessibilityState={{ selected: on }}
              aria-pressed={on}
              testID={`mix-${k}`}
              containerStyle={{ flex: compact ? undefined : 1 }}
              style={[s.chip, compact && s.compact, on ? s.on : s.off]}
            >
              <View style={[s.dot, on ? s.dotOn : s.dotOff]} />
              <Text variant="caption" tone={on ? 'accent' : 'secondary'}>
                {label[k]}
              </Text>
            </PressScale>
          )
        })}
    </View>
  )
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: Theme.radius.pill,
    paddingHorizontal: 14,
    borderWidth: 1,
    minHeight: 44,
  },
  compact: { paddingHorizontal: 12 },
  on: { backgroundColor: C.accentSoft, borderColor: 'rgba(27,107,77,0.24)' },
  off: { backgroundColor: C.chip, borderColor: C.hairline },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotOn: { backgroundColor: C.accent },
  dotOff: { backgroundColor: C.textMuted, opacity: 0.5 },
})
