/** Primary reset CTA — frosted forest glass pill with glow, inner highlight, spring press, slow shimmer. */
import React, { useEffect, useRef } from 'react'
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { FONT } from '../../theme/resetPalette'
import { webStyle } from '../../utils/webStyle'
import { WebDiv } from '../WebDiv'

const CSS_ID = 'praani-begin-css'
function injectCss() {
  if (Platform.OS !== 'web' || typeof document === 'undefined' || document.getElementById(CSS_ID)) {
    return
  }
  const el = document.createElement('style')
  el.id = CSS_ID
  el.textContent = `
@keyframes praani-begin-shimmer { 0% { transform: translateX(-140%) skewX(-18deg); } 55%,100% { transform: translateX(260%) skewX(-18deg); } }
@keyframes praani-begin-glow { 0%,100% { opacity: .55; transform: scale(.97); } 50% { opacity: .95; transform: scale(1.03); } }
.praani-begin-shimmer { animation: praani-begin-shimmer 6.5s cubic-bezier(.37,0,.63,1) infinite; }
.praani-begin-glow { animation: praani-begin-glow 7s cubic-bezier(.45,0,.4,1) infinite; }
@media (prefers-reduced-motion: reduce) { .praani-begin-shimmer, .praani-begin-glow { animation: none; } }
`
  document.head.appendChild(el)
}

type Props = {
  label?: string
  duration?: string
  onPress: () => void
  accessibilityLabel?: string
  testID?: string
}

export function BeginButton({
  label = 'Begin',
  duration,
  onPress,
  accessibilityLabel,
  testID,
}: Props) {
  const reduced = useReducedMotion()
  const scale = useRef(new Animated.Value(1)).current
  const nd = Platform.OS !== 'web'
  useEffect(() => {
    injectCss()
  }, [])
  const to = (v: number) =>
    Animated.spring(scale, { toValue: v, useNativeDriver: nd, friction: 6, tension: 180 }).start()
  const web = Platform.OS === 'web'
  return (
    <View style={s.wrap}>
      <WebDiv
        className={!reduced && web ? 'praani-begin-glow' : undefined}
        style={[
          s.glow,
          web
            ? webStyle({
                background:
                  'radial-gradient(60% 70% at 50% 55%, rgba(111,190,150,.42), transparent 72%)',
                filter: 'blur(10px)',
              })
            : { backgroundColor: 'rgba(111,162,133,.22)' },
        ]}
      />
      <Animated.View style={{ transform: [{ scale }] }}>
        <Pressable
          testID={testID}
          onPress={onPress}
          onPressIn={() => to(0.965)}
          onPressOut={() => to(1)}
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? `${label}${duration ? `, ${duration}` : ''}`}
          style={[
            s.pill,
            web
              ? webStyle({
                  backgroundImage:
                    'linear-gradient(180deg, rgba(126,186,152,.62) 0%, rgba(62,122,94,.72) 48%, rgba(30,74,58,.86) 100%)',
                  backdropFilter: 'blur(14px) saturate(140%)',
                  WebkitBackdropFilter: 'blur(14px) saturate(140%)',
                  boxShadow:
                    'inset 0 1px 0 rgba(255,255,255,.45), inset 0 12px 18px -10px rgba(255,255,255,.22), inset 0 -12px 22px rgba(6,24,18,.38), 0 14px 34px rgba(4,20,14,.6), 0 0 44px rgba(110,200,150,.28), 0 0 0 .5px rgba(225,240,228,.32)',
                  cursor: 'pointer',
                })
              : { backgroundColor: '#3F6F58' },
          ]}
        >
          <WebDiv
            style={[
              s.hl,
              web
                ? webStyle({
                    backgroundImage:
                      'linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0))',
                  })
                : null,
            ]}
          />
          {web && !reduced ? (
            <WebDiv
              className="praani-begin-shimmer"
              style={[
                s.shimmer,
                webStyle({
                  backgroundImage:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,.16), transparent)',
                }),
              ]}
            />
          ) : null}
          <View style={s.glyph}>
            <Svg width={11} height={12} viewBox="0 0 11 12">
              <Path
                d="M1.5 1.2v9.6c0 .5.5.8.9.5l7.4-4.8c.4-.3.4-.8 0-1.1L2.4.7c-.4-.3-.9 0-.9.5z"
                fill="#EEF3EE"
              />
            </Svg>
          </View>
          <Text style={s.label}>{label}</Text>
          {duration ? (
            <View style={s.durChip}>
              <Svg width={14} height={14} viewBox="0 0 14 14">
                <Circle
                  cx={7}
                  cy={7}
                  r={5.5}
                  stroke="rgba(240,248,242,.25)"
                  strokeWidth={1.4}
                  fill="none"
                />
                <Circle
                  cx={7}
                  cy={7}
                  r={5.5}
                  stroke="#EEF3EE"
                  strokeWidth={1.4}
                  fill="none"
                  strokeDasharray="34.6 34.6"
                  strokeDashoffset={8.6}
                  strokeLinecap="round"
                  transform="rotate(-90 7 7)"
                />
              </Svg>
              <Text style={s.dur}>{duration}</Text>
            </View>
          ) : null}
        </Pressable>
      </Animated.View>
    </View>
  )
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', paddingVertical: 6 },
  glow: { position: 'absolute', width: 300, height: 92, borderRadius: 999 },
  pill: {
    width: 240,
    height: 58,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(230,244,234,.34)',
  },
  hl: {
    position: 'absolute',
    left: 1,
    right: 1,
    top: 1,
    height: '50%',
    borderTopLeftRadius: 999,
    borderTopRightRadius: 999,
  },
  shimmer: { position: 'absolute', top: 0, bottom: 0, left: 0, width: '40%' },
  glyph: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    paddingLeft: 2,
    backgroundColor: 'rgba(255,255,255,.14)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,.28)',
  },
  label: { color: '#EEF3EE', fontFamily: FONT.display, fontSize: 19, letterSpacing: -0.2 },
  dot: { color: 'rgba(240,248,242,.55)', marginHorizontal: 8, fontSize: 15 },
  durChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 12,
    paddingHorizontal: 9,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(6,24,18,.28)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(240,248,242,.22)',
  },
  dur: {
    color: 'rgba(240,248,242,.78)',
    fontFamily: FONT.ui,
    fontSize: 13.5,
    letterSpacing: 0.3,
    fontVariant: ['tabular-nums'],
  },
})
