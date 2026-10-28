/**
 * Renewal gift choice: shown near renewal as a thank-you, never with a price.
 * Options other than earbuds need the founder's sourcing sign-off, so this ships behind
 * EXPO_PUBLIC_RENEWAL_GIFT (off) and saves the choice on this device only for now.
 */
export interface RenewalGift {
  id: string
  title: string
  line: string
}

export const RENEWAL_GIFTS: readonly RenewalGift[] = [
  {
    id: 'earbuds-2',
    title: 'New Praani earbuds',
    line: 'A fresh pair for your second year of calm.',
  },
  { id: 'desk-kit', title: 'Desk calm kit', line: 'An eye mask and a stress ball for your desk.' },
  {
    id: 'pack',
    title: 'A season pack, early',
    line: 'Unlock the next quarter’s season sessions first.',
  },
]
