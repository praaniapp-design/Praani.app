import fs from 'fs'
import path from 'path'

const root = path.join(__dirname, '..')
const read = (p: string) => fs.readFileSync(path.join(root, p), 'utf8')

describe('earbuds claim: backend and app agree', () => {
  const mig = read('supabase/migrations/20261015120000_claim_fulfilment_states.sql')
  it('database allows every status the app can show', () => {
    for (const s of ['pending', 'packed', 'shipped', 'delivered', 'cancelled']) {
      expect(mig).toContain(`'${s}'`)
    }
    expect(mig).toContain("'^[1-9][0-9]{5}$'")
  })
  it('submit and update functions validate with the shared rules', () => {
    for (const f of ['submit-welcome-kit-claim', 'update-welcome-kit-claim']) {
      const src = read(`supabase/functions/${f}/index.ts`)
      expect(src).toContain('validateDelivery')
      expect(src).toContain('_shared/claimRules.ts')
    }
    expect(read('supabase/functions/update-welcome-kit-claim/index.ts')).toContain('canEditClaim')
    expect(read('supabase/functions/update-welcome-kit-claim/index.ts')).toContain(
      ".eq('status', 'pending')"
    )
  })
  it('config lists the real function names with JWT on', () => {
    const cfg = read('supabase/config.toml')
    expect(cfg).toMatch(/\[functions\.submit-welcome-kit-claim\]\s*verify_jwt = true/)
    expect(cfg).toMatch(/\[functions\.update-welcome-kit-claim\]\s*verify_jwt = true/)
    expect(cfg).not.toContain('submit-headphone-claim')
  })
  it('members cannot insert claims directly', () => {
    expect(mig).toContain('drop policy if exists "headphone_claims_insert_own"')
  })
})
