/**
 * Delete-account rules. Pure TypeScript (no Deno or React imports) so jest can test them.
 *
 * What a member can delete: everything about how they use Praani (profile, practice, saved app state,
 * reminders, login details). What we must keep: payment and invoice records, and the delivery record of
 * a paid earbuds claim. For those we keep the row but remove the person: the login is renamed and
 * locked, and a finished claim has its name, mobile and address blanked.
 */

export const DELETE_CONFIRM_WORD = 'DELETE'
export const ANON_NAME = 'Deleted member'

/** A parcel that is still moving cannot lose its address. Finished or cancelled claims can. */
export function claimBlocksDeletion(status: unknown): boolean {
  const s = String(status ?? '')
    .trim()
    .toLowerCase()
  return s === 'pending' || s === 'packed' || s === 'shipped' || s === 'dispatched'
}

export function isConfirmed(body: unknown): boolean {
  const word = (body as { confirm?: unknown } | null)?.confirm
  return typeof word === 'string' && word.trim().toUpperCase() === DELETE_CONFIRM_WORD
}

export type RetainedRecords = { payments: number; claims: number; subscriptions: number }

/** Delete the login only when no legally required record points at it; otherwise rename and lock it. */
export function authAction(retained: RetainedRecords): 'delete' | 'anonymize' {
  return retained.payments + retained.claims + retained.subscriptions > 0 ? 'anonymize' : 'delete'
}

export function anonymizedEmail(userId: string): string {
  return `deleted-${userId}@deleted.invalid`
}

/** Blanked fields for a finished claim (all columns here are NOT NULL, so they get a neutral value). */
export function scrubbedClaimFields(): Record<string, string | null> {
  return {
    full_name: ANON_NAME,
    organization_name: 'Deleted',
    ec_no: 'deleted',
    branch_address: 'Deleted',
    mobile: 'deleted',
    organization_email: null,
    address_line1: null,
    address_line2: null,
    city: null,
    state: null,
    pincode: null,
  }
}
