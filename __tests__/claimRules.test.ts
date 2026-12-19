import fs from 'fs'
import path from 'path'
import {
  buildClaimTimeline,
  canEditClaim,
  cleanMobile,
  deriveOrganizationFromEmail,
  isValidIndianPin,
  normalizeClaimStatus,
  validateDelivery,
} from '../services/billing/claimRules'

const isState = (s: string) => ['Karnataka', 'Delhi'].includes(s)
const good = {
  name: 'Asha Rao',
  street: '12 MG Road, Indiranagar',
  city: 'Bengaluru',
  state: 'Karnataka',
  pin: '560038',
  mobile: '9845012345',
}

describe('claim rules', () => {
  it('server and app copies are identical', () => {
    const a = fs.readFileSync(path.join(__dirname, '../services/billing/claimRules.ts'), 'utf8')
    const b = fs.readFileSync(
      path.join(__dirname, '../supabase/functions/_shared/claimRules.ts'),
      'utf8'
    )
    expect(a).toBe(b)
  })
  it('accepts good delivery details', () => {
    expect(validateDelivery(good, isState)).toEqual({})
  })
  it('flags PIN, phone, address problems with field messages', () => {
    const e = validateDelivery(
      { ...good, pin: '056001', mobile: '1234567890', street: 'abc', state: 'Narnia' },
      isState
    )
    expect(Object.keys(e).sort()).toEqual(['mobile', 'pin', 'state', 'street'])
    expect(isValidIndianPin('12345')).toBe(false)
    expect(isValidIndianPin('560038')).toBe(true)
  })
  it('normalises +91 mobile numbers', () => {
    expect(cleanMobile('+91 98450 12345')).toBe('9845012345')
    expect(cleanMobile('09845012345')).toBe('9845012345')
  })
  it('maps statuses and the edit window', () => {
    expect(normalizeClaimStatus('dispatched')).toBe('shipped')
    expect(normalizeClaimStatus('weird')).toBe('pending')
    expect(canEditClaim('pending')).toBe(true)
    expect(canEditClaim('packed')).toBe(false)
    expect(canEditClaim('shipped')).toBe(false)
  })
  it('timeline is driven by status', () => {
    const states = (s: string) => buildClaimTimeline(s).map((x) => x.state)
    expect(states('pending')).toEqual(['current', 'upcoming', 'upcoming', 'upcoming'])
    expect(states('packed')).toEqual(['done', 'current', 'upcoming', 'upcoming'])
    expect(states('shipped')).toEqual(['done', 'done', 'current', 'upcoming'])
    expect(states('delivered')).toEqual(['done', 'done', 'done', 'done'])
    expect(
      buildClaimTimeline('packed', { createdAt: 'a', packedAt: 'b', shippedAt: 'c' }).map(
        (x) => x.at
      )
    ).toEqual(['a', 'b', null, null])
  })
  it('derives organisation from work email, not from public mail', () => {
    expect(deriveOrganizationFromEmail('a@tata-motors.com')).toBe('Tata Motors')
    expect(deriveOrganizationFromEmail('a@infosys.co.in')).toBe('Infosys')
    expect(deriveOrganizationFromEmail('a@gmail.com')).toBe('')
  })
})
