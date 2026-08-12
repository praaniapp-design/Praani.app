import {
  activeGuidedPlaylists,
  getGuidedVideoById,
  nextGuidedVideo,
  playlistSessionSummary,
  videosForPlaylist,
} from '../data/guidedVideos'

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

  it('orders playlist videos and includes studio metadata', () => {
    const list = videosForPlaylist('calm_down_playlist')
    expect(list[0]?.order).toBe(1)
    expect(list[1]?.order).toBe(2)
    for (const video of list) {
      expect(video.benefits.length).toBeGreaterThanOrEqual(2)
      expect(video.promise.length).toBeGreaterThan(0)
    }
  })

  it('summarises playlist session count and duration', () => {
    const summary = playlistSessionSummary('calm_down_playlist')
    expect(summary.count).toBeGreaterThanOrEqual(2)
    expect(summary.totalMinutesLabel).toMatch(/~\d+ min/)
  })

  it('includes guided breath playlist with six sessions', () => {
    const breath = videosForPlaylist('breathe_calm_playlist')
    expect(breath).toHaveLength(6)
    expect(breath[0]?.youtubeId).toBe('vBQ2HsNfFs0')
    expect(breath[0]?.pattern).toBeTruthy()
    const summary = playlistSessionSummary('breathe_calm_playlist')
    expect(summary.count).toBe(6)
    expect(summary.totalMinutesLabel).toBe('~37 min')
  })

  it('lists active playlists for the studio hub', () => {
    const active = activeGuidedPlaylists()
    expect(active.some((p) => p.id === 'breathe_calm_playlist')).toBe(true)
    expect(active.some((p) => p.id === 'calm_down_playlist')).toBe(true)
    expect(active.some((p) => p.id === 'health_at_work_playlist')).toBe(true)
    expect(active.some((p) => p.id === 'psychhub_workplace_playlist')).toBe(true)
  })

  it('includes Health at Work corporate course with nine lessons', () => {
    const course = videosForPlaylist('health_at_work_playlist')
    expect(course).toHaveLength(9)
    expect(course[0]?.youtubeId).toBe('EKQ2P5SuNyg')
    expect(course[0]?.title).toBe('Health at Work: Posture')
    expect(course[8]?.youtubeId).toBe('toASzrnfJY8')
    expect(course.every((v) => v.faceless && v.animation && v.pillar)).toBe(true)
    const next = nextGuidedVideo('health_at_work_playlist', course[8].id, { wrap: false })
    expect(next).toBeUndefined()
    const mid = nextGuidedVideo('health_at_work_playlist', course[0].id, { wrap: false })
    expect(mid?.id).toBe(course[1].id)
  })

  it('includes Psych Hub workplace course with twenty-five lessons and trim', () => {
    const course = videosForPlaylist('psychhub_workplace_playlist')
    expect(course).toHaveLength(25)
    expect(course[0]?.youtubeId).toBe('16XD6zP_d8M')
    expect(course[20]?.sensitiveDisclaimer).toBe(true)
    expect(course.every((v) => v.faceless && v.animation && v.pillar)).toBe(true)
    const playlist = activeGuidedPlaylists().find((p) => p.id === 'psychhub_workplace_playlist')
    expect(playlist?.playbackTrim).toEqual({ startSec: 10, endPadSec: 6 })
    expect(playlist?.autoplayNext).toBe(false)
    const breath = activeGuidedPlaylists().find((p) => p.id === 'breathe_calm_playlist')
    expect(breath?.playbackTrim).toBeUndefined()
  })
})
