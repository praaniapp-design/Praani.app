import React from 'react'
import {
  Image,
  ScrollView,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import Theme from '../../constants/theme'
import { LockGlyph } from '../../moment/components/LockGlyph'
import { Card } from './Card'
import { PressScale } from './Pressable'
import { Text } from './Text'
import { usePalette } from './tone'

/** Page side padding of Screen, so rails can run edge to edge. */
const BLEED = 24

/** Photo on top, words below on the card. Text never sits on a photograph, so it always reads. */
export function PhotoTile({
  image,
  title,
  sub,
  meta,
  locked,
  onPress,
  accessibilityLabel,
  photoHeight = 132,
  containerStyle,
  testID,
}: {
  image: ImageSourcePropType
  title: string
  sub?: string
  /** Length or count, shown last. */
  meta?: string
  locked?: boolean
  onPress: () => void
  accessibilityLabel?: string
  photoHeight?: number
  containerStyle?: StyleProp<ViewStyle>
  testID?: string
}) {
  const C = usePalette()
  return (
    <View style={containerStyle}>
      <Card
        onPress={onPress}
        testID={testID}
        accessibilityLabel={
          accessibilityLabel ??
          [title, sub, meta, locked ? 'included with membership' : null].filter(Boolean).join('. ')
        }
        style={s.tile}
      >
        <Image
          source={image}
          style={{ width: '100%', height: photoHeight }}
          resizeMode="cover"
          accessible={false}
        />
        <View style={s.tileBody}>
          <Text variant="heading" style={s.tileTitle} numberOfLines={2}>
            {title}
          </Text>
          {sub ? (
            <Text variant="caption" tone="secondary" style={{ marginTop: 4 }} numberOfLines={3}>
              {sub}
            </Text>
          ) : null}
          {meta || locked ? (
            <View style={s.meta}>
              {locked ? <LockGlyph size={12} color={C.textSecondary} /> : null}
              <Text variant="caption" tone="accent" style={s.metaText}>
                {meta ?? 'Membership'}
              </Text>
            </View>
          ) : null}
        </View>
      </Card>
    </View>
  )
}

/** Small photo, title and one line in a list row. */
export function PhotoRow({
  image,
  title,
  sub,
  meta,
  locked,
  onPress,
  last,
  testID,
}: {
  image: ImageSourcePropType
  title: string
  sub?: string
  meta?: string
  locked?: boolean
  onPress: () => void
  last?: boolean
  testID?: string
}) {
  const C = usePalette()
  return (
    <PressScale
      onPress={onPress}
      testID={testID}
      accessibilityLabel={[title, sub, meta, locked ? 'included with membership' : null]
        .filter(Boolean)
        .join('. ')}
      style={[s.row, !last && { borderBottomWidth: 1, borderBottomColor: C.hairline }]}
    >
      <Image source={image} style={s.thumb} resizeMode="cover" accessible={false} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text variant="heading" style={s.rowTitle} numberOfLines={2}>
          {title}
        </Text>
        {sub ? (
          <Text variant="caption" tone="secondary" numberOfLines={2} style={{ marginTop: 2 }}>
            {sub}
          </Text>
        ) : null}
        {meta ? (
          <Text variant="caption" tone="accent" style={[s.metaText, { marginTop: 4 }]}>
            {meta}
          </Text>
        ) : null}
      </View>
      {locked ? (
        <LockGlyph size={14} color={C.textSecondary} />
      ) : (
        <Svg width={18} height={18} viewBox="0 0 24 24">
          <Path
            d="m9 5 7 7-7 7"
            stroke={C.textMuted}
            strokeWidth={1.8}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      )}
    </PressScale>
  )
}

/** Section title, one line under it, and an optional "See all". */
export function SectionHead({
  title,
  sub,
  action,
  onAction,
}: {
  title: string
  sub?: string
  action?: string
  onAction?: () => void
}) {
  return (
    <View style={s.head}>
      <View style={{ flex: 1 }}>
        <Text variant="heading" accessibilityRole="header" style={s.headTitle}>
          {title}
        </Text>
        {sub ? (
          <Text variant="caption" tone="secondary" style={{ marginTop: 2 }}>
            {sub}
          </Text>
        ) : null}
      </View>
      {action && onAction ? (
        <PressScale onPress={onAction} accessibilityLabel={`${action}: ${title}`} style={s.action}>
          <Text variant="caption" tone="accent" style={s.metaText}>
            {action}
          </Text>
        </PressScale>
      ) : null}
    </View>
  )
}

/** Horizontal row that runs to the screen edge. */
export function Rail({ children, gap = 12 }: { children: React.ReactNode; gap?: number }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginHorizontal: -BLEED }}
      contentContainerStyle={{ gap, paddingHorizontal: BLEED, paddingBottom: 8 }}
    >
      {children}
    </ScrollView>
  )
}

const s = StyleSheet.create({
  tile: { padding: 0, borderRadius: 20 },
  tileBody: { padding: 14 },
  tileTitle: { fontSize: 17, lineHeight: 22 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  metaText: { fontFamily: Theme.fonts.textSemiBold, fontSize: 13, lineHeight: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  thumb: { width: 76, height: 76, borderRadius: 16 },
  rowTitle: { fontSize: 17, lineHeight: 22 },
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginBottom: 14 },
  headTitle: { fontSize: 22, lineHeight: 28 },
  action: { justifyContent: 'center', paddingLeft: 12 },
})
