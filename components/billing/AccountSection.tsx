import React from 'react'
import { isPaywallEnabled } from '../../services/billing/billingConfig'
import { ProfilePreviewCard } from './ProfilePreviewCard'
import { ProfileSubscriptionCard } from './ProfileSubscriptionCard'

/** Profile account block — subscription UI only when Stripe is live. */
export function AccountSection(): React.ReactElement {
  if (!isPaywallEnabled()) {
    return <ProfilePreviewCard />
  }
  return <ProfileSubscriptionCard />
}
