/**
 * Support contact + account-deletion request. The contact address comes from AppConfig (single source).
 * There is no server-side delete-account function yet, so the cloud deletion path is an email request
 * that support fulfils by hand. When the function exists, replace `buildDeleteRequestMailto` with a call.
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
  return `mailto:${AppConfig.supportEmail}?subject=${enc('Delete my Praani account')}&body=${enc(body)}`
}

export const SUPPORT_CONFIGURED = /@/.test(AppConfig.supportEmail)
