import { isBackendV2 } from '../services/billing/backendCompat'
import { submitHeadphoneClaim } from '../services/billing/kitCheckout'

describe('backend compat switch', () => {
  it('is off unless explicitly enabled', () => {
    expect(isBackendV2({})).toBe(false)
    expect(isBackendV2({ EXPO_PUBLIC_BACKEND_V2: '' })).toBe(false)
    expect(isBackendV2({ EXPO_PUBLIC_BACKEND_V2: 'false' })).toBe(false)
    expect(isBackendV2({ EXPO_PUBLIC_BACKEND_V2: 'true' })).toBe(true)
    expect(isBackendV2({ EXPO_PUBLIC_BACKEND_V2: ' 1 ' })).toBe(true)
  })

  it('claim submit also carries the combined address the older function requires', async () => {
    const invoke = jest.fn().mockResolvedValue({ data: { ok: true, claimId: 'c1' }, error: null })
    const supabase = { functions: { invoke } } as never
    await submitHeadphoneClaim(supabase, {
      name: 'A B',
      street: '12 MG Road',
      line2: 'Near park',
      city: 'Pune',
      state: 'Maharashtra',
      pin: '411001',
      mobile: '9876543210',
      organizationEmail: 'a@corp.in',
      ecNo: 'E1',
    })
    const body = invoke.mock.calls[0][1].body
    expect(body.branchAddress).toBe('12 MG Road\nNear park\nPune, Maharashtra 411001')
    expect(body.street).toBe('12 MG Road')
    expect(body.pin).toBe('411001')
  })
})
