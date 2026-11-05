/** Trust centre (DPDP-style notice, consent, security, no-employer promise). Trust pack: plain-words privacy, the payment facts (receipt up front) and the brand promise. No person or name is shown. */
import { useNavigation } from '@react-navigation/native'
import React, { useState } from 'react'
import { StyleSheet, Switch, View } from 'react-native'
import { Button, PressScale, Text } from '../../../components/ds'
import { loadConsents, setConsent, type Consents } from '../../../services/privacy/consent'
import { CONSENTS, NOTICE, NO_EMPLOYER_PROMISE } from '../content/privacy'
import Theme from '../../../constants/theme'
import { HeroArt, Panel } from '../components/kit'
import { NextShell, Rise, ui } from '../components/ui'
import { PAY_FACTS, PROMISE, TRUST_POINTS } from '../content/trust'

const C = Theme.color

export default function TrustScreen(): React.ReactElement {
  const navigation = useNavigation() as unknown as { navigate: (r: string, p?: object) => void }
  const [consents, setConsents] = useState<Consents>(() => loadConsents())
  const [openNotice, setOpenNotice] = useState<number | null>(null)
  return (
    <NextShell title="" back="Back" note={false} testID="trust-screen">
      <Rise i={1} style={{ marginTop: 4 }}>
        <HeroArt
          art="shield"
          kicker="Trust centre"
          title="Your practice stays with you."
          sub="What Praani keeps, where it lives, your choices, and how you delete it."
        />
      </Rise>
      <Rise i={1} style={ui.section}>
        <Panel tone="accent" testID="no-employer-promise">
          <Text variant="eyebrow" tone="accent">
            Our promise
          </Text>
          <Text variant="heading" style={{ marginTop: 10, fontSize: 21, lineHeight: 27 }}>
            {NO_EMPLOYER_PROMISE.title}
          </Text>
          <Text variant="caption" tone="secondary" style={{ marginTop: 8 }}>
            {NO_EMPLOYER_PROMISE.body}
          </Text>
        </Panel>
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
          Privacy notice
        </Text>
        <Panel style={{ marginTop: 12, paddingVertical: 4 }} testID="privacy-notice">
          {NOTICE.map((n, i) => {
            const open = openNotice === i
            return (
              <View key={n.h} style={i > 0 ? s.sep : undefined}>
                <PressScale
                  onPress={() => setOpenNotice(open ? null : i)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: open }}
                  accessibilityLabel={n.h}
                  testID={`notice-${i}`}
                  style={s.noticeRow}
                >
                  <Text variant="body" style={{ flex: 1, fontFamily: Theme.fonts.textSemiBold }}>
                    {n.h}
                  </Text>
                  <Text variant="heading" tone="accent">
                    {open ? '−' : '+'}
                  </Text>
                </PressScale>
                {open ? (
                  <Text variant="caption" tone="secondary" style={{ paddingBottom: 14 }}>
                    {n.b}
                  </Text>
                ) : null}
              </View>
            )
          })}
        </Panel>
      </Rise>
      <Rise i={3} style={ui.section}>
        <Text variant="eyebrow" tone="secondary">
          Your consent
        </Text>
        <Text variant="caption" tone="secondary" style={{ marginTop: 6 }}>
          Change any choice at any time. Turning one off stops it from now on.
        </Text>
        <View style={{ marginTop: 12, gap: 10 }}>
          {CONSENTS.map((c) => {
            const on = c.required ? true : consents[c.id as 'sync' | 'reminders' | 'errors']
            return (
              <View key={c.id} style={s.fact} testID={`consent-${c.id}`}>
                <View style={{ flex: 1 }}>
                  <Text variant="body" style={{ fontFamily: Theme.fonts.textSemiBold }}>
                    {c.title}
                    {c.required ? '  · needed' : ''}
                  </Text>
                  <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
                    {c.body}
                  </Text>
                </View>
                <Switch
                  value={on}
                  disabled={!!c.required}
                  onValueChange={(v) =>
                    setConsents(setConsent(c.id as 'sync' | 'reminders' | 'errors', v))
                  }
                  trackColor={{ true: C.accentDeep, false: C.chip }}
                  thumbColor={on ? C.accent : C.textMuted}
                  accessibilityLabel={c.title}
                />
              </View>
            )
          })}
        </View>
        {consents.at ? (
          <Text variant="caption" tone="secondary" style={{ marginTop: 8 }}>
            Last changed{' '}
            {new Date(consents.at).toLocaleString('en-IN', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </Text>
        ) : null}
      </Rise>
      <Rise i={3} style={ui.section}>
        <PressScale
          onPress={() => navigation.navigate('Security')}
          accessibilityLabel="How we keep it secure"
          testID="open-security"
          style={[s.fact, { alignItems: 'center' }]}
        >
          <View style={{ flex: 1 }}>
            <Text variant="heading" style={{ fontSize: 18 }}>
              How we keep it secure
            </Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              Encryption, database rules, payments and sign-in.
            </Text>
          </View>
          <Text variant="heading" tone="accent">
            →
          </Text>
        </PressScale>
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
        <Panel tone="warm" testID="trust-promise">
          <Text variant="eyebrow" tone="warm">
            {PROMISE.kicker}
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
            “{PROMISE.body}”
          </Text>
          <View style={s.sign}>
            <View style={s.dot} />
            <View>
              <Text variant="body" style={{ fontFamily: Theme.fonts.textSemiBold }}>
                {PROMISE.sign}
              </Text>
              <Text variant="caption" tone="secondary">
                Questions? support@praani.app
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
          label="Download or delete my data"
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
  noticeRow: { flexDirection: 'row', alignItems: 'center', minHeight: 52, gap: 12 },
  sign: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.warm },
})
