/**
 * Google member identity. No live Supabase.
 * deno test --allow-read supabase/functions/_tests/google_member_test.ts
 */
import { assert, assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { dirname, fromFileUrl, join } from 'https://deno.land/std@0.224.0/path/mod.ts'
import {
  authEmailOf,
  googleMemberUsername,
  isGoogleAuthUser,
  isGoogleMemberUsername,
  memberNeedsMobile,
} from '../_shared/googleMember.ts'

const here = dirname(fromFileUrl(import.meta.url))

Deno.test('google username fits member_accounts and is not a phone', () => {
  const id = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890'
  const username = googleMemberUsername(id)
  assertEquals(username.length, 24)
  assert(/^[a-z0-9][a-z0-9._-]{2,23}$/.test(username))
  assert(isGoogleMemberUsername(username))
  assert(!/^[6-9]\d{9}$/.test(username))
})

Deno.test('google user detection and email', () => {
  assert(
    isGoogleAuthUser({
      id: '1',
      app_metadata: { provider: 'google' },
      email: 'member@gmail.com',
    })
  )
  assert(
    isGoogleAuthUser({
      id: '1',
      identities: [{ provider: 'google' }],
    })
  )
  assert(!isGoogleAuthUser({ id: '1', app_metadata: { provider: 'email' } }))
  assertEquals(authEmailOf({ email: 'Member@Gmail.com' }), 'member@gmail.com')
  assertEquals(authEmailOf({ email: '9999999999@members.local' }), null)
})

Deno.test('reminder mobile is optional until a real Indian mobile is stored', () => {
  assert(memberNeedsMobile({ username: googleMemberUsername('abc') }))
  assert(!memberNeedsMobile({ username: '9845012345' }))
  assert(!memberNeedsMobile({ username: 'g012345678901234567890123', reminder_mobile: '9845012345' }))
})

Deno.test('member-auth links Google without replacing the session', () => {
  const src = Deno.readTextFileSync(join(here, '../member-auth/index.ts'))
  assert(src.includes("action === 'link-google'"))
  assert(src.includes("action === 'save-reminder-mobile'"))
  assert(src.includes('ensureGoogleMember'))
  assert(src.includes("member.auth_provider ?? '') === 'google'"))
})

Deno.test('razorpay create and verify do not require a phone', () => {
  const create = Deno.readTextFileSync(join(here, '../create-razorpay-order/index.ts'))
  const verify = Deno.readTextFileSync(join(here, '../verify-razorpay-payment/index.ts'))
  assert(create.includes('Sign in before paying.'))
  assert(!create.includes('Sign in with your mobile number before paying.'))
  assert(create.includes('payer_email'))
  assert(create.includes('ensureGoogleMember'))
  assert(verify.includes('payer_email'))
  assert(verify.includes('ensureGoogleMember'))
})

Deno.test('welcome kit claim stores the Google account email', () => {
  const src = Deno.readTextFileSync(join(here, '../submit-welcome-kit-claim/index.ts'))
  assert(src.includes('account_email'))
  assert(src.includes('workEmailDeclared'))
})

Deno.test('ensureGoogleMember uses upsert on user_id and survives concurrent duplicate race', async () => {
  const { ensureGoogleMember } = await import('../_shared/googleMember.ts')
  const userId = '11111111-2222-3333-4444-555555555555'
  const username = googleMemberUsername(userId)
  let selectCalls = 0
  let upsertOpts: Record<string, unknown> | null = null
  const savedRow = {
    user_id: userId,
    username,
    full_name: 'Test Member',
    organization_name: null,
    member_type: null,
    work_email: null,
    auth_email: 'member@gmail.com',
    reminder_mobile: null,
    billing_mobile: null,
  }
  const fakeAdmin = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            selectCalls += 1
            // Call 1: initial lookup by user_id -> null (race window)
            // Call 2: lookup by auth_email -> null (race window)
            // Call 3: reload by user_id after upsert -> row created by concurrent request
            if (selectCalls <= 2) return { data: null, error: null }
            return { data: savedRow, error: null }
          },
        }),
      }),
      upsert: async (_row: unknown, opts: Record<string, unknown>) => {
        upsertOpts = opts
        return { error: { code: '23505', message: 'duplicate key value violates unique constraint' } }
      },
    }),
  }
  const res = await ensureGoogleMember(fakeAdmin, {
    id: userId,
    email: 'member@gmail.com',
    app_metadata: { provider: 'google' },
    user_metadata: { full_name: 'Test Member' },
  })
  assertEquals(upsertOpts, { onConflict: 'user_id', ignoreDuplicates: true })
  assert(res.ok)
  if (res.ok) {
    assertEquals(res.username, username)
    assertEquals(res.authEmail, 'member@gmail.com')
    assertEquals(res.needsMobile, true)
  }
})

Deno.test('email OTP user detection excludes synthetic phone emails', async () => {
  const { isEmailOtpAuthUser, isEmailOrGoogleAuthUser, authProviderOf } = await import(
    '../_shared/googleMember.ts'
  )
  assert(
    isEmailOtpAuthUser({
      id: '2',
      app_metadata: { provider: 'email' },
      email: 'member@company.in',
    })
  )
  assert(
    isEmailOrGoogleAuthUser({
      id: '2',
      app_metadata: { provider: 'email' },
      email: 'member@company.in',
    })
  )
  assertEquals(
    authProviderOf({
      id: '2',
      app_metadata: { provider: 'email' },
      email: 'member@company.in',
    }),
    'email'
  )
  assert(
    !isEmailOtpAuthUser({
      id: '3',
      app_metadata: { provider: 'email' },
      email: '9845012345@members.local',
    })
  )
})

Deno.test('ensureGoogleMember links Email OTP sessions with authProvider=email', async () => {
  const { ensureGoogleMember } = await import('../_shared/googleMember.ts')
  const userId = '22222222-3333-4444-5555-666666666666'
  const username = googleMemberUsername(userId)
  const upsertedRows: Record<string, unknown>[] = []
  let selectCalls = 0
  const savedRow = {
    user_id: userId,
    username,
    full_name: null,
    organization_name: null,
    member_type: null,
    work_email: null,
    auth_email: 'member@company.in',
    reminder_mobile: null,
    billing_mobile: null,
  }
  const fakeAdmin = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            selectCalls += 1
            if (selectCalls <= 2) return { data: null, error: null }
            return { data: savedRow, error: null }
          },
        }),
      }),
      upsert: async (row: Record<string, unknown>) => {
        upsertedRows.push(row)
        return { error: null }
      },
    }),
  }
  const res = await ensureGoogleMember(fakeAdmin, {
    id: userId,
    email: 'member@company.in',
    app_metadata: { provider: 'email' },
  })
  assert(res.ok)
  if (res.ok) {
    assertEquals(res.authProvider, 'email')
    assertEquals(res.authEmail, 'member@company.in')
    assertEquals(upsertedRows[0]?.auth_provider, 'email')
  }

  const rejected = await ensureGoogleMember(fakeAdmin, {
    id: userId,
    email: '9845012345@members.local',
    app_metadata: { provider: 'email' },
  })
  assertEquals(rejected.ok, false)
  if (!rejected.ok) {
    assertEquals(rejected.status, 403)
  }
})
