import {
  getBundledEssentialsCatalog,
  isPlayableEssentialsAudioUrl,
} from '../services/listen/listenEssentialsLoader'
import { resolveListenMediaUrl } from '../services/listen/resolveListenMediaUrl'
import type { ListenEssentialSession } from '../types/listenEssentials'
import { getShortClipSessions, SHORT_CLIP_MAX_MS } from '../data/listenShortClips'
import { coversWithoutAdjacentDupes, ESSENTIALS_LOCAL_COVERS } from '../data/listenEssentialsCovers'
import {
  DEFAULT_LISTEN_QUICK_PICKS,
  resolveListenQuickPicks,
  splitListenTools,
} from '../data/listenQuickPicks'
import type { MeditoShortcut } from '../types/medito'

describe('listen essentials catalog', () => {
  it('bundled catalog has only playable Medito sessions and ambient', () => {
    const catalog = getBundledEssentialsCatalog()
    expect(catalog.sessions.length).toBe(3)
    expect(catalog.ambient.length).toBeGreaterThan(0)
    expect(catalog.sessions.every((s) => isPlayableEssentialsAudioUrl(s.audioUrl))).toBe(true)
    expect(catalog.sessions.some((s) => s.id.startsWith('legacy-'))).toBe(false)
  })

  it('resolves absolute URLs unchanged', () => {
    expect(resolveListenMediaUrl('https://example.com/a.mp3')).toBe('https://example.com/a.mp3')
  })

  it('rejects dead Heylinda CDN as unplayable', () => {
    expect(isPlayableEssentialsAudioUrl('https://cdn.heylinda.com/audio/legacy/1.mp3')).toBe(false)
    expect(
      isPlayableEssentialsAudioUrl(
        'https://cdn.medito.app/mp3/tracks/PI0q82umzZSfB96d-diana-165068.mp3'
      )
    ).toBe(true)
  })

  it('marks free essentials for billing fallback', () => {
    const free = getBundledEssentialsCatalog().sessions.filter(
      (s: ListenEssentialSession) => s.isFree
    )
    expect(free.length).toBeGreaterThanOrEqual(2)
    expect(free.map((s) => s.id).sort()).toEqual(['essential-body-scan-3', 'essential-breathing-6'])
  })

  it('keeps breathing meditation in Calm (Stress) and body sessions in BodyScan', () => {
    const catalog = getBundledEssentialsCatalog()
    const calm = catalog.sessions.filter((s) => s.category === 'Stress')
    expect(calm).toHaveLength(1)
    expect(calm[0].id).toBe('essential-breathing-6')
    const body = catalog.sessions.filter((s) => s.category === 'BodyScan')
    expect(body.map((s) => s.id).sort()).toEqual(['essential-body-scan-3', 'essential-complete-19'])
    expect(catalog.sessions.filter((s) => s.category === 'Focus')).toHaveLength(0)
    expect(catalog.sessions.filter((s) => s.category === 'Sleep')).toHaveLength(0)
  })
})

describe('listen short clips / start now', () => {
  it('returns only free sessions at or under 6 minutes, shortest first', () => {
    const clips = getShortClipSessions(getBundledEssentialsCatalog().sessions)
    expect(clips.map((s) => s.id)).toEqual(['essential-body-scan-3', 'essential-breathing-6'])
    expect(clips.every((s) => s.isFree && s.durationMs <= SHORT_CLIP_MAX_MS)).toBe(true)
    for (let i = 1; i < clips.length; i++) {
      expect(clips[i].durationMs).toBeGreaterThanOrEqual(clips[i - 1].durationMs)
    }
  })

  it('assigns covers so adjacent short clips are never the same image', () => {
    const clips = getShortClipSessions(getBundledEssentialsCatalog().sessions)
    const covers = coversWithoutAdjacentDupes(clips.map((c) => c.id))
    expect(covers).toHaveLength(clips.length)
    for (let i = 1; i < covers.length; i++) {
      expect(covers[i]).not.toBe(covers[i - 1])
    }
  })

  it('maps every short-clip session to a local cover', () => {
    const clips = getShortClipSessions(getBundledEssentialsCatalog().sessions)
    for (const clip of clips) {
      expect(ESSENTIALS_LOCAL_COVERS[clip.id]).toBeTruthy()
    }
  })
})

describe('listen tools', () => {
  it('falls back to default shortcuts when API list is empty', () => {
    const picks = resolveListenQuickPicks([])
    expect(picks).toHaveLength(DEFAULT_LISTEN_QUICK_PICKS.length)
    expect(picks[0].title).toBe('Emergency')
  })

  it('sorts API shortcuts with Emergency first', () => {
    const api: MeditoShortcut[] = [
      {
        id: '1',
        type: 'pack',
        title: 'Favorites',
        path: '/packs/favorites',
        icon: null,
        isHighlighted: false,
      },
      {
        id: '2',
        type: 'pack',
        title: 'Emergency',
        path: '/packs/rzU7Oy2fxijy4f9n',
        icon: null,
        isHighlighted: false,
      },
      {
        id: '3',
        type: 'track',
        title: 'Your Daily',
        path: '/tracks/BmTFAyYt8jVMievZ',
        icon: null,
        isHighlighted: false,
      },
    ]
    const picks = resolveListenQuickPicks(api)
    expect(picks[0].title).toBe('Emergency')
    expect(picks[1].title).toBe('Your Daily')
    expect(picks[2].title).toBe('Favorites')
  })

  it('splits into Need now + six utilities', () => {
    const { emergency, daily, utilities } = splitListenTools(resolveListenQuickPicks(null))
    expect(emergency.title).toMatch(/emergency/i)
    expect(daily.title).toMatch(/daily/i)
    expect(utilities).toHaveLength(6)
    const titles = utilities.map((u) => (u.title ?? '').toLowerCase())
    expect(titles.some((t) => t.includes('sleep'))).toBe(true)
    expect(titles.some((t) => t.includes('timer'))).toBe(true)
    expect(titles.some((t) => t.includes('favorite'))).toBe(true)
  })

  it('keeps Challenges and Course on distinct pack paths', () => {
    const { utilities } = splitListenTools(resolveListenQuickPicks(null))
    const challenges = utilities.find((u) => (u.title ?? '').toLowerCase().includes('challenge'))
    const course = utilities.find((u) => (u.title ?? '').toLowerCase() === 'course')
    expect(challenges?.path).toBe('/packs/AKpAVFlZMbzJngDI')
    expect(course?.path).toBe('/packs/qmHH9HMaRXwhzoHr')
    expect(challenges?.path).not.toBe(course?.path)
  })
})

describe('listen intention categories', () => {
  it('maps mood chips to non-empty essentials categories', () => {
    const catalog = getBundledEssentialsCatalog()
    const map = {
      Calm: 'Stress',
      Body: 'BodyScan',
    } as const
    for (const category of Object.values(map)) {
      expect(catalog.sessions.some((s) => s.category === category)).toBe(true)
    }
    const quick = getShortClipSessions(catalog.sessions)
    expect(quick.length).toBe(2)
  })
})
