import Constants from 'expo-constants'

export interface MeditoEnvConfig {
  contentBaseUrl: string
  authUrl: string
  appKey: string
}

function ensureTrailingSlash(url: string): string {
  return url.endsWith('/') ? url : `${url}/`
}

const STAGING_DEFAULTS = {
  contentBaseUrl: 'https://v2.api.medito.dev/',
  authUrl: 'https://auth.medito.dev/',
  appKey: 'Librarian1-Footer9-Untangled5-Supremacy2',
} as const

export function getMeditoConfig(): MeditoEnvConfig {
  const extra = (Constants.expoConfig?.extra ??
    (Constants as { manifest?: { extra?: Record<string, string> } }).manifest?.extra ??
    {}) as Record<string, string | undefined>

  return {
    contentBaseUrl: ensureTrailingSlash(
      extra.meditoContentBaseUrl ?? STAGING_DEFAULTS.contentBaseUrl
    ),
    authUrl: ensureTrailingSlash(extra.meditoAuthUrl ?? STAGING_DEFAULTS.authUrl),
    appKey: extra.meditoAppKey ?? STAGING_DEFAULTS.appKey,
  }
}
