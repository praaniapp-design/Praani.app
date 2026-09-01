import { Alert } from 'react-native'
import type { StackNavigationProp } from '@react-navigation/stack'
import {
  getPackIdFromMeditoPath,
  getTrackIdFromMeditoPath,
} from '../services/medito/meditoNavigation'
import type { MainStackParamList } from '../types'
import type { MeditoPackItem } from '../types/medito'

function resolveTypeFromPath(path: string | null | undefined): 'track' | 'pack' | null {
  if (!path) {
    return null
  }
  const lower = path.toLowerCase()
  if (lower.includes('/tracks/') || lower.startsWith('tracks/')) {
    return 'track'
  }
  if (lower.includes('/packs/') || lower.startsWith('packs/')) {
    return 'pack'
  }
  return null
}

function isTrackType(type: string): boolean {
  const t = type.toLowerCase()
  return t.includes('track') || t === 'session' || t === 'article'
}

function isPackType(type: string): boolean {
  const t = type.toLowerCase()
  return t.includes('pack')
}

function openPack(navigation: StackNavigationProp<MainStackParamList>, packId: string): void {
  navigation.push('MeditoPackDetail', { packId })
}

function openTrack(navigation: StackNavigationProp<MainStackParamList>, trackId: string): void {
  navigation.push('MeditoTrackDetail', { trackId })
}

export function navigateMeditoContent(
  navigation: StackNavigationProp<MainStackParamList>,
  type: string | null | undefined,
  path: string | null | undefined,
  fallbackId?: string
): void {
  const normalizedType = (type ?? '').toLowerCase()
  const pathType = resolveTypeFromPath(path)

  if (isTrackType(normalizedType) || pathType === 'track') {
    const trackId = getTrackIdFromMeditoPath(path, fallbackId)
    if (!trackId) {
      Alert.alert('Unable to open', 'Could not find this session.')
      return
    }
    openTrack(navigation, trackId)
    return
  }

  if (isPackType(normalizedType) || pathType === 'pack') {
    const packId = getPackIdFromMeditoPath(path, fallbackId)
    if (!packId) {
      Alert.alert('Unable to open', 'Could not find this collection.')
      return
    }
    if (packId === 'favorites') {
      navigation.push('MeditoFavorites')
      return
    }
    openPack(navigation, packId)
    return
  }

  const pathLower = (path ?? '').toLowerCase()
  if (normalizedType === 'flow' && (pathLower.includes('download') || pathLower === 'downloads')) {
    navigation.push('MeditoDownloads')
    return
  }

  if (normalizedType === 'link' || normalizedType === 'url') {
    if (pathType === 'track') {
      const trackId = getTrackIdFromMeditoPath(path, fallbackId)
      if (trackId) {
        openTrack(navigation, trackId)
      } else {
        Alert.alert('Unable to open', 'This link is not supported in the app yet.')
      }
    } else if (pathType === 'pack') {
      const packId = getPackIdFromMeditoPath(path, fallbackId)
      if (packId) {
        openPack(navigation, packId)
      } else {
        Alert.alert('Unable to open', 'This link is not supported in the app yet.')
      }
    } else {
      if (__DEV__) {
        console.warn('[Listen] Unrecognized link path:', path)
      }
      Alert.alert('Unable to open', 'This link is not supported in the app yet.')
    }
    return
  }

  if (__DEV__) {
    console.warn('[Listen] Unknown content type:', type, path)
  }
  Alert.alert('Unable to open', 'This content type is not supported yet.')
}

export function navigateMeditoPackItem(
  navigation: StackNavigationProp<MainStackParamList>,
  item: MeditoPackItem
): void {
  const path =
    item.path && item.path.length > 0 && item.path !== 'undefined'
      ? item.path
      : isMeditoPackItemType(item.type)
      ? `/packs/${item.id}`
      : `/tracks/${item.id}`
  navigateMeditoContent(navigation, item.type, path, item.id)
}

export function isMeditoPackItemType(type: string): boolean {
  return isPackType(type)
}

export function isMeditoTrackItemType(type: string): boolean {
  return isTrackType(type)
}
