import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { LinearGradient } from 'expo-linear-gradient'
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RouteProp } from '@react-navigation/native'
import { useDispatch, useSelector } from 'react-redux'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import { PraaniLogo } from '../components/brand/PraaniLogo'
import { HomeLeafButton } from '../components/home/studio/HomeLeafButton'
import { PathTimeline } from '../components/dailyFlow/PathTimeline'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { webMaxWidth } from '../constants/responsive'
import { DEFAULT_CUSTOM_DAILY_FLOW } from '../data/dailyFlowWeek'
import { DAILY_FLOW_TEMPLATES, resolveTemplateSteps } from '../data/dailyFlowTemplates'
import type { DailyRoutineStep } from '../data/resetProtocols'
import { saveDailyFlowPath, setDailyFlowMode } from '../redux/dailyRoutineSlice'
import type { AppDispatch, RootState } from '../redux/store'
import type { MainStackParamList } from '../types'
import { subscribeDailyFlowPick } from '../utils/dailyFlowPickBridge'
import {
  DAILY_FLOW_MAX_STEPS,
  DAILY_FLOW_SOFT_CAP,
  estimateFlowTotal,
  suggestOrderedSteps,
} from '../utils/dailyFlowTotals'
import { startResetFlow } from '../utils/resetFlowNavigation'
import { goToMainHome, leaveToMainOrBack } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'DailyFlowComposer'>
  route: RouteProp<MainStackParamList, 'DailyFlowComposer'>
}

