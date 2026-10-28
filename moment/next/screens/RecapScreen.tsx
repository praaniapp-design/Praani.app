/**
 * Your Week / Your Year — built only from what this person did on this phone. No invented numbers:
 * empty sections hide, and a brand-new person sees an honest "your recap starts here".
 */
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native'
import React, { useCallback, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, Card, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { addReminderAt } from '../logic/smartNudge'
import { loadResetLog } from '../../state/resetStore'
import { NextShell, Pill, Rise, Stat, ui } from '../components/ui'
import { monthPillLabel, monthRange, monthTitle } from '../logic/recapMonth'
import { fmtHour, summarise, type RecapInput, weekRange, yearRange } from '../logic/recap'
import {
  loadBookends,
  loadCheckIns,
  loadDeskLog,
  loadFocus,
  loadMeetings,
  loadParked,
  loadSleep,
} from '../state/nextStore'

const C = Theme.color

export default function RecapScreen(): React.ReactElement {
  const navigation = useNavigation() as unknown as { navigate: (r: string, p?: object) => void }
  const [span, setSpan] = useState<'week' | 'month' | 'year'>(
    (useRoute().params as { span?: string } | undefined)?.span === 'month' ? 'month' : 'week'
  )
  const [data, setData] = useState<RecapInput | null>(null)
  const [nudged, setNudged] = useState(false)
  useFocusEffect(
    useCallback(() => {
      void Promise.all([
        loadResetLog(),
        loadBookends(),
        loadParked(),
        loadDeskLog(),
        loadMeetings(),
        loadFocus(),
        loadSleep(),
        loadCheckIns(),
      ]).then(([resets, bookends, parked, desk, meetings, focus, sleep, checkins]) =>
        setData({ resets, bookends, parked, desk, meetings, focus, sleep, checkins })
      )
    }, [])
  )
  const r = useMemo(() => {
    if (!data) return null
    const [a, b] =
      span === 'week'
        ? weekRange(new Date())
        : span === 'month'
        ? monthRange(new Date())
        : yearRange(new Date())
    return summarise(data, a, b)
  }, [data, span])

  return (
    <NextShell
      eyebrow="Your recap"
      title={
        span === 'week'
          ? 'Your week with Praani'
          : span === 'month'
          ? monthTitle(new Date())
          : 'Your Praani year'
      }
      sub="Only what you did, counted honestly. Only you see this."
      testID="recap-screen"
    >
      <Rise i={1} style={{ marginTop: 16, flexDirection: 'row', gap: 8 }}>
        <Pill
          label="This week"
          on={span === 'week'}
          onPress={() => setSpan('week')}
          testID="recap-week"
        />
        <Pill
          label={monthPillLabel(new Date())}
          on={span === 'month'}
          onPress={() => setSpan('month')}
          testID="recap-month"
        />
        <Pill
          label="Last 12 months"
          on={span === 'year'}
          onPress={() => setSpan('year')}
          testID="recap-year"
        />
      </Rise>
      {!r ? null : r.empty ? (
        <Rise i={2} style={ui.section}>
          <Card style={{ padding: 22 }} testID="recap-empty">
            <Text variant="heading">Your recap starts with your first minute.</Text>
            <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
              Every reset, bookend and parked thought shows up here. Nothing is made up.
            </Text>
            <Button
              label="I need a minute"
              play
              style={{ marginTop: 18 }}
              onPress={() => navigation.navigate('MomentNow')}
            />
          </Card>
        </Rise>
      ) : (
        <>
          <Rise i={2} style={ui.section}>
            <View style={ui.grid}>
              <Stat
                value={String(r.minutes)}
                label={r.minutes === 1 ? 'minute for yourself' : 'minutes for yourself'}
              />
              <Stat
                value={String(r.activeDays)}
                label={r.activeDays === 1 ? 'day you showed up' : 'days you showed up'}
              />
              <Stat value={String(r.resets)} label={r.resets === 1 ? 'reset' : 'resets'} />
              {r.rated ? (
                <Stat value={`${r.better} of ${r.rated}`} label="felt better after" />
              ) : null}
            </View>
          </Rise>
          {r.topMoments.length ? (
            <Rise i={3} style={ui.section}>
              <Text variant="eyebrow" tone="secondary">
                You reached for
              </Text>
              <Card style={{ marginTop: 10, padding: 18 }}>
                {r.topMoments.map((m, i) => (
                  <View key={m.id} style={[s.row, i > 0 && s.sep]}>
                    <Text variant="body" style={{ flex: 1 }}>
                      {m.title}
                    </Text>
                    <Text variant="caption" tone="accent">
                      {m.count}×
                    </Text>
                  </View>
                ))}
              </Card>
            </Rise>
          ) : null}
          {r.starts +
            r.closes +
            r.parked +
            r.deskMoves +
            r.meetingsPrepped +
            r.focusBlocks +
            r.sleepLogged +
            r.checkIns >
          0 ? (
            <Rise i={4} style={ui.section}>
              <Text variant="eyebrow" tone="secondary">
                Your habits
              </Text>
              <Card style={{ marginTop: 10, padding: 18 }}>
                {[
                  [r.starts, 'days started with intention'],
                  [r.closes, 'days closed properly'],
                  [
                    r.parked,
                    `thoughts parked${r.parkedLighter ? `, ${r.parkedLighter} lighter later` : ''}`,
                  ],
                  [r.deskMoves, 'desk moves for your body'],
                  [r.meetingsPrepped, 'meetings prepared for'],
                  [r.focusBlocks, `focus blocks · ${r.focusMinutes} deep-work minutes`],
                  [r.sleepLogged, 'nights logged in your sleep log'],
                  [r.checkIns, 'check-ins with yourself'],
                ]
                  .filter(([n]) => (n as number) > 0)
                  .map(([n, l], i) => (
                    <View key={String(l)} style={[s.row, i > 0 && s.sep]}>
                      <Text variant="heading" style={{ width: 48 }}>
                        {String(n)}
                      </Text>
                      <Text variant="body" tone="secondary" style={{ flex: 1 }}>
                        {String(l)}
                      </Text>
                    </View>
                  ))}
              </Card>
            </Rise>
          ) : null}
          {r.busiestHour !== null ? (
            <Rise i={5} style={ui.section}>
              <Card style={{ padding: 18 }} testID="recap-nudge">
                <Text variant="eyebrow" tone="warm">
                  Your pattern
                </Text>
                <Text variant="body" style={{ marginTop: 8 }}>
                  You usually reach for Praani around {fmtHour(r.busiestHour)}. A gentle nudge just
                  before could help.
                </Text>
                <Button
                  label={nudged ? 'Reminder set' : `Remind me at ${fmtHour(r.busiestHour)}`}
                  kind="secondary"
                  style={{ marginTop: 14 }}
                  onPress={() => {
                    if (!nudged)
                      void addReminderAt(r.busiestHour! * 60 - 10).then(() => setNudged(true))
                  }}
                />
              </Card>
            </Rise>
          ) : null}
        </>
      )}
    </NextShell>
  )
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  sep: { borderTopWidth: 1, borderTopColor: C.hairline },
})
