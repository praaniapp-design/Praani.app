import type { AppDispatch, RootState } from '../../redux/store'
import { isBillingConfigured } from '../billing/billingConfig'
import { getSupabase } from '../billing/supabase'
import { hydrateDailyRoutine } from '../../redux/dailyRoutineSlice'
import { hydrateHomePrefs } from '../../redux/homePrefsSlice'
import { hydrateMeditation } from '../../redux/meditationSlice'
import { hydrateMood } from '../../redux/moodSlice'
import { hydrateYoga } from '../../redux/yogaSlice'
import {
  markPulled,
  markPushed,
  setLastSyncedUserId,
  setSyncError,
  setSyncStatus,
} from '../../redux/syncSlice'

/**
 * Redux slices that are mirrored to Supabase `user_app_state` (one JSON row
 * per user per slice) for cross-device "auto update". `billing` and `sync`
 * are deliberately excluded — billing is per-install, sync is local
 * bookkeeping.
 */
export const SYNC_SLICES = ['yoga', 'mood', 'dailyRoutine', 'homePrefs', 'meditation'] as const
export type SyncSliceName = (typeof SYNC_SLICES)[number]

type CloudRow = {
  slice: string
  state: Record<string, unknown> | null
  client_updated_at: string
  updated_at: string
}

function hydrateSlice(
  dispatch: AppDispatch,
  slice: SyncSliceName,
  payload: Record<string, unknown>
) {
  switch (slice) {
    case 'yoga':
      dispatch(hydrateYoga(payload))
      return
    case 'mood':
      dispatch(hydrateMood(payload))
      return
    case 'dailyRoutine':
      dispatch(hydrateDailyRoutine(payload))
      return
    case 'homePrefs':
      dispatch(hydrateHomePrefs(payload))
      return
    case 'meditation':
      dispatch(hydrateMeditation(payload))
      return
  }
}

/**
 * Pull cloud state for the signed-in user and hydrate local redux for any
 * slice where the cloud copy is newer than what this device last pushed.
 * Safe to call any time — no-ops if Supabase isn't configured or there's no
 * session yet. Never throws; failures are surfaced via `sync.lastError`.
 */
export async function pullUserState(
  dispatch: AppDispatch,
  getState: () => RootState
): Promise<void> {
  if (!isBillingConfigured()) {
    return
  }
  const supabase = getSupabase()
  if (!supabase) {
    return
  }

  try {
    dispatch(setSyncStatus('syncing'))

    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user) {
      dispatch(setSyncStatus('idle'))
      return
    }

    dispatch(setLastSyncedUserId(user.id))

    const { data, error } = await supabase
      .from('user_app_state')
      .select('slice, state, client_updated_at, updated_at')
      .eq('user_id', user.id)
    if (error) {
      throw new Error(error.message)
    }

    const rows = (data ?? []) as CloudRow[]
    const byCloud = new Map(rows.map((r) => [r.slice, r]))
    const { sync } = getState()
    const now = new Date().toISOString()

    for (const slice of SYNC_SLICES) {
      const row = byCloud.get(slice)
      if (!row || !row.state || typeof row.state !== 'object') {
        continue
      }

      const lastPushed = sync.lastPushedAt[slice]
      const cloudIsNewer =
        !lastPushed || new Date(row.updated_at).getTime() > new Date(lastPushed).getTime()
      if (cloudIsNewer) {
        hydrateSlice(dispatch, slice, row.state)
        dispatch(markPulled({ slice, at: now }))
      }
    }

    dispatch(setSyncStatus('idle'))
  } catch (e) {
    dispatch(setSyncError(e instanceof Error ? e.message : String(e)))
  }
}

/**
 * Push the current local state for the given slices (default: all synced
 * slices) up to Supabase. Call this debounced after redux store changes.
 * Never throws; failures are surfaced via `sync.lastError` and simply
 * retried on the next change.
 */
export async function pushUserState(
  dispatch: AppDispatch,
  getState: () => RootState,
  slices: readonly SyncSliceName[] = SYNC_SLICES
): Promise<void> {
  if (!isBillingConfigured() || slices.length === 0) {
    return
  }
  const supabase = getSupabase()
  if (!supabase) {
    return
  }

  try {
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user) {
      return
    }

    const state = getState()
    const now = new Date().toISOString()

    const rows = slices.map((slice) => ({
      user_id: user.id,
      slice,
      state: state[slice] as unknown as Record<string, unknown>,
      client_updated_at: now,
    }))

    const { error } = await supabase
      .from('user_app_state')
      .upsert(rows, { onConflict: 'user_id,slice' })
    if (error) {
      throw new Error(error.message)
    }

    for (const slice of slices) {
      dispatch(markPushed({ slice, at: now }))
    }
    dispatch(setSyncError(null))
  } catch (e) {
    dispatch(setSyncError(e instanceof Error ? e.message : String(e)))
  }
}

/**
 * Best-effort push of profile-facing fields (display name, onboarding
 * answers) to `public.profiles`. Failures are swallowed — local redux
 * remains the source of truth for the UI either way.
 */
export async function pushProfileFields(fields: {
  displayName?: string | null
  onboardingGoal?: string | null
  onboardingExperience?: string | null
}): Promise<void> {
  if (!isBillingConfigured()) {
    return
  }
  const supabase = getSupabase()
  if (!supabase) {
    return
  }

  try {
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser()
    if (userErr || !user) {
      return
    }

    const payload: Record<string, unknown> = { id: user.id, updated_at: new Date().toISOString() }
    if (fields.displayName !== undefined) {
      payload.display_name = fields.displayName
    }
    if (fields.onboardingGoal !== undefined) {
      payload.onboarding_goal = fields.onboardingGoal
    }
    if (fields.onboardingExperience !== undefined) {
      payload.onboarding_experience = fields.onboardingExperience
    }

    await supabase.from('profiles').upsert(payload, { onConflict: 'id' })
  } catch {
    // best-effort only
  }
}
