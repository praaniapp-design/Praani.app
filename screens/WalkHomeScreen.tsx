import * as Haptics from 'expo-haptics'
import { HealthNote } from '../moment/next/components/Safety'
import { Button, Card, SectionHead, Text as DsText } from '../components/ds'
import Theme from '../constants/theme'
import React, { useMemo } from 'react'
import { Image, Platform, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { StackNavigationProp } from '@react-navigation/stack'
import { HeaderBackButton } from '../components/ui/HeaderBackButton'
import {
  StudioHubTabBar,
  useStudioHubTabBarPadding,
} from '../components/navigation/StudioHubTabBar'
import { ScreenScrollView } from '../components/ScreenScrollView'
import { useAppSelector } from '../hooks/useAppSelector'
import { COVER } from '../content/covers'
import type { MainStackParamList } from '../types'
import { navigateToMain } from '../utils/navigateToMain'
import { practiceDayKey } from '../utils/practiceDayKey'
import { isoDay } from '../engine/streakEngine'

type Props = {
  navigation: StackNavigationProp<MainStackParamList, 'WalkHome'>
}

const IDEAS: [string, string][] = [
  ['After lunch', 'Ten easy minutes before you sit back down.'],
  ['Between calls', 'Take the next one on your feet if you can.'],
  ['When the day ends', 'One loop of the block, then you are home.'],
]

function formatWalkWhen(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) {
    return ''
  }
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

export function WalkHomeScreen({ navigation }: Props): React.ReactElement {
  const completedSessions = useAppSelector((s) => s.yoga?.completedSessions ?? [])
  const tabPad = useStudioHubTabBarPadding()

  const walks = useMemo(
    () =>
      completedSessions
        .filter((s) => s.modality === 'walk')
        .slice()
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
    [completedSessions]
  )

  const recent = walks.slice(0, 8)
  const walksThisWeek = useMemo(() => {
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() - 6)
    cutoff.setHours(0, 0, 0, 0)
    const key = practiceDayKey(cutoff)
    return walks.filter((s) => isoDay(s.completedAt) >= key).length
  }, [walks])

  const onStart = () => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    }
    navigation.navigate('WalkSession')
  }

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <ScreenScrollView contentContainerStyle={[styles.scroll, { paddingBottom: tabPad }]}>
          <View style={styles.col}>
            <HeaderBackButton
              onPress={() => navigateToMain(navigation)}
              color={Theme.color.textPrimary}
              style={{ marginLeft: -12 }}
            />
            <DsText variant="display">Walk</DsText>
            <DsText variant="body" tone="secondary" style={{ marginTop: 8 }}>
              Gentle voice cues, so you can keep your eyes up and your screen off.
            </DsText>
            <Card style={styles.hero}>
              <Image
                source={COVER.walk}
                style={styles.photo}
                resizeMode="cover"
                accessible={false}
              />
              <View style={{ padding: 20 }}>
                <DsText variant="title">Step outside for a bit</DsText>
                <DsText variant="body" tone="secondary" style={{ marginTop: 6 }}>
                  Around the block, or along the corridor if it is raining.
                </DsText>
                <Button
                  label="Start walk"
                  play
                  onPress={onStart}
                  accessibilityLabel="Start walk session"
                  style={{ marginTop: 20 }}
                />
              </View>
            </Card>

            <View style={{ marginTop: 36, marginBottom: 28 }}>
              <SectionHead title="Good times for a walk" />
              {IDEAS.map(([t, line]) => (
                <View key={t} style={styles.dsRow}>
                  <View style={{ flex: 1 }}>
                    <DsText variant="heading" style={{ fontSize: 17, lineHeight: 22 }}>
                      {t}
                    </DsText>
                    <DsText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                      {line}
                    </DsText>
                  </View>
                </View>
              ))}
            </View>

            {walks.length > 0 ? (
              <DsText variant="caption" tone="secondary">
                {walksThisWeek} this week · {walks.length} in total
              </DsText>
            ) : null}

            {recent.length > 0 ? (
              <View style={styles.dsList}>
                {recent.map((w, i) => (
                  <View key={`${w.completedAt}-${i}`} style={styles.dsRow}>
                    <View style={{ flex: 1 }}>
                      <DsText variant="heading">{formatWalkWhen(w.completedAt)}</DsText>
                      <DsText variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                        {w.durationMinutes} min
                        {w.estimatedSteps != null
                          ? ` · about ${w.estimatedSteps.toLocaleString()} steps`
                          : ''}
                      </DsText>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
            <HealthNote />
          </View>
        </ScreenScrollView>
        <StudioHubTabBar />
      </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  dsList: { marginTop: 32, borderTopWidth: 1, borderTopColor: Theme.color.hairline },
  dsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Theme.color.hairline,
    minHeight: 64,
  },
  root: { flex: 1, backgroundColor: Theme.color.bg },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 24 },
  col: { width: '100%', maxWidth: 680, alignSelf: 'center' },
  hero: { padding: 0, marginTop: 24 },
  photo: { width: '100%', height: 210 },
})
