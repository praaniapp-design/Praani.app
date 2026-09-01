/** Response normalization helpers (no network/auth dependencies). */

export function normalizePackListResponse(response: unknown): unknown[] {
  if (Array.isArray(response)) {
    return response
  }
  if (response && typeof response === 'object') {
    const obj = response as Record<string, unknown>
    if (Array.isArray(obj.data)) {
      return obj.data
    }
    if (Array.isArray(obj.results)) {
      return obj.results
    }
  }
  throw new Error('Unexpected packs response format')
}
