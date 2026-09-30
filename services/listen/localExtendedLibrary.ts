/**
 * Local fallback when Medito extended API/auth is unreachable.
 * Surfaces desk essentials as featured carousel so Meditate hub never looks empty.
 */
import type { MeditoCarouselItem, MeditoHome, MeditoPack } from '../../types/medito'
import { getBundledEssentialsCatalog } from './listenEssentialsLoader'

export function buildLocalExtendedHome(): MeditoHome {
  const catalog = getBundledEssentialsCatalog()
  const carousel: MeditoCarouselItem[] = catalog.sessions.slice(0, 6).map((s) => ({
    id: s.id,
    title: s.title,
    subtitle: s.durationLabel,
    coverUrl: s.coverUrl,
    path: `essentials/${s.id}`,
    type: 'essentials-track',
  }))

  return {
    greeting: 'Desk essentials',
    shortcuts: [],
    carousel,
    todayQuote: null,
  }
}

export function buildLocalExtendedPacks(): MeditoPack[] {
  const catalog = getBundledEssentialsCatalog()
  const byCat = new Map<string, typeof catalog.sessions>()
  for (const s of catalog.sessions) {
    const list = byCat.get(s.category) ?? []
    list.push(s)
    byCat.set(s.category, list)
  }

  return Array.from(byCat.entries()).map(([category, sessions]) => ({
    id: `local-${category.toLowerCase()}`,
    title: category,
    subtitle: `${sessions.length} desk sessions`,
    coverUrl: sessions[0]?.coverUrl ?? null,
    path: `packs/local-${category.toLowerCase()}`,
    description: 'Curated desk resets — always available offline.',
    isPublished: true,
    items: sessions.map((s) => ({
      type: 'essentials-track',
      id: s.id,
      title: s.title,
      subtitle: s.durationLabel,
      coverUrl: s.coverUrl,
      path: `essentials/${s.id}`,
    })),
  }))
}
