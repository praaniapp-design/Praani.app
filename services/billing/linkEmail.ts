import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Link an email to the current (often anonymous) Supabase user.
 * User receives a confirmation link per Supabase Auth settings.
 */
export async function requestEmailLink(supabase: SupabaseClient, email: string): Promise<void> {
  const trimmed = email.trim()
  if (!trimmed) {
    throw new Error('Enter an email address')
  }

  const { error } = await supabase.auth.updateUser({ email: trimmed })
  if (error) {
    throw new Error(error.message)
  }
}
