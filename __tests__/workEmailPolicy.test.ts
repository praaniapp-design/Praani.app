import {
  isValidOrganizationEmail,
  validateOrganizationEmail,
} from '../services/billing/organizationEmail'
import { isValidOrganizationEmail as serverValid } from '../supabase/functions/_shared/organizationEmail'
import { isPersonalEmailDomain } from '../supabase/functions/_shared/personalEmailDomains'
import {
  WORK_EMAIL_DECLARATION_TEXT,
  WORK_EMAIL_DECLARATION_VERSION,
  workEmailVerifyEnabled,
} from '../services/billing/workEmailFlags'

const personal = [
  'a@gmail.com',
  'a@yahoo.co.in',
  'a@outlook.com',
  'a@hotmail.com',
  'a@live.com',
  'a@icloud.com',
  'a@rediffmail.com',
  'a@proton.me',
  'a@zohomail.in',
  'a@zoho.com',
  'a@aol.com',
  'a@gmx.de',
  'a@yandex.ru',
  'a@mail.com',
  'a@gmail.co.uk',
  'a@yahoo.fr',
  'a@mailinator.com',
  'a@yopmail.com',
  'a@10minutemail.com',
  'a@temp-mail.org',
  'a@guerrillamail.com',
  'a@duck.com',
  'a@quicktempmail.net',
]
const work = [
  'priya@infosys.com',
  'ravi@tcs.com',
  'a@live.tatasteel.com',
  'hr@zoho-partner.co.in',
  'me@hdfc.in',
]

describe('work email policy', () => {
  it.each(personal)('rejects %s on app and server', (e) => {
    expect(isValidOrganizationEmail(e)).toBe(false)
    expect(serverValid(e)).toBe(false)
    expect(validateOrganizationEmail(e)).toBe('Please use your work email, not a personal one.')
  })
  it.each(work)('accepts %s on app and server', (e) => {
    expect(isValidOrganizationEmail(e)).toBe(true)
    expect(serverValid(e)).toBe(true)
  })
  it('subdomains of personal providers are personal', () => {
    expect(isPersonalEmailDomain('mail.gmail.com')).toBe(true)
  })
  it('verification is off by default and the declaration is versioned', () => {
    expect(workEmailVerifyEnabled).toBe(false)
    expect(WORK_EMAIL_DECLARATION_TEXT).toBe(
      'I confirm this is my work email and that I am an employee of this organisation.'
    )
    expect(WORK_EMAIL_DECLARATION_VERSION).toMatch(/^work-email-decl-v1/)
  })
})
