/** Shared building blocks for the next-phase screens. Evergreen Night tokens only. */
import { useNavigation } from '@react-navigation/native'
import React from 'react'
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'
import { BackLink } from '../../../components/common/BackLink'
import { PressScale, Screen, Text, useEntrance } from '../../../components/ds'
import { usePalette } from '../../../components/ds/tone'
import Theme from '../../../constants/theme'
import { goBackOrHome } from '../../../utils/navigateToMain'
import { HealthNote } from './Safety'

const C = Theme.color

export function Rise({
  i,
  children,
  style,
}: {
  i: number
  children: React.ReactNode
  style?: StyleProp<ViewStyle>
}) {
  const a = useEntrance(i)
  return <Animated.View style={[a, style]}>{children}</Animated.View>
}

export function NextShell({
  eyebrow,
  title,
  sub,
  back = 'Home',
  testID,
  note = true,
  children,
}: {
  note?: boolean
  eyebrow?: string
  title: string
  sub?: string
  back?: string
  testID?: string
  children: React.ReactNode
}) {
  const navigation = useNavigation()
  return (
    <View style={{ flex: 1 }} testID={testID}>
      <Screen bottomInset={56}>
        <View style={s.col}>
          <BackLink label={back} onPress={() => goBackOrHome(navigation as never)} />
          <Rise i={0} style={{ marginTop: 12 }}>
            {eyebrow ? (
              <Text variant="eyebrow" tone="accent">
                {eyebrow}
              </Text>
            ) : null}
            <Text variant="title" style={{ marginTop: eyebrow ? 8 : 0 }}>
              {title}
            </Text>
            {sub ? (
              <Text variant="body" tone="secondary" style={{ marginTop: 8 }}>
                {sub}
              </Text>
            ) : null}
          </Rise>
          {children}
          {note ? <HealthNote /> : null}
        </View>
      </Screen>
    </View>
  )
}

export function Tile({
  title,
  sub,
  onPress,
  selected,
  testID,
  style,
}: {
  title: string
  sub?: string
  onPress: () => void
  selected?: boolean
  testID?: string
  style?: ViewStyle
}) {
  return (
    <View style={style}>
      <PressScale
        onPress={onPress}
        accessibilityLabel={sub ? `${title}. ${sub}` : title}
        testID={testID}
        style={[s.tile, selected && s.tileOn]}
      >
        <Text variant="heading" style={{ fontSize: 19 }}>
          {title}
        </Text>
        {sub ? (
          <Text variant="caption" tone="secondary" style={{ marginTop: 4 }}>
            {sub}
          </Text>
        ) : null}
      </PressScale>
    </View>
  )
}

export function Pill({
  label,
  on,
  onPress,
  testID,
}: {
  label: string
  on?: boolean
  onPress: () => void
  testID?: string
}) {
  const C = usePalette()
  return (
    <PressScale
      onPress={onPress}
      accessibilityLabel={label}
      testID={testID}
      style={[
        s.pill,
        { borderColor: C.border },
        on && { backgroundColor: C.accent, borderColor: C.accent },
      ]}
    >
      <Text
        variant="caption"
        style={{ color: on ? C.onAccent : C.textPrimary, fontFamily: Theme.fonts.textMedium }}
      >
        {label}
      </Text>
    </PressScale>
  )
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={s.stat}>
      <Text variant="price" style={{ fontSize: 34, lineHeight: 40 }}>
        {value}
      </Text>
      <Text variant="caption" tone="secondary">
        {label}
      </Text>
    </View>
  )
}

export const ui = StyleSheet.create({
  section: { marginTop: 28 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  half: { width: '48.2%' },
  input: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.bgAlt,
    color: C.textPrimary,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: Theme.fonts.text,
    fontSize: 16,
  },
})

const s = StyleSheet.create({
  col: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  tile: {
    minHeight: 92,
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: C.hairline,
    backgroundColor: C.surface,
    justifyContent: 'flex-end',
  },
  tileOn: { borderColor: C.accent, backgroundColor: C.elevated },
  pill: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.border,
    justifyContent: 'center',
  },
  stat: {
    width: '48.2%',
    padding: 18,
    borderRadius: 22,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.hairline,
  },
})
