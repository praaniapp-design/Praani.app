import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import type { Palette } from '../theme/tokens';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { webStyle } from '../utils/webStyle';
import { WebDiv } from './WebDiv';

type Props = {
  palette: Palette;
  size?: number;
  dim?: boolean;
  night?: boolean;
  session?: boolean;
  flare?: boolean;
  style?: ViewStyle;
};

const SPECK_POS = [
  [22, 28], [48, 22], [68, 38], [34, 58], [58, 68], [74, 54], [42, 42], [28, 72], [62, 26],
];

export function Orb({ palette, size = 262, dim, night, session, flare, style }: Props) {
  const reduced = useReducedMotion();
  const cssVars = useMemo(
    () =>
      webStyle({
        '--c1': palette.c1,
        '--c2': palette.c2,
        '--c3': palette.c3,
        '--deep': palette.deep,
        '--glow': palette.glow,
        '--line': palette.line,
        width: size,
        height: size,
        position: 'relative',
      }),
    [palette, size]
  );

  if (Platform.OS === 'web') {
    return (
      <WebOrb
        size={size}
        dim={dim}
        night={night}
        session={session}
        flare={flare}
        reduced={reduced}
        cssVars={cssVars}
        style={style}
      />
    );
  }

  return (
    <NativeOrb
      palette={palette}
      size={size}
      dim={dim}
      night={night}
      session={session}
      reduced={reduced}
      style={style}
    />
  );
}

function WebOrb({
  size,
  dim,
  night,
  session,
  flare,
  reduced,
  cssVars,
  style,
}: {
  size: number;
  dim?: boolean;
  night?: boolean;
  session?: boolean;
  flare?: boolean;
  reduced: boolean;
  cssVars: ViewStyle;
  style?: ViewStyle;
}) {
  const [flareOn, setFlareOn] = useState(false);
  const uid = useId().replace(/:/g, '');

  useEffect(() => {
    if (!flare) return;
    setFlareOn(false);
    const t = requestAnimationFrame(() => setFlareOn(true));
    return () => cancelAnimationFrame(t);
  }, [flare]);

  const wrapClass = ['praani-orb-wrap', dim ? 'dim' : '', session ? 'session' : '']
    .filter(Boolean)
    .join(' ');

  const noAnim = reduced ? webStyle({ animation: 'none' }) : undefined;

  return (
    <WebDiv className={wrapClass} style={[cssVars, style, { width: size, height: size }]}>
      <WebDiv
        className="praani-orb-halo"
        style={reduced ? webStyle({ animation: 'none', opacity: 0.65, transform: 'scale(1)' }) : undefined}
      />
      {!session ? (
        <>
          <WebDiv
            className="praani-orb-aura"
            style={reduced ? webStyle({ animation: 'none', opacity: 0.55 }) : undefined}
          />
          <WebDiv
            className="praani-orb-aura a2"
            style={reduced ? webStyle({ animation: 'none', opacity: 0.4 }) : undefined}
          />
        </>
      ) : null}
      <WebDiv
        className="praani-orb-breath"
        style={
          reduced || session
            ? webStyle({ animation: 'none', transform: `scale(${session ? 0.58 : 1})` })
            : undefined
        }
      >
        {!session ? <WebDiv className="praani-orb-mist" /> : null}
        <WebDiv
          className="praani-orb-core"
          style={session && reduced ? webStyle({ transform: 'scale(0.8)', opacity: 0.85 }) : undefined}
        >
          <WebDiv className="praani-orb-drift d1" style={noAnim} />
          <WebDiv className="praani-orb-drift d2" style={noAnim} />
          <WebDiv className="praani-orb-drift d3" style={noAnim} />
          <WebDiv className={`praani-orb-specks${night ? ' on' : ''}`}>
            {SPECK_POS.map(([l, t], i) => (
              <WebDiv
                key={`${uid}-${i}`}
                style={webStyle({
                  position: 'absolute',
                  left: `${l}%`,
                  top: `${t}%`,
                  width: 1.6,
                  height: 1.6,
                  borderRadius: '50%',
                  backgroundColor: '#14231D',
                  animation: reduced
                    ? 'none'
                    : `praani-twinkle ${3.5 + (i % 3)}s ease-in-out ${-i * 0.4}s infinite`,
                })}
              />
            ))}
          </WebDiv>
          <WebDiv className="praani-orb-sheen" />
        </WebDiv>
      </WebDiv>
      <WebDiv className={`praani-orb-flare${flareOn ? ' go' : ''}`} />
      <WebDiv className={`praani-orb-ripple${flareOn ? ' go' : ''}`} />
      <WebDiv className={`praani-orb-ripple r2${flareOn ? ' go' : ''}`} />
    </WebDiv>
  );
}

