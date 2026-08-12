import {
  activeGuidedPlaylists,
  activeYogaPlaylists,
  getGuidedPlaylist,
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

  it('keeps Yoga video playlist out of the Guided studio hub', () => {
    const yoga = getGuidedPlaylist('yoga_video_playlist')
    expect(yoga?.showInStudioHub).toBe(false)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_video_playlist')).toBe(false)
  })

  it('includes Desk Yoga for Corporate with eleven body-only lessons', () => {
    const course = videosForPlaylist('yoga_video_playlist')
    expect(course).toHaveLength(11)
    expect(course[0]?.youtubeId).toBe('-HRSxAxMJO8')
    expect(course.every((v) => v.facelessBody && v.faceless)).toBe(true)
    expect(course[5]?.playbackTrim?.endAtSec).toBe(300)
    expect(course[9]?.playbackTrim?.endAtSec).toBe(420)
    const playlist = getGuidedPlaylist('yoga_video_playlist')
    expect(playlist?.displayTitle).toContain('Desk Yoga for Corporate')
    expect(playlist?.badges).toEqual(
      expect.arrayContaining(['No Face - Body Only', 'Desk Friendly', '5-Min'])
    )
  })

  it('includes 30 Day Yoga Challenge with thirty practice days', () => {
    const course = videosForPlaylist('yoga_30_day_playlist')
    expect(course).toHaveLength(30)
    expect(course[0]?.youtubeId).toBe('OMZSf7WOB78')
    expect(course[29]?.youtubeId).toBe('9El6tx56Q2g')
    expect(course.every((v) => v.facelessBody && v.faceless)).toBe(true)
    const yogaHub = activeYogaPlaylists()
    expect(yogaHub.some((p) => p.id === 'yoga_video_playlist')).toBe(true)
    expect(yogaHub.some((p) => p.id === 'yoga_30_day_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.library === 'yoga')).toBe(false)
  })

  it('includes 7 Day Beginner Yoga Challenge with seven practice days', () => {
    const course = videosForPlaylist('yoga_7_day_beginner_playlist')
    expect(course).toHaveLength(7)
    expect(course[0]?.youtubeId).toBe('omh5JBndc14')
    expect(course[6]?.youtubeId).toBe('Q1e1ps9t5rQ')
    expect(course.every((v) => v.facelessBody && v.faceless)).toBe(true)
    expect(activeYogaPlaylists().some((p) => p.id === 'yoga_7_day_beginner_playlist')).toBe(true)
  })
})
