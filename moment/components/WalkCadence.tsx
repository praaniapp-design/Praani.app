import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const CREAM = '#FFF8EF';

type Props = {
  active: boolean;
  /** 0–1 session progress for phase label */
  progress: number;
};

/** Timer-led walk phases — web-honest; no GPS / step claims. */
const PHASES = [
  { until: 0.1, label: 'Stand' },
  { until: 0.45, label: 'Easy pace' },
  { until: 0.7, label: 'Halfway' },
  { until: 1.01, label: 'Arrive' },
];

export function WalkCadence({ active, progress }: Props) {
  const phase = PHASES.find((p) => progress < p.until)?.label ?? 'Arrive';

  return (
    <View
      style={styles.wrap}
      accessibilityLabel={`Walk phase ${phase}. Easy pace, follow the voice. Timer holds the shape.`}
    >
      <View style={styles.phaseRow}>
        {PHASES.map((p) => {
          const onPhase = p.label === phase;
          return (
            <Text
              key={p.label}
              style={[
                styles.phase,
                onPhase ? styles.phaseOn : styles.phaseOff,
                {
                  opacity: active && onPhase ? 0.95 : active ? 0.28 : 0.22,
                },
              ]}
            >
              {p.label}
            </Text>
          );
        })}
      </View>
      <Text style={styles.hint}>Easy pace · follow the voice · timer holds the shape</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: 18, gap: 10, width: '100%' },
  phaseRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  phase: {
    color: CREAM,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  phaseOn: {
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: 'none',
  },
  phaseOff: {
    fontFamily: 'Inter_500Medium',
    fontSize: 11,
    letterSpacing: 1.3,
  },
  hint: {
    color: CREAM,
    opacity: 0.48,
    fontFamily: 'Inter_400Regular',
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 0.12,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
