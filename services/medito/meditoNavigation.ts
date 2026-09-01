/** Extract resource id from a Listen path e.g. "tracks/abc" → "abc". */
export function getIdFromMeditoPath(path: string | null | undefined): string | null {
  if (!path || path === 'undefined') {
    return null
  }
  const trimmed = path.trim()
  if (!trimmed) {
    return null
  }
  const segments = trimmed.split('/').filter(Boolean)
  if (segments.length === 0) {
    return null
  }
  const last = segments[segments.length - 1]
  return last && last !== 'undefined' ? last : null
}

/** Prefer explicit pack id; fall back to last path segment. */
export function getPackIdFromMeditoPath(
  path: string | null | undefined,
  fallbackId?: string
): string | null {
  return getIdFromMeditoPath(path) ?? fallbackId ?? null
}

export function getTrackIdFromMeditoPath(
  path: string | null | undefined,
  fallbackId?: string
): string | null {
  return getIdFromMeditoPath(path) ?? fallbackId ?? null
}
