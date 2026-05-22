import React from 'react'
import { useBillingBootstrap } from '../../hooks/useBillingBootstrap'

/** Ensures anonymous Supabase session + entitlement sync run once per app load. */
export function BillingBootstrapRunner(): null {
  useBillingBootstrap()
  return null
}
