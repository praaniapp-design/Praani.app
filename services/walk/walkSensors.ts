import type { WalkMotionSample } from './walkTypes'

type MotionListener = (sample: WalkMotionSample) => void

type DeviceMotionLike = {
  acceleration?: { x: number | null; y: number | null; z: number | null } | null
  accelerationIncludingGravity?: {
    x: number | null
    y: number | null
    z: number | null
  } | null
  interval?: number
}

/**
 * Subscribe to DeviceMotionEvent. Returns an unsubscribe function.
 * Uses linear acceleration when available; otherwise high-pass of including-gravity magnitude
 * is left to the step detector (we still pass raw magnitude of including-gravity).
 */
export function subscribeWalkMotion(onSample: MotionListener): () => void {
  if (typeof window === 'undefined') {
    return () => undefined
  }

  const handler = (event: Event) => {
    const e = event as unknown as DeviceMotionLike
    const linear = e.acceleration
    const withG = e.accelerationIncludingGravity
    let mag = 0
    if (linear && (linear.x != null || linear.y != null || linear.z != null)) {
      const x = linear.x ?? 0
      const y = linear.y ?? 0
      const z = linear.z ?? 0
      mag = Math.sqrt(x * x + y * y + z * z)
    } else if (withG) {
      const x = withG.x ?? 0
      const y = withG.y ?? 0
      const z = withG.z ?? 0
      mag = Math.sqrt(x * x + y * y + z * z)
    } else {
      return
    }
    onSample({ magnitude: mag, timestampMs: Date.now() })
  }

  window.addEventListener('devicemotion', handler, { passive: true })
  return () => {
    window.removeEventListener('devicemotion', handler)
  }
}
