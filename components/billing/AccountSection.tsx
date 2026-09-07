import React from 'react'
import { ProfileIdentityCard } from './ProfileIdentityCard'

type Props = {
  onJoinPress?: () => void
}

/** Top of Profile: name, mobile, membership status. */
export function AccountSection({ onJoinPress }: Props): React.ReactElement {
  return <ProfileIdentityCard onJoinPress={onJoinPress} />
}
