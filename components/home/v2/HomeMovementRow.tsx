/** Home "Today's movement" — Walk / Breathe / Desk yoga as one compact row. */
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { HomeStudioTheme as T } from '../../../constants/HomeStudioTheme'

type Id = 'walk' | 'breathe' | 'desk'
const ITEMS: { id: Id; t: string; s: string }[] = [
  { id: 'walk', t: 'Walk', s: 'Outside' },
  { id: 'breathe', t: 'Breathe', s: '2 min' },
  { id: 'desk', t: 'Desk yoga', s: 'At your desk' },
]

function Glyph({ id }: { id: Id }) {
  const c = T.forest
  if (id === 'walk') {
    return (
      <Svg width={18} height={18} viewBox="0 0 18 18">
        <Circle cx={10} cy={3} r={1.6} fill={c} />
        <Path
          d="M8.5 6.5 6.5 10l2 1.5-1 4.5M8.5 6.5l2.5 1.2 1.5 2.3M8.5 11.5l2.5 1.5 1 3"
          stroke={c}
          strokeWidth={1.4}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    )
  }
  if (id === 'breathe') {
    return (
      <Svg width={18} height={18} viewBox="0 0 18 18">
        <Path
          d="M2 7c2.5 0 3.5-2 6-2s3 2 6 2M2 11c2.5 0 3.5-2 6-2s3 2 6 2"
          stroke={c}
          strokeWidth={1.4}
          fill="none"
          strokeLinecap="round"
        />
      </Svg>
    )
  }
  return (
    <Svg width={18} height={18} viewBox="0 0 18 18">
      <Circle cx={9} cy={3.2} r={1.6} fill={c} />
      <Path
        d="M9 5.5v5M5 8l4 1.5L13 8M6 15l3-4.5L12 15"
        stroke={c}
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

export function HomeMovementRow({ onOpen }: { onOpen: (id: Id) => void }) {
  return (
    <View style={s.wrap} testID="home-movement">
      <Text style={s.h}>Today's movement</Text>
      <View style={s.row}>
        {ITEMS.map((it) => (
          <Pressable
            key={it.id}
            onPress={() => onOpen(it.id)}
            accessibilityRole="button"
            accessibilityLabel={`${it.t}, ${it.s}`}
            style={({ pressed }) => [s.tile, pressed && { transform: [{ scale: 0.97 }] }]}
          >
            <View style={s.icon}>
              <Glyph id={it.id} />
            </View>
            <Text style={s.t} numberOfLines={1}>
              {it.t}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  )
}

const s = StyleSheet.create({
  wrap: { marginHorizontal: 20, marginTop: 4, marginBottom: 10 },
  h: {
    color: '#9DB0A6',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 2,
  },
  row: { flexDirection: 'row', gap: 8 },
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 18,
    backgroundColor: '#14231D',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(220,235,225,.10)',
    minHeight: 44,
    ...(Platform.OS === 'web' ? ({ boxShadow: '0 6px 18px rgba(0,0,0,0.06)' } as object) : {}),
  },
  icon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(143,209,168,0.08)',
  },
  t: { color: T.ink, fontFamily: 'Fraunces_400Regular', fontSize: 14 },
  s: { color: '#9DB0A6', fontFamily: 'Inter_500Medium', fontSize: 12, marginTop: 2 },
})
