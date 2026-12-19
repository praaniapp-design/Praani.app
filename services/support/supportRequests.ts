/**
 * Support contact + account-deletion request. The contact address comes from AppConfig (single source).
 * The delete-account edge function exists; the app calls it only when EXPO_PUBLIC_DELETE_ACCOUNT_FN is on (see SupportScreen). Otherwise the cloud deletion path is an email request
 * that support fulfils by hand.
 */
import { AppConfig } from '../../constants/AppConfig'

const enc = encodeURIComponent

export function buildSupportMailto(subject = 'Praani help'): string {
  return `mailto:${AppConfig.supportEmail}?subject=${enc(subject)}`
}

export function buildDeleteRequestMailto(): string {
  const body = [
    'Please delete my Praani account and the data stored with it.',
    '',
    'Mobile number on the account:',
    '',
    'I understand that payment records may be kept where the law requires.',
  ].join('\n')
  return `mailto:${AppConfig.supportEmail}?subject=${enc('Delete my Praani account')}&body=${enc(
    body
  )}`
}

export const SUPPORT_CONFIGURED = /@/.test(AppConfig.supportEmail)