export function DailyFlowComposerScreen({ navigation }: Props): React.ReactElement {
  const dispatch = useDispatch<AppDispatch>()
  const savedSteps = useSelector((s: RootState) => s.dailyRoutine.customDailyFlowSteps)
  const savedName = useSelector((s: RootState) => s.dailyRoutine.dailyFlowPathName)
  const mode = useSelector((s: RootState) => s.dailyRoutine.dailyFlowMode)
  const templateId = useSelector((s: RootState) => s.dailyRoutine.dailyFlowTemplateId)

  const [pathName, setPathName] = useState(savedName || 'My daily flow')
  const [steps, setSteps] = useState<DailyRoutineStep[]>(
    savedSteps.length > 0 ? savedSteps : DEFAULT_CUSTOM_DAILY_FLOW
  )
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(templateId)
  const [templatesOpen, setTemplatesOpen] = useState(false)
  const [coachBanner, setCoachBanner] = useState<string | null>(null)

  useEffect(() => {
    return subscribeDailyFlowPick((step, editIndex) => {
      setSteps((prev) => {
        if (editIndex != null && editIndex >= 0 && editIndex < prev.length) {
          const next = [...prev]
          next[editIndex] = step
          return next
        }
        if (prev.length >= DAILY_FLOW_MAX_STEPS) {
          Alert.alert('Path is full', `Keep it to ${DAILY_FLOW_MAX_STEPS} sessions so you finish.`)
          return prev
        }
        return [...prev, step]
      })
      setActiveTemplateId(null)
    })
  }, [])

  useEffect(() => {
    const fixed = suggestOrderedSteps(steps)
    if (fixed) {
      setCoachBanner(
        'Most people settle better with breath first, then body, then walk or meditate.'
      )
    } else {
      setCoachBanner(null)
    }
  }, [steps])

  const total = useMemo(() => estimateFlowTotal(steps), [steps])

  const persist = useCallback(() => {
    if (steps.length === 0) {
      Alert.alert('Add at least one session', 'Your daily path needs something to practice.')
      return false
    }
    dispatch(
      saveDailyFlowPath({
        steps,
        pathName,
        templateId: activeTemplateId,
      })
    )
    return true
  }, [dispatch, steps, pathName, activeTemplateId])

  const onSave = useCallback(() => {
    if (!persist()) {
      return
    }
    leaveToMainOrBack(navigation)
  }, [persist, navigation])

  const onStart = useCallback(() => {
    if (!persist()) {
      return
    }
    startResetFlow(dispatch, navigation, 'daily-custom', steps)
  }, [persist, dispatch, navigation, steps])

  const onAdd = useCallback(() => {
    if (steps.length >= DAILY_FLOW_MAX_STEPS) {
      Alert.alert('Path is full', `Keep it to ${DAILY_FLOW_MAX_STEPS} sessions so you finish.`)
      return
    }
    if (steps.length >= DAILY_FLOW_SOFT_CAP) {
      Alert.alert(
        'Long path',
        'Six sessions is already a full practice. Add another only if you will finish it.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add anyway', onPress: () => navigation.navigate('DailyFlowAddSession') },
        ]
      )
      return
    }
    navigation.navigate('DailyFlowAddSession')
  }, [steps.length, navigation])

  const onEdit = useCallback(
    (index: number) => {
      const step = steps[index]
      if (!step) {
        return
      }
      navigation.navigate('DailyFlowContentStudio', {
        modality: step.modality,
        editIndex: index,
        seedStep: step,
      })
    },
    [steps, navigation]
  )

  const onMove = useCallback((index: number, dir: -1 | 1) => {
    setSteps((prev) => {
      const target = index + dir
      if (target < 0 || target >= prev.length) {
        return prev
      }
      const next = [...prev]
      const tmp = next[index]!
      next[index] = next[target]!
      next[target] = tmp
      return next
    })
    setActiveTemplateId(null)
  }, [])

  const onRemove = useCallback((index: number) => {
    setSteps((prev) => prev.filter((_, i) => i !== index))
    setActiveTemplateId(null)
  }, [])

  const applyTemplate = useCallback((id: string) => {
    const built = resolveTemplateSteps(id)
    const template = DAILY_FLOW_TEMPLATES.find((t) => t.id === id)
    setSteps(built)
    setActiveTemplateId(id)
    if (template) {
      setPathName(template.name)
    }
    setTemplatesOpen(false)
  }, [])

  const usePraaniWeek = useCallback(() => {
    dispatch(setDailyFlowMode('suggested'))
    setTemplatesOpen(false)
    goToMainHome(navigation)
  }, [dispatch, navigation])

  const fixOrder = useCallback(() => {
    const fixed = suggestOrderedSteps(steps)
    if (fixed) {
      setSteps(fixed)
      setActiveTemplateId(null)
      setCoachBanner(null)
    }
  }, [steps])

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[PraaniTheme.canvas, '#F6F1EA', PraaniTheme.canvas]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={[styles.flex, webMaxWidth()]}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.topBar}>
            <HeaderBackButton onPress={() => goToMainHome(navigation)} color={PraaniTheme.ink} />
            <Text style={styles.topTitle}>Daily flow</Text>
            <TouchableOpacity
              onPress={onSave}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Save daily flow"
              style={styles.savePill}
            >
              <Text style={styles.savePillText}>Save</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={[styles.scroll, webMaxWidth()]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.hero}>
              <TextInput
                value={pathName}
                onChangeText={setPathName}
                style={styles.pathName}
                placeholder="Path name"
                placeholderTextColor={HomeStudioTheme.textSecondary}
                accessibilityLabel="Path name"
              />
              <Text style={styles.metaLine}>
                {steps.length} session{steps.length === 1 ? '' : 's'}
                {total.label ? ` · ${total.label}` : ''}
                {mode === 'custom' ? '' : ' · editing draft'}
              </Text>
              <View style={styles.leafDecor} pointerEvents="none">
                <PraaniLogo size={92} style={styles.leafDecorMark} />
              </View>
            </View>

            <TouchableOpacity
              onPress={() => setTemplatesOpen(true)}
              style={styles.pathBanner}
              accessibilityRole="button"
              accessibilityLabel="Start from a Praani path"
            >
              <View style={styles.pathBannerIcon}>
                <Icon name="leaf-outline" size={18} color={HomeStudioTheme.leaf} />
              </View>
              <View style={styles.pathBannerCopy}>
                <Text style={styles.pathBannerTitle}>Start from a Praani path</Text>
                <Text style={styles.pathBannerSub}>Use a ready-made flow or create your own.</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={PraaniTheme.sub} />
            </TouchableOpacity>

            {coachBanner ? (
              <View style={styles.coach}>
                <Text style={styles.coachText}>{coachBanner}</Text>
                <View style={styles.coachActions}>
                  <TouchableOpacity onPress={fixOrder}>
                    <Text style={styles.coachFix}>Fix order</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setCoachBanner(null)}>
                    <Text style={styles.coachKeep}>Keep my order</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : null}

            <Text style={styles.sectionLabel}>Your path</Text>
            <PathTimeline steps={steps} onEdit={onEdit} onMove={onMove} onRemove={onRemove} />

            <TouchableOpacity style={styles.addBtn} onPress={onAdd} accessibilityRole="button">
              <Text style={styles.addBtnText}>+ Add session</Text>
            </TouchableOpacity>

            <View style={styles.ctaBlock}>
              <HomeLeafButton
                label="Save path"
                onPress={onSave}
                accessibilityLabel="Save daily flow path"
                fullWidth
              />
              <TouchableOpacity
                style={styles.startLink}
                onPress={onStart}
                accessibilityRole="button"
              >
                <Text style={styles.startLinkText}>Start this path now</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>

      <Modal
        visible={templatesOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setTemplatesOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Praani paths</Text>
            <Text style={styles.modalLead}>Pick a starter, then customize every session.</Text>
            <ScrollView style={styles.modalScroll}>
              {DAILY_FLOW_TEMPLATES.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={styles.templateRow}
                  onPress={() => applyTemplate(t.id)}
                >
                  <Text style={styles.templateName}>{t.name}</Text>
                  <Text style={styles.templateSub}>{t.subtitle}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity style={styles.templateRow} onPress={usePraaniWeek}>
                <Text style={styles.templateName}>Use weekly suggestion</Text>
                <Text style={styles.templateSub}>
                  Leave custom mode — Home follows the Mon–Sun Praani stack
                </Text>
              </TouchableOpacity>
            </ScrollView>
            <TouchableOpacity onPress={() => setTemplatesOpen(false)} style={styles.modalClose}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 8,
  },
  topTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 18,
    color: PraaniTheme.ink,
  },
  savePill: {
    backgroundColor: HomeStudioTheme.leaf,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  savePillText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  scroll: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  hero: {
    position: 'relative',
    paddingRight: 72,
  },
  leafDecor: {
    position: 'absolute',
    right: -12,
    top: -6,
  },
  leafDecorMark: { opacity: 0.22 },
  pathName: {
    fontFamily: DisplayFonts.bold,
    fontSize: 32,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    paddingVertical: 0,
  },
  metaLine: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  pathBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    paddingVertical: 14,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  pathBannerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  pathBannerCopy: { flex: 1 },
  pathBannerTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
  },
  pathBannerSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: HomeStudioTheme.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  coach: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: HomeStudioTheme.accentLine,
    padding: 14,
    marginBottom: 16,
  },
  coachText: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.forest,
    lineHeight: 19,
  },
  coachActions: {
    flexDirection: 'row',
    gap: 18,
    marginTop: 10,
  },
  coachFix: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.leaf,
  },
  coachKeep: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
  },
  sectionLabel: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: PraaniTheme.ink,
    marginBottom: 12,
  },
  addBtn: {
    marginTop: 18,
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: HomeStudioTheme.leaf,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HomeStudioTheme.leaf,
  },
  ctaBlock: {
    marginTop: 28,
    gap: 4,
  },
  startLink: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  startLinkText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(20,28,24,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: PraaniTheme.canvas,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    maxHeight: '78%',
  },
  modalTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: 24,
    color: PraaniTheme.ink,
  },
  modalLead: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: HomeStudioTheme.textSecondary,
    marginTop: 6,
    marginBottom: 16,
  },
  modalScroll: { maxHeight: 360 },
  templateRow: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    padding: 16,
    marginBottom: 10,
  },
  templateName: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
  },
  templateSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  modalClose: {
    alignItems: 'center',
    paddingTop: 12,
  },
  modalCloseText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 15,
    color: HomeStudioTheme.leaf,
  },
})

export default DailyFlowComposerScreen
