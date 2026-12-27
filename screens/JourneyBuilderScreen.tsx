/**
 * JourneyBuilderScreen
 *
 * Matches the visual style of DailyRoutineEditorScreen — forest/cream studio
 * colours, same step-row cards, same inline picker sections.
 */
import React, { useMemo, useState } from 'react'
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { useRoute } from '@react-navigation/native'

import AppTheme from '../constants/AppTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import { getVisibleTechniques } from '../data/breathingTechniques'
import { YOGA_COURSES } from '../data/yoga-courses'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { useAppDispatch } from '../hooks/useAppDispatch'
import { useAppSelector } from '../hooks/useAppSelector'
import { newBlockId, newJourneyId, upsertJourney, SEED_JOURNEY } from '../redux/journeySlice'
import type { Journey, JourneyBlock, JourneyBlockType } from '../redux/journeySlice'
import type { RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { goBackOrHome } from '../utils/navigateToMain'

// ─── Activity lists ───────────────────────────────────────────────────────────
const BREATHE_PICKS = getVisibleTechniques().slice(0, 10)

const MOVE_PICKS = YOGA_COURSES.filter((c) => c.duration_minutes <= 30).slice(0, 14)

const LISTEN_PICKS = getBundledEssentialsCatalog().sessions

// ─── Types ────────────────────────────────────────────────────────────────────
type PickerKind = JourneyBlockType | null

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'JourneyBuilder'>
}

