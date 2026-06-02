import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Button, Paragraph } from 'react-native-paper'
import { useAppDispatch } from '../../hooks/useAppDispatch'
import { getSupabase } from '../../services/billing/supabase'
import { startSubscriptionCheckout } from '../../services/billing/checkout'
import { refreshBillingEntitlements } from '../../services/billing/runBillingSync'
import YogaTheme from '../../constants/YogaTheme'

type PaywallCtx = {
  openPaywall: () => void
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

export function BillingPaywallProvider({ children }: { children: React.ReactNode }) {
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const dispatch = useAppDispatch()

  const refreshServer = useCallback(async () => {
    await refreshBillingEntitlements(dispatch)
  }, [dispatch])

  const openPaywall = useCallback(() => {
    setCheckoutError(null)
    setVisible(true)
  }, [])
  const closePaywall = useCallback(() => setVisible(false), [])

  const ctx = useMemo(() => ({ openPaywall, closePaywall }), [openPaywall, closePaywall])

  const onSubscribe = async () => {
    const supabase = getSupabase()
    if (!supabase) {
      setCheckoutError('Billing is not configured.')
      return
    }
    setBusy(true)
    setCheckoutError(null)
    try {
      await startSubscriptionCheckout(supabase)
      setVisible(false)
    } catch (e) {
      setCheckoutError(e instanceof Error ? e.message : 'Checkout failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <PaywallContext.Provider value={ctx}>
      {children}
      <Modal
        visible={visible}
        animationType="slide"
        transparent
        onRequestClose={closePaywall}
        accessibilityViewIsModal
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.title}>Unlock everything</Text>
            <Paragraph style={styles.body}>
              Subscribe for full access to all guided audio sessions, yoga courses, and breathing
              techniques. Your progress stays on this device until you link an email.
            </Paragraph>
            <View style={styles.bullets}>
              <Text style={styles.bullet}>• Full session library and playback</Text>
              <Text style={styles.bullet}>• All yoga courses and builders</Text>
              <Text style={styles.bullet}>• Every breathing technique</Text>
            </View>
            {checkoutError ? (
              <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
                {checkoutError}
              </Text>
            ) : null}
            <Button
              mode="contained"
              onPress={onSubscribe}
              loading={busy}
              disabled={busy}
              style={styles.cta}
            >
              Subscribe
            </Button>
            <Button mode="text" onPress={() => void refreshServer()} disabled={busy}>
              Refresh subscription status
            </Button>
            <TouchableOpacity
              onPress={closePaywall}
              style={styles.dismissWrap}
              accessibilityRole="button"
              accessibilityLabel="Dismiss paywall"
            >
              <Text style={styles.dismiss}>Not now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </PaywallContext.Provider>
  )
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: YogaTheme.text,
    marginBottom: 8,
  },
  body: { color: YogaTheme.textMuted, marginBottom: 12 },
  bullets: { marginBottom: 16 },
  bullet: { color: YogaTheme.text, marginBottom: 4 },
  error: { color: '#c62828', marginBottom: 8 },
  cta: { marginTop: 8, marginBottom: 4 },
  dismissWrap: { alignItems: 'center', marginTop: 8 },
  dismiss: { color: YogaTheme.textMuted, fontSize: 15 },
})
