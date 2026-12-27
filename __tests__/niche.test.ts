import fs from 'fs'
import path from 'path'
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
    expect(all).not.toMatch(/financial year/i)
    expect(all).toMatch(/12 months/)
  })
})

describe('validity wording', () => {
  it('never mentions a financial year or a 31 March end, in the app or the published pages', () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const legal = JSON.stringify(require('../data/legal/documents'))
    const pages = ['terms-of-service', 'refund-policy', 'about-praani'].map((p) =>
      fs.readFileSync(path.join(__dirname, `../public/${p}.html`), 'utf8')
    )
    for (const text of [legal, ...pages]) {
      expect(text).not.toMatch(/financial year|31 March/i)
      expect(text).toMatch(/12 months|365 days/)
    }
  })
})
