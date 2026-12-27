import React, { useRef } from 'react'
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/night/HomeStudioTheme'
import { Icon } from '../ui/Icon'

type Props = {
  canGoBack: boolean
  canGoNext: boolean
  onBack: () => void
  onNext: () => void
}

const NEXT_FILL = PraaniTheme.primary

/** Previous / next session controls for daily flow on guided video player. */
export function ResetFlowNavBar({
  canGoBack,
  canGoNext,
  onBack,
  onNext,
}: Props): React.ReactElement {
  const lockUntil = useRef(0)
  const guarded = (fn: () => void) => {
    const now = Date.now()
    if (now < lockUntil.current) {
      return
    }
    lockUntil.current = now + 650
    fn()
  }

  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        style={[styles.backBtn, !canGoBack && styles.btnDisabled]}
        onPress={() => guarded(onBack)}
        disabled={!canGoBack}
        accessibilityLabel="Previous session"
        accessibilityRole="button"
      >
        <Icon
          name="chevron-back"
          size={18}
          color={canGoBack ? PraaniTheme.primary : PraaniTheme.muted}
        />
        <Text style={[styles.backBtnText, !canGoBack && styles.btnDisabledText]}>
          Previous session
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.nextBtn}
        onPress={() => guarded(onNext)}
        accessibilityLabel={canGoNext ? 'Next session' : 'Finish flow'}
        accessibilityRole="button"
      >
        <Text style={styles.nextBtnText}>{canGoNext ? 'Next session' : 'Finish flow'}</Text>
        <Icon name={canGoNext ? 'chevron-forward' : 'checkmark-circle'} size={18} color="#EEF3EE" />
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: Platform.OS === 'ios' ? 8 : 14,
  },
  backBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
    height: 48,
    borderRadius: 14,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    ...PraaniTheme.shadowCard,
  },
  backBtnText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.ink,
  },
  btnDisabled: { opacity: 0.45 },
  btnDisabledText: { color: PraaniTheme.muted },
  nextBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 48,
    borderRadius: 14,
    backgroundColor: NEXT_FILL,
    ...Platform.select({
      ios: {
        shadowColor: HomeStudioTheme.leaf,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.18,
        shadowRadius: 10,
      },
      android: { elevation: 3 },
      default: {},
    }),
  },
  nextBtnText: {
    fontFamily: HomeFonts.bold,
    fontSize: 14,
    color: '#EEF3EE',
  },
})
