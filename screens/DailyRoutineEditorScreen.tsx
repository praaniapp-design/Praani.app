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
import type { RouteProp } from '@react-navigation/native'
import { StackNavigationProp } from '@react-navigation/stack'
import { useDispatch, useSelector } from 'react-redux'
import AppTheme from '../constants/AppTheme'
import { HomeFonts } from '../constants/HomeTypography'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { getBeginnerTechniques } from '../data/breathingTechniques'
import { DEFAULT_CUSTOM_DAILY_FLOW } from '../data/dailyFlowWeek'
import { YOGA_COURSES } from '../data/yoga-courses'
import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { DEFAULT_CUSTOM_ROUTINE, flowStepsSummary, stepSummaryLabel } from '../data/resetProtocols'
import type { DailyRoutineStep } from '../data/resetProtocols'
import {
  setCustomDailyFlowSteps,
  setCustomRoutine,
  setDailyFlowMode,
} from '../redux/dailyRoutineSlice'
import type { RootState } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import type { MainStackParamList } from '../types'
import { Icon } from '../components/ui/Icon'
import { WALK_DURATION_OPTIONS_MIN } from '../components/walk/WalkDurationPicker'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'DailyRoutineEditor'>
  route: RouteProp<MainStackParamList, 'DailyRoutineEditor'>
}

type PickerKind = 'breathe' | 'yoga' | 'listen' | 'walk' | null

const YOGA_PICKS = YOGA_COURSES.filter((c) => c.duration_minutes <= 20).slice(0, 12)

const LISTEN_PICKS = getBundledEssentialsCatalog()
  .sessions.filter((t) => (t.durationMs ?? 0) <= 12 * 60 * 1000)
  .slice(0, 10)

const BREATHE_PICKS = getBeginnerTechniques().slice(0, 8)

function modalityTitle(step: DailyRoutineStep): string {
  switch (step.modality) {
    case 'breathe':
      return 'Breathe'
    case 'yoga':
      return 'Yoga'
    case 'walk':
      return 'Walk'
    case 'listen':
      return 'Listen'
    default:
      return 'Step'
  }
}

export default function DailyRoutineEditorScreen({ navigation, route }: Props) {
  const dispatch = useDispatch<AppDispatch>()
  const isDailyFlow = route.params?.editorTarget === 'dailyFlow'

  const savedTitle = useSelector((s: RootState) => s.dailyRoutine.customTitle)
  const savedSteps = useSelector((s: RootState) => s.dailyRoutine.customSteps)
  const dailyFlowMode = useSelector((s: RootState) => s.dailyRoutine.dailyFlowMode)
  const customDailyFlowSteps = useSelector((s: RootState) => s.dailyRoutine.customDailyFlowSteps)

  const [title, setTitle] = useState(isDailyFlow ? 'My daily flow' : savedTitle)
  const [steps, setSteps] = useState<DailyRoutineStep[]>(
    isDailyFlow
      ? customDailyFlowSteps.length > 0
        ? customDailyFlowSteps
        : DEFAULT_CUSTOM_DAILY_FLOW
      : savedSteps
  )
  const [picker, setPicker] = useState<PickerKind>(null)

  const summary = useMemo(() => flowStepsSummary(steps), [steps])

  const save = () => {
    if (steps.length === 0) {
      Alert.alert(
        'Add at least one step',
        'Choose breathing, yoga, walk, or listen to build your routine.'
      )
      return
    }
    if (isDailyFlow) {
      dispatch(setCustomDailyFlowSteps(steps))
      dispatch(setDailyFlowMode('custom'))
    } else {
      dispatch(setCustomRoutine({ title: title.trim() || 'My daily routine', steps }))
    }
    navigation.goBack()
  }

  const useSuggestion = () => {
    if (isDailyFlow) {
      dispatch(setDailyFlowMode('suggested'))
      setSteps(DEFAULT_CUSTOM_DAILY_FLOW)
      navigation.goBack()
      return
    }
    setSteps(DEFAULT_CUSTOM_ROUTINE)
    setTitle('My daily routine')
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

  const addWalk = (targetMinutes: number) => {
    setSteps((prev) => [
      ...prev,
      { modality: 'walk', targetMinutes, label: `Walk · ${targetMinutes} min` },
    ])
    setPicker(null)
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => navigation.goBack()} />
        <Text style={styles.headerTitle}>{isDailyFlow ? 'Daily flow' : 'Daily routine'}</Text>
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
          {isDailyFlow
            ? 'Build your morning stack. Suggested order: breathe → yoga → walk → meditate.'
            : 'Order matters: most people start with breath, then yoga, then listen.'}
        </Text>

        {isDailyFlow ? (
          <View style={styles.modeCard}>
            <Text style={styles.modeTitle}>
              Currently: {dailyFlowMode === 'custom' ? 'Custom routine' : 'Our suggestion'}
            </Text>
            <TouchableOpacity style={styles.modeBtn} onPress={useSuggestion} activeOpacity={0.88}>
              <Text style={styles.modeBtnText}>Use our suggestion</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {!isDailyFlow ? (
          <>
            <Text style={styles.fieldLabel}>Routine name</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="My daily routine"
              placeholderTextColor={AppTheme.hub.textMuted}
            />
          </>
        ) : null}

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
                <Text style={styles.stepModality}>{modalityTitle(step)}</Text>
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
          <AddChip label="+ Walk" onPress={() => setPicker('walk')} />
          <AddChip label="+ Listen" onPress={() => setPicker('listen')} />
        </View>

        <TouchableOpacity
          style={styles.resetBtn}
          onPress={() => {
            if (isDailyFlow) {
              setSteps(DEFAULT_CUSTOM_DAILY_FLOW)
            } else {
              setSteps(DEFAULT_CUSTOM_ROUTINE)
              setTitle('My daily routine')
            }
          }}
        >
          <Text style={styles.resetBtnText}>
            {isDailyFlow ? 'Reset to starter flow' : 'Reset to suggested routine'}
          </Text>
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

        {picker === 'walk' ? (
          <PickerSection title="Add walk" onClose={() => setPicker(null)}>
            {WALK_DURATION_OPTIONS_MIN.map((min) => (
              <PickerRow
                key={min}
                label={`${min} minute walk`}
                sub="Soft goal"
                onPress={() => addWalk(min)}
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
  modeCard: {
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    padding: 14,
    marginBottom: 18,
  },
  modeTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.text,
    marginBottom: 10,
  },
  modeBtn: {
    alignSelf: 'flex-start',
    backgroundColor: AppTheme.hub.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  modeBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 13,
    color: AppTheme.hub.appBackground,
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
    marginRight: 10,
  },
  stepBadgeText: {
    fontFamily: HomeFonts.bold,
    fontSize: 12,
    color: AppTheme.hub.appBackground,
  },
  stepBody: { flex: 1 },
  stepModality: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 0.6,
    color: AppTheme.colors.modality.breathe,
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
    color: AppTheme.hub.textMuted,
    marginTop: 4,
    marginBottom: 16,
    lineHeight: 18,
  },
  addRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  addChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: AppTheme.hub.surface,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
  },
  addChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: AppTheme.hub.text,
  },
  resetBtn: { alignSelf: 'flex-start', marginBottom: 20, paddingVertical: 8 },
  resetBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: AppTheme.hub.textMuted,
  },
  pickerBox: {
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    padding: 14,
    marginBottom: 20,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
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
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: AppTheme.hub.borderLight,
  },
  pickerRowLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: AppTheme.hub.text,
  },
  pickerRowSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.hub.textMuted,
    marginTop: 2,
  },
})
