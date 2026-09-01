import type { StackNavigationProp } from '@react-navigation/stack'
import { fetchMeditoTrack } from '../services/medito/meditoApi'
import {
  findMeditoDownload,
  resolveMeditoOfflineAudioUrl,
} from '../services/medito/meditoDownloads'
import {
  getDurationPreference,
  getGuidePreference,
  setDurationPreference,
  setGuidePreference,
} from '../services/medito/meditoBackgroundPrefs'
import { resolveMeditoMediaUrl } from '../services/medito/meditoImages'
import type { MainStackParamList } from '../types'
import type { MeditoTrack } from '../types/medito'
import { selectTrackAudio } from './meditoTrackSelection'

export type PlayMeditoTrackResult = { ok: true } | { ok: false; message: string }

export async function playMeditoTrack(
  navigation: StackNavigationProp<MainStackParamList>,
  trackId: string,
  options?: {
    guideName?: string | null
    durationMs?: number | null
    track?: MeditoTrack
  }
): Promise<PlayMeditoTrackResult> {
  try {
    const track = options?.track ?? (await fetchMeditoTrack(trackId))
    if (!track.audio || track.audio.length === 0) {
      return { ok: false, message: 'This session has no audio available.' }
    }

    const [savedGuide, savedDuration] = await Promise.all([
      options?.guideName !== undefined ? options.guideName : getGuidePreference(),
      options?.durationMs !== undefined ? options.durationMs : getDurationPreference(),
    ])

    const { file } = selectTrackAudio(track, savedGuide, savedDuration)
    if (savedGuide) {
      await setGuidePreference(savedGuide)
    }
    await setDurationPreference(file.duration)

    const remoteAudioUrl = resolveMeditoMediaUrl(file.path)
    const offline = await findMeditoDownload(track.id, file.id)
    const offlineUri = offline ? await resolveMeditoOfflineAudioUrl(offline) : null

    navigation.navigate('MeditoPlayer', {
      trackId: track.id,
      fileId: file.id,
      audioUrl: offlineUri ?? remoteAudioUrl,
      remoteAudioUrl,
      title: track.title,
      coverUrl: track.coverUrl,
      guideName: savedGuide ?? undefined,
      hasBackgroundSound: track.hasBackgroundSound,
    })
    return { ok: true }
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Could not start playback.'
    return { ok: false, message }
  }
}
