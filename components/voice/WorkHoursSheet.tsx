import React from 'react'
import { StyleSheet, View } from 'react-native'
import Theme from '../../constants/theme'
import { Button, PressScale, Sheet, Text } from '../ds'
import type { WorkHours } from '../../data/yoga/voice/moveForNow'
import { fmtMin } from '../../services/voice/workHours'

const C = Theme.color

function Stepper({
  label,
  value,
  onChange,
}: {
  label: string
  value: number
  onChange: (v: number) => void
}) {
  return (
    <View style={s.stepRow}>
      <Text variant="body">{label}</Text>
      <View style={s.stepper}>
        <PressScale
          onPress={() => onChange(value - 30)}
          accessibilityLabel={`${label} 30 minutes earlier`}
          style={s.stepBtn}
        >
          <Text variant="heading">−</Text>
        </PressScale>
        <Text variant="body" style={s.stepVal}>
          {fmtMin(value)}
        </Text>
        <PressScale
          onPress={() => onChange(value + 30)}
          accessibilityLabel={`${label} 30 minutes later`}
          style={s.stepBtn}
        >
          <Text variant="heading">+</Text>
        </PressScale>
      </View>
    </View>
  )
}

/** Adjust desk time: desk sessions inside it, full sessions outside it. */
export function WorkHoursSheet({
  visible,
  onClose,
  wh,
  onChange,
}: {
  visible: boolean
  onClose: () => void
  wh: WorkHours
  onChange: (w: WorkHours) => void
}) {
  const weekdays = wh.days.length === 5
  const clampStart = (v: number) => Math.min(Math.max(v, 4 * 60), wh.endMin - 120)
  const clampEnd = (v: number) => Math.max(Math.min(v, 22 * 60), wh.startMin + 120)
  return (
    <Sheet visible={visible} onClose={onClose}>
      <Text variant="title">Your desk time</Text>
      <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
        Short desk moves appear inside these hours. Fuller sessions appear outside them.
      </Text>
      <View style={{ marginTop: 20 }}>
        <Stepper
          label="Start"
          value={wh.startMin}
          onChange={(v) => onChange({ ...wh, startMin: clampStart(v) })}
        />
        <Stepper
          label="Finish"
          value={wh.endMin}
          onChange={(v) => onChange({ ...wh, endMin: clampEnd(v) })}
        />
      </View>
      <View style={s.days}>
        {[
          { id: 'wk', label: 'Mon–Fri', on: weekdays, days: [1, 2, 3, 4, 5] },
          { id: 'all', label: 'Every day', on: !weekdays, days: [0, 1, 2, 3, 4, 5, 6] },
        ].map((d) => (
          <PressScale
            key={d.id}
            onPress={() => onChange({ ...wh, days: d.days })}
            accessibilityLabel={d.label}
            accessibilityState={{ selected: d.on }}
            aria-pressed={d.on}
            containerStyle={{ flex: 1 }}
            style={[s.dayChip, d.on ? s.dayOn : s.dayOff]}
          >
            <Text variant="caption" tone={d.on ? 'accent' : 'secondary'}>
              {d.label}
            </Text>
          </PressScale>
        ))}
      </View>
      <Button label="Done" onPress={onClose} style={{ marginTop: 24 }} />
    </Sheet>
  )
}

const s = StyleSheet.create({
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 56,
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: C.chip,
  },
  stepVal: { minWidth: 76, textAlign: 'center' },
  days: { flexDirection: 'row', gap: 8, marginTop: 12 },
  dayChip: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Theme.radius.pill,
    borderWidth: 1,
    minHeight: 44,
  },
  dayOn: { backgroundColor: C.accentSoft, borderColor: 'rgba(27,107,77,0.24)' },
  dayOff: { backgroundColor: C.chip, borderColor: C.hairline },
})
