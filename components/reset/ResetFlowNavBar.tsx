import React from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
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
  /** 'dark' for breathe/yoga session; 'light' for listen player overlay */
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
  const isDark = variant === 'dark'
  const titleColor = isDark ? '#F8FAFC' : '#1C1917'
  const subColor = isDark ? 'rgba(248,250,252,0.65)' : '#6B6560'
  const barBg = isDark ? 'rgba(10, 14, 26, 0.92)' : 'rgba(253, 250, 246, 0.96)'
  const btnBg = isDark ? 'rgba(255,255,255,0.12)' : '#FFFFFF'
  const btnBorder = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(21,34,56,0.08)'
  const btnText = isDark ? '#F8FAFC' : '#1C1917'
  const nextBg = isDark ? '#2DD4BF' : '#1C1917'
  const nextText = isDark ? '#0A0E1A' : '#FFFFFF'

  return (
    <View style={[styles.wrap, { backgroundColor: barBg }]}>
      <View style={styles.headerRow}>
        <Text style={[styles.eyebrow, { color: subColor }]}>DAILY ROUTINE</Text>
        <TouchableOpacity onPress={onExit} hitSlop={10} accessibilityLabel="Exit routine">
          <Text style={[styles.exit, { color: subColor }]}>Exit</Text>
        </TouchableOpacity>
      </View>
      <Text style={[styles.progress, { color: titleColor }]}>
        Step {stepIndex + 1} of {totalSteps} · {modalityLabel(currentStep)}
      </Text>
      <Text style={[styles.stepName, { color: subColor }]} numberOfLines={1}>
        {stepSummaryLabel(currentStep)}
      </Text>

      <View style={styles.btnRow}>
        <TouchableOpacity
          style={[
            styles.sideBtn,
            { backgroundColor: btnBg, borderColor: btnBorder },
            !canGoBack && styles.sideBtnDisabled,
          ]}
          onPress={onBack}
          disabled={!canGoBack}
          accessibilityLabel="Previous step"
        >
          <Icon name="skip-previous" size={22} color={canGoBack ? btnText : subColor} />
          <Text style={[styles.sideBtnText, { color: canGoBack ? btnText : subColor }]}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.nextBtn, { backgroundColor: nextBg }]}
          onPress={onNext}
          accessibilityLabel={canGoNext ? 'Next step in routine' : 'Finish routine'}
        >
          <Text style={[styles.nextBtnText, { color: nextText }]}>
            {canGoNext ? 'Next step' : 'Finish'}
          </Text>
          <Icon name={canGoNext ? 'skip-next' : 'checkmark-circle'} size={20} color={nextText} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 8 : 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
      android: { elevation: 12 },
      web: { boxShadow: '0 -8px 24px rgba(0,0,0,0.15)' },
      default: {},
    }),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  eyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
  },
  exit: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 13,
  },
  progress: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
    marginBottom: 2,
  },
  stepName: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    marginBottom: 12,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    minWidth: 100,
  },
  sideBtnDisabled: {
    opacity: 0.4,
  },
  sideBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
  },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  nextBtnDisabled: {
    opacity: 0.85,
  },
  nextBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 15,
  },
})
