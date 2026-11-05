export function toUserFacingError(error: unknown, fallback: string): string {
  if (error == null) {
    return fallback
  }
  const raw = error instanceof Error ? error.message : String(error)
  // Never leak stack traces, supabase URLs, JWT, razorpay keys, or SDK transport noise
  if (
    /jwt|apikey|supabase\.co|stack|econnrefused|network request failed|failed to fetch|load failed|aborterror/i.test(
      raw
    )
  ) {
    return fallback
  }
  // Supabase Functions SDK (FunctionsHttpError / FunctionsFetchError / FunctionsRelayError)
  if (
    /edge function returned a non-2xx|failed to send a request to the edge function|relay error invoking the edge function/i.test(
      raw
    )
  ) {
    return fallback
  }
  // Allow short human messages already from our edge functions
  if (raw.length > 0 && raw.length < 160 && !/[{}[\]<>]/.test(raw)) {
    return raw
  }
  return fallback
}
