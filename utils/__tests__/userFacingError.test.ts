import { toUserFacingError } from '../userFacingError'

describe('toUserFacingError', () => {
  const fb = 'Payment could not be completed.'

  it('hides Supabase Functions SDK transport errors', () => {
    expect(toUserFacingError(new Error('Failed to send a request to the Edge Function'), fb)).toBe(
      fb
    )
    expect(
      toUserFacingError(new Error('Edge Function returned a non-2xx status code'), fb)
    ).toBe(fb)
    expect(toUserFacingError(new Error('Relay Error invoking the Edge Function'), fb)).toBe(fb)
  })

  it('keeps short human edge-function messages', () => {
    expect(toUserFacingError(new Error('Payment row not found'), fb)).toBe('Payment row not found')
  })
})
