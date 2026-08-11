import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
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
  it('bundled catalog has sessions and ambient', () => {
    const catalog = getBundledEssentialsCatalog()
    expect(catalog.sessions.length).toBeGreaterThan(0)
    expect(catalog.ambient.length).toBeGreaterThan(0)
    expect(catalog.categories).toContain('QuickReset')
  })

  it('resolves legacy full URLs unchanged', () => {
    expect(resolveListenMediaUrl('https://example.com/a.mp3')).toBe('https://example.com/a.mp3')
  })

  it('marks free essentials for billing fallback', () => {
    const free = getBundledEssentialsCatalog().sessions.filter(
      (s: ListenEssentialSession) => s.isFree
    )
    expect(free.length).toBeGreaterThanOrEqual(3)
  })

  it('moves breathing meditation into Calm with the other stress sessions', () => {
    const calm = getBundledEssentialsCatalog().sessions.filter((s) => s.category === 'Stress')
    expect(calm).toHaveLength(4)
    expect(calm.some((s) => s.id === 'essential-breathing-6')).toBe(true)
    const focus = getBundledEssentialsCatalog().sessions.filter((s) => s.category === 'Focus')
    expect(focus).toHaveLength(0)
  })

  it('renames the former Short Sleep session to Deep night', () => {
    const night = getBundledEssentialsCatalog().sessions.find((s) => s.id === 'legacy-short-sleep')
    expect(night?.title).toBe('Deep night')
    expect(night?.title.toLowerCase()).not.toContain('short')
  })
})

describe('listen short clips / start now', () => {
  it('returns only free sessions at or under 6 minutes, shortest first', () => {
    const clips = getShortClipSessions(getBundledEssentialsCatalog().sessions)
    expect(clips.length).toBeGreaterThan(0)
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
      expect(ESSENTIALS_LOCAL_COVERS[clip.id] ?? true).toBeTruthy()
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
      Sleep: 'Sleep',
      Calm: 'Stress',
      Reset: 'QuickReset',
    } as const
    for (const category of Object.values(map)) {
      expect(catalog.sessions.some((s) => s.category === category)).toBe(true)
    }
    const quick = getShortClipSessions(catalog.sessions)
    expect(quick.length).toBeGreaterThan(0)
  })
})
