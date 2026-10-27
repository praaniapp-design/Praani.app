import {
  DORMANT_GUIDED_VIDEOS,
  GUIDED_PLAYLISTS,
  GUIDED_VIDEOS,
  activeGuidedPlaylists,
  activeMeditationPlaylists,
  activeStretchPlaylists,
  activeWorkoutPlaylists,
  activeYogaPlaylists,
  getGuidedVideoById,
} from '../data/guidedVideos'
import { EXTERNAL_VIDEO_ENABLED } from '../data/externalVideo'
import { HOME_MODALITIES, HOME_MORE_MODALITIES } from '../components/home/concepts/homeConceptData'
import { CONTENT_EFFECT_PROFILES } from '../data/contentEffects'

describe('third-party video is off (Praani content only)', () => {
  it('switch is off', () => {
    expect(EXTERNAL_VIDEO_ENABLED).toBe(false)
  })

  it('every list the app reads is empty', () => {
    expect(GUIDED_VIDEOS).toHaveLength(0)
    expect(GUIDED_PLAYLISTS).toHaveLength(0)
    expect(activeGuidedPlaylists()).toHaveLength(0)
    expect(activeYogaPlaylists()).toHaveLength(0)
    expect(activeStretchPlaylists()).toHaveLength(0)
    expect(activeWorkoutPlaylists()).toHaveLength(0)
    expect(activeMeditationPlaylists()).toHaveLength(0)
    expect(getGuidedVideoById(DORMANT_GUIDED_VIDEOS[0]!.id)).toBeUndefined()
  })

  it('no home door or recommendation points at video', () => {
    // The one GuidedVideoHome door is the Yoga hub (voice sessions + illustrated classes), not a video library.
    expect(HOME_MODALITIES.filter((m) => m.route === 'GuidedVideoHome').map((m) => m.id)).toEqual(['yoga_sessions'])
    expect(HOME_MORE_MODALITIES).toHaveLength(0)
    expect(CONTENT_EFFECT_PROFILES.some((p) => p.modality === 'guided_video')).toBe(false)
  })
})
