import { createElement, type CSSProperties, type ReactNode } from 'react'
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native'

type Props = {
  className?: string
  style?:
    | StyleProp<ViewStyle>
    | CSSProperties
    | Array<ViewStyle | CSSProperties | undefined | false | null>
  children?: ReactNode
}

/** Real DOM div on web (className works); RN View on native. */
export function WebDiv({ className, style, children }: Props) {
  if (Platform.OS === 'web') {
    // Flatten RN StyleSheet refs / arrays into a plain CSS object for DOM
    const flat = StyleSheet.flatten(style as StyleProp<ViewStyle>) as CSSProperties | undefined
    return createElement('div', { className, style: flat ?? undefined }, children)
  }
  return <View style={style as StyleProp<ViewStyle>}>{children}</View>
}
