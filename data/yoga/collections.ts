import type { YogaCollection } from '../yoga-types'

export const YOGA_COLLECTIONS: YogaCollection[] = [
  {
    id: 'energy-boost',

    title: 'Morning & energy',

    description: 'Center, warm-up, and standing flows to start the day.',

    color_accent: '#DC2626',
  },

  {
    id: 'lunch-reset',

    title: 'Standing flow',

    description: 'Classic standing sequences — warriors, folds, and downdog.',

    color_accent: '#059669',
  },

  {
    id: 'strength-posture',

    title: 'Strength & core',

    description: 'Chair pose, plank, and stability on hands and feet.',

    color_accent: '#B45309',
  },

  {
    id: 'hip-lower-back',

    title: 'Hips & floor work',

    description: 'Open hips after standing — pigeon, bound angle, twists.',

    color_accent: '#7C3AED',
  },

  {
    id: 'spinal-mobility',

    title: 'Spine & twists',

    description: 'Cat-cow, twists, and gentle backbends on the mat.',

    color_accent: '#2563EB',
  },

  {
    id: 'pre-meeting-calm',

    title: 'Centering & breath',

    description: 'Brief seated opening — traditional class start (~10% of practice).',

    color_accent: '#0F766E',
  },

  {
    id: 'post-meeting-decompress',

    title: 'Cool-down & rest',

    description: 'Floor restorative poses and savasana to close practice.',

    color_accent: '#6366F1',
  },

  {
    id: 'sleep-wind-down',

    title: 'Evening & sleep',

    description: 'Gentle floor sequences before bed.',

    color_accent: '#6366F1',
  },

  {
    id: 'travel-recovery',

    title: 'Full mini-classes',

    description: 'Standing through floor — complete practice in one session.',

    color_accent: '#0D9488',
  },

  {
    id: 'executive-focus',

    title: 'Balance & focus',

    description: 'Tree, warrior, and triangle — standing balance block.',

    color_accent: '#7C3AED',
  },

  {
    id: 'desk-recovery',

    title: 'Upper body & backbends',

    description: 'Sphinx, bridge, and shoulder openers on the floor.',

    color_accent: '#2563EB',
  },

  {
    id: 'chair-at-desk',

    title: 'Chair (legacy)',

    description: 'Hidden from public catalog — use standing & floor classes instead.',

    color_accent: '#0D9488',
  },

  {
    id: 'advanced-optional',

    title: 'Advanced optional',

    description: 'Longer or stronger flows for experienced practitioners.',

    color_accent: '#DC2626',
  },
]

export const COLLECTION_BY_ID = Object.fromEntries(
  YOGA_COLLECTIONS.map((c) => [c.id, c])
) as Record<string, YogaCollection>
