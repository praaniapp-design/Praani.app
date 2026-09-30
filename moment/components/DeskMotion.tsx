import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import type { Palette } from '../theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { webStyle } from '../utils/webStyle';
import { WebDiv } from './WebDiv';

const CREAM = '#FFF8EF';
/** Desk hero size — parity with breathe Orb (300); Senior band 288–300 */
export const DESK_HERO_SIZE = 292;

/**
 * Locked warm cream→copper for desk CORE only — NEVER band palette.c1/c2/c3.
 * Stops night/midday cool cast on the mass (band may still tint chrome/bloom bg).
 */
const DESK_WARM = {
  cream: '#FFF8EF',
  gold: '#F4C979',
  amber: '#E8A85C',
  copper: '#C8783A',
  deep: '#8A5A26',
  /** Warm amber bloom — same family as dawn glow; never band glow */
  bloom: 'rgba(243,186,92,.55)',
} as const;

/**
 * Soft body-zone anchors — morphing volume mass, not a filled breathe sphere.
 * Vocabulary: solid luminous core squashed by zone (open, soft, weighted).
 */
export type DeskZone = 'hands' | 'neck' | 'shoulders' | 'chest' | 'settle' | 'clear';

type Props = {
  palette: Palette;
  /** Kept for API compat — phase renders BELOW hero in session (not on the mass) */
  phase: string;
  /** 0–1 session progress — short luminous tick below hero (not a rim ring) */
  progress: number;
  /** Step index for zone morph + pulse sync */
  stepIdx: number;
  zone?: DeskZone;
  active?: boolean;
  size?: number;
  /** full = desk move / clear_head; quiet = walk (same system, softer) */
  intensity?: 'full' | 'quiet';
};

/**
 * Zone as squash of THE core (pct of field) — morph deformation, not a separate blob.
 * Senior lock: max aspect ≤1.12 — near round/pebble; never wide pancake or tall egg.
 * Fill-weight: short axis ~64–70% (hands/shoulders 70×64; chest 64×70).
 */
const ZONE_POS: Record<DeskZone, { x: number; y: number; w: number; h: number }> = {
  hands: { x: 50, y: 56, w: 70, h: 64 },
  neck: { x: 50, y: 44, w: 62, h: 68 },
  shoulders: { x: 50, y: 48, w: 70, h: 64 },
  chest: { x: 50, y: 50, w: 64, h: 70 },
  settle: { x: 50, y: 50, w: 68, h: 64 },
  clear: { x: 50, y: 48, w: 70, h: 64 },
};

/**
 * Desk-family hero — solid morphing light-mass.
 * Same *weight* as breathe orb (bloom support, depth, soft light); different vocabulary
 * (zone-squashed opaque core — never a hard sphere, never thin chrome rings).
 */
export function DeskMotion({
  palette,
  phase: _phase,
  progress,
  stepIdx,
  zone = 'settle',
  active = true,
  size = DESK_HERO_SIZE,
  intensity = 'full',
}: Props) {
  const reduced = useReducedMotion();
  const z = ZONE_POS[zone] ?? ZONE_POS.settle;
  const pulseKey = `${stepIdx}-${zone}`;
  const quiet = intensity === 'quiet';

  if (Platform.OS === 'web') {
    return (
      <WebDeskMotion
        palette={palette}
        progress={progress}
        zone={z}
        pulseKey={pulseKey}
        active={active && !reduced}
        reduced={reduced}
        size={size}
        quiet={quiet}
      />
    );
  }

  return (
    <NativeDeskMotion
      palette={palette}
      progress={progress}
      zone={z}
      active={active && !reduced}
      reduced={reduced}
      size={size}
      stepIdx={stepIdx}
      quiet={quiet}
    />
  );
}

