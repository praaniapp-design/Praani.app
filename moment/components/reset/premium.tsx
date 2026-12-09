/**
 * Premium art-direction layer for the Moment screen (web: CSS; native: graceful static fallbacks).
 * Aurora + motes + vignette + grain, sphere stage (caustics, rim, shadow pool, shimmering orbits),
 * stagger entrance, hero "What's on your mind?" card, glass quick chips.
 * Every animation is disabled under prefers-reduced-motion (CSS media query + `reduced` prop).
 */
import React, { useEffect, useRef } from 'react'
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { FONT, RESET_PALETTE as P } from '../../theme/resetPalette'
import { WebDiv } from '../WebDiv'

const WEB = Platform.OS === 'web'
const CSS_ID = 'praani-moment-premium'
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"

export function injectPremiumCss() {
  if (!WEB || typeof document === 'undefined' || document.getElementById(CSS_ID)) {
    return
  }
  const el = document.createElement('style')
  el.id = CSS_ID
  el.textContent = `
.pm-aura{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:#0B1411}
.pm-aura .a{position:absolute;border-radius:50%;filter:blur(40px);will-change:transform}
.pm-aura .a1{width:120%;height:70%;left:-10%;top:-12%;background:radial-gradient(closest-side,rgba(64,140,110,.55),rgba(20,60,48,.25) 55%,transparent);animation:pm-drift1 26s ease-in-out infinite alternate}
.pm-aura .a2{width:90%;height:60%;right:-35%;top:28%;background:radial-gradient(closest-side,rgba(143,209,168,.38),transparent 70%);animation:pm-drift2 32s ease-in-out infinite alternate}
.pm-aura .a3{width:80%;height:50%;left:-30%;top:52%;background:radial-gradient(closest-side,rgba(196,132,84,.20),transparent 70%);animation:pm-drift3 38s ease-in-out infinite alternate}
.pm-aura .a4{width:110%;height:45%;left:-5%;bottom:-18%;background:radial-gradient(closest-side,rgba(46,110,88,.30),transparent 72%);animation:pm-drift2 44s ease-in-out infinite alternate-reverse}
.pm-aura .vig{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 35%,transparent 55%,rgba(2,8,6,.72) 100%)}
.pm-aura .grain{position:absolute;inset:-50%;background-image:${GRAIN};opacity:.07;mix-blend-mode:overlay;animation:pm-grain 1.2s steps(6) infinite}
.pm-mote{position:absolute;border-radius:50%;background:rgba(230,244,234,.9);box-shadow:0 0 6px rgba(200,240,215,.8);opacity:0;animation:pm-mote linear infinite}
@keyframes pm-drift1{from{transform:translate3d(-4%,0,0) scale(1)}to{transform:translate3d(5%,4%,0) scale(1.08)}}
@keyframes pm-drift2{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(-10%,-6%,0) scale(1.12)}}
@keyframes pm-drift3{from{transform:translate3d(0,0,0)}to{transform:translate3d(14%,-8%,0) scale(1.1)}}
@keyframes pm-grain{0%{transform:translate(0,0)}20%{transform:translate(-3%,2%)}40%{transform:translate(2%,-3%)}60%{transform:translate(-2%,-1%)}80%{transform:translate(3%,3%)}100%{transform:translate(0,0)}}
@keyframes pm-mote{0%{transform:translate3d(0,0,0);opacity:0}12%{opacity:var(--o,.6)}85%{opacity:var(--o,.6)}100%{transform:translate3d(var(--dx,10px),-160px,0);opacity:0}}
.pm-stage{position:relative;display:flex;align-items:center;justify-content:center}
.pm-pool{position:absolute;left:50%;bottom:6px;width:62%;height:26px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.55),transparent);filter:blur(6px)}
.pm-reflect{position:absolute;left:50%;bottom:10px;width:40%;height:12px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(150,220,180,.28),transparent);filter:blur(4px)}
.pm-orbit{position:absolute;border-radius:50%;border:1px solid rgba(207,230,213,.10)}
.pm-orbit::after{content:"";position:absolute;inset:-1px;border-radius:50%;padding:1px;background:conic-gradient(from 0deg,transparent 0 78%,rgba(220,245,228,.75) 88%,transparent 96%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:pm-spin var(--spd,14s) linear infinite}
.pm-breath{animation:pm-breath 10s cubic-bezier(.45,0,.4,1) infinite}
.pm-caustic{position:absolute;border-radius:50%;pointer-events:none;mix-blend-mode:screen;background:conic-gradient(from 0deg,transparent,rgba(210,255,230,.22),transparent 30%,rgba(160,230,205,.16) 55%,transparent 70%,rgba(238,243,238,.12) 85%,transparent);filter:blur(6px);animation:pm-spin 28s linear infinite}
.pm-rim{position:absolute;border-radius:50%;pointer-events:none;box-shadow:inset -10px -14px 28px rgba(150,230,190,.18),inset 14px 18px 40px rgba(255,255,255,.10),0 0 60px rgba(90,170,130,.25)}
@keyframes pm-spin{to{transform:rotate(360deg)}}
@keyframes pm-breath{0%,100%{transform:scale(.975)}42%{transform:scale(1.025)}}
.pm-border{position:relative;border-radius:28px;padding:1px;overflow:hidden}
.pm-border::before{content:"";position:absolute;left:-50%;top:-120%;width:200%;height:340%;background:conic-gradient(from 0deg,rgba(207,230,213,.08),rgba(140,220,180,.85) 12%,rgba(207,230,213,.08) 26%,rgba(214,166,120,.55) 52%,rgba(207,230,213,.08) 64%);animation:pm-spin 9s linear infinite}
.pm-pulse{animation:pm-pulse 5.5s ease-in-out infinite}
@keyframes pm-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.012)}}
.pm-miniorb{animation:pm-breath 6s ease-in-out infinite}
.pm-arrowglow{animation:pm-glow 4s ease-in-out infinite}
@keyframes pm-glow{0%,100%{box-shadow:0 0 0 1px rgba(207,230,213,.3),0 0 14px rgba(120,210,165,.25)}50%{box-shadow:0 0 0 1px rgba(207,230,213,.45),0 0 26px rgba(120,210,165,.5)}}
@media (prefers-reduced-motion: reduce){.pm-aura *,.pm-mote,.pm-orbit::after,.pm-breath,.pm-caustic,.pm-border::before,.pm-pulse,.pm-miniorb,.pm-arrowglow{animation:none!important}.pm-mote{opacity:.35}}
.pm-still .pm-aura *,.pm-still .pm-mote,.pm-still .pm-orbit::after,.pm-still .pm-breath,.pm-still .pm-caustic,.pm-still .pm-border::before,.pm-still .pm-pulse,.pm-still .pm-miniorb,.pm-still .pm-arrowglow{animation:none!important}
`
  document.head.appendChild(el)
}

