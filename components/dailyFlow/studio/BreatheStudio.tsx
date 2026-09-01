import React, { useMemo, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import {
  BREATHE_GOAL_CHIPS,
  getTechniqueById,
  getTechniquesByGoalChip,
} from '../../../data/breathingTechniques'
import type { DailyRoutineStep } from '../../../data/resetProtocols'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { FilterChipRail } from '../FilterChipRail'

const DURATIONS = [
  { sec: 60, label: '1 min' },
  { sec: 120, label: '2 min' },
  { sec: 180, label: '3 min' },
  { sec: 300, label: '5 min' },
] as const

type Props = {
  initialTechniqueId?: string
  initialDurationSec?: number
  onConfirm: (step: DailyRoutineStep) => void
}

export function BreatheStudio({
  initialTechniqueId,
  initialDurationSec = 120,
  onConfirm,
}: Props): React.ReactElement {
  const [goal, setGoal] = useState('all')
  const [techniqueId, setTechniqueId] = useState(initialTechniqueId ?? '')
  const [durationSec, setDurationSec] = useState(initialDurationSec)

  const techniques = useMemo(() => getTechniquesByGoalChip(goal), [goal])

  const canAdd = Boolean(techniqueId)

  return (
    <View style={styles.root}>
      <Text style={styles.section}>Goal</Text>
      <FilterChipRail
        chips={BREATHE_GOAL_CHIPS.map((c) => ({ id: c.id, label: c.label }))}
        selectedId={goal}
        onSelect={setGoal}
      />

      <Text style={[styles.section, styles.sectionSpaced]}>Technique</Text>
      <View style={styles.list}>
        {techniques.map((t) => {
          const on = t.id === techniqueId
          return (
            <TouchableOpacity
              key={t.id}
              style={[styles.row, on && styles.rowOn]}
              onPress={() => {
                setTechniqueId(t.id)
                if (!initialDurationSec) {
                  setDurationSec(t.defaultDurationSec ?? 120)
                }
              }}
            >
              <View style={styles.rowCopy}>
                <Text style={styles.rowTitle}>{t.name}</Text>
                <Text style={styles.rowMeta}>
                  {t.timingLabel} · {t.level} · {t.intensity}
                </Text>
                <Text style={styles.rowBenefit} numberOfLines={2}>
                  {t.benefit}
                </Text>
              </View>
            </TouchableOpacity>
          )
        })}
      </View>

      <Text style={[styles.section, styles.sectionSpaced]}>Duration</Text>
      <View style={styles.durationRow}>
        {DURATIONS.map((d) => {
          const on = d.sec === durationSec
          return (
            <TouchableOpacity
              key={d.sec}
              style={[styles.durChip, on && styles.durChipOn]}
              onPress={() => setDurationSec(d.sec)}
            >
              <Text style={[styles.durText, on && styles.durTextOn]}>{d.label}</Text>
            </TouchableOpacity>
          )
        })}
      </View>

      <TouchableOpacity
        style={[styles.cta, !canAdd && styles.ctaDisabled]}
        disabled={!canAdd}
        onPress={() => {
          const tech = getTechniqueById(techniqueId)
          if (!tech) {
            return
          }
          onConfirm({
            modality: 'breathe',
            techniqueId,
            durationSec,
            label: tech.name,
          })
        }}
      >
        <Text style={styles.ctaText}>Add breathe session</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flexGrow: 1 },
  section: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginBottom: 8,
    letterSpacing: 0.2,
  },
  sectionSpaced: { marginTop: 18 },
  list: { gap: 8 },
  row: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 14,
  },
  rowOn: {
    borderColor: HomeStudioTheme.leaf,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  rowCopy: { gap: 2 },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  rowMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
  },
  rowBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 2,
  },
  durationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  durChip: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    backgroundColor: '#FFFFFF',
  },
  durChipOn: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
  },
  durText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  durTextOn: { color: '#FFFFFF' },
  cta: {
    marginTop: 24,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: HomeStudioTheme.leaf,
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
})
