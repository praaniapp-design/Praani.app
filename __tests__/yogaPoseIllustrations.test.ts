import { YOGA_POSES } from '../data/yoga-data'
import normalized from '../data/yoga/normalized_poses.json'

describe('yoga pose illustrations registry', () => {
  it('has a slug illustration entry for every normalized pose', () => {
    // Avoid loading 563 Metro requires in Jest — validate via codegen output on disk.
    const fs = require('fs')
    const path = require('path')
    const generated = fs.readFileSync(
      path.join(__dirname, '../data/yoga-pose-illustrations.generated.ts'),
      'utf8'
    )
    const slugsInGenerated = new Set(
      [...generated.matchAll(/(?:'([a-z0-9-]+)'|([a-z][a-z0-9-]*)):\s*require/g)].map(
        (m: RegExpMatchArray) => m[1] ?? m[2]
      )
    )
    const missing = (normalized as { slug: string }[])
      .map((p) => p.slug)
      .filter((slug) => !slugsInGenerated.has(slug))
    expect(missing).toEqual([])
  })

  it('YOGA_POSES count matches normalized catalog', () => {
    expect(YOGA_POSES.length).toBe((normalized as unknown[]).length)
  })
})
