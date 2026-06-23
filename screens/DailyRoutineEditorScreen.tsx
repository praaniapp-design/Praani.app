import React, { useMemo, useState } from 'react'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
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
import { StackNavigationProp } from '@react-navigation/stack'
import { useDispatch, useSelector } from 'react-redux'
import AppTheme from '../constants/AppTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { getBeginnerTechniques } from '../data/breathingTechniques'
import { YOGA_COURSES } from '../data/yoga-courses'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { DEFAULT_CUSTOM_ROUTINE, flowStepsSummary, stepSummaryLabel } from '../data/resetProtocols'
import type { DailyRoutineStep } from '../data/resetProtocols'
import { setCustomRoutine } from '../redux/dailyRoutineSlice'
import type { RootState } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import type { MainStackParamList } from '../types'
import { Icon } from '../components/ui/Icon'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'DailyRoutineEditor'>
}

type PickerKind = 'breathe' | 'yoga' | 'listen' | null

const YOGA_PICKS = YOGA_COURSES.filter((c) => c.duration_minutes <= 20).slice(0, 12)

const LISTEN_PICKS = getBundledEssentialsCatalog()
  .sessions.filter((t) => (t.durationMs ?? 0) <= 12 * 60 * 1000)
  .slice(0, 10)

const BREATHE_PICKS = getBeginnerTechniques().slice(0, 8)

export default function DailyRoutineEditorScreen({ navigation }: Props) {
  const dispatch = useDispatch<AppDispatch>()
  const savedTitle = useSelector((s: RootState) => s.dailyRoutine.customTitle)
  const savedSteps = useSelector((s: RootState) => s.dailyRoutine.customSteps)

  const [title, setTitle] = useState(savedTitle)
  const [steps, setSteps] = useState<DailyRoutineStep[]>(savedSteps)
  const [picker, setPicker] = useState<PickerKind>(null)

  const summary = useMemo(() => flowStepsSummary(steps), [steps])

  const save = () => {
    if (steps.length === 0) {
      Alert.alert(
        'Add at least one step',
        'Choose breathing, yoga, or listen to build your routine.'
      )
      return
    }
    dispatch(setCustomRoutine({ title: title.trim() || 'My daily routine', steps }))
    navigation.goBack()
  }

  const removeStep = (index: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== index))
  }

  const moveStep = (index: number, dir: -1 | 1) => {
    const next = index + dir
    if (next < 0 || next >= steps.length) {
      return
    }
    setSteps((prev) => {
      const copy = [...prev]
      const tmp = copy[index]
      copy[index] = copy[next]
      copy[next] = tmp
      return copy
    })
  }

  const addBreathe = (techniqueId: string, durationSec: number, label: string) => {
    setSteps((prev) => [...prev, { modality: 'breathe', techniqueId, durationSec, label }])
    setPicker(null)
  }

  const addYoga = (courseId: string, label: string) => {
    setSteps((prev) => [...prev, { modality: 'yoga', courseId, label }])
    setPicker(null)
  }

  const addListen = (soundTrackId: string, label: string) => {
    setSteps((prev) => [...prev, { modality: 'listen', soundTrackId, label }])
    setPicker(null)
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>Daily routine</Text>
        <TouchableOpacity onPress={save} hitSlop={12}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={SCREEN_SCROLL_STYLE}
        contentContainerStyle={[styles.scroll, webMaxWidth()]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.hint}>
          Order matters: most people start with breath, then yoga, then listen.
        </Text>

        <Text style={styles.fieldLabel}>Routine name</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="My daily routine"
          placeholderTextColor={AppTheme.hub.textMuted}
        />

        <Text style={styles.fieldLabel}>Your steps</Text>
        {steps.length === 0 ? (
          <Text style={styles.empty}>No steps yet — add one below.</Text>
        ) : (
          steps.map((step, index) => (
            <View key={`${step.modality}-${index}`} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{index + 1}</Text>
              </View>
              <View style={styles.stepBody}>
                <Text style={styles.stepModality}>
                  {step.modality === 'breathe'
                    ? 'Breathe'
                    : step.modality === 'yoga'
                    ? 'Yoga'
                    : 'Listen'}
                </Text>
                <Text style={styles.stepLabel}>{stepSummaryLabel(step)}</Text>
              </View>
              <View style={styles.stepActions}>
                <TouchableOpacity
                  onPress={() => moveStep(index, -1)}
                  disabled={index === 0}
                  hitSlop={8}
                >
                  <Icon
                    name="chevron-up"
                    size={18}
                    color={index === 0 ? AppTheme.hub.textMuted : AppTheme.hub.text}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => moveStep(index, 1)}
                  disabled={index === steps.length - 1}
                  hitSlop={8}
                >
                  <Icon
                    name="chevron-down"
                    size={18}
                    color={index === steps.length - 1 ? AppTheme.hub.textMuted : AppTheme.hub.text}
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => removeStep(index)} hitSlop={8}>
                  <Icon name="trash-outline" size={18} color={AppTheme.hub.warning} />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        {summary ? <Text style={styles.summary}>{summary}</Text> : null}

        <View style={styles.addRow}>
          <AddChip label="+ Breathe" onPress={() => setPicker('breathe')} />
          <AddChip label="+ Yoga" onPress={() => setPicker('yoga')} />
          <AddChip label="+ Listen" onPress={() => setPicker('listen')} />
        </View>

        <TouchableOpacity
          style={styles.resetBtn}
          onPress={() => {
            setSteps(DEFAULT_CUSTOM_ROUTINE)
            setTitle('My daily routine')
          }}
        >
          <Text style={styles.resetBtnText}>Reset to suggested routine</Text>
        </TouchableOpacity>

        {picker === 'breathe' ? (
          <PickerSection title="Add breathing" onClose={() => setPicker(null)}>
            {BREATHE_PICKS.map((t) => (
              <PickerRow
                key={t.id}
                label={t.name}
                sub={t.timingLabel}
                onPress={() => addBreathe(t.id, t.defaultDurationSec, t.name)}
              />
            ))}
          </PickerSection>
        ) : null}

        {picker === 'yoga' ? (
          <PickerSection title="Add yoga" onClose={() => setPicker(null)}>
            {YOGA_PICKS.map((c) => (
              <PickerRow
                key={c.id}
                label={c.name}
                sub={`${c.duration_minutes} min`}
                onPress={() => addYoga(c.id, c.name)}
              />
            ))}
          </PickerSection>
        ) : null}

        {picker === 'listen' ? (
          <PickerSection title="Add listen" onClose={() => setPicker(null)}>
            {LISTEN_PICKS.map((t) => (
              <PickerRow
                key={t.id}
                label={t.title}
                sub={`${Math.max(1, Math.round((t.durationMs ?? 0) / 60000))} min`}
                onPress={() => addListen(t.id, t.title)}
              />
            ))}
          </PickerSection>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  )
}

function AddChip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.addChip} onPress={onPress} activeOpacity={0.88}>
      <Text style={styles.addChipText}>{label}</Text>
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
  return (
    <View style={styles.pickerBox}>
      <View style={styles.pickerHeader}>
        <Text style={styles.pickerTitle}>{title}</Text>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.pickerClose}>Done</Text>
        </TouchableOpacity>
      </View>
      {children}
    </View>
  )
}

