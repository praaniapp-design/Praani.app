/**
 * Premium building blocks for the kit screens (Trust, Work words, Sleep, Focus, Check-in).
 * Layered gradient hero art, icon chips, choice cards and a copy helper. Evergreen Night tokens only.
 */
import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native'
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import { PressScale, Text } from '../../../components/ds'
import { usePalette, useTone } from '../../../components/ds/tone'

export type Art = 'moon' | 'shield' | 'quill' | 'focus' | 'pulse'

const GLYPH: Record<Art, string> = {
  moon: 'M15.5 4.5a8 8 0 1 0 4 14.6 6.5 6.5 0 0 1-4-14.6z',
  shield: 'M12 3l7 3v5.5c0 4.6-3 8.2-7 9.5-4-1.3-7-4.9-7-9.5V6zM9 12l2.2 2.2L15.5 10',
  quill: 'M5 19c4-1 7-3.5 9.5-7L19 5c-4 .5-8 3-10 7l-2 4M5 19l3-3M10 14h3',
  focus: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  pulse: 'M3 12h4l2-5 4 10 2-5h6',
}

export function Glyph({
  art,
  size = 44,
  tone = 'accent',
}: {
  art: Art
  size?: number
  tone?: 'accent' | 'warm'
}) {
  const C = usePalette()
  const col = tone === 'warm' ? C.warm : C.accent
  return (
    <View
      style={[
        g.chip,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: tone === 'warm' ? 'rgba(168,112,28,0.12)' : C.accentSoft,
          borderColor: tone === 'warm' ? 'rgba(168,112,28,0.28)' : 'rgba(27,107,77,0.2)',
        },
      ]}
    >
      <Svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
        <Path
          d={GLYPH[art]}
          stroke={col}
          strokeWidth={1.7}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  )
}

/** A quiet hero: pale gradient, a soft glow orb, fine stars/rings, the glyph and a headline. */
export function HeroArt({
  art,
  tone = 'accent',
  kicker,
  title,
  sub,
  children,
  testID,
}: {
  art: Art
  tone?: 'accent' | 'warm'
  kicker?: string
  title: string
  sub?: string
  children?: React.ReactNode
  testID?: string
}) {
  const C = usePalette()
  const night = useTone() === 'night'
  const glow = tone === 'warm' ? C.warm : C.accent
  const wash: [string, string] = night
    ? [C.elevated, C.surface]
    : tone === 'warm'
    ? ['#FBF1DE', C.surface]
    : ['#DDEDE3', C.surface]
  return (
    <View style={[g.hero, { borderColor: C.hairline }]} testID={testID}>
      <LinearGradient
        colors={wash}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 360 220"
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          <RadialGradient id="hg" cx="78%" cy="22%" r="55%">
            <Stop offset="0" stopColor={glow} stopOpacity="0.34" />
            <Stop offset="0.55" stopColor={glow} stopOpacity="0.06" />
            <Stop offset="1" stopColor={glow} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="360" height="220" fill="url(#hg)" />
        <Circle
          cx="282"
          cy="52"
          r="58"
          stroke={glow}
          strokeOpacity="0.16"
          strokeWidth="1"
          fill="none"
        />
        <Circle
          cx="282"
          cy="52"
          r="92"
          stroke={glow}
          strokeOpacity="0.08"
          strokeWidth="1"
          fill="none"
        />
        {art === 'moon'
          ? [
              [40, 30, 1.2],
              [96, 58, 0.9],
              [180, 22, 1.1],
              [214, 84, 0.8],
              [330, 140, 1],
              [150, 110, 0.7],
            ].map(([x, y, r], i) => (
              <Circle key={i} cx={x} cy={y} r={r} fill={C.textPrimary} opacity={0.55} />
            ))
          : null}
      </Svg>
      <View style={g.heroGlyph}>
        <Glyph art={art} tone={tone} size={56} />
      </View>
      <View style={{ marginTop: 'auto' }}>
        {kicker ? (
          <Text variant="eyebrow" tone={tone === 'warm' ? 'warm' : 'accent'}>
            {kicker}
          </Text>
        ) : null}
        <Text
          variant="title"
          style={{ marginTop: 6, paddingRight: 56, fontSize: 30, lineHeight: 36 }}
        >
          {title}
        </Text>
        {sub ? (
          <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
            {sub}
          </Text>
        ) : null}
        {children}
      </View>
    </View>
  )
}

/** Tall choice card with a glyph, title, one line and a corner meta (time / count). */
export function ChoiceCard({
  art,
  title,
  sub,
  meta,
  onPress,
  selected,
  tone = 'accent',
  testID,
  style,
}: {
  art: Art
  title: string
  sub?: string
  meta?: string
  onPress: () => void
  selected?: boolean
  tone?: 'accent' | 'warm'
  testID?: string
  style?: ViewStyle
}) {
  const C = usePalette()
  return (
    <View style={style}>
      <PressScale
        onPress={onPress}
        accessibilityLabel={sub ? `${title}. ${sub}` : title}
        testID={testID}
        style={[
          g.choice,
          { backgroundColor: C.surface, borderColor: C.hairline },
          selected && { borderColor: C.accent, backgroundColor: C.elevated },
          Platform.OS === 'web' ? web.lift : null,
        ]}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
          }}
        >
          <Glyph art={art} tone={tone} size={40} />
          {meta ? (
            <Text variant="caption" tone="secondary" style={[g.meta, { backgroundColor: C.chip }]}>
              {meta}
            </Text>
          ) : null}
        </View>
        <Text variant="heading" style={{ marginTop: 16, fontSize: 18, lineHeight: 23 }}>
          {title}
        </Text>
        {sub ? (
          <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
            {sub}
          </Text>
        ) : null}
      </PressScale>
    </View>
  )
}

/** A quiet, layered panel (not a flat box): soft top highlight and a hairline. */
export function Panel({
  children,
  style,
  testID,
  tone,
}: {
  children: React.ReactNode
  style?: ViewStyle
  testID?: string
  tone?: 'warm' | 'accent'
}) {
  const C = usePalette()
  return (
    <View
      testID={testID}
      style={[
        g.panel,
        { backgroundColor: C.surface, borderColor: C.hairline },
        tone === 'warm' && { borderColor: 'rgba(168,112,28,0.22)' },
        tone === 'accent' && { borderColor: 'rgba(27,107,77,0.17)' },
        Platform.OS === 'web' ? web.panelWeb : null,
        style,
      ]}
    >
      {children}
    </View>
  )
}

export async function copyText(t: string): Promise<boolean> {
  try {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(t)
      return true
    }
  } catch {
    /* fall through */
  }
  try {
    if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea')
      ta.value = t
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      return true
    }
  } catch {
    /* ignore */
  }
  return false
}

const g = StyleSheet.create({
  chip: { alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  hero: {
    minHeight: 216,
    borderRadius: 30,
    overflow: 'hidden',
    padding: 22,
    borderWidth: 1,
  },
  heroGlyph: { position: 'absolute', top: 22, right: 22 },
  choice: {
    flex: 1,
    minHeight: 172,
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
  },
  meta: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  panel: {
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
  },
})

const web = {
  lift: {
    boxShadow: '0 1px 2px rgba(16,48,36,.05), 0 6px 20px rgba(16,48,36,.05)',
  },
  panelWeb: {
    boxShadow: '0 1px 2px rgba(16,48,36,.05), 0 6px 20px rgba(16,48,36,.05)',
  },
} as Record<'lift' | 'panelWeb', object>
