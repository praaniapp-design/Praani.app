import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Palette } from '../theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { webStyle } from '../utils/webStyle';
import { WebDiv } from './WebDiv';

const CREAM = '#FFF8EF';

type Props = {
  palette: Palette;
  /** Soft phase label under the field */
  phase: string;
};

/**
 * Fresh Moment clear-head field — luminous soft mist + quiet rings.
 * Not a port of old parking / checklist UI.
 */
export function ClearField({ palette, phase }: Props) {
  const reduced = useReducedMotion();
  return (
    <View style={styles.wrap} accessibilityElementsHidden>
      <WebDiv
        style={webStyle({
          position: 'absolute',
          inset: '-40%',
          borderRadius: '50%',
          background: `radial-gradient(closest-side, ${palette.glow} 0%, transparent 70%)`,
          opacity: 0.55,
          animation: reduced ? 'none' : 'praani-glow 14s infinite',
          pointerEvents: 'none',
        })}
      />
      <WebDiv
        style={webStyle({
          width: 220,
          height: 220,
          borderRadius: '50%',
          background: `radial-gradient(circle at 40% 34%, ${palette.c1} 0%, ${palette.c2} 42%, ${palette.c3} 100%)`,
          opacity: 0.28,
          filter: 'blur(18px)',
          pointerEvents: 'none',
        })}
      />
      {[0.72, 0.9, 1.08].map((s, i) => (
        <WebDiv
          key={i}
          style={webStyle({
            position: 'absolute',
            width: 168 * s,
            height: 168 * s,
            borderRadius: '50%',
            boxShadow: `inset 0 0 0 1px rgba(255,248,239,${0.22 - i * 0.05})`,
            opacity: 0.7 - i * 0.15,
            animation: reduced ? 'none' : `praani-aura ${12 + i * 2}s infinite`,
            animationDelay: `${-i * 0.8}s`,
            pointerEvents: 'none',
          })}
        />
      ))}
      <Text style={styles.phase}>{phase}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: 252,
    height: 252,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  phase: {
    position: 'absolute',
    fontFamily: 'Fraunces_400Regular_Italic',
    fontStyle: 'italic',
    fontSize: 28,
    lineHeight: 34,
    color: CREAM,
    letterSpacing: -0.4,
    opacity: 0.92,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
});
