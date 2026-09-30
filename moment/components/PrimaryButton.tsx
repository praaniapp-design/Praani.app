import React, { createElement } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { Palette } from '../theme/tokens';
import { webStyle } from '../utils/webStyle';

type Props = {
  label: string;
  onPress: () => void;
  palette: Palette;
  disabled?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
};

export function PrimaryButton({ label, onPress, palette, disabled, style, accessibilityLabel }: Props) {
  const cssVars = webStyle({
    '--btn1': palette.btn1,
    '--btn2': palette.btn2,
    '--btnInk': palette.btnInk,
    '--glow': palette.glow,
    '--deep': palette.deep,
    width: '100%',
    position: 'relative',
  });

  if (Platform.OS === 'web') {
    return createElement(
      'div',
      { style: { ...(cssVars as object), ...(style as object) } },
      createElement(
        'button',
        {
          type: 'button',
          className: 'praani-btn',
          disabled: !!disabled,
          'aria-label': accessibilityLabel ?? label,
          onClick: disabled ? undefined : onPress,
          style: disabled ? { opacity: 0.55 } : undefined,
        },
        label
      )
    );
  }

  return (
    <View style={[styles.wrap, style]}>
      <View pointerEvents="none" style={[styles.glow, { backgroundColor: palette.glow }]} />
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        style={({ pressed }) => [
          styles.btn,
          {
            backgroundColor: palette.btn2,
            borderColor: palette.btn1,
            opacity: disabled ? 0.55 : 1,
            transform: [{ scale: pressed && !disabled ? 0.975 : 1 }],
            shadowColor: palette.deep,
          },
        ]}
      >
        <View style={[styles.highlight, { backgroundColor: palette.btn1 }]} />
        <Text style={[styles.label, { color: palette.btnInk }]}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', position: 'relative' },
  glow: {
    position: 'absolute',
    left: -4,
    right: -4,
    top: -14,
    bottom: -14,
    borderRadius: 999,
    opacity: 0.55,
  },
  btn: {
    height: 58,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 4,
  },
  highlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: '52%',
    opacity: 0.55,
  },
  label: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 16.5,
    letterSpacing: -0.16,
    zIndex: 1,
  },
});
