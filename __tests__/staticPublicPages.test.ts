import fs from 'fs'
import path from 'path'

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { buildAll } = require('../scripts/build-static-public-pages.js')
import { LEGAL_DOCUMENTS } from '../data/legal/documents'

const publicDir = path.join(__dirname, '..', 'public')

function decode(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
}

describe('static public pages (Google OAuth brand verification)', () => {
  const pages: Record<string, string> = buildAll()

  test('committed pages are regenerated from data/legal/documents.ts', () => {
    for (const [dir, html] of Object.entries(pages)) {
      const file = path.join(publicDir, `${dir}.html`)
      expect(fs.existsSync(file)).toBe(true)
      expect(fs.readFileSync(file, 'utf8')).toBe(html)
    }
  })

  test('privacy and terms pages contain every paragraph of the in-app documents', () => {
    const privacy = decode(pages['privacy-policy'])
    const terms = decode(pages['terms-of-service'])
    for (const s of LEGAL_DOCUMENTS.privacy.sections) {
      expect(privacy).toContain(s.heading)
      for (const p of s.paragraphs) expect(privacy).toContain(p)
    }
    for (const s of LEGAL_DOCUMENTS.terms.sections) {
      expect(terms).toContain(s.heading)
      for (const p of s.paragraphs) expect(terms).toContain(p)
    }
  })

  test('privacy page states Google user data use and account deletion', () => {
    const privacy = decode(pages['privacy-policy'])
    expect(privacy).toMatch(/Google sign-in and Google user data/)
    expect(privacy).toMatch(/name, email address and profile picture/)
    expect(privacy).toMatch(/only to create your Praani account and sign you in/)
    expect(privacy).toMatch(/do not sell/)
    expect(privacy).toContain('Profile → Manage data → Delete account')
  })

  test('about page explains Praani, pricing and links to the policies', () => {
    const about = pages['about-praani']
    const text = decode(about)
    expect(text).toContain('Praani is a digital wellness studio')
    expect(text).toContain('₹1,999')
    expect(text).toContain('₹3,999')
    expect(about).toContain('href="https://praani.app/"')
    expect(about).toContain('href="/privacy-policy"')
    expect(about).toContain('href="/terms-of-service"')
    expect(about).toContain('href="/refund-policy"')
    expect(about).toContain('mailto:support@praani.app')
    expect(about).not.toMatch(/<script/i)
  })

  test('no _redirects rule targets the static pages (flat .html files are served by Pages directly)', () => {
    const redirects = fs.readFileSync(path.join(publicDir, '_redirects'), 'utf8')
    expect(redirects).not.toMatch(/about-praani|privacy-policy|terms-of-service|refund-policy/)
  })

  test('service worker does not swap the static pages for the app shell', () => {
    const sw = fs.readFileSync(path.join(__dirname, '..', 'workbox-config.js'), 'utf8')
    expect(sw).toContain('about-praani|privacy-policy|terms-of-service|refund-policy')
  })
})
