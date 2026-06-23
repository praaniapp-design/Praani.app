import React from 'react'
import { Platform, ScrollView, StyleSheet } from 'react-native'
import type { ScrollViewProps } from 'react-native'
import { CONTENT_MAX_WIDTH, webMaxWidth } from '../constants/responsive'

type Props = ScrollViewProps & {
  /** Caps + centers content on wide (PC/tablet) viewports. Pass `false` to opt out. */
  maxContentWidth?: number | false
}

/**
 * Vertical screen scroll container. On web, parent #root/body use overflow:hidden,
 * so ScrollView must fill the viewport (flex:1) and scroll internally.
 */
export const ScreenScrollView = React.forwardRef<ScrollView, Props>(function ScreenScrollView(
  {
    style,
    contentContainerStyle,
    showsVerticalScrollIndicator = false,
    maxContentWidth = CONTENT_MAX_WIDTH,
    ...props
  },
  ref
) {
  return (
    <ScrollView
      ref={ref}
      style={[styles.scroll, style]}
      contentContainerStyle={[
        styles.content,
        maxContentWidth ? webMaxWidth(maxContentWidth) : null,
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      {...props}
    />
  )
})

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    ...(Platform.OS === 'web'
      ? ({
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
        } as const)
      : null),
  },
  content: {
    paddingBottom: 48,
  },
})
