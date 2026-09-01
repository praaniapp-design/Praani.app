/** Sanitize API titles for display — never use for IDs, paths, or billing keys. */
export function displaySessionTitle(raw: unknown): string {
  if (typeof raw !== 'string') {
    return ''
  }
  return raw
    .replace(/\bmedito\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}
