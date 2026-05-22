import { isMeditoPackItemType, isMeditoTrackItemType } from '../utils/meditoNavigationHandler'
import { getIdFromMeditoPath } from '../services/medito/meditoNavigation'

describe('getIdFromMeditoPath', () => {
  it('extracts id from tracks path', () => {
    expect(getIdFromMeditoPath('/tracks/abc123')).toBe('abc123')
    expect(getIdFromMeditoPath('tracks/xyz')).toBe('xyz')
  })

  it('extracts id from packs path', () => {
    expect(getIdFromMeditoPath('/packs/pack-id')).toBe('pack-id')
  })

  it('returns null for empty path', () => {
    expect(getIdFromMeditoPath(null)).toBeNull()
    expect(getIdFromMeditoPath('')).toBeNull()
    expect(getIdFromMeditoPath('undefined')).toBeNull()
  })

  it('extracts id from pack path', () => {
    expect(getIdFromMeditoPath('/packs/2adEdsVRJwmU27G8')).toBe('2adEdsVRJwmU27G8')
  })
})

describe('medito content type helpers', () => {
  it('recognizes track-like types', () => {
    expect(isMeditoTrackItemType('track')).toBe(true)
    expect(isMeditoTrackItemType('session')).toBe(true)
    expect(isMeditoTrackItemType('Track')).toBe(true)
  })

  it('recognizes pack-like types', () => {
    expect(isMeditoPackItemType('pack')).toBe(true)
    expect(isMeditoPackItemType('pack2')).toBe(true)
    expect(isMeditoPackItemType('pack3')).toBe(true)
  })

  it('distinguishes pack from track', () => {
    expect(isMeditoPackItemType('track')).toBe(false)
    expect(isMeditoTrackItemType('pack')).toBe(false)
  })
})
