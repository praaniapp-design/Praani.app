/**
 * Links that must open straight away for someone who has never used Praani: crisis helplines, shared
 * resets, legal pages, support and the trust pages. Everything else starts at the welcome screen.
 */
const PUBLIC_PATHS = [
  /^\/help$/,
  /^\/support$/,
  /^\/trust$/,
  /^\/security$/,
  /^\/privacy-promise$/,
  /^\/r\/[^/]+$/,
  /^\/legal\/[^/]+$/,
  /^\/(terms|privacy|refund|shipping|health)$/,
]

export function isPublicEntryPath(pathname: string | null | undefined): boolean {
  const p = (pathname ?? '').replace(/\/+$/, '') || '/'
  return PUBLIC_PATHS.some((re) => re.test(p))
}

/** True when this page load began on a public link. */
export function startedOnPublicEntry(): boolean {
  return typeof window !== 'undefined' && isPublicEntryPath(window.location?.pathname)
}
