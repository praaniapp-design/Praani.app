/** Answers shown before paying. Each one restates what the code or the published policies already do. */
export const MEMBERSHIP_STEPS: { t: string; s: string }[] = [
  { t: 'Join once', s: 'One payment on Razorpay’s secure checkout. Nothing renews by itself.' },
  { t: 'Everything opens', s: 'Every reset, course, class and flow, straight after payment.' },
  { t: 'Use it anywhere', s: 'Phone or laptop. Sign in and your membership comes with you.' },
]

export const MEMBERSHIP_FAQ: { q: string; a: string }[] = [
  {
    q: 'What stays free if I do not join?',
    a: 'A daily reset, your first pick in What’s on your mind?, all Sounds, Walk and every read. No time limit.',
  },
  {
    q: 'Will I be charged again?',
    a: 'No. It is one payment for the dates shown above. We do not save your card.',
  },
  {
    q: 'Can I get a refund?',
    a: 'Yes, if you write to support@praani.app within 7 days of paying and have not used a paid session. The refund policy has the details.',
  },
  {
    q: 'Can my company see what I do here?',
    a: 'No. Your check-ins, scores, notes and sessions are never shared with an employer.',
  },
  {
    q: 'Do I need to install anything?',
    a: 'No. Praani runs in your browser. You can add it to your home screen, and saved resets work offline.',
  },
  {
    q: 'I have never done yoga or breathing exercises.',
    a: 'Most of it is made for beginners. Start with a one-minute reset in your chair.',
  },
]
