import type { TextStyle, ViewStyle } from 'react-native';

/** Escape hatch for react-native-web CSS props TypeScript doesn't know about */
export type WebViewStyle = ViewStyle & Record<string, unknown>;
export type WebTextStyle = TextStyle & Record<string, unknown>;

export function webStyle<T extends object>(s: T): ViewStyle {
  return s as unknown as ViewStyle;
}

export function webTextStyle<T extends object>(s: T): TextStyle {
  return s as unknown as TextStyle;
}

export function webClass(name: string | undefined): { className?: string } {
  return name ? ({ className: name } as { className?: string }) : {};
}
