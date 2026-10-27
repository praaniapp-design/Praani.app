/** You → Get real help. Plain, calm, no clinical claims; Praani points to people who can help. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Animated, Linking, Platform, StyleSheet, View } from 'react-native'
import { BackLink } from '../components/common/BackLink'
import { Button, Card, Screen, Text, useEntrance } from '../components/ds'
import { EMERGENCY, HELPLINES, HELP_VERIFIED } from '../moment/content/helplines'
import Theme from '../constants/theme'
import { goBackOrHome } from '../utils/navigateToMain'

function Rise({ i, children }: { i: number; children: React.ReactNode }) {
  const a = useEntrance(i)
  return <Animated.View style={a}>{children}</Animated.View>
}

function dial(n: string) {
  void Linking.openURL(`tel:${n}`).catch(() => undefined)
}

export default function GetHelpScreen(): React.ReactElement {
  const navigation = useNavigation()
  return (
    <View style={{ flex: 1 }} testID="help-screen">
      <Screen>
        <BackLink label="You" onPress={() => goBackOrHome(navigation as never)} />
        <Rise i={0}>
          <Text variant="title" style={{ marginTop: 16 }}>
            Get real help
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 12 }}>
            Praani is a one-minute reset for a hard moment. It is not therapy, and it cannot help in
            a crisis. If you want to talk to someone, these services are free to call.
          </Text>
        </Rise>
        <Rise i={1}>
          <Card style={s.emergency}>
            <Text variant="eyebrow" tone="warm">
              In immediate danger
            </Text>
            <Text variant="body" style={{ marginTop: 8 }}>
              {EMERGENCY.line}
            </Text>
            <Button
              label={`Call ${EMERGENCY.display}`}
              kind="secondary"
              onPress={() => dial(EMERGENCY.dial)}
              style={{ marginTop: 16 }}
              testID="help-call-112"
            />
          </Card>
        </Rise>
        {HELPLINES.map((h, i) => (
          <Rise key={h.id} i={2 + i}>
            <Card style={s.card} testID={`help-${h.id}`}>
              <Text variant="heading">{h.name}</Text>
              <Text variant="body" tone="secondary" style={{ marginTop: 6 }}>
                {h.line}
              </Text>
              <Text variant="caption" tone="secondary" style={{ marginTop: 8 }}>
                {h.when}
              </Text>
              <Button
                label={`Call ${h.display}`}
                kind="secondary"
                onPress={() => dial(h.dial)}
                style={{ marginTop: 16 }}
                accessibilityLabel={`Call ${h.name} on ${h.display}`}
              />
            </Card>
          </Rise>
        ))}
        <Rise i={7}>
          <Text variant="heading" style={{ marginTop: 32 }}>
            You do not have to be in crisis
          </Text>
          <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
            If you have felt low, anxious or on edge for a couple of weeks, or it is getting in the
            way of sleep, work or home, it is worth talking to a doctor or counsellor. A friend or
            family member you trust is a good first step too.
          </Text>
          <Text variant="caption" tone="secondary" style={{ marginTop: 20 }}>
            {HELP_VERIFIED}
            {Platform.OS === 'web' ? ' Calling needs a phone.' : ''}
          </Text>
        </Rise>
      </Screen>
    </View>
  )
}

const s = StyleSheet.create({
  emergency: { marginTop: 24, borderColor: Theme.color.warm },
  card: { marginTop: 16 },
})
