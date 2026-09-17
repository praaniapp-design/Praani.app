import React from 'react'
import { ProfileIdentityCard } from './ProfileIdentityCard'

type Props = {
  onJoinPress?: () => void
  onVerifyMobilePress?: () => void
}

/** Top of Profile: name, mobile, membership status. */
export function AccountSection({ onJoinPress, onVerifyMobilePress }: Props): React.ReactElement {
  return <ProfileIdentityCard onJoinPress={onJoinPress} onVerifyMobilePress={onVerifyMobilePress} />
}
