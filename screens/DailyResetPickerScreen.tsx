import React, { useMemo, useState } from 'react'
import { SCREEN_SCROLL_STYLE } from '../constants/screenScrollStyle'
import { webMaxWidth } from '../constants/responsive'
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StackNavigationProp } from '@react-navigation/stack'
import { useDispatch, useSelector } from 'react-redux'
import AppTheme from '../constants/AppTheme'
import { HomeStudioTheme } from '../constants/HomeStudioTheme'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import {
  CUSTOM_FLOW_ID,
  defaultProtocolForPhase,
  flowStepsSummary,
  protocolsForPhaseAndBucket,
  RESET_DURATION_BUCKETS,
} from '../data/resetProtocols'
import type { ResetDurationBucket } from '../data/resetProtocols'
import { setLastDurationBucket } from '../redux/dailyRoutineSlice'
import type { RootState } from '../redux/store'
import type { AppDispatch } from '../redux/store'
import type { MainStackParamList } from '../types'
import { getDayPhase, DAY_PHASE_LABEL } from '../utils/homeTheme'
import { startResetFlow } from '../utils/resetFlowNavigation'
import { goBackOrHome } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'DailyResetPicker'>
}

export default function DailyResetPickerScreen({ navigation }: Props) {
  const dispatch = useDispatch<AppDispatch>()
  const customSteps = useSelector((s: RootState) => s.dailyRoutine.customSteps)
  const customTitle = useSelector((s: RootState) => s.dailyRoutine.customTitle)
  const preferredFlowId = useSelector((s: RootState) => s.dailyRoutine.preferredFlowId)
  const lastBucket = useSelector((s: RootState) => s.dailyRoutine.lastDurationBucket)

  const phase = useMemo(() => getDayPhase(), [])
  const [bucket, setBucket] = useState<ResetDurationBucket>(lastBucket)

  const presets = useMemo(() => protocolsForPhaseAndBucket(phase, bucket), [phase, bucket])

  const fallbackPreset = useMemo(() => defaultProtocolForPhase(phase), [phase])

  const onStart = (flowId: string, steps: typeof customSteps) => {
    dispatch(setLastDurationBucket(bucket))
    startResetFlow(dispatch, navigation, flowId, steps)
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <HeaderBackButton onPress={() => goBackOrHome(navigation)} />
        <Text style={styles.headerTitle}>Choose your reset</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={SCREEN_SCROLL_STYLE}
        contentContainerStyle={[styles.scroll, webMaxWidth()]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>{DAY_PHASE_LABEL[phase].toUpperCase()} PRACTICE</Text>
        <Text style={styles.title}>How much time do you have?</Text>
        <Text style={styles.sub}>
          Curated stacks combine breathing, yoga, and listen — in the order that works best.
        </Text>

        <View style={styles.bucketRow}>
          {RESET_DURATION_BUCKETS.map((b) => {
            const active = bucket === b.id
            return (
              <TouchableOpacity
                key={b.id}
                style={[styles.bucketChip, active && styles.bucketChipActive]}
                onPress={() => setBucket(b.id)}
                activeOpacity={0.88}
              >
                <Text style={[styles.bucketLabel, active && styles.bucketLabelActive]}>
                  {b.label}
                </Text>
                <Text style={[styles.bucketHint, active && styles.bucketHintActive]}>{b.hint}</Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {customSteps.length > 0 ? (
          <PresetCard
            title={customTitle}
            subtitle="Your saved stack"
            stepLine={flowStepsSummary(customSteps)}
            totalMinutesLabel="Your routine"
            highlighted={preferredFlowId === CUSTOM_FLOW_ID}
            onPress={() => onStart(CUSTOM_FLOW_ID, customSteps)}
          />
        ) : null}

        {presets.length > 0 ? (
          presets.map((p) => (
            <PresetCard
              key={p.id}
              title={p.title}
              subtitle={p.subtitle}
              totalMinutesLabel={p.totalMinutesLabel}
              stepLine={flowStepsSummary(p.steps)}
              highlighted={preferredFlowId === p.id}
              onPress={() => onStart(p.id, p.steps)}
            />
          ))
        ) : (
          <PresetCard
            title={fallbackPreset.title}
            subtitle={fallbackPreset.subtitle}
            totalMinutesLabel={fallbackPreset.totalMinutesLabel}
            stepLine={flowStepsSummary(fallbackPreset.steps)}
            onPress={() => onStart(fallbackPreset.id, fallbackPreset.steps)}
          />
        )}

        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => navigation.navigate('DailyRoutineEditor')}
          activeOpacity={0.88}
        >
          <Text style={styles.editBtnText}>Customize your daily routine</Text>
          <Text style={styles.editBtnSub}>Pick your own breathe, yoga, and listen steps</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

function PresetCard({
  title,
  subtitle,
  totalMinutesLabel,
  stepLine,
  highlighted,
  onPress,
}: {
  title: string
  subtitle: string
  totalMinutesLabel: string
  stepLine?: string
  highlighted?: boolean
  onPress: () => void
}) {
  return (
    <TouchableOpacity
      style={[styles.card, highlighted && styles.cardHighlighted]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardDuration}>{totalMinutesLabel}</Text>
      </View>
      <Text style={styles.cardSub}>{subtitle}</Text>
      {stepLine ? <Text style={styles.cardSteps}>{stepLine}</Text> : null}
      <Text style={styles.cardCta}>Start this stack →</Text>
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
  headerSpacer: { width: 44 },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: HomeStudioTheme.leaf,
    marginBottom: 8,
  },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 28,
    color: AppTheme.hub.text,
    letterSpacing: -0.4,
    marginBottom: 8,
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 15,
    color: AppTheme.hub.textSecondary,
    lineHeight: 22,
    marginBottom: 20,
  },
  bucketRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  bucketChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: AppTheme.hub.surfaceMuted,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    flexBasis: '47%',
    flexGrow: 1,
  },
  bucketChipActive: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderColor: HomeStudioTheme.leaf,
  },
  bucketLabel: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    color: AppTheme.hub.text,
  },
  bucketLabelActive: { color: HomeStudioTheme.cream },
  bucketHint: {
    fontFamily: HomeFonts.medium,
    fontSize: 12,
    color: AppTheme.hub.textMuted,
    marginTop: 2,
  },
  bucketHintActive: { color: HomeStudioTheme.textSecondary },
  card: {
    backgroundColor: AppTheme.hub.surface,
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    ...AppTheme.shadows.card,
  },
  cardHighlighted: {
    borderColor: HomeStudioTheme.leaf,
    borderWidth: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  cardTitle: {
    fontFamily: HomeFonts.bold,
    fontSize: 17,
    color: AppTheme.hub.text,
    flex: 1,
    paddingRight: 8,
  },
  cardDuration: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
    color: HomeStudioTheme.leaf,
  },
  cardSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: AppTheme.hub.textSecondary,
    marginBottom: 6,
  },
  cardSteps: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textMuted,
    marginBottom: 10,
  },
  cardCta: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: HomeStudioTheme.leaf,
  },
  editBtn: {
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppTheme.hub.borderLight,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  editBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: AppTheme.hub.text,
    marginBottom: 4,
  },
  editBtnSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: AppTheme.hub.textSecondary,
    textAlign: 'center',
  },
})
