import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Modal, StyleSheet, Text, View } from 'react-native'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { isPaywallEnabled } from '../../services/billing/billingConfig'
import { openMembershipScreen } from '../../services/billing/membershipNav'
import {
  clearFirstCompletion,
  dismissPaywall,
  recordAppOpen,
  recordPaywallShown,
  selectCanShowPaywall,
} from '../../redux/membershipPromptSlice'
import { ProductCopy } from '../../constants/ProductCopy'
import { DisplayFonts, HomeFonts } from '../../constants/HomeTypography'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { Button } from '../ui/Button'
import { PaywallSheet } from './PaywallSheet'

export type OpenPaywallOptions = {
  lockedLabel?: string
  freeProgress?: string
  exhausted?: boolean
  force?: boolean
}

type PaywallCtx = {
  openPaywall: (opts?: OpenPaywallOptions) => void
  closePaywall: () => void
}

const PaywallContext = createContext<PaywallCtx | null>(null)

export function usePaywall(): PaywallCtx {
  const ctx = useContext(PaywallContext)
  if (!ctx) {
    return { openPaywall: () => {}, closePaywall: () => {} }
  }
  return ctx
}

const P = ProductCopy.paywall

export function BillingPaywallProvider({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch()
  const canShow = useAppSelector(selectCanShowPaywall)
  const pendingFirst = useAppSelector((s) => s.membershipPrompt.pendingFirstCompletion)
  const [visible, setVisible] = useState(false)
  const [exhausted, setExhausted] = useState(false)
  const [lockedLabel, setLockedLabel] = useState<string | null>(null)
  const [freeProgress, setFreeProgress] = useState<string | null>(null)

  useEffect(() => {
    dispatch(recordAppOpen())
  }, [dispatch])


  const paywallOn = isPaywallEnabled()

  const openPaywall = useCallback(
    (opts?: OpenPaywallOptions) => {
      if (!paywallOn) {
        return
      }
      if (!opts?.force && !canShow) {
        return
      }
      setLockedLabel(opts?.lockedLabel ?? null)
      setFreeProgress(opts?.freeProgress ?? null)
      setExhausted(Boolean(opts?.exhausted))
      setVisible(true)
      dispatch(recordPaywallShown())
    },
    [paywallOn, canShow, dispatch]
  )

  const closePaywall = useCallback(() => {
    setVisible(false)
    setExhausted(false)
    dispatch(dismissPaywall({ hours: 6 }))
  }, [dispatch])

  const ctx = useMemo(() => ({ openPaywall, closePaywall }), [openPaywall, closePaywall])

  const onFirstCompleteJoin = () => {
    dispatch(clearFirstCompletion())
    openMembershipScreen()
  }

  const onFirstCompleteDismiss = () => {
    dispatch(clearFirstCompletion())
  }

  return (
    <PaywallContext.Provider value={ctx}>
      {children}
      {paywallOn ? (
        exhausted ? (
          <Modal visible={visible} animationType="fade" transparent onRequestClose={closePaywall}>
            <View style={styles.exhaustedBackdrop}>
              <View style={styles.exhaustedCard}>
                <Text style={styles.exhaustedTitle}>{P.exhaustedTitle}</Text>
                <Text style={styles.exhaustedBody}>
                  {P.exhaustedBody.replace('{modality}', lockedLabel ?? 'this library')}
                </Text>
                <Button
                  label={P.cta}
                  onPress={() => {
                    closePaywall()
                    openMembershipScreen()
                  }}
                  fullWidth
                />
                <Button label={P.dismiss} onPress={closePaywall} variant="ghost" fullWidth />
              </View>
            </View>
          </Modal>
        ) : (
          <PaywallSheet
            visible={visible}
            onClose={closePaywall}
            lockedLabel={lockedLabel}
            freeProgress={freeProgress}
          />
        )
      ) : null}

      <Modal
        visible={pendingFirst}
        animationType="fade"
        transparent
        onRequestClose={onFirstCompleteDismiss}
      >
        <View style={styles.exhaustedBackdrop}>
          <View style={styles.firstCard}>
            <Text style={styles.firstEyebrow}>{P.firstCompleteEyebrow ?? 'AFTER YOUR MOMENT'}</Text>
            <Text style={styles.firstTitle}>{P.firstCompleteTitle}</Text>
            <Text style={styles.exhaustedBody}>{P.firstCompleteBody}</Text>
            <View style={styles.kitChip} accessibilityRole="text">
              <Text style={styles.kitChipText}>
                {P.firstCompleteKitLine ?? 'Welcome Kit · Worth ₹1,500 (earbuds)'}
              </Text>
            </View>
            <Button label={P.firstCompleteCta} onPress={onFirstCompleteJoin} fullWidth />
            <Button
              label={P.firstCompleteDismiss ?? 'Not now'}
              onPress={onFirstCompleteDismiss}
              variant="ghost"
              fullWidth
            />
          </View>
        </View>
      </Modal>
    </PaywallContext.Provider>
  )
}

const styles = StyleSheet.create({
  exhaustedBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 43, 37, 0.45)',
    justifyContent: 'center',
    padding: PraaniTheme.spacing.xl,
  },
  exhaustedCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.card,
    padding: PraaniTheme.spacing.xl,
    gap: PraaniTheme.spacing.md,
    ...PraaniTheme.shadowCard,
  },
  exhaustedTitle: {
    fontFamily: DisplayFonts.bold,
    fontSize: PraaniTheme.type.title.fontSize,
    lineHeight: PraaniTheme.type.title.lineHeight,
    color: PraaniTheme.ink,
  },
  exhaustedBody: {
    fontFamily: HomeFonts.medium,
    fontSize: PraaniTheme.type.body.fontSize,
    lineHeight: PraaniTheme.type.body.lineHeight,
    color: PraaniTheme.sub,
    marginBottom: 4,
  },
  firstCard: {
    backgroundColor: PraaniTheme.card,
    borderRadius: 28,
    padding: PraaniTheme.spacing.xl,
    gap: PraaniTheme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(46, 94, 78, 0.14)',
    ...PraaniTheme.shadowCard,
  },
  firstEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
    color: PraaniTheme.primary,
    textTransform: 'uppercase',
  },
  firstTitle: {
    fontFamily: DisplayFonts.regular,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
    color: PraaniTheme.ink,
    marginTop: -4,
  },
  kitChip: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(46, 94, 78, 0.08)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(46, 94, 78, 0.16)',
    marginBottom: 4,
  },
  kitChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: PraaniTheme.primary,
    letterSpacing: -0.1,
  },
})
