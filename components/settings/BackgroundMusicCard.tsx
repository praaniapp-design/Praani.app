/** You tab: "Background music" toggle (default ON) + level 50 / 75 / 100 %, and the courtesy credit. */
import { SWITCH_WEB } from '../ds/switchWeb'
import React, { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native'
import { PraaniTheme } from '../../constants/HomeStudioTheme'
import { HomeFonts } from '../../constants/HomeTypography'
import {
  BED_DEFAULTS,
  BED_LEVELS,
  loadBedSettings,
  saveBedSettings,
  type BedSettings,
} from '../../moment/state/bedSettings'

export const BED_CREDIT = 'Background music: Cosmic Waves by HoliznaCC0 (CC0)'

export function BackgroundMusicCard() {
  const [s, setS] = useState<BedSettings>(BED_DEFAULTS)
  useEffect(() => {
    void loadBedSettings().then(setS)
  }, [])
  const set = (p: Partial<BedSettings>) => {
    void saveBedSettings(p).then((n) => setS({ ...n }))
  }
  return (
    <View testID="you-bed">
      <View style={st.row}>
        <View style={{ flex: 1 }}>
          <Text style={st.title}>Background music</Text>
          <Text style={st.sub}>A soft bed under every reset</Text>
        </View>
        <Switch
          {...SWITCH_WEB}
          value={s.enabled}
          onValueChange={(v) => set({ enabled: v })}
          accessibilityLabel="Background music"
          trackColor={{ true: PraaniTheme.primary, false: 'rgba(16,48,36,0.18)' }}
          thumbColor="#10271E"
          // @ts-expect-error react-native-web prop
          activeThumbColor="#FFFFFF"
        />
      </View>
      {s.enabled ? (
        <View style={st.levels} accessibilityRole="radiogroup" accessibilityLabel="Music level">
          <Text style={st.levelL}>Level</Text>
          {BED_LEVELS.map((l) => {
            const on = Math.abs(s.level - l) < 0.01
            return (
              <Pressable
                key={l}
                onPress={() => set({ level: l })}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                aria-checked={on}
                style={[st.chip, on && st.chipOn]}
              >
                <Text style={[st.chipT, on && st.chipTOn]}>{Math.round(l * 100)}%</Text>
              </Pressable>
            )
          })}
        </View>
      ) : null}
      <Text style={st.credit}>{BED_CREDIT}</Text>
    </View>
  )
}

const st = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  title: { color: PraaniTheme.ink, fontFamily: HomeFonts.semiBold, fontSize: 15 },
  sub: { color: PraaniTheme.muted, fontFamily: HomeFonts.regular, fontSize: 14, marginTop: 2 },
  levels: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  levelL: {
    color: PraaniTheme.muted,
    fontFamily: HomeFonts.medium,
    fontSize: 14,
    marginRight: 4,
  },
  chip: {
    minHeight: 32,
    minWidth: 54,
    paddingHorizontal: 12,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(16,48,36,0.18)',
  },
  chipOn: { backgroundColor: PraaniTheme.primary, borderColor: PraaniTheme.primary },
  chipT: { color: PraaniTheme.ink, fontFamily: HomeFonts.medium, fontSize: 14 },
  chipTOn: { color: '#FFFFFF' },
  credit: {
    color: PraaniTheme.muted,
    fontFamily: HomeFonts.regular,
    fontSize: 14,
    paddingHorizontal: 16,
    paddingBottom: 14,
    paddingTop: 2,
  },
})
