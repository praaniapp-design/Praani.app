/**
 * Safety gate. Some situations must never be "solved" with a self-help card.
 * These route to support resources instead of the resolver.
 *
 * India-first helplines. Keep numbers in one place so they can be reviewed.
 */
import type { SafetyKind } from './types'

export type SafetyResource = {
  name: string
  detail: string
  /** tel: URI when dialable. */
  phone?: string
}

export type SafetyScreen = {
  kind: SafetyKind
  title: string
  body: string
  resources: SafetyResource[]
}

export const SAFETY_SCREENS: Record<SafetyKind, SafetyScreen> = {
  self_harm: {
    kind: 'self_harm',
    title: 'Please talk to someone now',
    body: 'This app is not the right tool for this, and you should not have to handle it alone. Talking to a trained person helps, and it is free.',
    resources: [
      { name: 'Tele-MANAS', detail: 'Government mental health helpline, 24×7', phone: '14416' },
      { name: 'AASRA', detail: 'Crisis support, 24×7', phone: '+919820466726' },
      { name: 'Emergency services', detail: 'If you are in immediate danger', phone: '112' },
    ],
  },
  abuse: {
    kind: 'abuse',
    title: 'This needs real-world support',
    body: 'What you are describing is not something to manage with a coping script. People are trained to help with exactly this.',
    resources: [
      { name: 'Women’s Helpline', detail: 'National, 24×7', phone: '181' },
      { name: 'Emergency services', detail: 'If you are unsafe right now', phone: '112' },
      { name: 'Tele-MANAS', detail: 'Mental health support, 24×7', phone: '14416' },
    ],
  },
  medical: {
    kind: 'medical',
    title: 'Worth getting checked',
    body: 'Praani cannot assess symptoms. If something in your body feels wrong, a clinician is the right next step.',
    resources: [
      {
        name: 'Emergency services',
        detail: 'For chest pain, breathing trouble, or collapse',
        phone: '112',
      },
      { name: 'Your doctor', detail: 'For anything persistent or new' },
    ],
  },
}

/** Shown once on the hub, small and tappable — not a wall of legal text. */
export const DISCLAIMER_SHORT = 'Self-help guidance, not therapy or medical advice.'

export const DISCLAIMER_FULL =
  'Praani’s guidance is adapted from established self-help frameworks including CBT, ' +
  'problem-solving therapy, and behavioural activation. It is written for everyday stress ' +
  'and is not a diagnosis, treatment, or a substitute for professional care. ' +
  'If you are in crisis, contact a helpline or emergency services.'
