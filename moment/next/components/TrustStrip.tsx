/** Compact trust strip for the membership/paywall screen. Opens the full Trust page. No payment logic. */
import React from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { PressScale, Text } from '../../../components/ds'
import Theme from '../../../constants/theme'

const C = Theme.color

export function TrustStrip({ onOpen }: { onOpen: () => void }) {
  return (
    <PressScale
      onPress={onOpen}
      accessibilityLabel="Your office never sees your data. How Praani protects you."
      testID="paywall-trust"
      style={s.wrap}
    >
      <Svg width={22} height={22} viewBox="0 0 24 24">
        <Path
          d="M12 3l7 3v5.5c0 4.6-3 8.2-7 9.5-4-1.3-7-4.9-7-9.5V6zM9 12l2.2 2.2L15.5 10"
          stroke={C.accent}
          strokeWidth={1.7}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <View style={{ flex: 1 }}>
        <Text
          variant="caption"
          style={{ color: C.textPrimary, fontFamily: Theme.fonts.textSemiBold }}
        >
          Your office never sees your data
        </Text>
        <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
          One-time payment · no auto-renew · PDF receipt in You
        </Text>
      </View>
      <Text variant="caption" tone="accent">
        How
      </Text>
    </PressScale>
  )
}

const s = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: C.accentSoft,
    borderWidth: 1,
    borderColor: 'rgba(143,209,168,0.22)',
    marginBottom: 12,
  },
})
