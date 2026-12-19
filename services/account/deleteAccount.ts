/**
 * Delete the signed-in member's cloud account through the delete-account edge function, then clear this
 * phone. Payment and invoice records are kept by the server where the law requires it.
 */
import type { SupabaseClient } from '@supabase/supabase-js'
import { edgeFunctionErrorMessage } from '../billing/edgeFunctionError'

export type DeleteAccountResult = { ok: true } | { ok: false; message: string }

export async function requestAccountDeletion(
  supabase: SupabaseClient
): Promise<DeleteAccountResult> {
  try {
    const { data, error } = await supabase.functions.invoke<{ ok?: boolean; error?: string }>(
      'delete-account',
      { body: { confirm: 'DELETE' } }
    )
    if (error) {
      return {
        ok: false,
        message: await edgeFunctionErrorMessage(error, 'Could not delete your account. Try again.'),
      }
    }
    if (!data?.ok) {
      return {
        ok: false,
        message: String(data?.error ?? 'Could not delete your account. Try again.'),
      }
    }
    return { ok: true }
  } catch (e) {
    return {
      ok: false,
      message:
        e instanceof Error && e.message ? e.message : 'Could not delete your account. Try again.',
    }
  }
}
