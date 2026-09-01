import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform } from 'react-native'
import { getBillingExtra, isBillingConfigured } from './billingConfig'

let singleton: SupabaseClient | null = null

export function getSupabase(): SupabaseClient | null {
  if (!isBillingConfigured()) {
    return null
  }
  if (singleton) {
    return singleton
  }
  const { supabaseUrl, supabaseAnonKey } = getBillingExtra()
  singleton = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storage: AsyncStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: Platform.OS === 'web',
    },
  })
  return singleton
}

export function resetSupabaseSingleton(): void {
  singleton = null
}
