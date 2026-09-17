/**
 * Wave 0 RLS / migration regression contract tests.
 *
 * Reads the security-hardening migration as text — no database required.
 * Run:
 *   deno test --allow-read supabase/functions/_tests/rls_policy_regressions_test.ts
 */
import { assert, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { dirname, fromFileUrl, join } from 'https://deno.land/std@0.224.0/path/mod.ts'

const here = dirname(fromFileUrl(import.meta.url))
const migrationPath = join(here, '../../migrations/20260907160000_security_hardening_wave0.sql')

Deno.test('Wave 0 migration: drops headphone_claims_insert_own', () => {
  const sql = Deno.readTextFileSync(migrationPath)
  assert(
    /drop\s+policy\s+if\s+exists\s+"headphone_claims_insert_own"/i.test(sql),
    'migration must drop policy headphone_claims_insert_own'
  )
})

Deno.test('Wave 0 migration: adds pin_failed_attempts and pin_locked_until', () => {
  const sql = Deno.readTextFileSync(migrationPath)
  assertStringIncludes(sql, 'pin_failed_attempts')
  assertStringIncludes(sql, 'pin_locked_until')
})

Deno.test('leads open view: revoke from anon/authenticated', () => {
  const sql = Deno.readTextFileSync(
    join(here, '../../migrations/20260917153000_revoke_onboarding_leads_open_view.sql')
  )
  assertStringIncludes(sql, 'v_onboarding_leads_open')
  assert(
    /revoke\s+all\s+on\s+public\.v_onboarding_leads_open/i.test(sql),
    'must revoke v_onboarding_leads_open from API roles'
  )
})
