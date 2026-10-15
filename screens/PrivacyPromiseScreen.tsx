/**
 * You → Privacy. Written from what the code does today (see PrivacyPromise.tsx for sources):
 * - Moment answers, reset history and programs: device storage only (moment/state/*).
 * - Signed in: these slices back up to the member's own account: yoga, mood, daily routine, home prefs,
 *   meditation, habits, journeys, wellness coach (services/sync/userStateSync.ts), plus daily practice totals.
 * - Membership: name, mobile, organisation, work email, delivery address, payment references (Supabase tables).
 * - Errors: app_error_logs (install id, app version, message).
 * - Web build: no analytics SDK. No employer view or export exists anywhere.
 */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { BackLink } from '../components/common/BackLink'
import { Button, Card, Screen, Text, useEntrance } from '../components/ds'
import { goBackOrHome } from '../utils/navigateToMain'

export const SECTIONS: readonly { t: string; items: readonly string[] }[] = [
  {
    t: 'Stays on this phone',
    items: [
      'What you tell "What\'s on your mind?", which resets you play, and your course progress.',
      'Your reminder times and the resets you saved for offline.',
      'None of this is uploaded, with or without an account.',
    ],
  },
  {
    t: 'Backed up when you sign in',
    items: [
      'Signed in with your mobile, your mood check-ins, habits, journeys, yoga and guided-session history, and daily practice totals save to your own Praani account, so they follow you to a new phone.',
      'You can clear what is saved on this phone from You, Help and support, or Manage data.',
    ],
  },
  {
    t: 'Who can see it',
    items: [
      'Someone at Praani with access to our database can technically see a signed-in member’s backed-up mood and practice totals. We use that only to run, secure and support the service.',
      'We never share individual practice with employers, and we do not sell your data or show third-party ads.',
    ],
  },
  {
    t: 'What we keep for membership',
    items: [
      'Your name, mobile number and payment reference.',
      'On the corporate employee plan: your organisation, work email and delivery address, so we can verify the plan and send the earbuds.',
      'Card details go to the payment provider, not to us.',
    ],
  },
  {
    t: 'Your employer',
    items: [
      'Praani has no employer dashboard, report or export. Nothing about what you play or say is shown to your company.',
      'We use your work email only to check the plan and send the earbuds.',
    ],
  },
  {
    t: 'Errors',
    items: [
      'If the app breaks, a short error report is sent: an install ID, the app version and the error text. It holds no answers or practice history.',
      'The web app has no advertising or usage tracking.',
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
        <BackLink label="You" onPress={() => goBackOrHome(navigation as never)} />
        <Rise i={0}>
          <Text variant="title" style={{ marginTop: 16 }}>
            Your answers{' '}
            <Text variant="title" italic tone="accent">
              stay on this phone.
            </Text>
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
            Here is exactly what Praani keeps, and where.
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
