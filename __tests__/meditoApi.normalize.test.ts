import { normalizePackListResponse } from '../services/medito/meditoNormalize'
import { getIdFromMeditoPath } from '../services/medito/meditoNavigation'
import { resolveMeditoImageUrl, isDeadImageDomain } from '../services/medito/meditoImages'
import {
  findClosestDurationFile,
  formatDurationMinutes,
  selectTrackAudio,
} from '../utils/meditoTrackSelection'
import { mockMeditoTrack } from '../data/medito-mock'

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: {
        meditoContentBaseUrl: 'https://v2.api.medito.dev/',
        meditoAuthUrl: 'https://auth.medito.dev/',
        meditoAppKey: 'test-key',
      },
    },
  },
}))

describe('normalizePackListResponse', () => {
  it('accepts raw array', () => {
    const packs = [{ id: 'a' }]
    expect(normalizePackListResponse(packs)).toEqual(packs)
  })

  it('accepts data wrapper', () => {
    const packs = [{ id: 'b' }]
    expect(normalizePackListResponse({ data: packs })).toEqual(packs)
  })

  it('accepts results wrapper', () => {
    const packs = [{ id: 'c' }]
    expect(normalizePackListResponse({ results: packs })).toEqual(packs)
  })

  it('throws on unexpected format', () => {
    expect(() => normalizePackListResponse({ foo: 1 })).toThrow()
  })
})

describe('getIdFromMeditoPath', () => {
  it('extracts id from track path', () => {
    expect(getIdFromMeditoPath('tracks/abc123')).toBe('abc123')
  })

  it('returns null for empty path', () => {
    expect(getIdFromMeditoPath(null)).toBeNull()
  })
})

describe('resolveMeditoImageUrl', () => {
  it('passes through http urls', () => {
    expect(resolveMeditoImageUrl('https://cdn.example.com/img.jpg')).toBe(
      'https://cdn.example.com/img.jpg'
    )
  })

  it('builds webp url for relative paths', () => {
    expect(resolveMeditoImageUrl('/covers/test')).toBe(
      'https://v2.api.medito.dev/covers/test_2x.webp'
    )
  })

  it('returns null for dead domains', () => {
    expect(resolveMeditoImageUrl('https://images.medito.space/x')).toBeNull()
  })
})

describe('isDeadImageDomain', () => {
  it('flags medito.space', () => {
    expect(isDeadImageDomain('https://images.medito.space/foo')).toBe(true)
  })
})

describe('meditoTrackSelection', () => {
  it('formats duration minutes', () => {
    expect(formatDurationMinutes(600000)).toBe('10 min')
    expect(formatDurationMinutes(60000)).toBe('1 min')
  })

  it('selects closest duration file', () => {
    const files = [
      { id: 'f1', path: '/a.mp3', duration: 600000 },
      { id: 'f2', path: '/b.mp3', duration: 900000 },
    ]
    const closest = findClosestDurationFile(files, 850000)
    expect(closest.id).toBe('f2')
  })

  it('selects track audio by guide', () => {
    const { file } = selectTrackAudio(mockMeditoTrack, 'Default', null)
    expect(file.id).toBe('f1')
  })
})
