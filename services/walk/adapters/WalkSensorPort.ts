import type { WalkSensorCapabilities, WalkMotionSample, WalkTick } from '../walkTypes'

export type WalkSensorUnsubscribe = () => void

export type WalkSensorPort = {
  getCapabilities(): WalkSensorCapabilities | Promise<WalkSensorCapabilities | null>
  /**
   * Subscribe to motion samples and/or step ticks.
   * Motion adapters emit onSample; pedometer adapters emit onTick (absolute session steps).
   */
  subscribe(handlers: {
    onSample?: (sample: WalkMotionSample) => void
    onTick?: (tick: Pick<WalkTick, 'steps' | 'timestampMs' | 'source'>) => void
  }): WalkSensorUnsubscribe | Promise<WalkSensorUnsubscribe>
  requestPermission?(): Promise<'granted' | 'denied' | 'unsupported' | 'unknown'>
}

export function isPedometerCapabilities(
  caps: WalkSensorCapabilities | null | undefined
): caps is WalkSensorCapabilities {
  return caps?.kind === 'pedometer'
}
