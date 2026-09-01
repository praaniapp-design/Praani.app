import React from 'react'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { ViewStyle } from 'react-native'
import Animated, { useAnimatedScrollHandler } from 'react-native-reanimated'
import type { SharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CONTENT_MAX_WIDTH, webMaxWidth } from '../../../constants/responsive'
import { tabBarFloatingBottomInset } from '../../../constants/TabTheme'

type Props = {
  children: ReactNode
  backgroundColor?: string
  header?: ReactNode
  footer?: ReactNode
  contentStyle?: ViewStyle
  /** Pass a SharedValue to receive live scroll offset (for parallax, etc.) */
  scrollY?: SharedValue<number>
}

export function HomeConceptShell({
  children,
  backgroundColor = '#FDFAF6',
  header,
  footer,
  contentStyle,
  scrollY,
}: Props): React.ReactElement {
  const insets = useSafeAreaInsets()

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      'worklet'
      if (scrollY !== undefined) {
        scrollY.value = event.contentOffset.y
      }
    },
  })

  return (
    <View style={[styles.root, { backgroundColor }]}>
      {header}
      <Animated.ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          webMaxWidth(CONTENT_MAX_WIDTH),
          {
            paddingBottom: footer
              ? tabBarFloatingBottomInset(insets, 80)
              : tabBarFloatingBottomInset(insets, 8),
          },
          contentStyle,
        ]}
        showsVerticalScrollIndicator={false}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {children}
      </Animated.ScrollView>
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
