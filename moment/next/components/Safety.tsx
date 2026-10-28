/** Safety net: the health note shown under every tool, and the one-tap Tele-MANAS 14416 card. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Linking, StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Button, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { Panel } from './kit'

const C = Theme.color

export const HEALTH_NOTE =
  'Praani supports everyday wellbeing. It is not medical care and does not diagnose or treat. If you are in crisis, call Tele-MANAS 14416 (free, 24 hours) or 112.'

export function HealthNote({ style }: { style?: object }) {
  return (
    <View style={[s.note, style]} accessibilityRole="text" testID="health-note">
      <Svg width={14} height={14} viewBox="0 0 24 24" style={{ marginTop: 3 }}>
        <Path
          d="M12 3l7 3v5.5c0 4.6-3 8.2-7 9.5-4-1.3-7-4.9-7-9.5V6z"
          stroke={C.textSecondary}
          strokeWidth={1.6}
          fill="none"
        />
      </Svg>
      <Text variant="caption" tone="secondary" style={{ flex: 1, fontSize: 12.5, lineHeight: 18 }}>
        {HEALTH_NOTE}
      </Text>
    </View>
  )
}

export const callTeleManas = () => Linking.openURL('tel:14416').catch(() => undefined)

export function TeleManasCard({
  lead = 'You do not have to carry this alone.',
  testID = 'telemanas-card',
}: {
  lead?: string
  testID?: string
}) {
  const navigation = useNavigation() as unknown as { navigate: (r: string) => void }
  return (
    <Panel tone="warm" testID={testID}>
      <Text variant="eyebrow" tone="warm">
        Talk to a trained counsellor
      </Text>
      <Text variant="heading" style={{ marginTop: 10, fontSize: 20, lineHeight: 26 }}>
        {lead}
      </Text>
      <Text variant="caption" tone="secondary" style={{ marginTop: 8 }}>
        Tele-MANAS is the Government of India mental health line. Free, every day, 24 hours, in 20
        languages. Nobody at work is told.
      </Text>
      <View style={{ marginTop: 16, gap: 10 }}>
        <Button
          label="Call Tele-MANAS 14416"
          onPress={callTeleManas}
          accessibilityLabel="Call Tele-MANAS on 1 4 4 1 6"
          testID="call-telemanas"
        />
        <Button
          label="More helplines"
          kind="quiet"
          onPress={() => navigation.navigate('GetHelp')}
        />
      </View>
    </Panel>
  )
}

const s = StyleSheet.create({
  note: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 36,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: C.hairline,
  },
})
