/** You → Help and support. Real contact path, plain-language FAQ, delete-my-data, helplines. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Animated, Linking, StyleSheet, View } from 'react-native'
import { BackLink } from '../components/common/BackLink'
import { Button, Card, PressScale, Screen, Text, useEntrance } from '../components/ds'
import { AppConfig } from '../constants/AppConfig'
import { buildSupportMailto } from '../services/support/supportRequests'
import { goBackOrHome } from '../utils/navigateToMain'

export const FAQ: readonly { q: string; a: string }[] = [
  {
    q: 'What is Praani?',
    a: 'A short spoken reset for a hard moment at work, usually a minute or two. It is a companion for your workday. It is not therapy.',
  },
  {
    q: 'Is what I do in Praani private?',
    a: 'Yes. What you play and tell the app stays with you. We do not sell your data or show third-party ads.',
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
    a: 'Open Praani again and wait a few seconds. If it is still missing, email us with your account email and payment reference and we will fix it.',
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
  const [openQ, setOpenQ] = React.useState<number | null>(null)
  const nav = (n: string) => (navigation as never as { navigate: (n: string) => void }).navigate(n)

  return (
    <View style={{ flex: 1 }} testID="support-screen">
      <Screen>
        <BackLink label="Back" onPress={() => goBackOrHome(navigation as never)} />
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
              Include your account email if it is about your membership.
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
                aria-expanded={isOpen}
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
          <Button
            label="Get real help"
            kind="quiet"
            onPress={() => nav('GetHelp')}
            style={{ marginTop: 24 }}
          />
          <Text variant="caption" tone="secondary" style={{ marginTop: 12 }}>
            If you are in distress or danger, open Get real help for free 24×7 helplines.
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
