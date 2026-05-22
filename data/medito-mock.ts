import type { MeditoHome, MeditoPack, MeditoTrack } from '../types/medito'

/** Minimal fixtures for unit tests only — not used in production API path. */
export const mockMeditoHome: MeditoHome = {
  greeting: 'Welcome',
  shortcuts: [],
  carousel: [],
  todayQuote: null,
}

export const mockMeditoPacks: MeditoPack[] = []

export const mockMeditoTrack: MeditoTrack = {
  id: 'test-track',
  title: 'Test',
  subtitle: null,
  description: '',
  coverUrl: '',
  isPublished: true,
  isLiked: false,
  hasBackgroundSound: false,
  artist: null,
  audio: [
    {
      guideName: 'Default',
      files: [{ id: 'f1', path: 'https://example.com/a.mp3', duration: 600000 }],
    },
  ],
}
