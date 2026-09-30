/** Sparse pose stills — desk_move only. Never dump a catalogue. */
import type { ImageSourcePropType } from 'react-native';

/**
 * Phase 1 CEO lock (30 Sep 2026 IST): pause pose/desk pics.
 * Hide images in desk/chair/walk/clear/exit players.
 * Flip true in Phase 2+ when pose assets ship with VO matching.
 */
export const SHOW_POSE_IMAGES = false;

export const POSE_BY_SESSION: Record<string, ImageSourcePropType> = {
  /** P1 desk move — still from neck-shoulders asset (paused). CUT demo-midday-desk-yoga stays out of pool. */
  'dy-wrist-hand': require('../../assets/poses/neck-shoulders.png'),
  'demo-midday-desk-yoga': require('../../assets/poses/neck-shoulders.png'),
};

export function poseForSession(id: string): ImageSourcePropType | null {
  if (!SHOW_POSE_IMAGES) return null;
  return POSE_BY_SESSION[id] ?? null;
}
