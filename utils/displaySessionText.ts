/** Sanitize API titles for display — never use for IDs, paths, or billing keys. */
export function displaySessionTitle(raw: string): string {
  return raw
    .replace(/\bmedito\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}
