/** Source: assets/yoga/session/session-atmosphere.png — 1254 × 1254. */
export const ATMOSPHERE_WIDTH_PX = 1254
export const ATMOSPHERE_HEIGHT_PX = 1254
export const ATMOSPHERE_ASPECT = ATMOSPHERE_HEIGHT_PX / ATMOSPHERE_WIDTH_PX

/** Target character height as a fraction of the exercise stage. */
export const CHARACTER_HEIGHT_RATIO = 0.8
export const CHARACTER_HEIGHT_RATIO_COMPACT = 0.68

/** Max character box width as a fraction of the stage (wide poses). */
export const CHARACTER_MAX_WIDTH_RATIO = 0.86

/**
 * Shared transparent padding below the figure in bundled pose PNGs
 * (mountain / cat / cow / forward-bend / downward-dog all ~8.6–9.6%).
 */
export const POSE_BOTTOM_PAD_FRAC = 0.09

/**
 * Visual ground line from the top of the stage.
 * Lower-middle of the exercise area so poses share one baseline.
 */
export const CHARACTER_GROUND_Y = 0.92

/** Keep the figure off the header edge of the stage. */
export const CHARACTER_MIN_TOP_RATIO = 0.04

export const SCENE_MIN_WIDTH = 160

export type ContactShadowKind = 'standing' | 'floor' | 'span'

export type FittedCharacterStage = {
  stageWidth: number
  stageHeight: number
  groundY: number
  characterBottom: number
  characterWidth: number
  characterHeight: number
  characterLeft: number
  contactShadowLeft: number
  contactShadowWidth: number
  contactShadowHeight: number
  contactShadowBottom: number
  shadowRx: number
  shadowRy: number
  shadowOpacity: number
}

const FLOOR_SLUGS = new Set([
  'cat',
  'dog',
  'child',
  'cobra',
  'sphinx',
  'plank',
  'locust',
  'bow',
  'frog',
  'pigeon',
  'lizard',
  'tabletop',
  'thread-the-needle',
])

/**
 * Shadow shape from pose slug + optional catalog category.
 * Not pose-specific offsets — just contact-region geometry.
 */
export function contactShadowKindForPose(poseSlug: string, category?: string): ContactShadowKind {
  const slug = poseSlug.toLowerCase()
  if (slug.includes('downward-dog') || slug.includes('down-dog')) {
    return 'span'
  }
  if (
    FLOOR_SLUGS.has(slug) ||
    slug.startsWith('cat') ||
    slug.startsWith('cow') ||
    category === 'arm_leg_support' ||
    category === 'prone' ||
    category === 'supine' ||
    category === 'seated'
  ) {
    return 'floor'
  }
  return 'standing'
}

function shadowShape(kind: ContactShadowKind, characterWidth: number, stageHeight: number) {
  if (kind === 'span') {
    return {
      width: characterWidth * 0.9,
      height: Math.max(16, stageHeight * 0.055),
      rx: 48,
      ry: 8,
      opacity: 0.1,
    }
  }
  if (kind === 'floor') {
    return {
      width: characterWidth * 0.7,
      height: Math.max(18, stageHeight * 0.07),
      rx: 40,
      ry: 11,
      opacity: 0.1,
    }
  }
  return {
    width: characterWidth * 0.38,
    height: Math.max(14, stageHeight * 0.048),
    rx: 28,
    ry: 7,
    opacity: 0.12,
  }
}

/**
 * Fit the character into the measured stage. Shrinks on short screens
 * so title / timer / controls stay visible and the figure is not clipped.
 */
export function fitImmersiveCharacterStage(
  availableWidth: number,
  availableHeight: number,
  shadowKind: ContactShadowKind = 'standing'
): FittedCharacterStage {
  const stageWidth = Math.max(SCENE_MIN_WIDTH, availableWidth)
  const stageHeight = Math.max(120, availableHeight)
  const compact = stageHeight < 260
  const heightRatio = compact ? CHARACTER_HEIGHT_RATIO_COMPACT : CHARACTER_HEIGHT_RATIO
  const groundY = stageHeight * CHARACTER_GROUND_Y
  const minTop = stageHeight * CHARACTER_MIN_TOP_RATIO
  const maxHeight = Math.max(96, groundY - minTop)
  const characterHeight = Math.min(stageHeight * heightRatio, maxHeight)
  const characterWidth = Math.min(stageWidth * CHARACTER_MAX_WIDTH_RATIO, characterHeight * 1.15)
  const posePad = characterHeight * POSE_BOTTOM_PAD_FRAC
  const characterBottom = Math.max(0, stageHeight - groundY - posePad)
  const shadow = shadowShape(shadowKind, characterWidth, stageHeight)
  const contactShadowBottom = Math.max(0, stageHeight - groundY - shadow.height * 0.35)

  return {
    stageWidth,
    stageHeight,
    groundY,
    characterBottom,
    characterWidth,
    characterHeight,
    characterLeft: (stageWidth - characterWidth) / 2,
    contactShadowLeft: (stageWidth - shadow.width) / 2,
    contactShadowWidth: shadow.width,
    contactShadowHeight: shadow.height,
    contactShadowBottom,
    shadowRx: shadow.rx,
    shadowRy: shadow.ry,
    shadowOpacity: shadow.opacity,
  }
}

/** Reserved chrome below the stage: title, timer, transport, up-next. */
export function estimateSessionDockHeight(windowHeight: number, ringSize: number): number {
  const titleSlot = windowHeight < 700 ? 48 : 54
  const stripGap = 6
  const transport = 72
  const upNext = 44
  const dockPad = 6
  return titleSlot + stripGap + ringSize + stripGap + transport + upNext + dockPad
}
