import { POSE_MAP } from './normalized-loader'
import type { YogaPose } from '../yoga-types'

export interface PathOptions {
  maxDepth?: number
  preferMainPoses?: boolean
  maxDifficultyRank?: 0 | 1 | 2
}

function unique<T>(arr: T[]): T[] {
  return [...new Set(arr)]
}

/** Directed adjacency: slug → neighbor slugs from next/previous graph. */
export function buildPoseAdjacency(): Map<string, string[]> {
  const adj = new Map<string, string[]>()

  const addEdge = (from: string, to: string) => {
    if (!POSE_MAP[from] || !POSE_MAP[to] || from === to) {
      return
    }
    const list = adj.get(from) ?? []
    if (!list.includes(to)) {
      list.push(to)
    }
    adj.set(from, list)
  }

  for (const pose of Object.values(POSE_MAP)) {
    for (const neighbor of [...pose.next_pose_slugs, ...pose.previous_pose_slugs]) {
      addEdge(pose.slug, neighbor)
    }
  }

  return adj
}

const ADJACENCY = buildPoseAdjacency()

export function getNeighbors(slug: string): YogaPose[] {
  return (ADJACENCY.get(slug) ?? []).map((s) => POSE_MAP[s]).filter(Boolean)
}

function edgeWeight(to: string, preferMain: boolean): number {
  const target = POSE_MAP[to]
  if (!target) {
    return 100
  }
  let w = 1
  if (preferMain && target.is_transition) {
    w += 4
  }
  if (target.is_inversion) {
    w += 2
  }
  return w
}

export function findPosePath(
  fromSlug: string,
  toSlug: string,
  options: PathOptions = {}
): string[] {
  const { maxDepth = 6, preferMainPoses = true, maxDifficultyRank = 2 } = options

  if (fromSlug === toSlug) {
    return [fromSlug]
  }
  if (!POSE_MAP[fromSlug] || !POSE_MAP[toSlug]) {
    return [fromSlug]
  }

  type Node = { slug: string; path: string[]; cost: number }
  const queue: Node[] = [{ slug: fromSlug, path: [fromSlug], cost: 0 }]
  const best = new Map<string, number>()
  best.set(fromSlug, 0)

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost)
    const current = queue.shift()!
    if (current.slug === toSlug) {
      return current.path
    }
    if (current.path.length > maxDepth) {
      continue
    }

    for (const next of ADJACENCY.get(current.slug) ?? []) {
      const pose = POSE_MAP[next]
      if (!pose || pose.difficulty_rank > maxDifficultyRank) {
        continue
      }
      if (current.path.includes(next)) {
        continue
      }

      const cost = current.cost + edgeWeight(next, preferMainPoses)
      const prev = best.get(next)
      if (prev !== undefined && prev <= cost) {
        continue
      }
      best.set(next, cost)

      queue.push({ slug: next, path: [...current.path, next], cost })
    }
  }

  return [fromSlug]
}

export function bridgePoseSequence(anchorSlugs: string[], options: PathOptions = {}): string[] {
  if (anchorSlugs.length === 0) {
    return []
  }
  const out: string[] = [anchorSlugs[0]]

  for (let i = 1; i < anchorSlugs.length; i++) {
    const from = out[out.length - 1]
    const to = anchorSlugs[i]
    const segment = findPosePath(from, to, options)
    for (let j = 1; j < segment.length; j++) {
      const slug = segment[j]
      if (out[out.length - 1] !== slug) {
        out.push(slug)
      }
    }
    if (out[out.length - 1] !== to) {
      out.push(to)
    }
  }

  return unique(out)
}
