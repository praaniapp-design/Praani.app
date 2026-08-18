import type { GuidedVideo } from './guidedVideos'

/**
 * Meditation library videos — Brahma Kumaris and sleep meditations.
 * BK experience starts at 0:35 to skip the opening bumper.
 */
export const BK_MEDITATION_VIDEOS: GuidedVideo[] = [
  {
    id: 'bk_meditation_experience_vr',
    youtubeId: 'bMHCXFMOoJw',
    playlistId: 'bk_meditation_playlist',
    order: 1,
    title: 'Brahma Kumaris Meditation Experience',
    promise: 'A guided Raja Yoga meditation with BK Usha',
    why: 'Settle the mind with a Brahma Kumaris meditation experience, starting after the opening bumper.',
    benefits: ['Brahma Kumaris', 'Raja Yoga', 'Meditation'],
    contextLabel: 'Guided meditation',
    pillar: 'Meditate',
    durationLabel: 'Watch',
    playbackTrim: { startSec: 35 },
  },
  {
    id: 'meditation_sleep_better_tonight',
    youtubeId: 'ztLkLKMN5L8',
    playlistId: 'bk_meditation_playlist',
    order: 2,
    title: 'Sleep Better Tonight',
    promise: 'A 20-minute guided meditation to rest the mind for sleep',
    why: 'Use this stargazing meditation when you want a calmer night and an easier drop into sleep.',
    benefits: ['Sleep', 'Guided meditation', '20 min'],
    contextLabel: 'Night meditation',
    pillar: 'Sleep',
    durationLabel: '20 min',
    durationSec: 1200,
  },
  {
    id: 'meditation_calm_your_mind',
    youtubeId: 'wUI35RYw5AA',
    playlistId: 'bk_meditation_playlist',
    order: 3,
    title: 'Calm Your Mind',
    promise: '30 minutes of meditation music to quiet the mind',
    why: 'Play this when thoughts feel busy and you want a steady, calming backdrop.',
    benefits: ['Calm', 'Meditation music', '30 min'],
    contextLabel: 'Calm the mind',
    pillar: 'Meditate',
    durationLabel: '30 min',
    durationSec: 1800,
  },
]