const DURATION_OPTS_BREATHE = [60, 120, 180, 300, 600] // sec
const DURATION_LABELS: Record<number, string> = {
  60: '1 min',
  120: '2 min',
  180: '3 min',
  300: '5 min',
  600: '10 min',
  900: '15 min',
  1200: '20 min',
  1800: '30 min',
}

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function JourneyBuilderScreen({ navigation }: Props) {
  const dispatch = useAppDispatch()
  const route = useRoute<RouteProp<MainStackParamList, 'JourneyBuilder'>>()
  const existingId = route.params?.journeyId

  const existing = useAppSelector((s: RootState) =>
    existingId ? s.journey.journeys.find((j: Journey) => j.id === existingId) ?? null : null
  )

  const [name, setName] = useState(existing?.name ?? 'My Journey')
  const [blocks, setBlocks] = useState<JourneyBlock[]>(existing?.blocks ?? [])
  const [picker, setPicker] = useState<PickerKind>(null)

  const totalMin = useMemo(
    () => Math.round(blocks.reduce((sum, b) => sum + b.durationSec, 0) / 60),
    [blocks]
  )

  // ── Block ops ───────────────────────────────────────────────────────────────
  const removeBlock = (idx: number) => setBlocks((prev) => prev.filter((_, i) => i !== idx))

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const next = idx + dir
    if (next < 0 || next >= blocks.length) {
      return
    }
    setBlocks((prev) => {
      const copy = [...prev]
      ;[copy[idx], copy[next]] = [copy[next], copy[idx]]
      return copy
    })
  }

  const addBreathe = (t: (typeof BREATHE_PICKS)[0], durationSec: number) => {
    setBlocks((prev) => [
      ...prev,
      {
        id: newBlockId(),
        type: 'breathe',
        activityId: t.id,
        activityLabel: t.name,
        activitySubtitle: t.benefit,
        durationSec,
      },
    ])
    setPicker(null)
  }

  const addMove = (c: (typeof MOVE_PICKS)[0]) => {
    setBlocks((prev) => [
      ...prev,
      {
        id: newBlockId(),
        type: 'move',
        activityId: c.id,
        activityLabel: c.name,
        activitySubtitle: `${c.duration_minutes} min`,
        durationSec: c.duration_minutes * 60,
      },
    ])
    setPicker(null)
  }

  const addListen = (s: (typeof LISTEN_PICKS)[0]) => {
    setBlocks((prev) => [
      ...prev,
      {
        id: newBlockId(),
        type: 'listen',
        activityId: s.id,
        activityLabel: s.title,
        activitySubtitle: s.subtitle ?? `${Math.round((s.durationMs ?? 0) / 60000)} min`,
        durationSec: Math.round((s.durationMs ?? 300000) / 1000),
      },
    ])
    setPicker(null)
  }

  // ── Save ────────────────────────────────────────────────────────────────────
  const save = () => {
    if (blocks.length === 0) {
      Alert.alert('Add at least one block', 'Tap a button below to add breathing, yoga, or listen.')
      return
    }
    const journey: Journey = {
      id: existingId ?? newJourneyId(),
      name: name.trim() || 'My Journey',
      createdAt: existing?.createdAt ?? Date.now(),
      blocks,
    }
    dispatch(upsertJourney(journey))
    navigation.goBack()
  }

  // ── Render ──────────────────────────────────────────────────────────────────
  const T = AppTheme.hub

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: T.appBackground }]}
      edges={['top', 'bottom']}
    >
      {/* Header */}
      <View style={styles.header}>
        <HeaderBackButton onPress={() => goBackOrHome(navigation as never)} />
        <Text style={[styles.headerTitle, { color: T.text }]}>Your Journey</Text>
        <TouchableOpacity onPress={save} hitSlop={12}>
          <Text style={[styles.saveText, { color: HomeStudioTheme.leaf }]}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={SCREEN_SCROLL_STYLE}
        contentContainerStyle={[styles.scroll, webMaxWidth()]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.hint, { color: T.textSecondary }]}>
          Build a sequence of breathing, yoga, and meditation — then start it with one tap from
          home.
        </Text>

        {/* Name */}
        <Text style={[styles.fieldLabel, { color: T.textMuted }]}>Journey name</Text>
        <TextInput
          style={[
            styles.input,
            { color: T.text, backgroundColor: T.surface, borderColor: T.borderLight },
          ]}
          value={name}
          onChangeText={setName}
          placeholder="My Journey"
          placeholderTextColor={T.textMuted}
          returnKeyType="done"
          maxLength={40}
        />

        {/* Blocks */}
        <Text style={[styles.fieldLabel, { color: T.textMuted }]}>Your blocks</Text>

        {blocks.length === 0 ? (
          <Text style={[styles.empty, { color: T.textMuted }]}>No blocks yet — add one below.</Text>
        ) : (
          blocks.map((block, idx) => (
            <BlockRow
              key={block.id}
              block={block}
              index={idx}
              total={blocks.length}
              onMoveUp={() => moveBlock(idx, -1)}
              onMoveDown={() => moveBlock(idx, 1)}
              onRemove={() => removeBlock(idx)}
            />
          ))
        )}

        {blocks.length > 0 && (
          <Text style={[styles.summary, { color: HomeStudioTheme.leaf }]}>
            {blocks.length} {blocks.length === 1 ? 'block' : 'blocks'} · {totalMin} min total
          </Text>
        )}

        {/* Add chips */}
        <View style={styles.addRow}>
          <AddChip
            label="+ Breathe"
            onPress={() => setPicker(picker === 'breathe' ? null : 'breathe')}
          />
          <AddChip label="+ Yoga" onPress={() => setPicker(picker === 'move' ? null : 'move')} />
          <AddChip
            label="+ Listen"
            onPress={() => setPicker(picker === 'listen' ? null : 'listen')}
          />
        </View>

        {/* Inline pickers */}
        {picker === 'breathe' && (
          <PickerSection title="Add breathing" onClose={() => setPicker(null)}>
            {BREATHE_PICKS.map((t) => (
              <BreathePickerRow key={t.id} technique={t} onPick={(sec) => addBreathe(t, sec)} />
            ))}
          </PickerSection>
        )}

        {picker === 'move' && (
          <PickerSection title="Add yoga" onClose={() => setPicker(null)}>
            {MOVE_PICKS.map((c) => (
              <PickerRow
                key={c.id}
                label={c.name}
                sub={`${c.duration_minutes} min · ${c.subtitle}`}
                onPress={() => addMove(c)}
              />
            ))}
          </PickerSection>
        )}

        {picker === 'listen' && (
          <PickerSection title="Add a reset" onClose={() => setPicker(null)}>
            {LISTEN_PICKS.map((s) => (
              <PickerRow
                key={s.id}
                label={s.title}
                sub={`${s.durationLabel} · guided reset`}
                onPress={() => addListen(s)}
              />
            ))}
          </PickerSection>
        )}

        {/* Reset */}
        <TouchableOpacity
          style={styles.resetBtn}
          onPress={() => {
            setBlocks(SEED_JOURNEY.blocks)
            setName('Morning Flow')
            setPicker(null)
          }}
        >
          <Text style={[styles.resetBtnText, { color: AppTheme.hub.textMuted }]}>
            Reset to example journey
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

// ─── Block row ────────────────────────────────────────────────────────────────
const BLOCK_TYPE_LABEL: Record<JourneyBlockType, string> = {
  breathe: 'Breathe',
  move: 'Yoga',
  listen: 'Listen',
}

