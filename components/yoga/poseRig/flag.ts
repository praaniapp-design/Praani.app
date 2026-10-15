/**
 * Feature flag for the rigged pose figure prototype. OFF by default (the figure was rejected as a flat skeleton);
 * the player uses the pose stills / typographic cards. Turn on only for experiments: EXPO_PUBLIC_POSE_RIG=1.
 */
export const POSE_RIG_ENABLED = String(process.env.EXPO_PUBLIC_POSE_RIG ?? '').trim() === '1'
