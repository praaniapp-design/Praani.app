import React from 'react'
import { useBillingBootstrap } from '../../hooks/useBillingBootstrap'
import { useUserStateSync } from '../../hooks/useUserStateSync'

/** Ensures anonymous Supabase session, entitlement sync, and cross-device
 * state sync run once per app load. */
export function BillingBootstrapRunner(): null {
  useBillingBootstrap()
  useUserStateSync()
  return null
}
