import {
  activeGuidedPlaylists,
  activeStretchPlaylists,
  activeWorkoutPlaylists,
  activeMeditationPlaylists,
  activeYogaPlaylists as activeYogaHub,
  allYogaLibraryPlaylists,
  rawVideosForPlaylist,
  getGuidedPlaylist,
  getGuidedVideoById,
  guidedPlaylistProgress,
  isPlaylistPreviewVideo,
  nextGuidedVideo,
  playlistSessionSummary,
  resolveGuidedPlaybackWindow,
  videosForPlaylist,
} from '../data/guidedVideos'

describe('guided video catalogue', () => {
  it('keeps next video inside the same playlist', () => {
    const list = rawVideosForPlaylist('calm_down_playlist')
    expect(list.length).toBeGreaterThanOrEqual(2)
    const first = list[0]
    const next = nextGuidedVideo(first.playlistId, first.id)
    expect(next?.playlistId).toBe(first.playlistId)
    expect(next?.id).not.toBe(first.id)
  })

  it('wraps to the first item at the end of a playlist', () => {
    const list = rawVideosForPlaylist('calm_down_playlist')
    const last = list[list.length - 1]
    const next = nextGuidedVideo(last.playlistId, last.id)
    expect(next?.id).toBe(list[0].id)
  })

  it('resolves seeded videos by id', () => {
    expect(getGuidedVideoById('handle-stress')?.youtubeId).toBeTruthy()
    expect(getGuidedVideoById('overcome-anxiety')?.youtubeId).toBeTruthy()
  })

  it('orders playlist videos and includes studio metadata', () => {
    const list = rawVideosForPlaylist('calm_down_playlist')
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
    const breath = rawVideosForPlaylist('breathe_calm_playlist')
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
    const course = rawVideosForPlaylist('health_at_work_playlist')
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
    const course = rawVideosForPlaylist('psychhub_workplace_playlist')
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
    const course = rawVideosForPlaylist('yoga_video_playlist')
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
    const course = rawVideosForPlaylist('yoga_30_day_playlist')
    expect(course).toHaveLength(30)
    expect(course[0]?.youtubeId).toBe('OMZSf7WOB78')
    expect(course[29]?.youtubeId).toBe('9El6tx56Q2g')
    expect(course.every((v) => v.facelessBody && v.faceless)).toBe(true)
    const yogaHub = allYogaLibraryPlaylists()
    expect(yogaHub.some((p) => p.id === 'yoga_video_playlist')).toBe(true)
    expect(yogaHub.some((p) => p.id === 'yoga_30_day_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.library === 'yoga')).toBe(false)
  })

  it('includes 7 Day Beginner Yoga Challenge with seven practice days', () => {
    const course = rawVideosForPlaylist('yoga_7_day_beginner_playlist')
    expect(course).toHaveLength(7)
    expect(course[0]?.youtubeId).toBe('omh5JBndc14')
    expect(course[6]?.youtubeId).toBe('Q1e1ps9t5rQ')
    expect(course.every((v) => v.facelessBody && v.faceless)).toBe(true)
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_7_day_beginner_playlist')).toBe(
      true
    )
  })

  it('includes Total Body Yoga core course with twenty-eight sessions', () => {
    const course = rawVideosForPlaylist('yoga_total_body_playlist')
    expect(course).toHaveLength(28)
    expect(course[0]?.youtubeId).toBe('BPobdbmzY9o')
    expect(course[27]?.youtubeId).toBe('h6D7MGLs4Po')
    expect(getGuidedPlaylist('yoga_total_body_playlist')?.channel).toBe('Yoga With Adriene')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_total_body_playlist')).toBe(true)
  })

  it('includes Office Break Yoga with nine desk-friendly sessions', () => {
    const course = rawVideosForPlaylist('yoga_office_break_playlist')
    expect(course).toHaveLength(9)
    expect(course[0]?.youtubeId).toBe('M-8FvC3GD8c')
    expect(course[8]?.youtubeId).toBe('QzhGqjlYU14')
    expect(getGuidedPlaylist('yoga_office_break_playlist')?.channel).toBe('Yoga With Adriene')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_office_break_playlist')).toBe(true)
  })

  it('includes Neck and Shoulder Relief with eight sessions', () => {
    const course = rawVideosForPlaylist('yoga_neck_shoulder_playlist')
    expect(course).toHaveLength(8)
    expect(course[0]?.youtubeId).toBe('SedzswEwpPw')
    expect(course[7]?.youtubeId).toBe('MPLYc7qsTI4')
    expect(getGuidedPlaylist('yoga_neck_shoulder_playlist')?.channel).toBe('Yoga With Adriene')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_neck_shoulder_playlist')).toBe(true)
  })

  it('includes Yoga for Stress with twenty-three sessions', () => {
    const course = rawVideosForPlaylist('yoga_stress_playlist')
    expect(course).toHaveLength(23)
    expect(course[0]?.youtubeId).toBe('_zbtKeeAa-Y')
    expect(course[22]?.youtubeId).toBe('Kvoq4luIYVc')
    expect(course[9]?.playbackTrim?.startSec).toBe(5)
    expect(course[17]?.sensitiveDisclaimer).toBe(true)
    expect(getGuidedPlaylist('yoga_stress_playlist')?.channel).toBe('Yoga With Adriene')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_stress_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_stress_playlist')).toBe(false)
  })

  it('includes Yoga for Flexibility with thirteen sessions', () => {
    const course = rawVideosForPlaylist('yoga_flexibility_playlist')
    expect(course).toHaveLength(13)
    expect(course[0]?.youtubeId).toBe('Yzm3fA2HhkQ')
    expect(course[12]?.youtubeId).toBe('V_ZLiTLCdXs')
    expect(getGuidedPlaylist('yoga_flexibility_playlist')?.channel).toBe('Yoga With Adriene')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_flexibility_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_flexibility_playlist')).toBe(false)
  })

  it('includes Seated and Chair Yoga with ten sessions', () => {
    const course = rawVideosForPlaylist('yoga_seated_chair_playlist')
    expect(course).toHaveLength(10)
    expect(course[0]?.youtubeId).toBe('-Ts01MC2mIo')
    expect(course[9]?.youtubeId).toBe('mnw2-SUbcCI')
    expect(course[4]?.playbackTrim?.startSec).toBe(5)
    expect(getGuidedPlaylist('yoga_seated_chair_playlist')?.title).toBe('Seated & Chair Yoga')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_seated_chair_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_seated_chair_playlist')).toBe(false)
  })

  it('includes Yoga for Anxiety with sixteen sessions', () => {
    const course = rawVideosForPlaylist('yoga_anxiety_playlist')
    expect(course).toHaveLength(16)
    expect(course[0]?.youtubeId).toBe('bJJWArRfKa0')
    expect(course[15]?.youtubeId).toBe('8Lg4EzektCw')
    expect(course[14]?.sensitiveDisclaimer).toBe(true)
    expect(course[15]?.sensitiveDisclaimer).toBe(true)
    expect(getGuidedPlaylist('yoga_anxiety_playlist')?.title).toBe('Yoga for Anxiety')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_anxiety_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_anxiety_playlist')).toBe(false)
  })

  it('includes Yoga for Back Pain with sixteen sessions', () => {
    const course = rawVideosForPlaylist('yoga_back_pain_playlist')
    expect(course).toHaveLength(16)
    expect(course[0]?.youtubeId).toBe('2xF_teT2_V0')
    expect(course[15]?.youtubeId).toBe('d6zJkHcjbWc')
    expect(course[6]?.playbackTrim?.startSec).toBe(5)
    expect(getGuidedPlaylist('yoga_back_pain_playlist')?.title).toBe('Yoga for Back Pain')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_back_pain_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_back_pain_playlist')).toBe(false)
  })

  it('includes Bedtime Yoga with eighteen sessions', () => {
    const course = rawVideosForPlaylist('yoga_bedtime_playlist')
    expect(course).toHaveLength(18)
    expect(course[0]?.youtubeId).toBe('v7SN-d4qXx0')
    expect(course[17]?.youtubeId).toBe('FXPGuNU-BYA')
    expect(getGuidedPlaylist('yoga_bedtime_playlist')?.title).toBe('Bedtime Yoga')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_bedtime_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_bedtime_playlist')).toBe(false)
  })

  it('includes Hips and Core Yoga with forty-four sessions (deduped)', () => {
    const course = rawVideosForPlaylist('yoga_hips_core_playlist')
    expect(course).toHaveLength(44)
    expect(course[0]?.youtubeId).toBe('dcqW72d5JjI')
    expect(course[43]?.youtubeId).toBe('HtSSMx-LbQ4')
    expect(course[20]?.playbackTrim?.startSec).toBe(5)
    expect(course[41]?.playbackTrim?.startSec).toBe(52)
    expect(getGuidedPlaylist('yoga_hips_core_playlist')?.title).toBe('Hips & Core Yoga')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_hips_core_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_hips_core_playlist')).toBe(false)
  })

  it('includes Morning Wake Up Yoga with fifteen sessions', () => {
    const course = rawVideosForPlaylist('yoga_morning_wake_up_playlist')
    expect(course).toHaveLength(15)
    expect(course[0]?.youtubeId).toBe('g6DdOHaAmSQ')
    expect(course[14]?.youtubeId).toBe('GnHTeHAZQhM')
    expect(getGuidedPlaylist('yoga_morning_wake_up_playlist')?.title).toBe('Morning Wake Up Yoga')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_morning_wake_up_playlist')).toBe(
      true
    )
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_morning_wake_up_playlist')).toBe(
      false
    )
  })

  it('includes Yoga for Weight Loss with twenty-three sessions (deduped)', () => {
    const course = rawVideosForPlaylist('yoga_weight_loss_playlist')
    expect(course).toHaveLength(23)
    expect(course[0]?.youtubeId).toBe('Ci3na6ThUJc')
    expect(course[22]?.youtubeId).toBe('KyBmGfI5OWU')
    expect(course[8]?.playbackTrim?.startSec).toBe(1)
    expect(getGuidedPlaylist('yoga_weight_loss_playlist')?.title).toBe('Yoga for Weight Loss')
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'yoga_weight_loss_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'yoga_weight_loss_playlist')).toBe(false)
  })

  it('keeps Stretch & Mobility out of Guided and Yoga hubs', () => {
    const course = rawVideosForPlaylist('stretch_mobility_playlist')
    expect(course).toHaveLength(19)
    expect(course[0]?.youtubeId).toBe('AqJbHRhYlgo')
    expect(course[10]?.youtubeId).toBe('ex0jEXAHFc4')
    expect(course[10]?.id).toBe('stretch_011')
    expect(course.some((v) => v.youtubeId === 'fYUsm-z6Gb0')).toBe(false)
    expect(getGuidedPlaylist('stretch_mobility_playlist')?.library).toBe('stretch')
    expect(getGuidedPlaylist('stretch_mobility_playlist')?.showInStudioHub).toBe(false)
    expect(activeStretchPlaylists().some((p) => p.id === 'stretch_mobility_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'stretch_mobility_playlist')).toBe(false)
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'stretch_mobility_playlist')).toBe(false)
    expect(rawVideosForPlaylist('yoga_7_day_beginner_playlist')[1]?.youtubeId).toBe('ex0jEXAHFc4')
  })

  it('includes Daily Workout week in workout library only', () => {
    const week = rawVideosForPlaylist('daily_workout_week_playlist')
    expect(week).toHaveLength(7)
    expect(week[0]?.id).toBe('daily_workout_monday')
    expect(week[6]?.id).toBe('daily_workout_sunday')
    expect(week[0]?.youtubeId).toBe('LJwupStv_jE')
    expect(week[4]?.youtubeId).toBe('2IXflyBBuzE')
    expect(getGuidedPlaylist('daily_workout_week_playlist')?.library).toBe('workout')
    expect(activeWorkoutPlaylists().some((p) => p.id === 'daily_workout_week_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'daily_workout_week_playlist')).toBe(false)
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'daily_workout_week_playlist')).toBe(
      false
    )
    expect(activeStretchPlaylists().some((p) => p.id === 'daily_workout_week_playlist')).toBe(false)
  })

  it('includes Brahma Kumaris meditation in meditation library only and starts at 35s', () => {
    const list = rawVideosForPlaylist('bk_meditation_playlist')
    expect(list).toHaveLength(3)
    expect(list[0]?.id).toBe('bk_meditation_experience_vr')
    expect(list[0]?.youtubeId).toBe('bMHCXFMOoJw')
    expect(list[0]?.playbackTrim?.startSec).toBe(35)
    expect(resolveGuidedPlaybackWindow(list[0]!).startSec).toBe(35)
    expect(list[1]?.id).toBe('meditation_sleep_better_tonight')
    expect(list[1]?.youtubeId).toBe('ztLkLKMN5L8')
    expect(list[1]?.title).toBe('Sleep Better Tonight')
    expect(list[2]?.id).toBe('meditation_calm_your_mind')
    expect(list[2]?.youtubeId).toBe('wUI35RYw5AA')
    expect(list[2]?.title).toBe('Calm Your Mind')
    expect(getGuidedPlaylist('bk_meditation_playlist')?.library).toBe('meditation')
    expect(activeMeditationPlaylists().some((p) => p.id === 'bk_meditation_playlist')).toBe(true)
    expect(activeGuidedPlaylists().some((p) => p.id === 'bk_meditation_playlist')).toBe(false)
    expect(allYogaLibraryPlaylists().some((p) => p.id === 'bk_meditation_playlist')).toBe(false)
    expect(activeStretchPlaylists().some((p) => p.id === 'bk_meditation_playlist')).toBe(false)
    expect(activeWorkoutPlaylists().some((p) => p.id === 'bk_meditation_playlist')).toBe(false)
  })

  it('treats the first lesson in a playlist as a free preview', () => {
    // Preview = first video the hub shows (curated), not the first imported one.
    const list = videosForPlaylist('yoga_stress_playlist')
    expect(list.length).toBeGreaterThan(1)
    expect(isPlaylistPreviewVideo(list[0].id)).toBe(true)
    expect(isPlaylistPreviewVideo(list[1].id)).toBe(false)
  })

  it('derives 30-day course progress from completed lesson ids', () => {
    const list = rawVideosForPlaylist('yoga_30_day_playlist')
    const empty = guidedPlaylistProgress('yoga_30_day_playlist', [])
    expect(empty.currentDay).toBe(1)
    expect(empty.percentComplete).toBe(0)
    expect(empty.nextVideo?.id).toBe(list[0].id)
    expect(empty.allComplete).toBe(false)

    const mid = guidedPlaylistProgress('yoga_30_day_playlist', [list[0].id, list[1].id])
    expect(mid.completedCount).toBe(2)
    expect(mid.currentDay).toBe(3)
    expect(mid.percentComplete).toBe(7)
    expect(mid.nextVideo?.id).toBe(list[2].id)

    const done = guidedPlaylistProgress(
      'yoga_30_day_playlist',
      list.map((video) => video.id)
    )
    expect(done.allComplete).toBe(true)
    expect(done.percentComplete).toBe(100)
    expect(done.currentDay).toBe(30)
    expect(done.nextVideo?.id).toBe(list[0].id)
  })

  describe('Desk yoga curation', () => {
    const hub = [...allYogaLibraryPlaylists(), ...activeStretchPlaylists()]
    const curated = [...activeYogaHub(), ...activeStretchPlaylists()].flatMap((p) =>
      videosForPlaylist(p.id)
    )
    it('shows only videos of 20 minutes or less', () => {
      expect(curated.length).toBeGreaterThan(20)
      for (const v of curated) {
        const sec = v.durationSec ?? parseInt(v.durationLabel, 10) * 60
        expect(sec).toBeLessThanOrEqual(20 * 60)
      }
    })
    it('drops off-brand, long and fitness items', () => {
      const titles = curated.map((v) => v.title).join('|')
      expect(titles).not.toMatch(
        /Swimmers|Golfers|Wheelchair|Post Traumatic|HIIT|Dolphin|Heart Chakra|Airplane|Weight Loss|Trampoline|Belly Fat|Creating Space|Blanket|Discipline/i
      )
    })
    it('keeps one placement per video', () => {
      const ids = curated.map((v) => v.youtubeId)
      expect(new Set(ids).size).toBe(ids.length)
    })
    it('renumbers lessons and uses measured durations', () => {
      for (const p of activeYogaHub()) {
        videosForPlaylist(p.id).forEach((v, i) => expect(v.order).toBe(i + 1))
      }
      const v = curated.find((x) => x.durationSec === 1058)
      expect(v?.durationLabel).toBe('18 min')
    })
    it('has no unverified "HR Approved" badge', () => {
      expect(JSON.stringify(hub.map((p) => p.badges))).not.toMatch(/HR Approved/i)
      expect(JSON.stringify(allYogaLibraryPlaylists())).not.toMatch(/HR Approved/i)
      expect(getGuidedPlaylist('psychhub_workplace_playlist')?.badges).not.toContain('HR Approved')
      expect(getGuidedPlaylist('health_at_work_playlist')?.badges).not.toContain('HR Approved')
    })
    it('does not present stretch videos as Praani-made', () => {
      expect(getGuidedPlaylist('stretch_mobility_playlist')?.channel).not.toMatch(/Praani/i)
    })
    it('first curated video of each playlist stays the free preview', () => {
      for (const p of activeYogaHub()) {
        const first = videosForPlaylist(p.id)[0]
        expect(isPlaylistPreviewVideo(first.id)).toBe(true)
      }
    })
  })
})
