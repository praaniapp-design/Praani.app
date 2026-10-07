/** Explore — every reset from the manifest, grouped Work / Mind / Life. Tap → Moment player + outcome. */
import { useNavigation } from '@react-navigation/native'
import type { StackNavigationProp } from '@react-navigation/stack'
import React, { useEffect, useRef } from 'react'
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { StudioHubTabBar, useStudioHubTabBarPadding } from '../../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../../components/ScreenScrollView'
import type { MainStackParamList } from '../../types'
import { Atmosphere } from '../components/Atmosphere'
import { WebDiv } from '../components/WebDiv'
import { EXPLORE_GROUPS, RESETS, RESET_BY_ID, type ResetTrack } from '../content/resets'
import { injectMomentCss } from '../css/injectMomentCss'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { FONT, RESET_PALETTE as P } from '../theme/resetPalette'
import { webStyle } from '../utils/webStyle'

type Nav = StackNavigationProp<MainStackParamList, 'ResetExplore'>

const fmt = (sec: number) => { const r = Math.round(sec); return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}` }

function groups() {
  const listed = new Set(EXPLORE_GROUPS.flatMap((g) => g.ids))
  const rest = RESETS.filter((r) => !listed.has(r.id))
  const out = EXPLORE_GROUPS.map((g) => ({ ...g, tracks: g.ids.map((id) => RESET_BY_ID[id]).filter(Boolean) as ResetTrack[] }))
  if (rest.length) out.push({ key: 'more', title: 'More resets', sub: 'New arrivals', ids: [], tracks: rest })
  return out
}

function Card({ t, i, onPress }: { t: ResetTrack; i: number; onPress: () => void }) {
  const reduced = useReducedMotion()
  const a = useRef(new Animated.Value(reduced ? 1 : 0)).current
  useEffect(() => {
    if (reduced) return
    Animated.timing(a, { toValue: 1, duration: 700, delay: 60 * i, easing: Easing.bezier(0.16, 1, 0.3, 1), useNativeDriver: Platform.OS !== 'web' }).start()
  }, [a, i, reduced])
  return (
    <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${t.title}, ${fmt(t.duration_sec)}`}
        style={({ pressed }) => [s.card, pressed && { transform: [{ scale: 0.985 }], backgroundColor: 'rgba(255,255,255,.07)' }]}>
        <WebDiv style={[s.mini, Platform.OS === 'web' ? webStyle({ backgroundImage: `radial-gradient(circle at 34% 30%, ${P.c1} 0%, ${P.c2} 38%, ${P.c3} 78%, ${P.deep} 100%)`, boxShadow: `0 6px 22px ${P.glow}` }) : { backgroundColor: P.c2 }]} />
        <View style={{ flex: 1 }}>
          <Text style={s.cardT}>{t.title}</Text>
          <Text style={s.cardD}>{fmt(t.duration_sec)} · guided reset</Text>
        </View>
        <Text style={s.chev}>›</Text>
      </Pressable>
    </Animated.View>
  )
}

export default function ResetExploreScreen(): React.ReactElement {
  const navigation = useNavigation<Nav>()
  const insets = useSafeAreaInsets()
  const tabPad = useStudioHubTabBarPadding()
  useEffect(() => { injectMomentCss() }, [])
  let idx = 0
  return (
    <View style={s.root} testID="reset-explore-screen">
      <Atmosphere palette={P} band="night" />
      <ScreenScrollView contentContainerStyle={{ paddingTop: Math.max(insets.top, 12) + 12, paddingHorizontal: 22, paddingBottom: tabPad + 24 }}>
        <Pressable onPress={() => navigation.navigate('MomentHome')} style={s.back} accessibilityRole="button"><Text style={s.backT}>‹ Moment</Text></Pressable>
        <Text style={s.kicker}>Explore</Text>
        <Text style={s.h1}>Resets for the{'\n'}<Text style={s.h1i}>moment you're in</Text></Text>
        {groups().map((g) => (
          <View key={g.key} style={s.group}>
            <View style={s.gHead}>
              <Text style={s.gT}>{g.title}</Text>
              <Text style={s.gS}>{g.sub}</Text>
            </View>
            {g.tracks.map((t) => <Card key={t.id} t={t} i={idx++} onPress={() => navigation.navigate('MomentHome', { trackId: t.id })} />)}
          </View>
        ))}
      </ScreenScrollView>
      <StudioHubTabBar />
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: P.bg1 },
  back: { minHeight: 40, justifyContent: 'center', alignSelf: 'flex-start' },
  backT: { color: P.muted, fontFamily: FONT.ui, fontSize: 13.5 },
  kicker: { color: P.muted, fontFamily: FONT.uiBold, fontSize: 10.5, letterSpacing: 1.8, textTransform: 'uppercase', marginTop: 8 },
  h1: { color: P.ink, fontFamily: FONT.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, marginTop: 8 },
  h1i: { fontFamily: FONT.displayItalic, fontStyle: 'italic', color: '#BFDCC7' },
  group: { marginTop: 30 },
  gHead: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 },
  gT: { color: P.ink, fontFamily: FONT.display, fontSize: 22, letterSpacing: -0.4 },
  gS: { color: P.muted, fontFamily: FONT.displayItalic, fontStyle: 'italic', fontSize: 13.5 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, marginBottom: 10, borderRadius: 20, backgroundColor: 'rgba(255,255,255,.04)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(225,236,226,.14)' },
  mini: { width: 42, height: 42, borderRadius: 21 },
  cardT: { color: P.ink, fontFamily: FONT.display, fontSize: 17, lineHeight: 22, letterSpacing: -0.25 },
  cardD: { color: P.muted, fontFamily: FONT.ui, fontSize: 12, marginTop: 3 },
  chev: { color: P.muted, fontSize: 22, fontFamily: FONT.display },
})
