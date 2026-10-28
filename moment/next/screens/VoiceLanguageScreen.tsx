/** Voice language — English live; Hindi and Tamil scaffolded (chosen now, used as soon as clips land; English until then). */
import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Card, Text } from '../../../components/ds'
import { VOICE_LANGS, type VoiceLang } from '../content/languages'
import { NextShell, Rise, ui } from '../components/ui'
import { loadLang, saveLang } from '../state/nextStore'

export default function VoiceLanguageScreen(): React.ReactElement {
  const [lang, setLang] = useState<VoiceLang>('en')
  useEffect(() => void loadLang().then(setLang), [])
  return (
    <NextShell
      eyebrow="Voice language"
      title="Hear Praani in your language"
      back="You"
      testID="voice-lang-screen"
    >
      <Rise i={1} style={ui.section}>
        <View style={{ gap: 12 }}>
          {VOICE_LANGS.map((l) => (
            <Card
              key={l.id}
              onPress={() => {
                setLang(l.id)
                void saveLang(l.id)
              }}
              accessibilityLabel={`${l.label}${l.ready ? '' : ', coming soon'}`}
              testID={`voice-lang-${l.id}`}
              style={{
                padding: 18,
                borderColor: lang === l.id ? 'rgba(143,209,168,0.5)' : undefined,
              }}
            >
              <Text
                variant="body"
                style={{
                  fontSize: 21,
                  lineHeight: 30,
                  fontFamily:
                    l.id === 'en'
                      ? undefined
                      : "'Noto Sans Tamil','Noto Sans Devanagari',sans-serif",
                }}
              >
                {l.native}
              </Text>
              <Text variant="caption" tone={l.ready ? 'accent' : 'warm'} style={{ marginTop: 4 }}>
                {l.ready ? 'Available' : 'Coming soon · you will hear English until it arrives'}
              </Text>
            </Card>
          ))}
        </View>
      </Rise>
    </NextShell>
  )
}
