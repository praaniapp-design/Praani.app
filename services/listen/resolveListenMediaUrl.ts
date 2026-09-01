import { getListenCdnUrl } from './listenConfig'

/** Resolve a catalog media field (full URL or CDN-relative path). */
export function resolveListenMediaUrl(urlOrPath: string | null | undefined): string {
  if (!urlOrPath?.trim()) {
    return ''
  }
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
    return urlOrPath
  }
  const base = getListenCdnUrl()
  const normalized = urlOrPath.startsWith('/') ? urlOrPath.slice(1) : urlOrPath
  return `${base}/${normalized}`
}

export function resolveListenCoverUrl(urlOrPath: string | null | undefined): string | null {
  const resolved = resolveListenMediaUrl(urlOrPath)
  return resolved || null
}