function BlockRow({
  block,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onRemove,
}: {
  block: JourneyBlock
  index: number
  total: number
  onMoveUp: () => void
  onMoveDown: () => void
  onRemove: () => void
}) {
  const T = AppTheme.hub
  const mins = Math.round(block.durationSec / 60)
  return (
    <View style={[styles.stepRow, { backgroundColor: T.surface, borderColor: T.borderLight }]}>
      <View style={[styles.stepBadge, { backgroundColor: HomeStudioTheme.cream }]}>
        <Text style={[styles.stepBadgeText, { color: HomeStudioTheme.ink }]}>{index + 1}</Text>
      </View>
      <View style={styles.stepBody}>
        <Text style={[styles.stepModality, { color: HomeStudioTheme.leaf }]}>
          {BLOCK_TYPE_LABEL[block.type]}
        </Text>
        <Text style={[styles.stepLabel, { color: T.text }]} numberOfLines={1}>
          {block.activityLabel}
        </Text>
        <Text style={[styles.stepSub, { color: T.textSecondary }]}>{mins} min</Text>
      </View>
      <View style={styles.stepActions}>
        <TouchableOpacity onPress={onMoveUp} disabled={index === 0} hitSlop={8}>
          <Icon
            name="chevron-up"
            size={18}
            color={index === 0 ? HomeStudioTheme.textMuted : HomeStudioTheme.cream}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={onMoveDown} disabled={index === total - 1} hitSlop={8}>
          <Icon
            name="chevron-down"
            size={18}
            color={index === total - 1 ? HomeStudioTheme.textMuted : HomeStudioTheme.cream}
          />
        </TouchableOpacity>
        <TouchableOpacity onPress={onRemove} hitSlop={8}>
          <Icon name="trash-outline" size={18} color={HomeStudioTheme.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

// ─── Breathe picker row — shows duration options inline ───────────────────────
function BreathePickerRow({
  technique,
  onPick,
}: {
  technique: (typeof BREATHE_PICKS)[0]
  onPick: (sec: number) => void
}) {
  const T = AppTheme.hub
  const [expanded, setExpanded] = useState(false)

  if (!expanded) {
    return (
      <TouchableOpacity
        style={[styles.pickerRow, { borderBottomColor: T.borderLight }]}
        onPress={() => setExpanded(true)}
        activeOpacity={0.85}
      >
        <View style={styles.pickerRowInner}>
          <Text style={[styles.pickerRowLabel, { color: T.text }]}>{technique.name}</Text>
          <Text style={[styles.pickerRowSub, { color: T.textSecondary }]}>{technique.benefit}</Text>
        </View>
        <Icon name="chevron-forward" size={14} color={T.textMuted} />
      </TouchableOpacity>
    )
  }

  return (
    <View style={[styles.pickerRow, { borderBottomColor: T.borderLight }]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.pickerRowLabel, { color: T.text, marginBottom: 8 }]}>
          {technique.name} — choose duration
        </Text>
        <View style={styles.durRow}>
          {DURATION_OPTS_BREATHE.map((sec) => (
            <TouchableOpacity
              key={sec}
              style={[styles.durPill, { borderColor: T.border, backgroundColor: T.surfaceMuted }]}
              onPress={() => onPick(sec)}
            >
              <Text style={[styles.durPillText, { color: T.textSecondary }]}>
                {DURATION_LABELS[sec]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  )
}

// ─── Shared sub-components ───────────────────────────────────────────────────
function AddChip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[
        styles.addChip,
        { backgroundColor: AppTheme.hub.surface, borderColor: AppTheme.hub.border },
      ]}
      onPress={onPress}
      activeOpacity={0.88}
    >
      <Text style={[styles.addChipText, { color: AppTheme.hub.text }]}>{label}</Text>
    </TouchableOpacity>
  )
}

function PickerSection({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  const T = AppTheme.hub
  return (
    <View
      style={[styles.pickerBox, { backgroundColor: T.surfaceMuted, borderColor: T.borderLight }]}
    >
      <View style={styles.pickerHeader}>
        <Text style={[styles.pickerTitle, { color: T.text }]}>{title}</Text>
        <TouchableOpacity onPress={onClose}>
          <Text style={[styles.pickerClose, { color: HomeStudioTheme.leaf }]}>Done</Text>
        </TouchableOpacity>
      </View>
      {children}
    </View>
  )
}

function PickerRow({ label, sub, onPress }: { label: string; sub: string; onPress: () => void }) {
  const T = AppTheme.hub
  return (
    <TouchableOpacity
      style={[styles.pickerRow, { borderBottomColor: T.borderLight }]}
      onPress={onPress}
      activeOpacity={0.88}
    >
      <View style={styles.pickerRowInner}>
        <Text style={[styles.pickerRowLabel, { color: T.text }]}>{label}</Text>
        <Text style={[styles.pickerRowSub, { color: T.textSecondary }]}>{sub}</Text>
      </View>
      <Icon name="chevron-forward" size={14} color={T.textMuted} />
    </TouchableOpacity>
  )
}

// ─── Styles — mirrors DailyRoutineEditorScreen ────────────────────────────────
const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: HomeFonts.bold,
    fontSize: 17,
  },
  saveText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    minWidth: 44,
    textAlign: 'right',
  },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  fieldLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  input: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  empty: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
  },
  stepBody: { flex: 1 },
  stepModality: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  stepLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    marginTop: 2,
  },
  stepSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    marginTop: 1,
  },
  stepActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  summary: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    marginVertical: 12,
  },
  addRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  addChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  addChipText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
  },
  resetBtn: { marginTop: 20, alignItems: 'center', paddingVertical: 12 },
  resetBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
  },
  pickerBox: {
    marginTop: 16,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  pickerTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
  },
  pickerClose: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  pickerRowInner: { flex: 1 },
  pickerRowLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
  },
  pickerRowSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    marginTop: 2,
  },
  durRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  durPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  durPillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
  },
})
