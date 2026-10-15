import React from 'react'
import { StyleSheet, View } from 'react-native'
import { PressScale, Text } from '../../components/ds'
import { LockGlyph } from './LockGlyph'
import Theme from '../../constants/theme'
import { useEntitlement } from '../../hooks/useEntitlement'
import { canPlayReset } from '../logic/access'
import { WORKDAY_MOMENTS } from '../content/moments'

/** "Right now at work" labels. Each opens one reset; a locked one carries a small lock. */
export function MomentChips({ onOpen }: { onOpen: (trackId: string) => void }) {
  const ent = useEntitlement()
  return (
    <View testID="workday-moments">
      <Text variant="eyebrow" tone="secondary" style={s.eyebrow}>
        Right now at work
      </Text>
      <View style={s.wrap}>
        {WORKDAY_MOMENTS.map((m) => {
          const locked = !canPlayReset(m.trackId, ent)
          return (
            <PressScale
              key={m.id}
              onPress={() => onOpen(m.trackId)}
              accessibilityLabel={locked ? `${m.label}, included with membership` : m.label}
              style={s.chip}
            >
              <Text variant="caption">{m.label}</Text>
              {locked ? <LockGlyph size={12} color={Theme.color.textSecondary} /> : null}
            </PressScale>
          )
        })}
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  eyebrow: { marginBottom: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Theme.color.border,
    minHeight: 44,
    justifyContent: 'center',
  },
})
