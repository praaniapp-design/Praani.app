export const FULL_PAISE = 400000
export const CORPORATE_PAISE = 200000

export type MemberType = 'corporate' | 'other'

export function planFromMemberType(type: string | null | undefined): {
  plan: 'annual_full' | 'annual_corporate'
  amountPaise: number
  memberType: MemberType
} {
  if (type === 'corporate') {
    return { plan: 'annual_corporate', amountPaise: CORPORATE_PAISE, memberType: 'corporate' }
  }
  return { plan: 'annual_full', amountPaise: FULL_PAISE, memberType: 'other' }
}
