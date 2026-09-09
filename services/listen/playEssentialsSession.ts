import type { StackNavigationProp } from '@react-navigation/stack'
import type { ListenEssentialSession } from '../../types/listenEssentials'
import { resolveListenCoverUrl, resolveListenMediaUrl } from './resolveListenMediaUrl'
import type { MainStackParamList } from '../../types'
import { requireEssentialsTrack } from '../billing/requireMembershipAccess'

export type PlayEssentialsResult = { ok: true } | { ok: false; message: string }

export function playEssentialsSession(
  navigation: StackNavigationProp<MainStackParamList>,
  session: ListenEssentialSession
): PlayEssentialsResult {
  if (!requireEssentialsTrack(session.id)) {
    return { ok: false, message: 'Membership required.' }
  }

  const audioUrl = resolveListenMediaUrl(session.audioUrl)
  if (!audioUrl) {
    return { ok: false, message: 'This session has no audio available.' }
  }

  const coverUrl = resolveListenCoverUrl(session.coverUrl) ?? ''

  navigation.navigate('MeditoPlayer', {
    source: 'essentials',
    trackId: session.id,
    fileId: session.fileId,
    audioUrl,
    remoteAudioUrl: audioUrl,
    title: session.title,
    coverUrl,
    guideName: session.guideName ?? undefined,
    hasBackgroundSound: session.hasBackgroundSound,
  })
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
