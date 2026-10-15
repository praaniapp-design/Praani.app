import React, { useMemo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import BreatheTheme from '../../constants/BreatheTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import type { BreathingStepId } from '../../data/breathingTechniques'

type PhaseSegment = {
  id: BreathingStepId
  label: string
  durationMs: number
}

const DEFAULT_LABELS = ['Inhale', 'Hold', 'Exhale', 'Hold'] as const
const SLOT_IDS: BreathingStepId[] = ['inhale', 'hold', 'exhale', 'hold']

function buildSegments(
  steps: [number, number, number, number],
  stepLabels?: [string, string, string, string]
): PhaseSegment[] {
  const labels = stepLabels ?? [...DEFAULT_LABELS]
  return SLOT_IDS.map((id, i) => ({
    id,
    label: labels[i] || DEFAULT_LABELS[i],
    durationMs: steps[i],
  })).filter((s) => s.durationMs > 0)
}

function phaseColor(id: BreathingStepId): string {
  if (id === 'inhale') {
    return BreatheTheme.phase.inhale
  }
  if (id === 'exhale') {
    return BreatheTheme.phase.exhale
  }
  return BreatheTheme.phase.hold
}

type Props = {
  steps: [number, number, number, number]
  stepLabels?: [string, string, string, string]
}

export const BreathePhasePreview: React.FC<Props> = ({ steps, stepLabels }) => {
  const segments = useMemo(() => buildSegments(steps, stepLabels), [steps, stepLabels])
  const totalMs = useMemo(() => segments.reduce((sum, s) => sum + s.durationMs, 0), [segments])

  if (segments.length === 0 || totalMs <= 0) {
    return null
  }

  return (
    <View style={styles.wrap} accessibilityLabel="Breath rhythm preview">
      <View style={styles.bar}>
        {segments.map((seg, i) => {
          const flex = seg.durationMs / totalMs
          return (
            <View
              key={`${seg.id}-${i}`}
              style={[styles.segment, { flex, backgroundColor: phaseColor(seg.id) }]}
            >
              <Text style={styles.segLabel} numberOfLines={1}>
                {seg.label}
              </Text>
            </View>
          )
        })}
      </View>
      <View style={styles.labelsRow}>
        {segments.map((seg, i) => {
          const seconds = Math.round(seg.durationMs / 100) / 10
          return (
            <View key={`meta-${i}`} style={[styles.labelCol, { flex: seg.durationMs / totalMs }]}>
              <Text style={styles.durationText}>{seconds}s</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 16, gap: 6 },
  bar: {
    flexDirection: 'row',
    height: 40,
    borderRadius: BreatheTheme.radius.sm,
    overflow: 'hidden',
    gap: 2,
  },
  segment: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    minWidth: 28,
  },
  segLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    color: '#EEF3EE',
    textAlign: 'center',
  },
  labelsRow: { flexDirection: 'row' },
  labelCol: { alignItems: 'center' },
  durationText: {
    fontFamily: HomeFonts.medium,
    fontSize: 11,
    color: BreatheTheme.textMuted,
  },
})
