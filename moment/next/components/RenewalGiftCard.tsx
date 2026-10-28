/** Renewal thank-you: choose a gift, shown without any price. Behind EXPO_PUBLIC_RENEWAL_GIFT until sourcing is confirmed. */
import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { Card, PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'
import { RENEWAL_GIFTS } from '../content/gifts'
import { loadGift, saveGift } from '../state/nextStore'

const C = Theme.color
export const renewalGiftEnabled = () =>
  String(process.env.EXPO_PUBLIC_RENEWAL_GIFT ?? '').trim() === 'true'

export function RenewalGiftCard({ force }: { force?: boolean }) {
  const [pick, setPick] = useState<string | undefined>()
  useEffect(() => void loadGift().then(setPick), [])
  if (!force && !renewalGiftEnabled()) return null
  return (
    <Card style={{ padding: 20 }} testID="renewal-gift">
      <Text variant="eyebrow" tone="warm">
        A thank-you for year two
      </Text>
      <Text variant="heading" style={{ marginTop: 8 }}>
        Choose your renewal gift
      </Text>
      <View style={{ marginTop: 14, gap: 10 }}>
        {RENEWAL_GIFTS.map((g) => (
          <PressScale
            key={g.id}
            onPress={() => {
              setPick(g.id)
              void saveGift(g.id)
            }}
            accessibilityLabel={`${g.title}. ${g.line}`}
            style={{
              padding: 14,
              borderRadius: 18,
              borderWidth: 1,
              borderColor: pick === g.id ? C.warm : C.hairline,
              backgroundColor: C.bgAlt,
            }}
          >
            <Text variant="body" style={{ fontFamily: Theme.fonts.textSemiBold }}>
              {g.title}
              {pick === g.id ? '  ✓' : ''}
            </Text>
            <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
              {g.line}
            </Text>
          </PressScale>
        ))}
      </View>
    </Card>
  )
}
