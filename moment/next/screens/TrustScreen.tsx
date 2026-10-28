/** Trust pack: plain-words privacy, the payment facts (receipt up front) and a note from the founder. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { Button, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { HeroArt, Panel } from '../components/kit'
import { NextShell, Rise, ui } from '../components/ui'
import { FOUNDER_NOTE, PAY_FACTS, TRUST_POINTS } from '../content/trust'

const C = Theme.color

export default function TrustScreen(): React.ReactElement {
  const navigation = useNavigation() as unknown as { navigate: (r: string, p?: object) => void }
  return (
    <NextShell title="" back="Back" testID="trust-screen">
      <Rise i={1} style={{ marginTop: 4 }}>
        <HeroArt
          art="shield"
          kicker="In plain words"
          title="Nobody at work sees this."
          sub="What Praani keeps, where it lives, and how you delete it."
        />
      </Rise>
      <Rise i={2} style={ui.section}>
        <Panel>
          {TRUST_POINTS.map((p, i) => (
            <View key={p.title} style={[s.point, i > 0 && s.sep]}>
              <View style={s.num}>
                <Text
                  variant="caption"
                  tone="accent"
                  style={{ fontFamily: Theme.fonts.textSemiBold }}
                >
                  {i + 1}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text variant="heading" style={{ fontSize: 17, lineHeight: 22 }}>
                  {p.title}
                </Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 6 }}>
                  {p.body}
                </Text>
              </View>
            </View>
          ))}
        </Panel>
      </Rise>
      <Rise i={3} style={ui.section}>
        <Text variant="eyebrow" tone="secondary">
          When you pay
        </Text>
        <View style={{ marginTop: 12, gap: 10 }}>
          {PAY_FACTS.map((f) => (
            <View key={f.title} style={s.fact}>
              <View style={s.tick} />
              <View style={{ flex: 1 }}>
                <Text variant="body" style={{ fontFamily: Theme.fonts.textSemiBold }}>
                  {f.title}
                </Text>
                <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                  {f.body}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </Rise>
      <Rise i={4} style={ui.section}>
        <Panel tone="warm" testID="trust-founder">
          <Text variant="eyebrow" tone="warm">
            Who is behind Praani
          </Text>
          <Text
            variant="body"
            italic
            style={{
              marginTop: 12,
              fontFamily: Theme.fonts.displayItalic,
              fontSize: 18,
              lineHeight: 27,
            }}
          >
            “{FOUNDER_NOTE.body}”
          </Text>
          <View style={s.sign}>
            <View style={s.avatar}>
              <Text variant="heading" style={{ color: C.onAccent, fontSize: 17 }}>
                {FOUNDER_NOTE.name
                  .split(' ')
                  .map((w) => w[0])
                  .join('')}
              </Text>
            </View>
            <View>
              <Text variant="body" style={{ fontFamily: Theme.fonts.textSemiBold }}>
                {FOUNDER_NOTE.name}
              </Text>
              <Text variant="caption" tone="secondary">
                {FOUNDER_NOTE.role} · support@praani.app
              </Text>
            </View>
          </View>
        </Panel>
      </Rise>
      <Rise i={5} style={[ui.section, { gap: 10 }]}>
        <Button
          label="Read the full privacy details"
          kind="secondary"
          onPress={() => navigation.navigate('PrivacyPromise')}
        />
        <Button
          label="Manage or delete my data"
          kind="quiet"
          onPress={() =>
            navigation.navigate('Main', {
              screen: 'Profile',
              params: { screen: 'ManageDataScreen' },
            })
          }
        />
      </Rise>
    </NextShell>
  )
}

const s = StyleSheet.create({
  point: { flexDirection: 'row', gap: 14, paddingVertical: 14 },
  sep: { borderTopWidth: 1, borderTopColor: C.hairline },
  num: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: C.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  fact: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: 18,
    backgroundColor: C.bgAlt,
    borderWidth: 1,
    borderColor: C.hairline,
  },
  tick: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.accent, marginTop: 8 },
  sign: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: C.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
