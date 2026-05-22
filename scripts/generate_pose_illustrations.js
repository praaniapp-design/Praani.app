/**
 * Generates static Metro require() map for all normalized pose images.
 * Run: node scripts/generate_pose_illustrations.js
 */
const fs = require('fs')
const path = require('path')

const ROOT = path.join(__dirname, '..')
const poses = require(path.join(ROOT, 'data/yoga/normalized_poses.json'))
const assetsDir = path.join(ROOT, 'assets/yoga/poses')
const outFile = path.join(ROOT, 'data/yoga-pose-illustrations.generated.ts')
const defaultImage = 'neutral.png'
const defaultPath = path.join(assetsDir, defaultImage)

// Fallback when neutral.png was removed during asset migration
if (!fs.existsSync(defaultPath)) {
  const fallbacks = ['easy.png', 'corpse.png', 'mountain.png']
  const found = fallbacks.find((f) => fs.existsSync(path.join(assetsDir, f)))
  if (found) {
    fs.copyFileSync(path.join(assetsDir, found), defaultPath)
    console.log(`Created ${defaultImage} from ${found}`)
  } else {
    const backup = path.join(ROOT, 'assets/yoga/poses1/neutral.png')
    if (fs.existsSync(backup)) {
      fs.copyFileSync(backup, defaultPath)
      console.log(`Copied ${defaultImage} from poses1/`)
    }
  }
}

const entries = []
let mapped = 0
let skipped = 0

for (const p of poses) {
  const filePath = path.join(assetsDir, p.image)
  if (!fs.existsSync(filePath)) {
    skipped += 1
    continue
  }
  mapped += 1
  entries.push(`  '${p.slug}': require('../assets/yoga/poses/${p.image}'),`)
}

const body = `// AUTO-GENERATED — do not edit. Run: node scripts/generate_pose_illustrations.js
import type { ImageSourcePropType } from 'react-native';

export const DEFAULT_POSE_ILLUSTRATION: ImageSourcePropType = require('../assets/yoga/poses/neutral.png');

/** ${mapped} bundled illustrations keyed by pose slug. */
export const POSE_ILLUSTRATION_BY_SLUG: Record<string, ImageSourcePropType> = {
${entries.join('\n')}
};

export function getPoseIllustration(slug: string): ImageSourcePropType {
  return POSE_ILLUSTRATION_BY_SLUG[slug] ?? DEFAULT_POSE_ILLUSTRATION;
}
`

fs.writeFileSync(outFile, body, 'utf8')
console.log(`Wrote ${outFile} (${mapped} poses, ${skipped} skipped)`)
