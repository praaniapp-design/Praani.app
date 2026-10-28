import { hasConsent } from '../privacy/consent'
/**
 * Fire-and-forget client error reporter → Supabase app_error_logs.
 * Never throws; never blocks UX. Safe to call from catch / ErrorBoundary.
 */
import Constants from 'expo-constants'
import { getOrCreateInstallId } from '../billing/installId'
import { getSupabase } from '../billing/supabase'

export type ClientErrorType = 'crash' | 'api' | 'payment' | 'auth' | 'otp' | 'unknown'

function resolveAppVersion(): string | null {
  try {
    const fromExpo = Constants.expoConfig?.version
    if (fromExpo) {
      return String(fromExpo)
    }
    if (Constants.nativeAppVersion) {
      return String(Constants.nativeAppVersion)
    }
  } catch {
    /* ignore */
  }
  return null
}

export async function reportError(opts: {
  errorType: ClientErrorType
  message: string
  context?: Record<string, unknown>
}): Promise<void> {
  const message = String(opts.message ?? '')
    .trim()
    .slice(0, 2000)
  if (!message) {
    return
  }

  if (!hasConsent('errors')) {
    return
  }
  try {
    const supabase = getSupabase()
    if (!supabase) {
      return
    }
    let installId: string | null = null
    try {
      installId = await getOrCreateInstallId()
    } catch {
      /* optional */
    }

    await supabase.functions.invoke('log-client-error', {
      body: {
        installId: installId || undefined,
        errorType: opts.errorType,
        message,
        context: opts.context ?? undefined,
        appVersion: resolveAppVersion() || undefined,
      },
    })
  } catch (e) {
    if (__DEV__) {
      console.warn('[reportError] failed', e)
    }
  }
}
