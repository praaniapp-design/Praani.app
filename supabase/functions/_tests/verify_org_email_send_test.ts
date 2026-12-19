/**
 * verify-org-email send-ordering regressions.
 *
 * A failed Resend call must not clear work_email_verified_at. The member row
 * is mutated only after the provider accepts delivery; failed sends invalidate
 * the freshly issued token.
 *
 *   deno test --allow-read supabase/functions/_tests/verify_org_email_send_test.ts
 */
import { assert, assertStringIncludes } from 'https://deno.land/std@0.224.0/assert/mod.ts'
import { dirname, fromFileUrl, join } from 'https://deno.land/std@0.224.0/path/mod.ts'

const here = dirname(fromFileUrl(import.meta.url))

Deno.test('verify-org-email: member_accounts pending update is after successful send', () => {
  const src = Deno.readTextFileSync(join(here, '../verify-org-email/index.ts'))

  const sendActionIdx = src.indexOf("if (action === 'send')")
  assert(sendActionIdx > 0, 'must have send action')
  const sendSection = src.slice(sendActionIdx)
  const sendFailIdx = sendSection.indexOf('if (!sendRes.ok)')
  const pendingIdx = sendSection.indexOf('work_email_pending: email')
  assert(sendFailIdx > 0, 'must check sendRes.ok')
  assert(pendingIdx > 0, 'must set work_email_pending')
  assert(
    pendingIdx > sendFailIdx,
    'work_email_pending must be written only after the sendRes.ok branch (not before send)'
  )

  // The failure path must invalidate the token so a dead link cannot be redeemed.
  const failBlock = sendSection.slice(sendFailIdx, pendingIdx)
  assertStringIncludes(failBlock, 'token_hash')
  assert(
    failBlock.includes('used_at') || failBlock.includes('used_at:'),
    'failed send must mark the token used'
  )
})

Deno.test('verify-org-email: GET does not consume the token (scanner-safe)', () => {
  const src = Deno.readTextFileSync(join(here, '../verify-org-email/index.ts'))
  assertStringIncludes(src, "req.method === 'GET'")
  assert(
    src.includes('Confirm my email') || src.includes('Confirm your work email'),
    'GET must render a confirm button rather than spending the token'
  )
})

Deno.test('verify-org-email: does not leak RESEND_FROM / config into client errors', () => {
  const src = Deno.readTextFileSync(join(here, '../verify-org-email/index.ts'))
  assert(
    !src.includes('set RESEND_FROM') && !src.includes('Email provider is in test mode'),
    'must not surface operator config instructions to members'
  )
  assert(
    !/Email sending is not configured/i.test(src),
    'must not return raw "not configured" to clients'
  )
})
