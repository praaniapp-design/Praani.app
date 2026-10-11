import type { StackNavigationProp } from '@react-navigation/stack'
import type { ListenEssentialSession } from '../../types/listenEssentials'
import type { MainStackParamList } from '../../types'
import { requireEssentialsTrack } from '../billing/requireMembershipAccess'
import { resolveResetId } from './listenEssentialsLoader'

export type PlayEssentialsResult = { ok: true } | { ok: false; message: string }

/** Plays a listen session — always one of our guided resets, inside Moment. */
export function playEssentialsSession(
  navigation: StackNavigationProp<MainStackParamList>,
  session: ListenEssentialSession
): PlayEssentialsResult {
  if (!requireEssentialsTrack(session.id)) {
    return { ok: false, message: 'Membership required.' }
  }
  const trackId = resolveResetId(session.id)
  if (!trackId) {
    return { ok: false, message: 'This reset is not available.' }
  }
  navigation.navigate('MomentHome', { trackId })
  return { ok: true }
}

export function favoriteFromEssentialsSession(session: ListenEssentialSession) {
  return {
    id: session.id,
    title: session.title,
    subtitle: session.durationLabel,
    coverUrl: session.coverUrl || undefined,
    type: 'essentials-track' as const,
    path: `essentials/${session.id}`,
  }
}
