/** Smart Moment picker — LOGIC-EXPANSION §1 · SPEC-P1-LIBRARY-CAP. Pure, local. */

import {
  BAND_SESSION,
  DEMOS,
  DEMO_BY_ID,
  P1_HEROES,
  P1_POOL,
  type DemoSession,
  type SessionKind,
} from '../content/sessions';

export type PrefLength = 'any' | 'short';

export type RankerPrefs = {
  prefLength: PrefLength;
  deskOnly: boolean;
  mutedKinds: SessionKind[];
  favorites: string[];
};

export type SessionLogEntry = {
  id: string;
  kind: SessionKind;
  completedAtISO: string;
  durationSec: number;
  source?: 'home' | 'list' | 'lighter';
};

export type RankerCtx = {
  band: string;
  now: Date;
  prefs: RankerPrefs;
  sessionLog: SessionLogEntry[];
  lastDeclineAt: number | null;
  clearHeadPrimaryToday?: boolean;
  sessionsOpensRecent?: number;
  weekday?: number;
};

const FOUR_H = 4 * 60 * 60 * 1000;
const THIRTY_M = 30 * 60 * 1000;

function fitsBand(s: DemoSession, band: string): boolean {
  if (s.band === band) return true;
  if (s.bands?.includes(band as never)) return true;
  // 'any' is soft-fit only — never equal to band hero
  if (s.band === 'any' || (s.bands && s.bands.includes('any'))) return true;
  return false;
}

function isBandHero(s: DemoSession, band: string): boolean {
  return s.id === BAND_SESSION[band];
}

function completedWithin(log: SessionLogEntry[], id: string, now: Date, ms: number): boolean {
  const t = now.getTime();
  return log.some((e) => e.id === id && t - Date.parse(e.completedAtISO) < ms);
}

function lastCompleted(log: SessionLogEntry[]): SessionLogEntry | undefined {
  if (!log.length) return undefined;
  return [...log].sort((a, b) => Date.parse(b.completedAtISO) - Date.parse(a.completedAtISO))[0];
}

function neverCompleted(log: SessionLogEntry[], id: string): boolean {
  return !log.some((e) => e.id === id);
}

function weekdayBoost(s: DemoSession, weekday: number | undefined, band: string): number {
  if (weekday == null) return 0;
  if (weekday === 1 && (s.id === 'demo-dawn-breathe' || s.kind === 'focus')) return 12;
  if (weekday === 5 && (s.id === 'demo-evening-breathe' || s.id === 'ch-goodnight-desk')) return 12;
  if (weekday >= 2 && weekday <= 4 && (s.kind === 'walk' || s.kind === 'eyes') && band === 'afternoon')
    return 8;
  return 0;
}

export function scoreSession(s: DemoSession, ctx: RankerCtx): number {
  const { band, now, prefs, sessionLog, lastDeclineAt } = ctx;
  let score = 0;

  if (isBandHero(s, band)) score += 200; // hard lock — micros / any never outrank
  else if (s.band === band || s.bands?.includes(band as never)) score += 55;
  else if (s.band === 'any' || s.bands?.includes('any')) score += 10; // soft only
  else score -= 40;

  if (prefs.favorites.includes(s.id) && !prefs.mutedKinds.includes(s.kind)) score += 40;

  const last = lastCompleted(sessionLog);
  if (last && s.kind !== last.kind) score += 25;
  if (last && s.id !== last.id) score += 15;

  if (prefs.prefLength === 'short' && s.durationSec <= 120) score += 20;
  if (neverCompleted(sessionLog, s.id)) score += 10;

  // Recent completion soft-downrank — never enough to beat band hero (+200)
  if (completedWithin(sessionLog, s.id, now, FOUR_H)) score -= 50;

  if (prefs.mutedKinds.includes(s.kind)) score -= 80;
  if (prefs.deskOnly && s.needsLeaveDesk) score -= 100;

  const declineRecent =
    lastDeclineAt != null && now.getTime() - lastDeclineAt < THIRTY_M;
  if (declineRecent && s.durationSec > 90) score -= 30;
  if (declineRecent && s.id === 'demo-lighter-60s') score += 35;
  if (declineRecent && s.durationSec <= 90 && s.id !== 'demo-lighter-60s') score += 15;

  const clearToday = sessionLog.some(
    (e) => e.kind === 'clear_head' && e.completedAtISO.slice(0, 10) === now.toISOString().slice(0, 10)
  );
  if (
    s.id === 'demo-clear-head' &&
    ((ctx.sessionsOpensRecent ?? 0) >= 2 || clearToday || (declineRecent && (band === 'midday' || band === 'afternoon')))
  ) {
    if (!ctx.clearHeadPrimaryToday || prefs.favorites.includes(s.id)) score += 45;
  }

  score += weekdayBoost(s, ctx.weekday, band);

  // Micros = glue only — never steal band hero (SPEC-P1-LIBRARY-CAP §3)
  if (s.tier === 'micro') score -= 80;
  if (declineRecent && s.tier === 'micro' && s.durationSec <= 50) score += 35;

  return score;
}

export function rankOffers(ctx: RankerCtx, pool: DemoSession[] = P1_HEROES): DemoSession[] {
  const eligible = pool.filter((s) => !prefsHardBlock(s, ctx.prefs));

  const scored = eligible.map((s) => ({ s, score: scoreSession(s, ctx) }));
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const def = BAND_SESSION[ctx.band];
    if (a.s.id === def) return -1;
    if (b.s.id === def) return 1;
    if (a.s.durationSec !== b.s.durationSec) return a.s.durationSec - b.s.durationSec;
    return a.s.id.localeCompare(b.s.id);
  });
  return scored.map((x) => x.s);
}

function prefsHardBlock(s: DemoSession, prefs: RankerPrefs): boolean {
  if (prefs.mutedKinds.includes(s.kind)) return true;
  if (prefs.deskOnly && s.needsLeaveDesk) return true;
  return false;
}

/** Primary Home offer — band hero wins unless hard-blocked by prefs. */
export function pickPrimary(ctx: RankerCtx): DemoSession {
  const defId = BAND_SESSION[ctx.band];
  const def = DEMO_BY_ID[defId];
  if (def && !prefsHardBlock(def, ctx.prefs)) return def;

  const ranked = rankOffers(ctx, P1_HEROES);
  return ranked[0] ?? def ?? P1_HEROES[0];
}

export function pickAlternates(ctx: RankerCtx, primaryId: string, n = 3): DemoSession[] {
  return rankOffers(ctx, P1_HEROES).filter((s) => s.id !== primaryId).slice(0, n);
}

export function pickLighter(ctx: RankerCtx): DemoSession {
  const lighter = DEMO_BY_ID['demo-lighter-60s'];
  if (lighter && !prefsHardBlock(lighter, ctx.prefs)) return lighter;
  const micros = P1_POOL.filter((d) => d.tier === 'micro' || d.id === 'demo-lighter-60s');
  const ranked = rankOffers({ ...ctx, lastDeclineAt: ctx.lastDeclineAt ?? Date.now() }, micros.length ? micros : P1_POOL);
  return ranked[0] ?? lighter ?? P1_HEROES[0];
}
