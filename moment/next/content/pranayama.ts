/** Pranayama Studio: named Indian breathing practices with voice intro and visual pacing. */
export interface Pranayama {
  id: string
  name: string
  meaning: string
  benefit: string
  scriptId: string
  /** Pacing per round in seconds. */
  pace: { in: number; hold: number; out: number; label: { in: string; out: string } }
  rounds: number
  caution: string
}

export const PRANAYAMA: readonly Pranayama[] = [
  {
    id: 'nadi',
    name: 'Nadi shodhana',
    meaning: 'Alternate nostril breathing',
    benefit: 'Settles a busy mind before focused work',
    scriptId: 'pranayama-nadi',
    pace: { in: 4, hold: 0, out: 6, label: { in: 'In, left', out: 'Out, right' } },
    rounds: 6,
    caution: 'Breathe normally if you feel light-headed.',
  },
  {
    id: 'bhramari',
    name: 'Bhramari',
    meaning: 'Humming bee breath',
    benefit: 'A soft hum that quiets racing thoughts',
    scriptId: 'pranayama-bhramari',
    pace: { in: 4, hold: 0, out: 7, label: { in: 'Breathe in', out: 'Hmmm…' } },
    rounds: 6,
    caution: 'Hum quietly at your desk; it still works.',
  },
  {
    id: 'sheetali',
    name: 'Sheetali',
    meaning: 'Cooling breath',
    benefit: 'Cools you down after a heated moment',
    scriptId: 'pranayama-sheetali',
    pace: {
      in: 4,
      hold: 1,
      out: 6,
      label: { in: 'In, through the mouth', out: 'Out, through the nose' },
    },
    rounds: 6,
    caution: 'Skip it if you have a cold or the air is very cold.',
  },
]
