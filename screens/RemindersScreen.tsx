/** You → Reminders. Workday nudges on this phone, plus optional web push that reaches a closed app. */
import { SWITCH_WEB } from '../components/ds/switchWeb'
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Animated, Platform, StyleSheet, Switch, View } from 'react-native'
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
import { downloadRemindersCalendar } from '../services/notifications/calendarFile'
import { setConsent } from '../services/privacy/consent'
import { buildPushSchedule } from '../services/notifications/pushSchedule'
import {
  loadPushPrefs,
  pushAvailable,
  savePushPrefs,
  syncClosedAppReminders,
} from '../services/notifications/webPush'

const PUSH_MSG: Record<string, string> = {
  ok: 'On. Reminders will arrive even when Praani is closed.',
  off: 'Closed-app reminders are off.',
  unsupported:
    'This browser cannot receive reminders while Praani is closed. Install Praani to your home screen and try again.',
  'signed-out': 'Sign in with your mobile number first, so reminders know where to go.',
  denied:
    'Notifications are blocked for Praani. Allow them in your browser settings, then try again.',
  error: 'Could not save just now. Check your connection and try again.',
}
const DESK_OPTS = [0, 45, 60, 90] as const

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
  const [push, setPush] = React.useState(() => loadPushPrefs())
  const [pushNote, setPushNote] = React.useState<string | null>(null)

  const syncPush = async (next = push, l = list ?? [], wd = weekdaysOnly) => {
    setPush(next)
    savePushPrefs(next)
    if (!next.on && !push.on) {
      return
    }
    const res = await syncClosedAppReminders(
      next.on,
      buildPushSchedule(l, { weekdaysOnly: wd }, next, labelForMoment)
    )
    if (next.on && res !== 'ok') {
      const off = { ...next, on: false }
      setPush(off)
      savePushPrefs(off)
    }
    setConsent('reminders', next.on && res === 'ok')
    setPushNote(PUSH_MSG[res])
  }

  React.useEffect(() => {
    void loadReminders().then(setList)
    void loadReminderPrefs().then((p) => setWeekdaysOnly(p.weekdaysOnly))
  }, [])

  const setDays = (v: boolean) => {
    setWeekdaysOnly(v)
    void saveReminderPrefs({ weekdaysOnly: v })
    if (push.on) {
      void syncPush(push, list ?? [], v)
    }
  }

  const update = (id: string, patch: Partial<Reminder>) => {
    setList((cur) => {
      const next = (cur ?? []).map((r) => (r.id === id ? { ...r, ...patch } : r))
      void saveReminders(next)
      if (push.on) {
        void syncPush(push, next)
      }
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
          <View style={s.closed} testID="closed-app-reminders">
            <View style={s.top}>
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text variant="eyebrow" tone="accent">
                  Even when Praani is closed
                </Text>
                <Text variant="heading" style={{ marginTop: 6 }}>
                  Reminders on your lock screen
                </Text>
              </View>
              <Switch
                {...SWITCH_WEB}
                value={push.on}
                onValueChange={(v) => void syncPush({ ...push, on: v })}
                trackColor={{ true: C.accentDeep, false: C.chip }}
                thumbColor={push.on ? C.accent : C.textMuted}
                accessibilityLabel="Reminders when Praani is closed"
                testID="push-toggle"
              />
            </View>
            <Text variant="caption" tone="secondary" style={{ marginTop: 8 }}>
              {pushAvailable()
                ? 'Sent by our own server to this device. Only the times are stored, never what you do in the app.'
                : 'Works once Praani is installed on your home screen and you are signed in.'}
            </Text>
            <View style={[s.top, { marginTop: 16 }]}>
              <View style={{ flex: 1 }}>
                <Text variant="body">Daily check-in</Text>
                <Text variant="caption" tone="secondary">
                  {push.checkInOn ? formatMinutes(push.checkInMinutes) : 'Off'}
                </Text>
              </View>
              <PressScale
                onPress={() =>
                  void syncPush({
                    ...push,
                    checkInMinutes: (push.checkInMinutes - 30 + 1440) % 1440,
                  })
                }
                accessibilityLabel="Check-in 30 minutes earlier"
                style={s.stepSm}
              >
                <Text variant="heading">−</Text>
              </PressScale>
              <PressScale
                onPress={() =>
                  void syncPush({ ...push, checkInMinutes: (push.checkInMinutes + 30) % 1440 })
                }
                accessibilityLabel="Check-in 30 minutes later"
                style={s.stepSm}
              >
                <Text variant="heading">+</Text>
              </PressScale>
              <Switch
                {...SWITCH_WEB}
                value={push.checkInOn}
                onValueChange={(v) => void syncPush({ ...push, checkInOn: v })}
                trackColor={{ true: C.accentDeep, false: C.chip }}
                thumbColor={push.checkInOn ? C.accent : C.textMuted}
                accessibilityLabel="Daily check-in reminder"
              />
            </View>
            <Text variant="body" style={{ marginTop: 16 }}>
              Desk breaks, {formatMinutes(push.workStart)} to {formatMinutes(push.workEnd)}
            </Text>
            <View style={[s.chips, { marginTop: 10 }]}>
              {DESK_OPTS.map((n) => (
                <PressScale
                  key={n}
                  onPress={() => void syncPush({ ...push, deskEveryMin: n })}
                  accessibilityLabel={n ? `Every ${n} minutes` : 'Desk breaks off'}
                  accessibilityState={{ selected: push.deskEveryMin === n }}
                  aria-pressed={push.deskEveryMin === n}
                  style={[s.chip, push.deskEveryMin === n && s.chipOn]}
                >
                  <Text variant="caption" tone={push.deskEveryMin === n ? 'accent' : 'secondary'}>
                    {n ? `Every ${n} min` : 'Off'}
                  </Text>
                </PressScale>
              ))}
            </View>
            {pushNote ? (
              <Text
                variant="caption"
                tone="accent"
                style={{ marginTop: 12 }}
                accessibilityLiveRegion="polite"
                testID="push-note"
              >
                {pushNote}
              </Text>
            ) : null}
          </View>
        </Rise>
        <Rise i={1}>
          <View style={s.chips} testID="reminder-days">
            <PressScale
              onPress={() => setDays(true)}
              accessibilityLabel="Weekdays only"
              accessibilityState={{ selected: weekdaysOnly }}
              aria-pressed={weekdaysOnly}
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
              aria-pressed={!weekdaysOnly}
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
                  aria-checked={r.on}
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
                    aria-pressed={r.momentId === m.id}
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
        {Platform.OS === 'web' && (list ?? []).some((r) => r.on) ? (
          <Rise i={5}>
            <Card style={s.card} testID="reminder-calendar">
              <Text variant="heading">Add to my calendar</Text>
              <Text variant="caption" tone="secondary" style={{ marginTop: 6 }}>
                Your phone calendar can alert you even when Praani is closed.
              </Text>
              <Button
                label="Add to my calendar"
                kind="secondary"
                onPress={() => {
                  const ok = downloadRemindersCalendar(list ?? [], { weekdaysOnly })
                  setNote(
                    ok
                      ? 'Calendar file ready. Open it to add your reminders. If you change a time here, add it again.'
                      : 'Could not make the calendar file in this browser.'
                  )
                }}
                style={{ marginTop: 14 }}
                testID="reminder-calendar-add"
              />
            </Card>
          </Rise>
        ) : null}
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
  closed: {
    marginTop: 20,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(27,107,77,0.17)',
    backgroundColor: C.surface,
  },
  stepSm: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
})