function WebDeskMotion({
  palette: _palette,
  progress,
  zone,
  pulseKey,
  active,
  reduced,
  size,
  quiet,
}: {
  palette: Palette;
  progress: number;
  zone: { x: number; y: number; w: number; h: number };
  pulseKey: string;
  active: boolean;
  reduced: boolean;
  size: number;
  quiet: boolean;
}) {
  const bloomOp = quiet ? 0.26 : 0.48;
  const coreOp = quiet ? 0.84 : 1;
  const p = Math.min(1, Math.max(0, progress));
  // Bloom ~1.4× mass (Senior: 1.35–1.5×)
  const bloomW = Math.min(96, zone.w * 1.4);
  const bloomH = Math.min(96, zone.h * 1.4);
  const morphEase = 'cubic-bezier(.65,0,.35,1)';
  const morphTransition = reduced
    ? 'none'
    : `left .75s ${morphEase}, top .75s ${morphEase}, width .75s ${morphEase}, height .75s ${morphEase}`;

  return (
    <View style={styles.column} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.wrap, { width: size, height: size }]}>
        {/* 1 — Warm amber bloom only; tighter, no muddy puddle */}
        <WebDiv
          className="praani-desk-bloom"
          style={webStyle({
            position: 'absolute',
            left: `${zone.x}%`,
            top: `${zone.y}%`,
            width: `${bloomW}%`,
            height: `${bloomH}%`,
            marginLeft: `-${bloomW / 2}%`,
            marginTop: `-${bloomH / 2}%`,
            borderRadius: '50%',
            background: `radial-gradient(closest-side, ${DESK_WARM.bloom} 0%, rgba(243,186,92,.32) 26%, transparent 70%)`,
            opacity: bloomOp,
            animation: active ? 'praani-desk-bloom 8.8s infinite' : 'none',
            pointerEvents: 'none',
            filter: 'blur(1.2px)',
            transition: morphTransition,
          })}
        />

        {/* 2 — Solid mass: overflow clip + layered volume + rim via CSS ::after */}
        <WebDiv
          key={pulseKey}
          className="praani-desk-core"
          style={webStyle({
            position: 'absolute',
            left: `${zone.x}%`,
            top: `${zone.y}%`,
            width: `${zone.w}%`,
            height: `${zone.h}%`,
            marginLeft: `-${zone.w / 2}%`,
            marginTop: `-${zone.h / 2}%`,
            borderRadius: '50%',
            overflow: 'hidden',
            isolation: 'isolate',
            // (a) base radial ~50/56 gold→amber→copper→deep
            // (b) upper ~36/30 cream→transparent stacked
            background: quiet
              ? `radial-gradient(ellipse at 50% 56%,
                  ${DESK_WARM.gold} 0%,
                  ${DESK_WARM.amber} 42%,
                  ${DESK_WARM.copper} 72%,
                  ${DESK_WARM.deep} 100%
                )`
              : `
                radial-gradient(ellipse at 36% 30%,
                  ${DESK_WARM.cream} 0%,
                  transparent 46%
                ),
                radial-gradient(ellipse at 50% 56%,
                  ${DESK_WARM.gold} 0%,
                  ${DESK_WARM.amber} 36%,
                  ${DESK_WARM.copper} 68%,
                  ${DESK_WARM.deep} 100%
                )
              `,
            opacity: coreOp,
            // EDGE: no mushy blur (prefer 0)
            filter: quiet ? 'blur(5px)' : 'none',
            // (c) form shadow inset bottom-right deep + outer drop — no outer blur faking depth
            boxShadow: quiet
              ? `0 14px 36px -14px ${DESK_WARM.deep}aa, inset -6px -14px 26px rgba(74,40,12,.4)`
              : `
                0 22px 48px -16px rgba(74,40,12,.58),
                0 0 28px -12px ${DESK_WARM.bloom},
                inset -12px -22px 36px rgba(74,40,12,.55),
                inset 6px 10px 20px rgba(255,248,239,.22)
              `,
            transition: morphTransition,
            animation: active ? 'praani-desk-core 5.6s infinite' : 'none',
            pointerEvents: 'none',
            willChange: 'transform, opacity, left, top, width, height',
          })}
        >
          {/* Inner drifts — DESK_WARM only; 17 / 23 / 37s (one reverse); no night specks */}
          {!quiet ? (
            <>
              <WebDiv
                className="praani-desk-drift d1"
                style={webStyle({
                  position: 'absolute',
                  inset: '-30%',
                  borderRadius: '50%',
                  background: `radial-gradient(circle at 30% 30%, ${DESK_WARM.cream} 0%, transparent 30%)`,
                  opacity: 0.78,
                  animation: active ? 'praani-desk-drift 23s linear infinite' : 'none',
                  pointerEvents: 'none',
                  willChange: 'transform',
                })}
              />
              <WebDiv
                className="praani-desk-drift d2"
                style={webStyle({
                  position: 'absolute',
                  inset: '-30%',
                  borderRadius: '50%',
                  background: `radial-gradient(circle at 72% 68%, ${DESK_WARM.deep} 0%, ${DESK_WARM.copper} 22%, transparent 34%)`,
                  opacity: 0.7,
                  animation: active ? 'praani-desk-drift 37s linear infinite reverse' : 'none',
                  pointerEvents: 'none',
                  willChange: 'transform',
                })}
              />
              <WebDiv
                className="praani-desk-drift d3"
                style={webStyle({
                  position: 'absolute',
                  inset: '-30%',
                  borderRadius: '50%',
                  background: `radial-gradient(circle at 64% 26%, ${DESK_WARM.gold}cc 0%, transparent 24%)`,
                  opacity: 0.52,
                  animation: active ? 'praani-desk-drift 17s linear infinite' : 'none',
                  pointerEvents: 'none',
                  willChange: 'transform',
                })}
              />
              {/* Clipped sheen INSIDE overflow:hidden — no exterior blur float blob */}
              <WebDiv
                className="praani-desk-sheen"
                style={webStyle({
                  position: 'absolute',
                  left: '18%',
                  top: '8%',
                  width: '44%',
                  height: '30%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(closest-side, rgba(255,248,239,.58) 0%, rgba(255,248,239,.2) 52%, transparent 78%)',
                  opacity: 0.6,
                  transform: 'rotate(-20deg)',
                  filter: 'blur(0.6px)',
                  animation: active ? 'praani-desk-sheen 7.2s ease-in-out infinite' : 'none',
                  pointerEvents: 'none',
                })}
              />
            </>
          ) : null}
        </WebDiv>
      </View>

      {/* Progress: short luminous bar below hero (no circular track / QuietArc) */}
      <View style={styles.progressRow} pointerEvents="none">
        <View style={styles.progressTrack}>
          <WebDiv
            style={webStyle({
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: `${Math.max(4, p * 100)}%`,
              borderRadius: 999,
              background: `linear-gradient(90deg, ${CREAM}aa 0%, ${CREAM} 55%, ${DESK_WARM.gold}ee 100%)`,
              boxShadow: `0 0 10px ${CREAM}88, 0 0 18px ${DESK_WARM.bloom}`,
              opacity: quiet ? 0.45 : 0.72,
              transition: reduced ? 'none' : 'width .35s linear',
            })}
          />
        </View>
      </View>
    </View>
  );
}

