import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Modal, StyleSheet, Text, View } from 'react-native'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { useAppSelector } from '../../hooks/useAppSelector'
import { isPaywallEnabled } from '../../services/billing/billingConfig'
import { openMembershipScreen } from '../../services/billing/membershipNav'
import {
  clearFirstCompletion,
  dismissPaywall,
  queueFirstCompletion,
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
  const firstLabel = useAppSelector((s) => s.membershipPrompt.lastFirstCompletionLabel)
  const firstShown = useAppSelector((s) => s.membershipPrompt.firstCompletionShown)
  const isPro = useAppSelector((s) => s.billing.isPro)
  const completedCount = useAppSelector((s) => s.yoga.completedSessions.length)
  const [visible, setVisible] = useState(false)
  const [exhausted, setExhausted] = useState(false)
  const [lockedLabel, setLockedLabel] = useState<string | null>(null)
  const [freeProgress, setFreeProgress] = useState<string | null>(null)

  useEffect(() => {
    dispatch(recordAppOpen())
  }, [dispatch])

  useEffect(() => {
    if (isPro || firstShown || pendingFirst || completedCount < 1) {
      return
    }
    dispatch(queueFirstCompletion({ label: 'Session complete' }))
  }, [completedCount, isPro, firstShown, pendingFirst, dispatch])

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
        animationType="slide"
        transparent
        onRequestClose={onFirstCompleteDismiss}
      >
        <View style={styles.exhaustedBackdrop}>
          <View style={styles.exhaustedCard}>
            <Text style={styles.exhaustedTitle}>{P.firstCompleteTitle}</Text>
            <Text style={styles.exhaustedBody}>
              {firstLabel ? `${firstLabel}. ${P.firstCompleteBody}` : P.firstCompleteBody}
            </Text>
            <Button label={P.firstCompleteCta} onPress={onFirstCompleteJoin} fullWidth />
            <Button label={P.dismiss} onPress={onFirstCompleteDismiss} variant="ghost" fullWidth />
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
})
