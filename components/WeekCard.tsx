/** "Your week": private on-device summary card (Home on Fri–Sun, always in Progress). Real logged data only. */
import { richCard } from './home/v3/richCard'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, Card, Text } from './ds'
import { MOODS } from '../moment/content/mind'
import {
  suggestNextStep,
  trendLine,
  type NextStep,
  type WeekSummary,
} from '../moment/logic/weekCard'

export function WeekCard({
  week,
  canPlay,
  onOpenReset,
  testID = 'week-card',
}: {
  week: WeekSummary
  canPlay: (trackId: string) => boolean
  onOpenReset: (trackId: string) => void
  testID?: string
}): React.ReactElement {
  const next: NextStep = suggestNextStep(week, canPlay)
  const moodLabel = week.topMood ? MOODS.find((m) => m.id === week.topMood)?.label : undefined
  const trend = trendLine(week)

  if (!week.enough) {
    return (
      <Card testID={`${testID}-empty`} style={richCard as never}>
        <Text variant="eyebrow" tone="secondary">
          Your week
        </Text>
        <Text variant="heading" style={{ marginTop: 8 }}>
          Not much to show yet
        </Text>
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
          Do two or more resets this week and a short summary appears here. It stays on this phone.
        </Text>
        <Button
          label="Start a short reset"
          kind="secondary"
          onPress={() => onOpenReset(next.trackId)}
          style={{ marginTop: 16 }}
        />
      </Card>
    )
  }

  return (
    <Card testID={testID} style={richCard as never}>
      <Text variant="eyebrow" tone="secondary">
        Your week
      </Text>
      <Text variant="heading" style={{ marginTop: 8 }}>
        {week.resets} {week.resets === 1 ? 'reset' : 'resets'} on {week.days}{' '}
        {week.days === 1 ? 'day' : 'days'}
        {week.minutes > 0 ? `, about ${week.minutes} min` : ''}
      </Text>
      {trend ? (
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }} testID={`${testID}-trend`}>
          {trend}
        </Text>
      ) : null}
      {moodLabel ? (
        <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
          Most often before a reset: {moodLabel.toLowerCase()}.
        </Text>
      ) : null}
      <View style={s.next}>
        <Text variant="eyebrow" tone="accent">
          Next step
        </Text>
        <Text variant="body" style={{ marginTop: 6 }}>
          {next.line}
        </Text>
      </View>
      <Button
        label="Open it"
        kind="secondary"
        onPress={() => onOpenReset(next.trackId)}
        style={{ marginTop: 16 }}
        testID={`${testID}-next`}
      />
      <Text variant="caption" tone="secondary" style={{ marginTop: 16 }}>
        Private. Built only from what you logged on this phone.
      </Text>
    </Card>
  )
}

const s = StyleSheet.create({ next: { marginTop: 16 } })