function NativeDeskMotion({
  palette: _palette,
  progress,
  zone,
  active,
  reduced,
  size,
  stepIdx,
  quiet,
}: {
  palette: Palette;
  progress: number;
  zone: { x: number; y: number; w: number; h: number };
  active: boolean;
  reduced: boolean;
  size: number;
  stepIdx: number;
  quiet: boolean;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  const zoneOp = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    if (reduced || !active) {
      pulse.setValue(0.5);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 2800,
          easing: Easing.bezier(0.42, 0, 0.38, 1),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 2800,
          easing: Easing.bezier(0.45, 0, 0.4, 1),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, active, reduced]);

  useEffect(() => {
    zoneOp.setValue(0.35);
    Animated.timing(zoneOp, {
      toValue: quiet ? 0.7 : 0.94,
      duration: reduced ? 120 : 560,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [stepIdx, zoneOp, reduced, quiet]);

  const fieldScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1.03] });
  const fieldOp = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.58, 0.82] });
  const coreScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1.03] });

  const zoneW = (size * zone.w) / 100;
  const zoneH = (size * zone.h) / 100;
  const p = Math.min(1, Math.max(0, progress));
  const r = Math.max(zoneW, zoneH) / 2;

  return (
    <View style={styles.column} accessibilityElementsHidden>
      <View style={[styles.wrap, { width: size, height: size }]}>
        <Animated.View
          style={[
            styles.haloNative,
            {
              backgroundColor: DESK_WARM.gold,
              opacity: reduced ? 0.32 : fieldOp,
              transform: [{ scale: reduced ? 1 : fieldScale }],
            },
          ]}
        />
        {/* Layered mass — not a flat amber disk */}
        <Animated.View
          style={{
            position: 'absolute',
            left: (size * zone.x) / 100 - zoneW / 2,
            top: (size * zone.y) / 100 - zoneH / 2,
            width: zoneW,
            height: zoneH,
            borderRadius: r,
            overflow: 'hidden',
            opacity: zoneOp,
            transform: [{ scale: reduced ? 1 : coreScale }],
            shadowColor: DESK_WARM.deep,
            shadowOpacity: 0.55,
            shadowRadius: 24,
            shadowOffset: { width: 4, height: 16 },
          }}
        >
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: DESK_WARM.deep, borderRadius: r },
            ]}
          />
          <View
            style={{
              position: 'absolute',
              left: zoneW * 0.04,
              top: zoneH * 0.08,
              width: zoneW * 0.92,
              height: zoneH * 0.88,
              borderRadius: r,
              backgroundColor: DESK_WARM.amber,
              opacity: quiet ? 0.85 : 0.95,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: zoneW * 0.1,
              top: zoneH * 0.08,
              width: zoneW * 0.55,
              height: zoneH * 0.45,
              borderRadius: r,
              backgroundColor: DESK_WARM.gold,
              opacity: quiet ? 0.45 : 0.72,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: zoneW * 0.16,
              top: zoneH * 0.1,
              width: zoneW * 0.34,
              height: zoneH * 0.26,
              borderRadius: r,
              backgroundColor: DESK_WARM.cream,
              opacity: quiet ? 0.35 : 0.58,
            }}
          />
          <View
            style={{
              position: 'absolute',
              right: zoneW * 0.02,
              bottom: zoneH * 0.02,
              width: zoneW * 0.5,
              height: zoneH * 0.45,
              borderRadius: r,
              backgroundColor: DESK_WARM.copper,
              opacity: quiet ? 0.4 : 0.55,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: zoneW * 0.14,
              top: zoneH * 0.06,
              width: zoneW * 0.42,
              height: zoneH * 0.28,
              borderRadius: r,
              backgroundColor: CREAM,
              opacity: 0.22,
              transform: [{ rotate: '-20deg' }],
            }}
          />
        </Animated.View>
      </View>
      <View style={styles.progressRow} pointerEvents="none">
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFillNative,
              {
                width: `${Math.max(4, p * 100)}%`,
                backgroundColor: CREAM,
                opacity: quiet ? 0.4 : 0.65,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

/** Map session + step → short phase word + body zone for desk-family Moments. */
export function deskGuideMeta(
  sessionId: string,
  stepIdx: number,
  stepCount: number
): { phase: string; zone: DeskZone } {
  const n = Math.max(1, stepCount);
  const i = Math.min(Math.max(0, stepIdx), n - 1);

  if (sessionId === 'dy-wrist-hand') {
    const map: { phase: string; zone: DeskZone }[] = [
      { phase: 'Soften', zone: 'settle' },
      { phase: 'Wrists', zone: 'hands' },
      { phase: 'Open', zone: 'hands' },
      { phase: 'Left', zone: 'neck' },
      { phase: 'Right', zone: 'neck' },
      { phase: 'Rest', zone: 'settle' },
    ];
    return map[Math.min(i, map.length - 1)];
  }
  if (sessionId === 'br-between-calls') {
    const map: { phase: string; zone: DeskZone }[] = [
      { phase: 'Soften', zone: 'shoulders' },
      { phase: 'Leave it', zone: 'chest' },
      { phase: 'Arrive', zone: 'settle' },
      { phase: 'Ready', zone: 'settle' },
    ];
    return map[Math.min(i, map.length - 1)];
  }
  if (sessionId === 'ch-after-hard-call') {
    const map: { phase: string; zone: DeskZone }[] = [
      { phase: 'Soften', zone: 'hands' },
      { phase: 'Settle', zone: 'settle' },
      { phase: 'Breathe', zone: 'chest' },
      { phase: 'Look', zone: 'clear' },
      { phase: 'Here', zone: 'settle' },
    ];
    return map[Math.min(i, map.length - 1)];
  }
  if (sessionId === 'ch-goodnight-desk') {
    const map: { phase: string; zone: DeskZone }[] = [
      { phase: 'Soften', zone: 'shoulders' },
      { phase: 'Leave it', zone: 'chest' },
      { phase: 'Kind exit', zone: 'settle' },
    ];
    return map[Math.min(i, map.length - 1)];
  }

  const t = i / Math.max(1, n - 1);
  if (t < 0.2) return { phase: 'Soften', zone: 'settle' };
  if (t < 0.55) return { phase: 'Ease', zone: 'shoulders' };
  if (t < 0.85) return { phase: 'Open', zone: 'chest' };
  return { phase: 'Rest', zone: 'settle' };
}

const styles = StyleSheet.create({
  column: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  progressRow: {
    marginTop: 14,
    width: '70%',
    maxWidth: 160,
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,248,239,0.14)',
    overflow: 'hidden',
    position: 'relative',
  },
  progressFillNative: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 999,
  },
  haloNative: {
    position: 'absolute',
    width: '120%',
    height: '120%',
    borderRadius: 9999,
  },
});
