/** You → Reminders. Two user-set workday nudges. Local only, no calendar access. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Animated, Platform, StyleSheet, View } from 'react-native'
import { BackLink } from '../components/common/BackLink'
import { Button, Card, PressScale, Screen, Text, useEntrance } from '../components/ds'
import Theme from '../constants/theme'
import {
  enableReminderNotifications,
  formatMinutes,
  loadReminderPrefs,
  loadReminders,
  MAX_REMINDERS,
  REMINDER_MOMENTS,
  reminderMomentLabel,
  saveReminderPrefs,
  notificationsBlocked,
  notificationsSupported,
  saveReminders,
  type Reminder,
} from '../services/notifications/reminders'
import { goBackOrHome } from '../utils/navigateToMain'

const C = Theme.color
const STEP = 15

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const a = useEntrance(i)
  return <Animated.View style={a}>{children}</Animated.View>
}

export const labelForMoment = reminderMomentLabel
const WORDS = ['one', 'two', 'three']

export default function RemindersScreen(): React.ReactElement {
  const navigation = useNavigation()
  const [list, setList] = React.useState<Reminder[] | null>(null)
  const [note, setNote] = React.useState<string | null>(null)
  const [weekdaysOnly, setWeekdaysOnly] = React.useState(true)

  React.useEffect(() => {
    void loadReminders().then(setList)
    void loadReminderPrefs().then((p) => setWeekdaysOnly(p.weekdaysOnly))
  }, [])

  const setDays = (v: boolean) => {
    setWeekdaysOnly(v)
    void saveReminderPrefs({ weekdaysOnly: v })
  }

  const update = (id: string, patch: Partial<Reminder>) => {
    setList((cur) => {
      const next = (cur ?? []).map((r) => (r.id === id ? { ...r, ...patch } : r))
      void saveReminders(next)
      return next
    })
  }

  const toggle = async (r: Reminder) => {
    if (!r.on) {
      if (!notificationsSupported() || notificationsBlocked()) {
        setNote(
          "This browser isn't showing notifications. No problem: your reminder will appear on Home when you open Praani."
        )
      } else {
        const ok = await enableReminderNotifications()
        if (Platform.OS === 'web') {
          setNote(
            ok
              ? 'Notifications work while Praani is open or installed on your phone. If it is closed, the reminder waits for you on Home.'
              : 'Notifications are off for Praani. Your reminder will appear on Home when you open it.'
          )
        } else {
          setNote(
            ok
              ? 'Done. Praani will remind you at this time, even when the app is closed.'
              : 'Notifications are off for Praani in your phone settings. Turn them on there, or your reminder will wait for you on Home.'
          )
        }
      }
    }
    update(r.id, { on: !r.on })
  }

  return (
    <View style={{ flex: 1 }} testID="reminders-screen">
      <Screen>
        <BackLink label="You" onPress={() => goBackOrHome(navigation as never)} />
        <Rise i={0}>
          <Text variant="title" style={{ marginTop: 16 }}>
            Reminders
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
            Pick up to {WORDS[MAX_REMINDERS - 1]} moments in your day. We have suggested a time for
            each, and you can change it. Times stay on this phone. Praani does not read your
            calendar.
          </Text>
        </Rise>
        <Rise i={1}>
          <View style={s.chips} testID="reminder-days">
            <PressScale
              onPress={() => setDays(true)}
              accessibilityLabel="Weekdays only"
              accessibilityState={{ selected: weekdaysOnly }}
              style={[s.chip, weekdaysOnly && s.chipOn]}
            >
              <Text variant="caption" tone={weekdaysOnly ? 'accent' : 'secondary'}>
                Weekdays
              </Text>
            </PressScale>
            <PressScale
              onPress={() => setDays(false)}
              accessibilityLabel="Every day"
              accessibilityState={{ selected: !weekdaysOnly }}
              style={[s.chip, !weekdaysOnly && s.chipOn]}
            >
              <Text variant="caption" tone={!weekdaysOnly ? 'accent' : 'secondary'}>
                Every day
              </Text>
            </PressScale>
          </View>
        </Rise>
        {(list ?? []).map((r, i) => (
          <Rise key={r.id} i={2 + i}>
            <Card style={s.card} testID={`reminder-${r.id}`}>
              <View style={s.top}>
                <Text variant="eyebrow" tone="secondary">
                  Reminder {i + 1}
                </Text>
                <PressScale
                  onPress={() => void toggle(r)}
                  accessibilityRole="switch"
                  accessibilityState={{ checked: r.on }}
                  accessibilityLabel={`Reminder ${i + 1} ${r.on ? 'on' : 'off'}`}
                  style={[s.switch, r.on && s.switchOn]}
                >
                  <Text variant="caption" tone={r.on ? 'onAccent' : 'secondary'}>
                    {r.on ? 'On' : 'Off'}
                  </Text>
                </PressScale>
              </View>
              <View style={s.timeRow}>
                <PressScale
                  onPress={() => update(r.id, { minutes: (r.minutes - STEP + 1440) % 1440 })}
                  accessibilityLabel="15 minutes earlier"
                  style={s.step}
                >
                  <Text variant="heading">−</Text>
                </PressScale>
                <Text variant="title" testID={`reminder-time-${r.id}`}>
                  {formatMinutes(r.minutes)}
                </Text>
                <PressScale
                  onPress={() => update(r.id, { minutes: (r.minutes + STEP) % 1440 })}
                  accessibilityLabel="15 minutes later"
                  style={s.step}
                >
                  <Text variant="heading">+</Text>
                </PressScale>
              </View>
              <View style={s.chips}>
                {REMINDER_MOMENTS.map((m) => (
                  <PressScale
                    key={m.id}
                    onPress={() => update(r.id, { momentId: m.id })}
                    accessibilityLabel={m.label}
                    accessibilityState={{ selected: r.momentId === m.id }}
                    style={[s.chip, r.momentId === m.id && s.chipOn]}
                  >
                    <Text variant="caption" tone={r.momentId === m.id ? 'accent' : 'secondary'}>
                      {m.label}
                    </Text>
                  </PressScale>
                ))}
              </View>
            </Card>
          </Rise>
        ))}
        {note ? (
          <Text variant="caption" tone="secondary" style={{ marginTop: 16 }} testID="reminder-note">
            {note}
          </Text>
        ) : null}
        <Button
          label="Done"
          kind="quiet"
          onPress={() => goBackOrHome(navigation as never)}
          style={{ marginTop: 16 }}
        />
      </Screen>
    </View>
  )
}

const s = StyleSheet.create({
  card: { marginTop: 16 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switch: {
    minWidth: 64,
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchOn: { backgroundColor: C.accent, borderColor: C.accent },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  step: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  chip: {
    paddingHorizontal: 14,
    minHeight: 44,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
  },
  chipOn: { borderColor: C.accent, backgroundColor: C.accentSoft },
})
