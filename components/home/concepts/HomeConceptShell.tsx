import React from 'react'
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import type { ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { tabBarFloatingBottomInset } from '../../../constants/TabTheme'

type Props = {
  children: ReactNode
  backgroundColor?: string
  header?: ReactNode
  footer?: ReactNode
  contentStyle?: ViewStyle
}

export function HomeConceptShell({
  children,
  backgroundColor = '#FDFAF6',
  header,
  footer,
  contentStyle,
}: Props): React.ReactElement {
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.root, { backgroundColor }]}>
      {header}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: footer
              ? tabBarFloatingBottomInset(insets, 64)
              : tabBarFloatingBottomInset(insets),
          },
          contentStyle,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 8 }]}>{footer}</View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
})
