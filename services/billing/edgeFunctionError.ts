import { FunctionsHttpError } from '@supabase/supabase-js'

/**
 * Prefer the JSON `{ error }` body from an Edge Function over the SDK's
 * generic "non-2xx status code" message.
 */
export async function edgeFunctionErrorMessage(
  error: unknown,
  fallback = 'Request failed. Try again.'
): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = (await error.context.json()) as { error?: string; message?: string }
      const msg = String(body?.error ?? body?.message ?? '').trim()
      if (msg) {
        return msg
      }
    } catch {
      // ignore parse errors
    }
  }
  if (error instanceof Error && error.message.trim()) {
    const msg = error.message.trim()
    // Never surface SDK transport strings — callers pass a human fallback.
    if (
      /edge function returned a non-2xx|failed to send a request to the edge function|relay error invoking the edge function|failed to fetch|network request failed/i.test(
        msg
      )
    ) {
      return fallback
    }
    return msg
  }
  return fallback
}
