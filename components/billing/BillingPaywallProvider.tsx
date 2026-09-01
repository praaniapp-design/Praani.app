import React, { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { isPaywallEnabled } from '../../services/billing/billingConfig'
import { PaywallSheet } from './PaywallSheet'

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

  const paywallOn = isPaywallEnabled()
  const openPaywall = useCallback(() => {
    if (paywallOn) {
      setVisible(true)
    }
  }, [paywallOn])
  const closePaywall = useCallback(() => setVisible(false), [])

  const ctx = useMemo(() => ({ openPaywall, closePaywall }), [openPaywall, closePaywall])

  return (
    <PaywallContext.Provider value={ctx}>
      {children}
      {paywallOn ? <PaywallSheet visible={visible} onClose={closePaywall} /> : null}
    </PaywallContext.Provider>
  )
}
