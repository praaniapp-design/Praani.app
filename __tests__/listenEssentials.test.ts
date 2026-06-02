import { getBundledEssentialsCatalog } from '../services/listen/listenEssentialsLoader'
import { resolveListenMediaUrl } from '../services/listen/resolveListenMediaUrl'
import type { ListenEssentialSession } from '../types/listenEssentials'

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
})
