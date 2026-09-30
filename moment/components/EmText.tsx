import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import { parseEmphasis } from '../content/sessions';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { webTextStyle } from '../utils/webStyle';

type Props = {
  children: string;
  style?: StyleProp<TextStyle>;
  emStyle?: StyleProp<TextStyle>;
  animate?: boolean;
};

export function EmText({ children, style, emStyle, animate }: Props) {
  const reduced = useReducedMotion();
  const parts = useMemo(() => parseEmphasis(children), [children]);
  const words = useMemo(() => {
    const out: { text: string; em: boolean; space: boolean }[] = [];
    parts.forEach((p) => {
      const chunks = p.text.split(/(\s+)/);
      chunks.forEach((c) => {
        if (!c) return;
        if (/^\s+$/.test(c)) out.push({ text: c, em: false, space: true });
        else out.push({ text: c, em: p.em, space: false });
      });
    });
    return out;
  }, [parts]);

  const emBase: TextStyle = {
    fontStyle: 'italic',
    fontFamily: 'Fraunces_400Regular_Italic',
    fontWeight: '400',
  };

  // Reduced motion: intentional soft fade — never a hard snap
  if (!animate) {
    return (
      <Text style={style}>
        {parts.map((p, i) =>
          p.em ? (
            <Text key={i} style={[emBase, emStyle]}>
              {p.text}
            </Text>
          ) : (
            <Text key={i}>{p.text}</Text>
          )
        )}
      </Text>
    );
  }

  if (reduced) {
    if (Platform.OS === 'web') {
      return (
        <Text
          style={[
            style,
            webTextStyle({
              opacity: 0,
              animation: 'praani-fadeOnly .55s linear forwards',
            }),
          ]}
        >
          {parts.map((p, i) =>
            p.em ? (
              <Text key={i} style={[emBase, emStyle]}>
                {p.text}
              </Text>
            ) : (
              <Text key={i}>{p.text}</Text>
            )
          )}
        </Text>
      );
    }
    return (
      <FadePlain style={style} emBase={emBase} emStyle={emStyle} parts={parts} />
    );
  }

  if (Platform.OS === 'web') {
    let wi = 0;
    return (
      <View style={styles.wrap} accessibilityRole="text">
        <Text style={style}>
          {words.map((w, i) => {
            if (w.space) return <Text key={i}>{w.text}</Text>;
            const delay = 60 + wi * 88;
            wi += 1;
            return (
              <Text
                key={`${i}-${w.text}`}
                style={[
                  w.em ? [emBase, emStyle] : null,
                  webTextStyle({
                    display: 'inline-block',
                    opacity: 0,
                    animation: `praani-wordIn .95s cubic-bezier(.16,1,.3,1) ${delay}ms forwards`,
                  }),
                ]}
              >
                {w.text}
              </Text>
            );
          })}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap} accessibilityRole="text">
      <Text style={style}>
        {words.map((w, i) =>
          w.space ? (
            <Text key={i}>{w.text}</Text>
          ) : (
            <RevealWord key={`${i}-${w.text}`} delay={60 + i * 88} em={w.em} emStyle={emStyle}>
              {w.text}
            </RevealWord>
          )
        )}
      </Text>
    </View>
  );
}


function FadePlain({
  style,
  emBase,
  emStyle,
  parts,
}: {
  style?: StyleProp<TextStyle>;
  emBase: TextStyle;
  emStyle?: StyleProp<TextStyle>;
  parts: { text: string; em: boolean }[];
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 550,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [opacity, parts]);
  return (
    <Animated.Text style={[style, { opacity }]}>
      {parts.map((p, i) =>
        p.em ? (
          <Text key={i} style={[emBase, emStyle]}>
            {p.text}
          </Text>
        ) : (
          <Text key={i}>{p.text}</Text>
        )
      )}
    </Animated.Text>
  );
}

function RevealWord({
  children,
  delay,
  em,
  emStyle,
}: {
  children: string;
  delay: number;
  em: boolean;
  emStyle?: StyleProp<TextStyle>;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(8)).current;

  useEffect(() => {
    opacity.setValue(0);
    ty.setValue(8);
    const anim = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 950,
        delay,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        useNativeDriver: true,
      }),
      Animated.timing(ty, {
        toValue: 0,
        duration: 950,
        delay,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
        useNativeDriver: true,
      }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [children, delay, opacity, ty]);

  return (
    <Animated.Text
      style={[
        em ? [{ fontStyle: 'italic', fontFamily: 'Fraunces_400Regular_Italic' }, emStyle] : null,
        { opacity, transform: [{ translateY: ty }] },
      ]}
    >
      {children}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%', alignItems: 'center' },
});
