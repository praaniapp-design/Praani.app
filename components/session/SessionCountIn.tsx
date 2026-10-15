import React from 'react'
import { StyleSheet, View } from 'react-native'
import { Atmosphere, Text } from '../ds'

type Props = { count: number | string; eyebrow?: string; sub?: string }

/** Pre-start count-in: one large Fraunces numeral on the evergreen night. */
export function SessionCountIn({ count, eyebrow, sub }: Props): React.ReactElement {
  return (
    <View style={s.page} accessibilityLabel={`${count}`}>
      <Atmosphere />
      {eyebrow ? (
        <Text variant="eyebrow" tone="secondary">
          {eyebrow.toUpperCase()}
        </Text>
      ) : null}
      <Text variant="price" style={s.count}>
        {count}
      </Text>
      {sub ? (
        <Text variant="body" tone="secondary" style={s.sub}>
          {sub}
        </Text>
      ) : null}
    </View>
  )
}

const s = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: 96, lineHeight: 104, marginTop: 8 },
  sub: { marginTop: 14, textAlign: 'center', paddingHorizontal: 32 },
})
