import {
  getLegalDocument,
  LEGAL_DOC_IDS,
  LEGAL_DOCUMENTS,
  LEGAL_UPDATED_ON,
  parseLegalDocId,
} from '../data/legal/documents'
import { AppConfig } from '../constants/AppConfig'

describe('legal documents', () => {
  test('every published id has a complete document', () => {
    for (const id of LEGAL_DOC_IDS) {
      const doc = getLegalDocument(id)
      expect(doc.id).toBe(id)
      expect(doc.title.length).toBeGreaterThan(4)
      expect(doc.summary).toContain(LEGAL_UPDATED_ON)
      expect(doc.sections.length).toBeGreaterThan(2)
      const text = doc.sections.flatMap((s) => s.paragraphs).join(' ')
      expect(text).toContain(AppConfig.supportEmail)
    }
    expect(Object.keys(LEGAL_DOCUMENTS).sort()).toEqual([...LEGAL_DOC_IDS].sort())
  })

  test('terms state a one-time year, age gate, and prices', () => {
    const text = LEGAL_DOCUMENTS.terms.sections.flatMap((s) => s.paragraphs).join(' ')
    expect(text).toMatch(/does not renew automatically/i)
    expect(text).toMatch(/18/)
    expect(text).toMatch(/Standard membership is ₹/)
    expect(text).toMatch(/Corporate membership is ₹/)
    expect(text).toMatch(/not medical advice/i)
  })

  test('refund policy is not a subscription', () => {
    const text = LEGAL_DOCUMENTS.refund.sections.flatMap((s) => s.paragraphs).join(' ')
    expect(text).toMatch(/do not place you on a recurring plan/i)
    expect(text).toMatch(/7 days/)
  })

  test('privacy names DPDP and Razorpay', () => {
    const text = LEGAL_DOCUMENTS.privacy.sections.flatMap((s) => s.paragraphs).join(' ')
    expect(text).toMatch(/Digital Personal Data Protection Act/)
    expect(text).toMatch(/Razorpay/)
    expect(text).toMatch(/does not use advertising trackers/)
  })

  test('privacy matches app behaviour and avoids old wording', () => {
    const text = LEGAL_DOCUMENTS.privacy.sections.flatMap((s) => s.paragraphs).join(' ')
    expect(text).toMatch(/do not sell your data|third-party ads/i)
    expect(text).toMatch(/technically see/i)
    expect(text).toMatch(/for information only/i)
    expect(text).toMatch(/corporate employee plan/i)
    expect(text).not.toMatch(/if you choose corporate membership|reimburse|\bbank\b/i)
  })

  test('shipping is India-only and gated on verified work email', () => {
    const text = LEGAL_DOCUMENTS.shipping.sections.flatMap((s) => s.paragraphs).join(' ')
    expect(text).toMatch(/India/)
    expect(text).toMatch(/work email/)
  })

  test('legal pages do not talk about claims', () => {
    for (const id of LEGAL_DOC_IDS) {
      const doc = LEGAL_DOCUMENTS[id]
      const text = [doc.title, doc.summary, ...doc.sections.flatMap((s) => [s.heading, ...s.paragraphs])].join(' ')
      expect(text).not.toMatch(/\bclaims?\b/i)
    }
  })

  test('health disclaimer is not emergency care', () => {
    const text = LEGAL_DOCUMENTS.health.sections.flatMap((s) => s.paragraphs).join(' ')
    expect(text).toMatch(/not a medical device/)
    expect(text).toContain('112')
    expect(text).toContain('14416')
  })

  test('parseLegalDocId accepts only known ids', () => {
    expect(parseLegalDocId('terms')).toBe('terms')
    expect(parseLegalDocId('PRIVACY')).toBe('privacy')
    expect(parseLegalDocId('nope')).toBeNull()
    expect(parseLegalDocId(undefined)).toBeNull()
  })
})
