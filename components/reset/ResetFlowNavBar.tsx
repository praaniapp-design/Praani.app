import React from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme } from '../../constants/HomeStudioTheme'
import { stepSummaryLabel } from '../../data/resetProtocols'
import type { DailyRoutineStep } from '../../data/resetProtocols'
import { Icon } from '../ui/Icon'

type Props = {
  stepIndex: number
  totalSteps: number
  currentStep: DailyRoutineStep
  canGoBack: boolean
  canGoNext: boolean
  onBack: () => void
  onNext: () => void
  onExit: () => void
  /** 'dark' for breathe/yoga session; 'light' for listen player overlay (both render the same studio-dock look) */
  variant?: 'dark' | 'light'
}

function modalityLabel(step: DailyRoutineStep): string {
  switch (step.modality) {
    case 'breathe':
      return 'Breathe'
    case 'yoga':
      return 'Yoga'
    case 'listen':
      return 'Listen'
    case 'walk':
      return 'Walk'
    case 'guided_video':
      return 'Workout'
    default:
      return 'Step'
  }
}

export function ResetFlowNavBar({
  stepIndex,
  totalSteps,
  currentStep,
  canGoBack,
  canGoNext,
  onBack,
  onNext,
  onExit,
  variant = 'dark',
}: Props): React.ReactElement {
  const cardBg = variant === 'light' ? 'rgba(14, 42, 36, 0.92)' : 'rgba(14, 42, 36, 0.9)'

  return (
    <View style={[styles.wrap, { backgroundColor: cardBg }]}>
      <View style={styles.topRow}>
        <View style={styles.progressTrack}>
          {Array.from({ length: totalSteps }).map((_, i) => (
            <View
              key={i}
              style={[styles.progressSegment, i <= stepIndex && styles.progressSegmentDone]}
            />
          ))}
        </View>
        <Text style={styles.stepLabel}>
          STEP {stepIndex + 1}/{totalSteps} · {modalityLabel(currentStep).toUpperCase()}
        </Text>
        <TouchableOpacity
          onPress={onExit}
          hitSlop={10}
          style={styles.exitBtn}
          accessibilityLabel="Exit routine"
        >
          <Icon name="close" size={14} color="rgba(255,255,255,0.5)" />
        </TouchableOpacity>
      </View>

      <Text style={styles.stepName} numberOfLines={1}>
        {stepSummaryLabel(currentStep)}
      </Text>

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[styles.backBtn, !canGoBack && styles.btnDisabled]}
          onPress={onBack}
          disabled={!canGoBack}
          accessibilityLabel="Previous session"
        >
          <Icon
            name="chevron-back"
            size={18}
            color={canGoBack ? '#FFFFFF' : 'rgba(255,255,255,0.4)'}
          />
          <Text style={[styles.backBtnText, !canGoBack && styles.btnDisabled]}>
            Previous session
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.nextBtn}
          onPress={onNext}
          accessibilityLabel={canGoNext ? 'Next session' : 'Finish flow'}
        >
          <Text style={styles.nextBtnText}>{canGoNext ? 'Next session' : 'Finish flow'}</Text>
          <Icon
            name={canGoNext ? 'chevron-forward' : 'checkmark-circle'}
            size={18}
            color={HomeStudioTheme.ink}
          />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: Platform.OS === 'ios' ? 8 : 14,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
      },
      android: { elevation: 12 },
      web: { boxShadow: '0 8px 24px rgba(0,0,0,0.35)' },
      default: {},
    }),
  },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  progressTrack: { flexDirection: 'row', gap: 4, width: 48 },
  progressSegment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  progressSegmentDone: { backgroundColor: HomeStudioTheme.leaf },
  stepLabel: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 10,
    letterSpacing: 0.8,
    color: HomeStudioTheme.textMuted,
  },
  exitBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepName: {
    fontFamily: HomeFonts.bold,
    fontSize: 16,
    color: HomeStudioTheme.cream,
    marginBottom: 12,
  },
  btnRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  backBtnText: { fontFamily: HomeFonts.semiBold, fontSize: 13, color: HomeStudioTheme.cream },
  btnDisabled: { opacity: 0.4 },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: 14,
    backgroundColor: HomeStudioTheme.cream,
  },
  nextBtnText: { fontFamily: HomeFonts.bold, fontSize: 13, color: HomeStudioTheme.ink },
})