function PickerRow({ label, sub, onPress }: { label: string; sub: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.pickerRow} onPress={onPress} activeOpacity={0.88}>
      <Text style={styles.pickerRowLabel}>{label}</Text>
      <Text style={styles.pickerRowSub}>{sub}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: AppTheme.hub.appBackground },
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
    color: AppTheme.hub.text,
  },
  saveText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: AppTheme.colors.modality.breathe,
    minWidth: 44,
    textAlign: 'right',
  },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  hint: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.hub.textSecondary,
    lineHeight: 20,
    marginBottom: 16,
  },
  fieldLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    letterSpacing: 0.8,
    color: AppTheme.hub.textMuted,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  input: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: AppTheme.hub.text,
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    marginBottom: 20,
  },
  empty: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.hub.textMuted,
    marginBottom: 12,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: AppTheme.hub.text,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
  stepBody: { flex: 1 },
  stepModality: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    color: AppTheme.hub.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  stepLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: AppTheme.hub.text,
    marginTop: 2,
  },
  stepActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  summary: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.colors.modality.breathe,
    marginVertical: 12,
  },
  addRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  addChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: AppTheme.hub.text,
  },
  addChipText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  resetBtn: { marginTop: 20, alignItems: 'center', paddingVertical: 12 },
  resetBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.textMuted,
  },
  pickerBox: {
    marginTop: 16,
    backgroundColor: AppTheme.hub.surfaceMuted,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
  },
  pickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  pickerTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: AppTheme.hub.text,
  },
  pickerClose: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.colors.modality.breathe,
  },
  pickerRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: AppTheme.hub.borderLight,
  },
  pickerRowLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: AppTheme.hub.text,
  },
  pickerRowSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    marginTop: 2,
  },
})
