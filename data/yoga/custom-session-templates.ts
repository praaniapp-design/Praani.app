export type CustomSessionIntent = 'energize' | 'unwind' | 'strengthen'

export interface CustomSessionPhaseTemplate {
  label: string
  description: string
  /** Always included when the pose passes difficulty filters. */
  core: string[]
  /** Added for 15+ minute sessions. */
  optional?: string[]
  /** Added for 20+ minute sessions (after optional). */
  deep?: string[]
}

export interface CustomSessionTemplate {
  intent: CustomSessionIntent
  title: string
  tagline: string
  colorAccent: string
  phases: CustomSessionPhaseTemplate[]
}

export const CUSTOM_SESSION_TEMPLATES: Record<CustomSessionIntent, CustomSessionTemplate> = {
  energize: {
    intent: 'energize',
    title: 'Morning wake-up',
    tagline: 'Center → warm the spine → standing flow → settle',
    colorAccent: '#DC2626',
    phases: [
      {
        label: 'Arrive',
        description: 'Find your breath and set an intention.',
        core: ['easy'],
        optional: ['bound-angle'],
      },
      {
        label: 'Warm the spine',
        description: 'Cat–cow rhythm to wake the back.',
        core: ['cat', 'dog'],
      },
      {
        label: 'Standing flow',
        description: 'Build heat through folds and warriors.',
        core: ['mountain', 'forward-bend', 'downward-dog', 'warrior-ii'],
        optional: ['warrior-i', 'lunge-crescent'],
        deep: ['chair', 'tree'],
      },
      {
        label: 'Land',
        description: 'Brief floor pause before rest.',
        core: ['child'],
      },
    ],
  },
  unwind: {
    intent: 'unwind',
    title: 'Calm & restore',
    tagline: 'Downshift the nervous system — seated, then floor',
    colorAccent: '#6366F1',
    phases: [
      {
        label: 'Arrive',
        description: 'Soften shoulders and lengthen the exhale.',
        core: ['easy', 'bound-angle'],
      },
      {
        label: 'Release tension',
        description: 'Gentle movement, then supported rest.',
        core: ['cat', 'child'],
        optional: ['sphinx'],
      },
      {
        label: 'Restore',
        description: 'Supine twists and hip release.',
        core: ['supine-spinal-twist', 'blissful-baby'],
        optional: ['supine-pigeon'],
        deep: ['bridge'],
      },
    ],
  },
  strengthen: {
    intent: 'strengthen',
    title: 'Core & posture',
    tagline: 'Stability through standing and arm support',
    colorAccent: '#B45309',
    phases: [
      {
        label: 'Center',
        description: 'Ground through feet and breath.',
        core: ['mountain'],
      },
      {
        label: 'Prepare',
        description: 'Mobilize spine before load.',
        core: ['cat', 'dog'],
      },
      {
        label: 'Build heat',
        description: 'Chair and warriors — hold with steady breath.',
        core: ['chair', 'warrior-i', 'warrior-ii'],
        optional: ['plank'],
        deep: ['four-limbed-staff', 'downward-dog'],
      },
      {
        label: 'Recover',
        description: 'Let the heart rate settle.',
        core: ['child'],
      },
    ],
  },
}

export const CUSTOM_SESSION_INTENT_OPTIONS: {
  id: CustomSessionIntent
  label: string
  icon: string
  hint: string
}[] = [
  {
    id: 'energize',
    label: 'Energize',
    icon: '☀️',
    hint: 'Standing flow to start the day',
  },
  {
    id: 'unwind',
    label: 'Unwind',
    icon: '🌙',
    hint: 'Floor poses to calm and restore',
  },
  {
    id: 'strengthen',
    label: 'Strengthen',
    icon: '💪',
    hint: 'Chair, warriors, and core stability',
  },
]

export function getCustomSessionTemplate(intent: CustomSessionIntent): CustomSessionTemplate {
  return CUSTOM_SESSION_TEMPLATES[intent]
}
