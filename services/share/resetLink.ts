/**
 * Share-a-reset: a link that opens ONE specific free reset (https://praani.app/r/<id>).
 * Only free resets can be shared, so the person who opens the link can always play it without membership.
 */
import { Platform, Share } from 'react-native'
import { AppConfig } from '../../constants/AppConfig'
import { RESET_BY_ID } from '../../moment/content/resets'
import { isFreeReset } from '../../moment/logic/access'

export function isShareableReset(id: string): boolean {
  return !!RESET_BY_ID[id] && isFreeReset(id)
}

export function buildResetLink(id: string): string {
  return `${AppConfig.siteUrl}/r/${encodeURIComponent(id)}`
}

export function resetShareMessage(id: string): string {
  const t = RESET_BY_ID[id]
  return `${t?.title ?? 'A short reset'}: a short reset for a hard moment at work. Free to try.`
}

export type ShareResult = 'shared' | 'copied' | 'dismissed' | 'unavailable'

export async function shareReset(id: string): Promise<ShareResult> {
  if (!isShareableReset(id)) {
    return 'unavailable'
  }
  const url = buildResetLink(id)
  const message = resetShareMessage(id)
  try {
    if (Platform.OS === 'web') {
      const nav = typeof navigator !== 'undefined' ? (navigator as Navigator) : undefined
      if (nav && typeof nav.share === 'function') {
        await nav.share({ title: 'Praani', text: message, url })
        return 'shared'
      }
      if (nav?.clipboard?.writeText) {
        await nav.clipboard.writeText(`${message} ${url}`)
        return 'copied'
      }
      return 'unavailable'
    }
    const r = await Share.share({ message: `${message} ${url}`, url })
    return r.action === Share.dismissedAction ? 'dismissed' : 'shared'
  } catch {
    return 'dismissed'
  }
}
