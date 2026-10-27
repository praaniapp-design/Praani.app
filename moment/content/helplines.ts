/**
 * Indian helplines for the "Get real help" screen. Verified 2026-10-15 against the sources below.
 * Praani is not a clinical service: this list only points to people who are.
 * Re-check numbers and hours before each release; they are public services and can change.
 */
export interface Helpline {
  id: string
  name: string
  /** Digits to dial (tel: link). */
  dial: string
  /** Number as people read it. */
  display: string
  line: string
  when: string
  source: string
}

export const EMERGENCY = {
  dial: '112',
  display: '112',
  line: 'India emergency number. Use it if you or someone else is in immediate danger.',
}

export const HELPLINES: readonly Helpline[] = [
  {
    id: 'tele-manas',
    name: 'Tele-MANAS',
    dial: '14416',
    display: '14416',
    line: 'Government of India tele mental health service. Toll-free. Also on 1-800-891-4416.',
    when: 'Every day, 24 hours. 20 languages, by state.',
    source: 'telemanas.mohfw.gov.in, pib.gov.in (PRID 2118790)',
  },
  {
    id: 'kiran',
    name: 'KIRAN',
    dial: '18005990019',
    display: '1800-599-0019',
    line: 'Government mental health helpline. Toll-free, from any phone.',
    when: 'Every day, 24 hours. 13 languages.',
    source: 'pib.gov.in (PRID 1652240), depwd.gov.in',
  },
  {
    id: 'icall',
    name: 'iCALL (TISS)',
    dial: '9152987821',
    display: '9152987821',
    line: 'Free counselling by phone, run by trained counsellors at the Tata Institute of Social Sciences.',
    when: 'Monday to Saturday, 8 am to 9 pm.',
    source: 'icallhelpline.org',
  },
  {
    id: 'vandrevala',
    name: 'Vandrevala Foundation',
    dial: '+919999666555',
    display: '+91 9999 666 555',
    line: 'Free helpline for people in distress. Also on WhatsApp.',
    when: 'Every day, 24 hours. It can be busy, so try again if you cannot get through.',
    source: 'vandrevalafoundation.com',
  },
]

export const HELP_VERIFIED = 'Checked on 15 October 2026. Hours can change.'
