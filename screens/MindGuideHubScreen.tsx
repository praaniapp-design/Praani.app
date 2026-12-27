import React, { useMemo, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import { Icon } from '../components/ui/Icon'
import { DisplayFonts, HomeFonts } from '../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../constants/HomeStudioTheme'
import { webMaxWidth } from '../constants/responsive'
import { SITUATIONS } from '../data/mindGuide/situations'
import { DOMAIN_LABEL } from '../data/mindGuide/types'
import type { GuideDomain } from '../data/mindGuide/types'
import { DISCLAIMER_FULL, DISCLAIMER_SHORT } from '../data/mindGuide/safety'
import type { MainStackParamList } from '../types'
import { navigateToMain } from '../utils/navigateToMain'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'MindGuideHub'>
}

const DOMAIN_ORDER: GuideDomain[] = ['body', 'work', 'worry', 'people', 'self', 'action']

/**
 * Hub. Deliberately word-light: a tile is an icon plus a short label, because
 * someone opening this is not in a state to read paragraphs.
 */
export function MindGuideHubScreen({ navigation }: Props): React.ReactElement {
  const [domain, setDomain] = useState<GuideDomain | 'all'>('all')
  const [showDisclaimer, setShowDisclaimer] = useState(false)

  const visible = useMemo(
    () => (domain === 'all' ? SITUATIONS : SITUATIONS.filter((s) => s.domain === domain)),
    [domain]
  )

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.topBar}>
          <HeaderBackButton onPress={() => navigateToMain(navigation)} color={PraaniTheme.ink} />
          <Pressable
            onPress={() => setShowDisclaimer((v) => !v)}
            style={styles.infoBtn}
            accessibilityRole="button"
            accessibilityLabel="About this guidance"
          >
            <Icon name="information-circle-outline" size={20} color={PraaniTheme.sub} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, webMaxWidth()]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Clear your head</Text>
          <Text style={styles.lede}>Pick what is true.</Text>

          {showDisclaimer ? (
            <View style={styles.disclaimerBox}>
              <Text style={styles.disclaimerText}>{DISCLAIMER_FULL}</Text>
            </View>
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            <Chip label="All" active={domain === 'all'} onPress={() => setDomain('all')} />
            {DOMAIN_ORDER.map((d) => (
              <Chip
                key={d}
                label={DOMAIN_LABEL[d]}
                active={domain === d}
                onPress={() => setDomain(d)}
              />
            ))}
          </ScrollView>

          <View style={styles.grid}>
            {visible.map((s) => (
              <Pressable
                key={s.id}
                style={({ pressed }) => [styles.tile, pressed && styles.tilePressed]}
                onPress={() => navigation.navigate('MindGuideSession', { situationId: s.id })}
                accessibilityRole="button"
                accessibilityLabel={s.title}
              >
                <Text style={styles.tileLabel}>{s.title}</Text>
                <Icon name="arrow-forward" size={15} color={HomeStudioTheme.leaf} />
              </Pressable>
            ))}
          </View>

          <Text style={styles.footnote}>{DISCLAIMER_SHORT}</Text>
        </ScrollView>
      </SafeAreaView>
    </View>
  )
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string
  active: boolean
  onPress: () => void
}): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      aria-pressed={active}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PraaniTheme.canvas },
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 4,
  },
  infoBtn: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { paddingHorizontal: 20, paddingBottom: 40 },
  title: {
    fontFamily: DisplayFonts.bold,
    fontSize: 30,
    color: PraaniTheme.ink,
    letterSpacing: -0.6,
    lineHeight: 36,
    marginTop: 4,
    marginBottom: 8,
  },
  lede: {
    fontFamily: HomeFonts.medium,
    fontSize: 16,
    color: PraaniTheme.sub,
    marginBottom: 18,
  },
  disclaimerBox: {
    backgroundColor: HomeStudioTheme.accentWash,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  disclaimerText: {
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    lineHeight: 19,
    color: PraaniTheme.ink,
  },
  chipRow: { gap: 8, paddingRight: 20, paddingBottom: 18 },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
  },
  chipActive: {
    backgroundColor: HomeStudioTheme.leaf,
    borderColor: HomeStudioTheme.leaf,
  },
  chipText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 14,
    color: PraaniTheme.sub,
  },
  chipTextActive: { color: '#FFFFFF' },
  grid: { gap: 10 },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: PraaniTheme.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    paddingVertical: 17,
    paddingHorizontal: 18,
  },
  tilePressed: { backgroundColor: HomeStudioTheme.accentWash },
  tileLabel: {
    flex: 1,
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: PraaniTheme.ink,
    letterSpacing: -0.2,
  },
  footnote: {
    marginTop: 24,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    color: PraaniTheme.muted,
    textAlign: 'center',
  },
})

export default MindGuideHubScreen
