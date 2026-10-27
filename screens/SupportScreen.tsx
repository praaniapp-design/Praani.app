/** You → Help and support. Real contact path, plain-language FAQ, delete-my-data, helplines. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Alert, Animated, Linking, Platform, StyleSheet, View } from 'react-native'
import { BackLink } from '../components/common/BackLink'
import { Button, Card, PressScale, Screen, Text, useEntrance } from '../components/ds'
import { AppConfig } from '../constants/AppConfig'
import { useAppDispatch, useAppSelector } from '../hooks'
import { requestAccountDeletion } from '../services/account/deleteAccount'
import { DELETE_ACCOUNT_FN } from '../services/billing/backendCompat'
import { logoutToWelcome } from '../services/billing/sessionLogout'
import { getSupabase } from '../services/billing/supabase'
import { deleteLocalPracticeData } from '../services/data/deleteLocalData'
import { buildDeleteRequestMailto, buildSupportMailto } from '../services/support/supportRequests'
import { goBackOrHome } from '../utils/navigateToMain'

export const FAQ: readonly { q: string; a: string }[] = [
  {
    q: 'What is Praani?',
    a: 'A short spoken reset for a hard moment at work, usually a minute or two. It is a companion for your workday. It is not therapy.',
  },
  {
    q: 'Can my employer see what I do?',
    a: 'No. Praani has no employer dashboard, report or export. Nobody at your company sees what you play, what you tell the app or how you feel.',
  },
  {
    q: 'Do I need earbuds?',
    a: 'They help, because the voice is meant to be heard privately. Phone speakers work too.',
  },
  {
    q: 'What is free, and what needs membership?',
    a: 'A few resets are free every day. Membership unlocks the full library, the yoga sessions and the courses.',
  },
  {
    q: 'How do I get the free earbuds?',
    a: 'They come with the corporate employee plan. After you join with your work email, open Membership and tap Claim your free earbuds.',
  },
  {
    q: 'I paid but my membership is not showing.',
    a: 'Open Praani again and wait a few seconds. If it is still missing, email us with your mobile number and payment reference and we will fix it.',
  },
  {
    q: 'My reminder did not arrive.',
    a: 'Check that notifications are allowed for Praani in your phone settings. On the web, reminders appear while Praani is open or installed. Otherwise they wait for you on Home.',
  },
  {
    q: 'Can I use Praani without signal?',
    a: 'Yes. Save the resets you like for offline in You, Offline, and they play without a connection.',
  },
]

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const a = useEntrance(i)
  return <Animated.View style={a}>{children}</Animated.View>
}

function open(url: string) {
  void Linking.openURL(url).catch(() => undefined)
}

export default function SupportScreen(): React.ReactElement {
  const navigation = useNavigation()
  const dispatch = useAppDispatch()
  const [openQ, setOpenQ] = React.useState<number | null>(null)
  const [done, setDone] = React.useState<string | null>(null)
  const signedIn = useAppSelector((st) => Boolean(st.billing?.isPhoneVerified))
  const [deleting, setDeleting] = React.useState(false)
  const nav = (n: string) => (navigation as never as { navigate: (n: string) => void }).navigate(n)

  const clearLocal = async () => {
    await deleteLocalPracticeData(dispatch as never)
    setDone('Done. What Praani saved on this phone has been cleared. Your account and membership are untouched.')
  }
  const askClear = () => {
    const msg =
      'This clears your practice history, check-ins, reminders and saved choices on this phone. Your account and membership stay.'
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (typeof window !== 'undefined' && window.confirm(msg)) {
        void clearLocal()
      }
      return
    }
    Alert.alert('Clear data on this phone?', msg, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => void clearLocal() },
    ])
  }

  const deleteAccount = async () => {
    if (deleting) return
    const supabase = getSupabase()
    if (!supabase) {
      open(buildDeleteRequestMailto())
      return
    }
    setDeleting(true)
    const res = await requestAccountDeletion(supabase)
    setDeleting(false)
    if (!res.ok) {
      setDone(res.message)
      return
    }
    await deleteLocalPracticeData(dispatch as never)
    await logoutToWelcome(dispatch as never)
  }
  const askDeleteAccount = () => {
    const msg =
      'This permanently deletes your Praani account, your practice history and your saved choices. Payment records are kept where the law requires. This cannot be undone.'
    if (Platform.OS === 'web') {
      // eslint-disable-next-line no-alert
      if (typeof window !== 'undefined' && window.confirm(msg)) {
        void deleteAccount()
      }
      return
    }
    Alert.alert('Delete your account?', msg, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void deleteAccount() },
    ])
  }
  const serverDelete = DELETE_ACCOUNT_FN && signedIn

  return (
    <View style={{ flex: 1 }} testID="support-screen">
      <Screen>
        <BackLink label="You" onPress={() => goBackOrHome(navigation as never)} />
        <Rise i={0}>
          <Text variant="title" style={{ marginTop: 16 }}>
            Help and support
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
            Answers first. If they do not help, write to us and a person replies.
          </Text>
        </Rise>

        <Rise i={1}>
          <Card style={s.card} testID="support-contact">
            <Text variant="eyebrow" tone="secondary">
              Write to us
            </Text>
            <Text variant="heading" style={{ marginTop: 8 }}>
              {AppConfig.supportEmail}
            </Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 6 }}>
              Include your mobile number if it is about your membership.
            </Text>
            <Button
              label="Email support"
              kind="secondary"
              onPress={() => open(buildSupportMailto())}
              style={{ marginTop: 16 }}
              testID="support-email"
            />
          </Card>
        </Rise>

        <Rise i={2}>
          <Text variant="heading" style={{ marginTop: 32 }}>
            Common questions
          </Text>
          {FAQ.map((f, i) => {
            const isOpen = openQ === i
            return (
              <PressScale
                key={f.q}
                onPress={() => setOpenQ(isOpen ? null : i)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                accessibilityLabel={f.q}
                testID={`faq-${i}`}
              >
                <Card style={s.faq}>
                  <Text variant="body">{f.q}</Text>
                  {isOpen ? (
                    <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
                      {f.a}
                    </Text>
                  ) : null}
                </Card>
              </PressScale>
            )
          })}
        </Rise>

        <Rise i={3}>
          <Text variant="heading" style={{ marginTop: 32 }}>
            Your data
          </Text>
          <Card style={s.card} testID="support-data">
            <Text variant="body" tone="secondary">
              Clear everything Praani saved on this phone, or ask us to delete your account and the
              data stored with it.
            </Text>
            <Button
              label="Clear data on this phone"
              kind="secondary"
              onPress={askClear}
              style={{ marginTop: 16 }}
              testID="support-clear-local"
            />
            <Button
              label={serverDelete ? (deleting ? 'Deleting…' : 'Delete my account') : 'Ask us to delete my account'}
              kind="quiet"
              onPress={serverDelete ? askDeleteAccount : () => open(buildDeleteRequestMailto())}
              style={{ marginTop: 8 }}
              testID="support-delete-account"
            />
            {done ? (
              <Text variant="caption" tone="accent" style={{ marginTop: 12 }} testID="support-done">
                {done}
              </Text>
            ) : null}
          </Card>
        </Rise>

        <Rise i={4}>
          <Button
            label="What stays on this phone"
            kind="quiet"
            onPress={() => nav('PrivacyPromise')}
            style={{ marginTop: 24 }}
          />
          <Button label="Get real help" kind="quiet" onPress={() => nav('GetHelp')} />
          <Text variant="caption" tone="secondary" style={{ marginTop: 16 }}>
            If you are in distress or danger, do not wait for an email. Open Get real help for free
            helplines.
          </Text>
        </Rise>
      </Screen>
    </View>
  )
}

const s = StyleSheet.create({
  card: { marginTop: 16 },
  faq: { marginTop: 12, padding: 16 },
})
