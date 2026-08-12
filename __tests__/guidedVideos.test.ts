import { nextGuidedVideo, videosForPlaylist, getGuidedVideoById } from '../data/guidedVideos'

describe('guided video catalogue', () => {
  it('keeps next video inside the same playlist', () => {
    const list = videosForPlaylist('calm_down_playlist')
    expect(list.length).toBeGreaterThanOrEqual(2)
    const first = list[0]
    const next = nextGuidedVideo(first.playlistId, first.id)
    expect(next?.playlistId).toBe(first.playlistId)
    expect(next?.id).not.toBe(first.id)
  })

  it('wraps to the first item at the end of a playlist', () => {
    const list = videosForPlaylist('calm_down_playlist')
    const last = list[list.length - 1]
    const next = nextGuidedVideo(last.playlistId, last.id)
    expect(next?.id).toBe(list[0].id)
  })

  it('resolves seeded videos by id', () => {
    expect(getGuidedVideoById('handle-stress')?.youtubeId).toBeTruthy()
    expect(getGuidedVideoById('overcome-anxiety')?.youtubeId).toBeTruthy()
  })
})
