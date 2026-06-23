export type SoundCategory = 'focus' | 'calm' | 'sleep' | 'restore'

export type SoundTrack = {
  id: string
  title: string
  subtitle: string
  category: SoundCategory
  frequencyHz: number
  durationMin: number
  /** Remote URL — set via EXPO_PUBLIC_LISTEN_CDN_URL or R2 */
  audioPath: string
  coverKey: string
  scienceNote: string
  pro?: boolean
}

const CDN =
  (typeof process !== 'undefined' && process.env?.EXPO_PUBLIC_LISTEN_CDN_URL) ||
  'https://cdn.heylinda.com'

function audio(path: string): string {
  return `${CDN.replace(/\/$/, '')}/sound/${path}`
}

export const SOUND_CATEGORIES: { id: SoundCategory; label: string; description: string }[] = [
  {
    id: 'focus',
    label: 'Focus',
    description: 'Gamma-range protocols for deep work and pre-meeting clarity',
  },
  {
    id: 'calm',
    label: 'Calm',
    description: 'Alpha-range soundscapes to help you unwind after intense meetings',
  },
  {
    id: 'sleep',
    label: 'Sleep',
    description: 'Theta induction for faster sleep onset',
  },
  {
    id: 'restore',
    label: 'Restore',
    description: 'Delta-range NSDR and full nervous system recovery',
  },
]

/** Placeholder paths — upload MP3s to CDN/sound/ (see scripts/migrate-to-r2.js) */
export const SOUND_TRACKS: SoundTrack[] = [
  {
    id: 'focus-deep-work',
    title: 'Deep Work Flow',
    subtitle: '40 Hz gamma · sustained attention',
    category: 'focus',
    frequencyHz: 40,
    durationMin: 25,
    audioPath: audio('focus-deep-work.mp3'),
    coverKey: 'meditate1',
    scienceNote: 'Steady 40 Hz tones — many people find them helpful for settling into deep work.',
  },
  {
    id: 'focus-laser',
    title: 'Laser Focus',
    subtitle: 'Beta-gamma bridge · 15 min',
    category: 'focus',
    frequencyHz: 18,
    durationMin: 15,
    audioPath: audio('focus-laser.mp3'),
    coverKey: 'meditate2',
    scienceNote: 'Mid-beta-range audio designed as a backdrop for analytical work.',
  },
  {
    id: 'focus-meeting',
    title: 'Pre-Meeting Clarity',
    subtitle: '10 Hz alpha ramp · 8 min',
    category: 'focus',
    frequencyHz: 10,
    durationMin: 8,
    audioPath: audio('focus-meeting.mp3'),
    coverKey: 'tea',
    scienceNote: 'A short alpha-range wind-down before high-stakes calls.',
    pro: false,
  },
  {
    id: 'calm-stress',
    title: 'Stress Dissolve',
    subtitle: '10 Hz alpha · full body release',
    category: 'calm',
    frequencyHz: 10,
    durationMin: 12,
    audioPath: audio('calm-stress.mp3'),
    coverKey: 'meditate3',
    scienceNote: 'Slow alpha-range audio paired with a longer exhale helps many people relax.',
  },
  {
    id: 'calm-market',
    title: 'End-of-Day Calm',
    subtitle: '8 Hz alpha · wind-down',
    category: 'calm',
    frequencyHz: 8,
    durationMin: 10,
    audioPath: audio('calm-market.mp3'),
    coverKey: 'rocks',
    scienceNote: 'A wind-down soundscape for the end of an intense workday.',
  },
  {
    id: 'calm-anxiety',
    title: 'Anxiety Reset',
    subtitle: '6 Hz theta-alpha · 7 min',
    category: 'calm',
    frequencyHz: 6,
    durationMin: 7,
    audioPath: audio('calm-anxiety.mp3'),
    coverKey: 'meditate4',
    scienceNote: 'Designed to give a racing mind something slow and steady to follow.',
    pro: false,
  },
  {
    id: 'sleep-fast',
    title: 'Fast Asleep',
    subtitle: '4 Hz theta · sleep onset',
    category: 'sleep',
    frequencyHz: 4,
    durationMin: 20,
    audioPath: audio('sleep-fast.mp3'),
    coverKey: 'sleep',
    scienceNote: 'Slow theta-range audio designed to accompany the drift toward sleep.',
  },
  {
    id: 'sleep-dream',
    title: 'Dream State',
    subtitle: '3.5 Hz theta · extended',
    category: 'sleep',
    frequencyHz: 3.5,
    durationMin: 30,
    audioPath: audio('sleep-dream.mp3'),
    coverKey: 'sleep2',
    scienceNote: 'An extended slow soundscape for restless nights.',
  },
  {
    id: 'sleep-onset',
    title: 'Sleep Onset',
    subtitle: '2 Hz delta-theta · 12 min',
    category: 'sleep',
    frequencyHz: 2,
    durationMin: 12,
    audioPath: audio('sleep-onset.mp3'),
    coverKey: 'meditate5',
    scienceNote: 'A short wind-down track for when you want to fall asleep soon.',
    pro: false,
  },
  {
    id: 'restore-nsdr',
    title: 'NSDR Recovery',
    subtitle: '1 Hz delta · non-sleep deep rest',
    category: 'restore',
    frequencyHz: 1,
    durationMin: 20,
    audioPath: audio('restore-nsdr.mp3'),
    coverKey: 'meditate6',
    scienceNote: 'Non-sleep deep rest — a guided way to deeply rest without napping.',
  },
  {
    id: 'restore-full',
    title: 'Full Recovery',
    subtitle: '0.5 Hz delta · nervous system',
    category: 'restore',
    frequencyHz: 0.5,
    durationMin: 25,
    audioPath: audio('restore-full.mp3'),
    coverKey: 'love',
    scienceNote: 'A long, slow soundscape for days when you are running on empty.',
  },
  {
    id: 'restore-quick',
    title: 'Quick Restore',
    subtitle: '5 min delta pulse',
    category: 'restore',
    frequencyHz: 0.5,
    durationMin: 5,
    audioPath: audio('restore-quick.mp3'),
    coverKey: 'rocks',
    scienceNote: 'A short deep-rest break between back-to-back meetings.',
    pro: false,
  },
]

export function getSoundTracksByCategory(category: SoundCategory): SoundTrack[] {
  return SOUND_TRACKS.filter((t) => t.category === category)
}

export function getSoundTrackById(id: string): SoundTrack | undefined {
  return SOUND_TRACKS.find((t) => t.id === id)
}

export const SOUND_COVER_IMAGES: Record<string, number> = {
  meditate1: require('../assets/images/meditate1.jpg'),
  meditate2: require('../assets/images/meditate2.jpg'),
  meditate3: require('../assets/images/meditate3.jpg'),
  meditate4: require('../assets/images/meditate4.jpg'),
  meditate5: require('../assets/images/meditate5.jpg'),
  meditate6: require('../assets/images/meditate6.jpg'),
  sleep: require('../assets/images/sleep.jpg'),
  sleep2: require('../assets/images/sleep2.jpg'),
  tea: require('../assets/images/tea.jpg'),
  rocks: require('../assets/images/rocks.jpg'),
  love: require('../assets/images/love.jpg'),
}
