import React from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';
import type { Palette } from '../theme/tokens';

type Props = {
  palette: Palette;
  size?: number;
  style?: StyleProp<TextStyle>;
};

/** Moment brand mark: lowercase "praani." with accent period */
export function Brand({ palette, size = 21, style }: Props) {
  return (
    <Text
      style={[
        styles.brand,
        { color: palette.ink, fontSize: size, letterSpacing: size * -0.02 },
        style,
      ]}
      accessibilityRole="header"
    >
      praani
      <Text style={{ color: palette.c3 }}>.</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  brand: {
    fontFamily: 'Fraunces_400Regular',
    fontWeight: '400',
  },
});
