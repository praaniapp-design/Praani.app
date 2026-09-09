export function toUserFacingError(error: unknown, fallback: string): string {
  if (error == null) {
    return fallback
  }
  const raw = error instanceof Error ? error.message : String(error)
  // Never leak stack traces, supabase URLs, JWT, razorpay keys
  if (/jwt|apikey|supabase\.co|stack|econnrefused|network request failed/i.test(raw)) {
    return fallback
  }
  if (/edge function returned a non-2xx/i.test(raw)) {
    return fallback
  }
  // Allow short human messages already from our edge functions
  if (raw.length > 0 && raw.length < 160 && !/[{}[\]<>]/.test(raw)) {
    return raw
  }
  return fallback
}
