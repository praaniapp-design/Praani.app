import AsyncStorage from '@react-native-async-storage/async-storage'
import type { MeditoDownloadedTrack } from '../../types/medito'
import {
  cacheAudioUrl,
  getCachedAudioBlobUrl,
  isAudioCached,
  removeCachedAudio,
} from '../web/audioCache'
import { resolveMeditoMediaUrl } from './meditoImages'

const STORAGE_KEY = '@medito/downloads'

async function readAll(): Promise<MeditoDownloadedTrack[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return []
  }
  try {
    const parsed = JSON.parse(raw) as MeditoDownloadedTrack[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

async function writeAll(items: MeditoDownloadedTrack[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export async function getMeditoDownloads(): Promise<MeditoDownloadedTrack[]> {
  const items = await readAll()
  return items.sort((a, b) => b.downloadedAt - a.downloadedAt)
}

export async function findMeditoDownload(
  trackId: string,
  fileId: string
): Promise<MeditoDownloadedTrack | null> {
  const items = await readAll()
  return items.find((d) => d.trackId === trackId && d.fileId === fileId) ?? null
}

export async function isMeditoTrackDownloaded(trackId: string, fileId: string): Promise<boolean> {
  const item = await findMeditoDownload(trackId, fileId)
  if (!item) {
    return false
  }
  return isAudioCached(item.remoteAudioUrl)
}

export async function resolveMeditoOfflineAudioUrl(
  item: MeditoDownloadedTrack
): Promise<string | null> {
  return getCachedAudioBlobUrl(item.remoteAudioUrl)
}

export type DownloadTrackInput = {
  trackId: string
  fileId: string
  title: string
  subtitle?: string | null
  coverUrl: string
  audioPath: string
  guideName?: string
  hasBackgroundSound?: boolean
}

export async function downloadMeditoTrack(
  input: DownloadTrackInput
): Promise<MeditoDownloadedTrack> {
  const remoteUrl = resolveMeditoMediaUrl(input.audioPath)
  await cacheAudioUrl(remoteUrl)

  const entry: MeditoDownloadedTrack = {
    trackId: input.trackId,
    fileId: input.fileId,
    title: input.title,
    subtitle: input.subtitle,
    coverUrl: input.coverUrl,
    localAudioPath: remoteUrl,
    remoteAudioUrl: remoteUrl,
    guideName: input.guideName,
    hasBackgroundSound: input.hasBackgroundSound,
    downloadedAt: Date.now(),
  }

  const items = await readAll()
  const next = items.filter((d) => !(d.trackId === input.trackId && d.fileId === input.fileId))
  next.unshift(entry)
  await writeAll(next)
  return entry
}

export async function removeMeditoDownload(trackId: string, fileId: string): Promise<void> {
  const items = await readAll()
  const target = items.find((d) => d.trackId === trackId && d.fileId === fileId)
  if (target) {
    await removeCachedAudio(target.remoteAudioUrl)
  }
  await writeAll(items.filter((d) => !(d.trackId === trackId && d.fileId === fileId)))
}
