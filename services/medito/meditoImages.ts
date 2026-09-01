import { getMeditoConfig } from './meditoConfig'

const DEAD_DOMAINS = ['images.medito.space']

export function isDeadImageDomain(url: string): boolean {
  return DEAD_DOMAINS.some((domain) => url.includes(domain))
}

/** Resolve Listen cover paths to a CDN URL (defaults to 2x webp). */
export function resolveMeditoImageUrl(
  url: string | null | undefined,
  pixelRatio = 2
): string | null {
  if (typeof url !== 'string' || !url) {
    return null
  }
  if (isDeadImageDomain(url)) {
    return null
  }
  if (url.startsWith('http')) {
    return url
  }

  const suffix = pixelRatio >= 3 ? '_3x.webp' : pixelRatio >= 2 ? '_2x.webp' : '_1x.webp'
  const { contentBaseUrl } = getMeditoConfig()
  const path = url.startsWith('/') ? url : `/${url}`
  return `${contentBaseUrl.replace(/\/$/, '')}${path}${suffix}`
}

/** Full audio/image path may be relative or absolute. */
export function resolveMeditoMediaUrl(path: string): string {
  if (path.startsWith('http')) {
    return path
  }
  const { contentBaseUrl } = getMeditoConfig()
  const normalized = path.startsWith('/') ? path.slice(1) : path
  return `${contentBaseUrl}${normalized}`
}