const MOTES = Array.from({ length: 18 }, (_, i) => ({
  l: (i * 37) % 100,
  t: 30 + ((i * 53) % 70),
  s: 1.2 + (i % 3) * 0.8,
  d: 14 + (i % 5) * 4,
  delay: -i * 1.7,
  dx: (i % 2 ? 1 : -1) * (6 + (i % 4) * 5),
  o: 0.25 + (i % 4) * 0.12,
}))

/** Layered atmosphere: aurora, copper highlight, motes, vignette, grain. */
export function MomentAura({ reduced }: { reduced?: boolean }) {
  if (!WEB) {
    return (
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: '#0B1411' }]}>
        <View
          style={{
            position: 'absolute',
            left: '-20%',
            top: '-10%',
            width: '140%',
            height: '60%',
            borderRadius: 999,
            backgroundColor: 'rgba(46,110,88,.35)',
          }}
        />
        <View
          style={{
            position: 'absolute',
            left: '-30%',
            top: '55%',
            width: '80%',
            height: '40%',
            borderRadius: 999,
            backgroundColor: 'rgba(196,132,84,.10)',
          }}
        />
      </View>
    )
  }
  return (
    <WebDiv
      className={`pm-aura${reduced ? ' pm-still' : ''}`}
      style={{ position: 'absolute', inset: 0 } as ViewStyle}
    >
      <WebDiv className="a a1" />
      <WebDiv className="a a2" />
      <WebDiv className="a a3" />
      <WebDiv className="a a4" />
      {MOTES.map((m, i) => (
        <WebDiv
          key={i}
          className="pm-mote"
          style={
            {
              left: `${m.l}%`,
              top: `${m.t}%`,
              width: m.s,
              height: m.s,
              animationDuration: `${m.d}s`,
              animationDelay: `${m.delay}s`,
              ['--dx' as string]: `${m.dx}px`,
              ['--o' as string]: m.o,
            } as unknown as ViewStyle
          }
        />
      ))}
      <WebDiv className="vig" />
      <WebDiv className="grain" />
    </WebDiv>
  )
}