function NativeOrb({
  palette,
  size,
  dim,
  night,
  session,
  reduced,
  style,
}: {
  palette: Palette;
  size: number;
  dim?: boolean;
  night?: boolean;
  session?: boolean;
  reduced: boolean;
  style?: ViewStyle;
}) {
  const breath = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced || session) {
      breath.setValue(0.5);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, {
          toValue: 1,
          duration: 4000,
          easing: Easing.bezier(0.42, 0, 0.38, 1),
          useNativeDriver: true,
        }),
        Animated.timing(breath, {
          toValue: 0,
          duration: 6000,
          easing: Easing.bezier(0.45, 0, 0.4, 1),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [breath, reduced, session]);

  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [0.93, 1.045] });
  const glowOpacity = breath.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  const glowScale = breath.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.07] });
  const coreScale = session ? 0.58 : 1;

  return (
    <View
      style={[styles.wrap, { width: size, height: size, opacity: dim ? 0.72 : 1 }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.View
        style={[
          styles.halo,
          {
            backgroundColor: palette.glow,
            opacity: reduced ? 0.65 : glowOpacity,
            transform: [{ scale: reduced ? 1 : glowScale }],
          },
        ]}
      />
      {!session ? (
        <>
          <View style={[styles.aura, { borderColor: palette.line, width: '134%', height: '134%' }]} />
          <View
            style={[styles.aura, { borderColor: palette.line, width: '166%', height: '166%', opacity: 0.4 }]}
          />
        </>
      ) : null}
      <Animated.View
        style={{
          width: size,
          height: size,
          transform: [{ scale: reduced || session ? coreScale : scale }],
        }}
      >
        {!session ? <View style={[styles.mist, { backgroundColor: palette.c2 }]} /> : null}
        <View style={[styles.orb, { backgroundColor: palette.c2, shadowColor: palette.deep }]}>
          <View style={[styles.hl, { backgroundColor: palette.c1 }]} />
          <View style={[styles.coreBlob, { backgroundColor: palette.c3 }]} />
          <View style={styles.sheen} />
          {night
            ? SPECK_POS.slice(0, 7).map(([l, t], i) => (
                <View
                  key={i}
                  style={[
                    styles.speck,
                    { left: `${l}%`, top: `${t}%`, opacity: 0.35 + (i % 3) * 0.15 },
                  ]}
                />
              ))
            : null}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: '200%', height: '200%', borderRadius: 9999 },
  aura: { position: 'absolute', borderRadius: 9999, borderWidth: 1, opacity: 0.55 },
  mist: {
    position: 'absolute',
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: 9999,
    opacity: 0.55,
  },
  orb: {
    flex: 1,
    borderRadius: 9999,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 28 },
    shadowOpacity: 0.35,
    shadowRadius: 40,
    elevation: 8,
  },
  hl: {
    position: 'absolute',
    width: '70%',
    height: '55%',
    left: '8%',
    top: '6%',
    borderRadius: 9999,
    opacity: 0.85,
  },
  coreBlob: {
    position: 'absolute',
    width: '70%',
    height: '55%',
    right: '5%',
    bottom: '8%',
    borderRadius: 9999,
    opacity: 0.55,
  },
  sheen: {
    position: 'absolute',
    left: '18%',
    top: '8%',
    width: '46%',
    height: '30%',
    borderRadius: 9999,
    backgroundColor: 'rgba(238,243,238,0.05)',
    transform: [{ rotate: '-22deg' }],
  },
  speck: {
    position: 'absolute',
    width: 2,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#14231D',
  },
});
