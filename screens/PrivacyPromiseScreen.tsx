/**
 * You → Privacy. Written from what the code does today (see PrivacyPromise.tsx for sources):
 * - Moment answers, reset history and programs: device storage only (moment/state/*).
 * - Signed in: these slices back up to the member's own account: yoga, mood, daily routine, home prefs,
 *   meditation, habits, journeys, wellness coach (services/sync/userStateSync.ts), plus daily practice totals.
 * - Membership: name, mobile, organisation, work email, delivery address, payment references (Supabase tables).
 * - Errors: app_error_logs (install id, app version, message).
 * - Web build: no analytics SDK. We do not sell practice data or show ads.
 */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { BackLink } from '../components/common/BackLink'
import { Button, Card, Screen, Text, useEntrance } from '../components/ds'
import { goBackOrHome } from '../utils/navigateToMain'

export const SECTIONS: readonly { t: string; items: readonly string[] }[] = [
  {
    t: 'Stays on this device',
    items: [
      'Your reflections, played resets, course progress, reminders, and offline saves stay on this device.',
    ],
  },
  {
    t: 'Backed up when you sign in',
    items: [
      'When you sign in, your mood check-ins, habits, journeys, and practice totals sync to your Praani account.',
      'You can clear local data or delete your account anytime from You → Manage data.',
    ],
  },
  {
    t: 'Membership & shipping',
    items: [
      'We keep your name, account email, and payment reference. On the corporate plan, we also store your work email and delivery address for your Welcome Kit.',
      'Card details go directly to the payment provider, never to us. We do not sell your data or show ads.',
    ],
  },
  {
    t: 'Diagnostics',
    items: [
      'If something breaks, an anonymous error report (app version and error text) helps us fix it. No usage or ad tracking.',
    ],
  },
]

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const a = useEntrance(i)
  return <Animated.View style={a}>{children}</Animated.View>
}

export default function PrivacyPromiseScreen(): React.ReactElement {
  const navigation = useNavigation()
  return (
    <View style={{ flex: 1 }} testID="privacy-screen">
      <Screen>
        <BackLink label="Back" onPress={() => goBackOrHome(navigation as never)} />
        <Rise i={0}>
          <Text variant="title" style={{ marginTop: 16 }}>
            Your answers{' '}
            <Text variant="title" italic tone="accent">
              stay with you.
            </Text>
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
            What Praani keeps, and where.
          </Text>
        </Rise>
        {SECTIONS.map((sec, i) => (
          <Rise key={sec.t} i={1 + i}>
            <Card style={s.card}>
              <Text variant="heading">{sec.t}</Text>
              {sec.items.map((it) => (
                <Text key={it} variant="body" tone="secondary" style={s.item}>
                  {it}
                </Text>
              ))}
            </Card>
          </Rise>
        ))}
        <Rise i={7}>
          <Text variant="caption" tone="secondary" style={{ marginTop: 24 }}>
            Questions, or to delete your account: open Help and support. Praani is not a clinical
            service.
          </Text>
          <Button
            label="Read the full privacy policy"
            kind="secondary"
            onPress={() =>
              (navigation as never as { navigate: (n: string, p?: object) => void }).navigate(
                'LegalDocument',
                { doc: 'privacy' }
              )
            }
            style={{ marginTop: 16 }}
            testID="privacy-full-policy"
          />
          <Button
            label="Help and support"
            kind="quiet"
            onPress={() =>
              (navigation as never as { navigate: (n: string) => void }).navigate('Support')
            }
            style={{ marginTop: 8 }}
          />
          <Button
            label="Get real help"
            kind="quiet"
            onPress={() =>
              (navigation as never as { navigate: (n: string) => void }).navigate('GetHelp')
            }
            style={{ marginTop: 8 }}
          />
        </Rise>
      </Screen>
    </View>
  )
}

const s = StyleSheet.create({
  card: { marginTop: 16 },
  item: { marginTop: 10 },
})