/** Sphere stage: orbit rings with travelling shimmer, breathing wrapper, caustics + rim, shadow pool. */
export function SphereStage({
  size,
  height,
  reduced,
  breathe = true,
  children,
}: {
  size: number
  height: number
  reduced?: boolean
  breathe?: boolean
  children: React.ReactNode
}) {
  if (!WEB) {
    return (
      <View style={{ height, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
    )
  }
  const ring = (k: number, spd: string, op = 1) => (
    <WebDiv
      className="pm-orbit"
      style={
        {
          width: size * k,
          height: size * k,
          opacity: op,
          ['--spd' as string]: spd,
        } as unknown as ViewStyle
      }
    />
  )
  return (
    <WebDiv
      className={`pm-stage${reduced ? ' pm-still' : ''}`}
      style={{ height, width: '100%' } as ViewStyle}
    >
      {ring(1.28, '16s')}
      {ring(1.56, '24s', 0.75)}
      {ring(1.86, '34s', 0.45)}
      <WebDiv
        className="pm-pool"
        style={{ bottom: Math.max(0, (height - size) / 2 - 22) } as ViewStyle}
      />
      <WebDiv
        className="pm-reflect"
        style={{ bottom: Math.max(0, (height - size) / 2 - 16) } as ViewStyle}
      />
      <WebDiv
        className={breathe ? 'pm-breath' : undefined}
        style={{ position: 'relative', width: size, height: size } as ViewStyle}
      >
        {children}
        <WebDiv
          className="pm-caustic"
          style={
            {
              left: size * 0.08,
              top: size * 0.08,
              width: size * 0.84,
              height: size * 0.84,
            } as ViewStyle
          }
        />
        <WebDiv
          className="pm-rim"
          style={
            {
              left: size * 0.115,
              top: size * 0.115,
              width: size * 0.77,
              height: size * 0.77,
            } as ViewStyle
          }
        />
      </WebDiv>
    </WebDiv>
  )
}

/** Staggered entrance (fade + rise + slight scale). */
export function Stagger({
  i,
  reduced,
  children,
  style,
}: {
  i: number
  reduced?: boolean
  children: React.ReactNode
  style?: ViewStyle
}) {
  const a = useRef(new Animated.Value(WEB || reduced ? 1 : 0)).current
  useEffect(() => {
    if (WEB || reduced) {
      a.setValue(1)
      return
    }
    Animated.timing(a, {
      toValue: 1,
      duration: 900,
      delay: 120 + i * 190,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: !WEB,
    }).start()
  }, [a, i, reduced])
  return (
    <Animated.View
      style={[
        {
          opacity: a,
          transform: [
            { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
            { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  )
}

/** Hero "What's on your mind?" card — conic-sweep border, mini breathing orb, mood previews, glowing arrow. */
export function MindHeroCard({ onPress, compact }: { onPress: () => void; compact?: boolean }) {
  const inner = (
    <View style={[s.mindInner, compact && { paddingVertical: 14, paddingHorizontal: 16 }]}>
      <View style={s.mindTop}>
        <WebDiv
          className="pm-miniorb"
          style={[
            s.miniOrb,
            WEB
              ? ({
                  backgroundImage:
                    'radial-gradient(circle at 35% 30%, #EEF3EE 0%, #8FD1A8 38%, #3F6F58 75%, #16302A 100%)',
                  boxShadow: '0 0 18px rgba(120,210,165,.45), inset -3px -4px 8px rgba(0,0,0,.25)',
                } as object)
              : { backgroundColor: '#8FD1A8' },
          ]}
        />
        <View style={{ flex: 1 }}>
          <Text style={[s.mindT, compact && { fontSize: 20.5, lineHeight: 25 }]}>
            What's <Text style={s.mindTi}>on your mind</Text>?
          </Text>
          <Text style={s.mindS}>Tell Praani in 3 taps</Text>
        </View>
        <WebDiv className="pm-arrowglow" style={s.arrow}>
          <Svg width={16} height={16} viewBox="0 0 16 16">
            <Path
              d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5"
              stroke="#EEF3EE"
              strokeWidth={1.6}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </Svg>
        </WebDiv>
      </View>
      <View style={[s.previewRow, compact && { marginTop: 10 }]}>
        {(compact ? ['Overwhelmed', 'Worried'] : ['Overwhelmed', 'Worried', 'Drained']).map((m) => (
          <View key={m} style={s.preview}>
            <Text style={s.previewT}>{m}</Text>
          </View>
        ))}
        <Text style={s.previewMore}>{compact ? '+6' : '+5'}</Text>
      </View>
    </View>
  )
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="What's on your mind? Tell Praani in 3 taps"
      testID="mind-card"
      style={({ pressed }) => [{ width: '100%' }, pressed && { transform: [{ scale: 0.985 }] }]}
    >
      {WEB ? (
        <WebDiv
          className="pm-pulse"
          style={
            {
              width: '100%',
              borderRadius: 28,
              boxShadow: '0 18px 50px rgba(0,0,0,.45), 0 0 40px rgba(80,170,130,.12)',
            } as ViewStyle
          }
        >
          <WebDiv className="pm-border" style={{ width: '100%' } as ViewStyle}>
            {inner}
          </WebDiv>
        </WebDiv>
      ) : (
        <View style={{ borderRadius: 28, borderWidth: 1, borderColor: 'rgba(140,220,180,.35)' }}>
          {inner}
        </View>
      )}
    </Pressable>
  )
}

/** Small glass chip with icon + duration. */
export function GlassChip({
  label,
  duration,
  icon,
  onPress,
  compact,
}: {
  label: string
  duration: string
  icon: 'quick' | 'play'
  onPress: () => void
  compact?: boolean
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${duration}`}
      style={({ pressed }) => [
        s.chip,
        compact && { paddingLeft: 6, paddingRight: 8, gap: 7, minHeight: 46 },
        WEB
          ? ({ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' } as object)
          : null,
        pressed && { transform: [{ scale: 0.97 }] },
      ]}
    >
      <View style={[s.chipIcon, compact && { width: 24, height: 24 }]}>
        {icon === 'quick' ? (
          <Svg width={13} height={13} viewBox="0 0 14 14">
            <Circle cx={7} cy={7.5} r={5.2} stroke="#8FD1A8" strokeWidth={1.3} fill="none" />
            <Path
              d="M7 4.6v3l2 1.2M5.6 1.2h2.8"
              stroke="#8FD1A8"
              strokeWidth={1.3}
              strokeLinecap="round"
              fill="none"
            />
          </Svg>
        ) : (
          <Svg width={10} height={11} viewBox="0 0 11 12">
            <Path
              d="M1.5 1.2v9.6c0 .5.5.8.9.5l7.4-4.8c.4-.3.4-.8 0-1.1L2.4.7c-.4-.3-.9 0-.9.5z"
              fill="#8FD1A8"
            />
          </Svg>
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[s.chipT, compact && { fontSize: 11.5 }]} numberOfLines={1}>
          {label}
        </Text>
        <Text style={s.chipD}>{duration}</Text>
      </View>
    </Pressable>
  )
}

const s = StyleSheet.create({
  mindInner: {
    position: 'relative',
    borderRadius: 27,
    paddingVertical: 20,
    paddingHorizontal: 18,
    backgroundColor: 'rgba(12,30,24,.88)',
    overflow: 'hidden',
  },
  mindTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  miniOrb: { width: 36, height: 36, borderRadius: 18 },
  mindT: {
    color: P.ink,
    fontFamily: FONT.display,
    fontSize: 22.5,
    lineHeight: 27,
    letterSpacing: -0.5,
  },
  mindTi: { fontFamily: FONT.displayItalic, fontStyle: 'italic', color: '#8FD1A8' },
  mindS: {
    color: 'rgba(233,201,139,.78)',
    fontFamily: FONT.displayItalic,
    fontStyle: 'italic',
    fontSize: 14,
    marginTop: 3,
  },
  arrow: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    display: 'flex' as never,
    backgroundColor: 'rgba(78,148,116,.55)',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 14,
    marginLeft: 48,
    flexWrap: 'wrap',
  },
  preview: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(207,230,213,.22)',
    backgroundColor: 'rgba(255,255,255,.04)',
  },
  previewT: { color: 'rgba(225,236,226,.72)', fontFamily: FONT.ui, fontSize: 11 },
  previewMore: { color: 'rgba(225,236,226,.7)', fontFamily: FONT.ui, fontSize: 11, marginLeft: 2 },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 50,
    paddingVertical: 7,
    paddingLeft: 8,
    paddingRight: 12,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,.05)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(207,230,213,.2)',
  },
  chipIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(207,230,213,.10)',
  },
  chipT: { color: P.ink, fontFamily: FONT.ui, fontSize: 14, lineHeight: 16 },
  chipD: { color: 'rgba(233,201,139,.75)', fontFamily: FONT.ui, fontSize: 11, marginTop: 1 },
})

/** Subtle pre-play cue — shown for the first few plays only (see takeBudsHint). */
export function BudsHint({ member }: { member?: boolean }) {
  const label = member ? 'Put your Praani buds in' : 'Best with earbuds in'
  return (
    <View style={bh.row} accessibilityRole="text" accessibilityLabel={label} testID="buds-hint">
      <Svg width={14} height={14} viewBox="0 0 16 16">
        <Path
          d="M5.2 2.5a2.7 2.7 0 0 0-2.7 2.7v1.6a2.7 2.7 0 0 0 2.7 2.7h.3v3.6c0 .6.5 1 1 1s1-.4 1-1V5.2a2.7 2.7 0 0 0-2.3-2.7zM10.8 2.5a2.7 2.7 0 0 1 2.7 2.7v1.6a2.7 2.7 0 0 1-2.7 2.7h-.3v3.6c0 .6-.5 1-1 1s-1-.4-1-1V5.2a2.7 2.7 0 0 1 2.3-2.7z"
          fill="none"
          stroke="rgba(207,230,213,.75)"
          strokeWidth={1.1}
          strokeLinejoin="round"
        />
      </Svg>
      <Text style={bh.t}>{label}</Text>
    </View>
  )
}
const bh = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,.045)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(225,236,226,.14)',
  },
  t: {
    color: 'rgba(225,236,226,.72)',
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    letterSpacing: 0.2,
  },
})
