/** Resolve a catalog media field. Only full https URLs and Praani pseudo-schemes are valid; relative paths have no host. */
export function resolveListenMediaUrl(urlOrPath: string | null | undefined): string {
  if (!urlOrPath?.trim()) {
    return ''
  }
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
    return urlOrPath
  }
  return ''
}

export function resolveListenCoverUrl(urlOrPath: string | null | undefined): string | null {
  const resolved = resolveListenMediaUrl(urlOrPath)
  return resolved || null
}
