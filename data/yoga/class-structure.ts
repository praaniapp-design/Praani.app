/**
 * Typical gentle hatha class arc — used for catalog curation and copy.
 * ~40% standing · ~35% floor · ~15% transitions · ~10% seated centering/cool-down
 */
export const YOGA_CLASS_PHASES = [
  {
    id: 'centering',
    label: 'Centering',
    description: 'Breath and intention — brief seated or mountain',
  },
  {
    id: 'warmup',
    label: 'Warm-up',
    description: 'Cat-cow, gentle movement on hands and knees or standing',
  },
  {
    id: 'standing',
    label: 'Standing flow',
    description: 'Mountain, forward fold, downdog, warriors, balances',
  },
  { id: 'floor', label: 'Floor work', description: 'Hips, twists, gentle backbends on the mat' },
  {
    id: 'savasana',
    label: 'Final relaxation',
    description: 'Corpse pose — integrate the practice',
  },
] as const

export type YogaClassPhaseId = (typeof YOGA_CLASS_PHASES)[number]['id']
