/** Security page: how Praani protects data, in plain words. Only facts the system does today. */
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { SECURITY } from '../content/privacy'
import { HeroArt, Panel } from '../components/kit'
import { NextShell, Rise, ui } from '../components/ui'

const C = Theme.color

export default function SecurityScreen(): React.ReactElement {
  return (
    <NextShell title="" back="Trust centre" note={false} testID="security-screen">
      <Rise i={1} style={{ marginTop: 4 }}>
        <HeroArt
          art="shield"
          kicker="Security"
          title="Locked down, by design."
          sub="How your account and payments are protected, without the jargon."
        />
      </Rise>
      <Rise i={2} style={ui.section}>
        <Panel>
          {SECURITY.map((x, i) => (
            <View key={x.title} style={[s.row, i > 0 && s.sep]}>
              <Svg width={20} height={20} viewBox="0 0 24 24" style={{ marginTop: 2 }}>
                <Path
                  d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z"
                  stroke={C.accent}
                  strokeWidth={1.7}
                  fill="none"
                  strokeLinejoin="round"
                />
              </Svg>
              <View style={{ flex: 1 }}>
                <Text variant="heading" style={{ fontSize: 17, lineHeight: 22 }}>
                  {x.title}
                </Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
                  {x.body}
                </Text>
              </View>
            </View>
          ))}
        </Panel>
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, paddingVertical: 14 },
  sep: { borderTopWidth: 1, borderTopColor: C.hairline },
})
