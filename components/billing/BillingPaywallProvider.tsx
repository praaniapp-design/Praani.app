import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { markEarbudsMomentShown } from './earbudsSession'
import { Image, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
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
import { HERO_IMG } from '../earbuds/promo/promoStyles'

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

  useEffect(() => {
    if (pendingFirst) {
      markEarbudsMomentShown()
    }
  }, [pendingFirst])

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
          <View style={styles.budsCard} testID="earbuds-moment">
            <View style={styles.budsGlow} pointerEvents="none" />
            <Text style={styles.budsEyebrow}>{P.firstCompleteEyebrow}</Text>
            <View style={styles.budsArt}>
              <Image
                source={HERO_IMG}
                style={{ width: 240, height: 180, borderRadius: 20 }}
                resizeMode="cover"
                accessibilityIgnoresInvertColors
              />
            </View>
            <Text style={styles.budsTitle}>{P.firstCompleteTitle}</Text>
            <Text style={styles.budsBody}>{P.firstCompleteBody}</Text>
            <View style={styles.budsChip} accessibilityRole="text">
              <Text style={styles.budsChipText}>{P.firstCompleteKitLine}</Text>
            </View>
            <Pressable
              onPress={onFirstCompleteJoin}
              accessibilityRole="button"
              style={({ pressed }) => [styles.budsCta, pressed && { transform: [{ scale: 0.98 }] }]}
              testID="earbuds-moment-cta"
            >
              <Text style={styles.budsCtaT}>{P.firstCompleteCta}</Text>
            </Pressable>
            <Pressable
              onPress={onFirstCompleteDismiss}
              accessibilityRole="button"
              style={styles.budsLater}
            >
              <Text style={styles.budsLaterT}>{P.firstCompleteDismiss ?? 'Not now'}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </PaywallContext.Provider>
  )
}

const styles = StyleSheet.create({
  budsCard: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 400,
    borderRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 16,
    overflow: 'hidden',
    backgroundColor: '#0F1C17',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.18)',
    alignItems: 'center',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(110% 70% at 50% 18%, #3F6F58 0%, #0F1C17 58%, #0B1411 100%)',
          boxShadow: '0 40px 90px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.08)',
        } as object)
      : {}),
  },
  budsGlow: {
    position: 'absolute',
    top: 40,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(159,208,176,.08)',
  },
  budsEyebrow: {
    color: 'rgba(233,201,139,.85)',
    fontFamily: 'Inter_700Bold',
    fontSize: 11,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  budsArt: { marginTop: 8, marginBottom: 4 },
  budsTitle: {
    color: '#EEF3EE',
    fontFamily: 'Fraunces_400Regular',
    fontSize: 26,
    lineHeight: 32,
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  budsBody: {
    color: 'rgba(225,236,226,.74)',
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 10,
  },
  budsChip: {
    marginTop: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(233,201,139,.5)',
    backgroundColor: 'rgba(233,201,139,.1)',
  },
  budsChipText: {
    color: '#E9C98B',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    letterSpacing: 0.3,
  },
  budsCta: {
    marginTop: 18,
    alignSelf: 'stretch',
    minHeight: 52,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#8FD1A8',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,250,235,.4)',
    ...(Platform.OS === 'web'
      ? ({
          backgroundImage: 'none',
          boxShadow: '0 10px 30px rgba(111,162,133,.35), inset 0 1px 0 rgba(255,255,255,.25)',
        } as object)
      : {}),
  },
  budsCtaT: { color: '#0B1411', fontFamily: 'Fraunces_400Regular', fontSize: 18 },
  budsLater: { minHeight: 44, justifyContent: 'center', marginTop: 4 },
  budsLaterT: { color: 'rgba(225,236,226,.62)', fontFamily: 'Inter_500Medium', fontSize: 14 },
  exhaustedBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(5,10,8,0.45)',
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
    borderColor: 'rgba(143,209,168,0.14)',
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
    backgroundColor: 'rgba(143,209,168,0.08)',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.16)',
    marginBottom: 4,
  },
  kitChipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.primary,
    letterSpacing: -0.1,
  },
})
