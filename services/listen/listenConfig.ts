import Constants from 'expo-constants'

const DEFAULT_CDN = 'https://cdn.heylinda.com'

function readExtra(): Record<string, string | undefined> {
  return (Constants.expoConfig?.extra ??
    (Constants as { manifest?: { extra?: Record<string, string> } }).manifest?.extra ??
    {}) as Record<string, string | undefined>
}

export function getListenCdnUrl(): string {
  const extra = readExtra()
  const raw = extra.listenCdnUrl ?? process.env.EXPO_PUBLIC_LISTEN_CDN_URL ?? DEFAULT_CDN
  return raw.replace(/\/$/, '')
}

export function getListenCatalogUrl(): string {
  return `${getListenCdnUrl()}/catalog/essentials.json`
}
