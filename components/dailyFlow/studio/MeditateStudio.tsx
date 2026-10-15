import React, { useMemo, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import {
  LISTEN_CATEGORY_DISPLAY_ORDER,
  LISTEN_CATEGORY_LABELS,
} from '../../../types/listenEssentials'
import type { ListenEssentialCategory } from '../../../types/listenEssentials'
import type { DailyRoutineStep } from '../../../data/resetProtocols'
import {
  findListenSession,
  getBundledEssentialsCatalog,
  resolveResetId,
} from '../../../services/listen/listenEssentialsLoader'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../../constants/HomeStudioTheme'
import { FilterChipRail } from '../FilterChipRail'

type Props = {
  initialTrackId?: string
  onConfirm: (step: DailyRoutineStep) => void
}

export function MeditateStudio({ initialTrackId, onConfirm }: Props): React.ReactElement {
  const catalog = useMemo(() => getBundledEssentialsCatalog(), [])
  const [category, setCategory] = useState<string>('all')
  const [trackId, setTrackId] = useState(resolveResetId(initialTrackId) ?? '')

  const chips = useMemo(
    () => [
      { id: 'all', label: 'All' },
      ...LISTEN_CATEGORY_DISPLAY_ORDER.filter((id) => catalog.categories.includes(id)).map(
        (id) => ({
          id,
          label: LISTEN_CATEGORY_LABELS[id],
        })
      ),
    ],
    [catalog.categories]
  )

  const sessions = useMemo(() => {
    let list = catalog.sessions
    if (category !== 'all') {
      list = list.filter((s) => s.category === (category as ListenEssentialCategory))
    }
    return list
  }, [catalog.sessions, category])

  return (
    <View style={styles.root}>
      <Text style={styles.section}>Intent</Text>
      <FilterChipRail chips={chips} selectedId={category} onSelect={setCategory} />

      <Text style={[styles.section, styles.sectionSpaced]}>Reset</Text>
      <View style={styles.list}>
        {sessions.map((s) => {
          const on = s.id === trackId
          return (
            <TouchableOpacity
              key={s.id}
              style={[styles.row, on && styles.rowOn]}
              onPress={() => setTrackId(s.id)}
            >
              <Text style={styles.rowTitle}>{s.title}</Text>
              <Text style={styles.rowMeta}>
                {LISTEN_CATEGORY_LABELS[s.category]} · {s.durationLabel}
              </Text>
            </TouchableOpacity>
          )
        })}
        {sessions.length === 0 ? <Text style={styles.empty}>No resets here yet.</Text> : null}
      </View>

      <TouchableOpacity
        style={[styles.cta, !trackId && styles.ctaDisabled]}
        disabled={!trackId}
        onPress={() => {
          const session = findListenSession(trackId)
          if (!session) {
            return
          }
          onConfirm({
            modality: 'listen',
            soundTrackId: trackId,
            label: `${session.title} · ${session.durationLabel}`,
          })
        }}
      >
        <Text style={styles.ctaText}>Add reset</Text>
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
  },
  sectionSpaced: { marginTop: 18 },
  list: { gap: 8, marginTop: 4 },
  row: {
    backgroundColor: '#14231D',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 14,
  },
  rowOn: {
    borderColor: HomeStudioTheme.leaf,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  rowTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  rowMeta: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
    marginTop: 2,
  },
  rowBenefit: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
  },
  empty: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    paddingVertical: 12,
  },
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
    color: '#0B1411',
  },
})
