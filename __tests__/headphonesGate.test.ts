import {
  dayKey,
  shouldShowHeadphonesGate,
  markHeadphonesGateSeen,
  readHeadphonesGate,
} from '../services/headphonesGate'

describe('headphones gate', () => {
  const now = new Date(2026, 9, 15, 10)
  it('shows on first run', () => {
    expect(shouldShowHeadphonesGate({ optOut: false, lastShownDay: null }, now)).toBe(true)
  })
  it('shows once per day', () => {
    expect(shouldShowHeadphonesGate({ optOut: false, lastShownDay: dayKey(now) }, now)).toBe(false)
    expect(shouldShowHeadphonesGate({ optOut: false, lastShownDay: '2026-10-14' }, now)).toBe(true)
  })
  it("never shows after Don't show again", () => {
    expect(shouldShowHeadphonesGate({ optOut: true, lastShownDay: null }, now)).toBe(false)
  })
  it('persists seen and opt-out', async () => {
    await markHeadphonesGateSeen({}, now)
    expect((await readHeadphonesGate()).lastShownDay).toBe(dayKey(now))
    await markHeadphonesGateSeen({ optOut: true }, now)
    expect((await readHeadphonesGate()).optOut).toBe(true)
  })
})
