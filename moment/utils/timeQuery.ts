import { isTimeBand, type TimeBand } from '../theme/tokens';

/** Read `t` from expo-router search params (string | string[] | undefined). */
export function parseTimeParam(raw: unknown): TimeBand | undefined {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return typeof v === 'string' && isTimeBand(v) ? v : undefined;
}

/** Append `?t=` when a preview band is active. */
export function withTimeParam(path: string, t?: TimeBand | null): string {
  if (!t) return path;
  const join = path.includes('?') ? '&' : '?';
  return `${path}${join}t=${t}`;
}
