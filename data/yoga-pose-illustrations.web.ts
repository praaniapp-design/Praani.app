import type { ImageSourcePropType } from 'react-native'

/** Single bundled fallback — full map loads on demand on web. */
export const DEFAULT_POSE_ILLUSTRATION: ImageSourcePropType = require('../assets/yoga/poses/neutral.png')

type IllustrationModule = typeof import('./yoga-pose-illustrations.generated')

let modulePromise: Promise<IllustrationModule> | null = null
let loadedModule: IllustrationModule | null = null

export function ensurePoseIllustrationsLoaded(): Promise<void> {
  if (loadedModule) {
    return Promise.resolve()
  }
  if (!modulePromise) {
    modulePromise = import('./yoga-pose-illustrations.generated').then((mod) => {
      loadedModule = mod
      return mod
    })
  }
  return modulePromise.then(() => undefined)
}

export function getPoseIllustration(slug: string): ImageSourcePropType | null {
  if (!loadedModule) {
    return null
  }
  return loadedModule.getPoseIllustration(slug)
}

/** @deprecated use getPoseIllustration after ensurePoseIllustrationsLoaded */
export const POSE_ILLUSTRATION_BY_SLUG: Record<string, ImageSourcePropType> = new Proxy(
  {},
  {
    get(_target, prop: string) {
      return loadedModule?.POSE_ILLUSTRATION_BY_SLUG[prop] ?? undefined
    },
  }
)
