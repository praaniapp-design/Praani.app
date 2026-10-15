import React, { useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import type { DailyRoutineStep } from '../../../data/resetProtocols'
import { WALK_DURATION_OPTIONS_MIN } from '../../walk/WalkDurationPicker'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'

type Props = {
  initialMinutes?: number
  onConfirm: (step: DailyRoutineStep) => void
}

export function WalkStudio({ initialMinutes = 10, onConfirm }: Props): React.ReactElement {
  const [minutes, setMinutes] = useState(initialMinutes)

  return (
    <View style={styles.root}>
      <Text style={styles.lead}>How long do you want to walk?</Text>
      <View style={styles.list}>
        {WALK_DURATION_OPTIONS_MIN.map((m) => {
          const on = m === minutes
          return (
            <TouchableOpacity
              key={m}
              style={[styles.row, on && styles.rowOn]}
              onPress={() => setMinutes(m)}
            >
              <Text style={[styles.rowTitle, on && styles.rowTitleOn]}>{m} minutes</Text>
              <Text style={styles.rowMeta}>
                {m <= 5 ? 'Quick outdoor reset' : m <= 15 ? 'Steady walk' : 'Full outdoor block'}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>

      <TouchableOpacity
        style={styles.cta}
        onPress={() =>
          onConfirm({
            modality: 'walk',
            targetMinutes: minutes,
            label: `Walk · ${minutes} min`,
          })
        }
      >
        <Text style={styles.ctaText}>Add walk session</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flexGrow: 1 },
  lead: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 14,
    lineHeight: 22,
  },
  list: { gap: 8 },
  row: {
    backgroundColor: '#14231D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 16,
  },
  rowOn: {
    borderColor: HomeStudioTheme.leaf,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 17,
    color: PraaniTheme.ink,
  },
  rowTitleOn: { color: HomeStudioTheme.forest },
  rowMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 2,
  },
  cta: {
    marginTop: 24,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.leaf,
  },
  ctaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#0B1411',
  },
})
