import { RESETS } from '../moment/content/resets'
import { freeResetIds } from '../moment/logic/access'
import { buildResetLink, isShareableReset, resetShareMessage } from '../services/share/resetLink'

describe('share a reset', () => {
  const free = [...freeResetIds()].filter((id) => RESETS.some((r) => r.id === id))
  it('links to exactly one reset on the site', () => {
    expect(buildResetLink('just-need-a-reset')).toBe('https://praani.app/r/just-need-a-reset')
  })
  it('only free, real resets are shareable', () => {
    expect(free.length).toBeGreaterThan(0)
    for (const id of free) expect(isShareableReset(id)).toBe(true)
    const paid = RESETS.find((r) => !freeResetIds().has(r.id))!
    expect(isShareableReset(paid.id)).toBe(false)
    expect(isShareableReset('nope')).toBe(false)
    expect(isShareableReset('')).toBe(false)
  })
  it('message has no numbers, prices or claims', () => {
    const m = resetShareMessage(free[0])
    expect(m).not.toMatch(/₹|\d{2,}%|rated|reviews/i)
  })
})
