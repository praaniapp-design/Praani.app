import { Platform, Alert } from 'react-native'
import Constants from 'expo-constants'
import type { SupabaseClient } from '@supabase/supabase-js'
import { ensureKitAuthSession } from '../billing/runBillingSync'
import { getSupabase } from '../billing/supabase'
import { DEFAULT_PUSH_PREFS, type PushPrefs } from './pushSchedule'

function readVapidPublicKey(): string {
  const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>
  return extra.vapidPublicKey ?? ''
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(base64)
  const output = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i)
  }
  return output
}

async function confirmPushPrompt(): Promise<boolean> {
  if (Platform.OS !== 'web') {
    return false
  }
  if (typeof Notification === 'undefined') {
    return false
  }
  if (Notification.permission === 'granted') {
    return true
  }
  if (Notification.permission === 'denied') {
    return false
  }
  return new Promise((resolve) => {
    Alert.alert(
      'Stay updated',
      'Allow reminders and headphone dispatch updates after you install the app.',
      [
        { text: 'Dismiss', style: 'cancel', onPress: () => resolve(false) },
        {
          text: 'Allow',
          onPress: () => {
            void Notification.requestPermission().then((p) => resolve(p === 'granted'))
          },
        },
      ]
    )
  })
}

export async function subscribeWebPush(): Promise<boolean> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return false
  }
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return false
  }

  const vapid = readVapidPublicKey()
  if (!vapid) {
    return false
  }

  const allowed = await confirmPushPrompt()
  if (!allowed) {
    return false
  }

  await ensureKitAuthSession()
  const supabase = getSupabase()
  if (!supabase) {
    return false
  }

  const registration = await navigator.serviceWorker.ready
  let subscription = await registration.pushManager.getSubscription()
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapid) as BufferSource,
    })
  }

  const json = subscription.toJSON()
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
    return false
  }

  const payload = {
    endpoint: json.endpoint,
    p256dh: json.keys.p256dh,
    auth: json.keys.auth,
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
  }

  const { error } = await supabase.functions.invoke('save-push-subscription', { body: payload })
  if (error) {
    await savePushSubscriptionLocal(supabase, payload)
  }
  return true
}

export async function ensurePushAfterInstall(isInstalled: boolean): Promise<void> {
  if (!isInstalled) {
    return
  }
  const asked = typeof localStorage !== 'undefined' ? localStorage.getItem('@pwa/push-asked') : null
  if (asked === '1') {
    return
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('@pwa/push-asked', '1')
  }
  try {
    await subscribeWebPush()
  } catch {
    /* non-fatal */
  }
}

/** Direct table upsert fallback if Edge Function not deployed yet. */
export async function savePushSubscriptionLocal(
  supabase: SupabaseClient,
  payload: { endpoint: string; p256dh: string; auth: string; userAgent?: string }
): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Not signed in')
  }
  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: user.id,
      endpoint: payload.endpoint,
      p256dh: payload.p256dh,
      auth: payload.auth,
      user_agent: payload.userAgent ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'endpoint' }
  )
  if (error) {
    throw new Error(error.message)
  }
}

/* ---------- Reminders that reach a closed app ---------- */
const PUSH_PREFS_KEY = 'praani.push.prefs.v1'
export function pushAvailable(): boolean {
  return (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    !!readVapidPublicKey()
  )
}
export function loadPushPrefs(): PushPrefs & { on: boolean } {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(PUSH_PREFS_KEY) : null
    return { on: false, ...DEFAULT_PUSH_PREFS, ...(raw ? JSON.parse(raw) : {}) }
  } catch {
    return { on: false, ...DEFAULT_PUSH_PREFS }
  }
}
export function savePushPrefs(p: ReturnType<typeof loadPushPrefs>): void {
  try {
    localStorage.setItem(PUSH_PREFS_KEY, JSON.stringify(p))
  } catch {
    /* ignore */
  }
}

/**
 * Subscribe (if needed) and save the schedule on the server. Needs a signed-in member and a VAPID key.
 * Returns a reason when it cannot, so the screen can explain honestly.
 */
export async function syncClosedAppReminders(
  on: boolean,
  schedule: unknown
): Promise<'ok' | 'off' | 'unsupported' | 'signed-out' | 'denied' | 'error'> {
  if (!pushAvailable()) return 'unsupported'
  const supabase = getSupabase()
  if (!supabase) return 'unsupported'
  await ensureKitAuthSession().catch(() => undefined)
  const { data } = await supabase.auth.getSession()
  if (!data?.session) return 'signed-out'
  const registration = await navigator.serviceWorker.ready
  let sub = await registration.pushManager.getSubscription()
  if (!on) {
    if (sub) {
      const j = sub.toJSON()
      await supabase.functions
        .invoke('save-push-subscription', {
          body: {
            endpoint: j.endpoint,
            p256dh: j.keys?.p256dh,
            auth: j.keys?.auth,
            remindersOn: false,
            schedule,
          },
        })
        .catch(() => undefined)
    }
    return 'off'
  }
  if (typeof Notification !== 'undefined' && Notification.permission !== 'granted') {
    const p = await Notification.requestPermission()
    if (p !== 'granted') return 'denied'
  }
  if (!sub) {
    sub = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(readVapidPublicKey()) as BufferSource,
    })
  }
  const j = sub.toJSON()
  const { error } = await supabase.functions.invoke('save-push-subscription', {
    body: {
      endpoint: j.endpoint,
      p256dh: j.keys?.p256dh,
      auth: j.keys?.auth,
      userAgent: navigator.userAgent,
      remindersOn: true,
      schedule,
    },
  })
  return error ? 'error' : 'ok'
}
