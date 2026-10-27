import { WORKDAY_MOMENTS } from '../moment/content/moments'
import { HELPLINES, EMERGENCY } from '../moment/content/helplines'
import { RESET_BY_ID } from '../moment/content/resets'
import { formatMinutes, reminderCopy } from '../services/notifications/reminders'
import { ProductCopy } from '../constants/ProductCopy'

describe('workday moments', () => {
  it('each label opens a real reset', () => {
    for (const m of WORKDAY_MOMENTS) {
      expect(RESET_BY_ID[m.trackId]).toBeDefined()
    }
  })
  it('has unique ids and plain labels', () => {
    expect(new Set(WORKDAY_MOMENTS.map((m) => m.id)).size).toBe(WORKDAY_MOMENTS.length)
    expect(WORKDAY_MOMENTS.map((m) => m.label)).toEqual(
      expect.arrayContaining(['Before a meeting', 'End of day'])
    )
  })
})

describe('helplines', () => {
  it('lists the verified numbers with a source and hours', () => {
    const byId = Object.fromEntries(HELPLINES.map((h) => [h.id, h]))
    expect(byId['tele-manas'].dial).toBe('14416')
    expect(byId['kiran'].dial).toBe('18005990019')
    expect(byId['icall'].dial).toBe('9152987821')
    expect(EMERGENCY.dial).toBe('112')
    for (const h of HELPLINES) {
      expect(h.source.length).toBeGreaterThan(3)
      expect(h.when.length).toBeGreaterThan(3)
    }
  })
})

describe('reminders', () => {
  it('formats minutes after midnight', () => {
    expect(formatMinutes(14 * 60 + 45)).toBe('2:45 pm')
    expect(formatMinutes(0)).toBe('12:00 am')
    expect(formatMinutes(12 * 60)).toBe('12:00 pm')
  })
  it('keeps the copy short and non-clinical', () => {
    const c = reminderCopy('Before a meeting')
    expect(c.title).toBe('Before a meeting')
    expect(c.body.length).toBeLessThan(60)
  })
})

describe('offer copy', () => {
  it('leads with free wireless earbuds and states the pricing as agreed', () => {
    const m = ProductCopy.membership
    expect(m.headline).toMatch(/free wireless earbuds/i)
    expect(m.kitShipLine).toMatch(/ships after payment/i)
    const all = JSON.stringify(ProductCopy)
    expect(all).not.toMatch(/reimburs|bank/i)
    expect(all).toMatch(/₹1,999/)
    expect(all).toMatch(/₹3,999/)
    expect(all).not.toMatch(/work[- ]email plan|until 31 March/i)
    expect(all).not.toMatch(/\bvoice\b|\bTTS\b|\bAI\b/i)
    // Validity wording lives only in the terms (data/legal and MEMBERSHIP_TERMS), never in product copy.
    expect(all).not.toMatch(/financial year/i)
    expect(all).toMatch(/12 months from payment/)
  })
})

describe('financial-year validity wording', () => {
  it('appears in the legal terms only', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const legal = JSON.stringify(require('../data/legal/documents'))
    expect(legal).toMatch(/financial year/i)
  })
})
