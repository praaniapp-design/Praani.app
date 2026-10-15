import * as React from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import { PraaniLogo } from './brand/PraaniLogo'

/**
 * Shown while fonts load / Redux rehydrates. Matches the web HTML boot shell exactly
 * (Welcome atmosphere + softly fading leaf, no card, no copy) so there's no flash.
 */
export function AppBootstrapScreen() {
  const op = React.useRef(new Animated.Value(0)).current
  React.useEffect(() => {
    Animated.timing(op, {
      toValue: 0.85,
      duration: 1400,
      delay: 250,
      easing: Easing.bezier(0.16, 1, 0.3, 1),
      useNativeDriver: Platform.OS !== 'web',
    }).start()
  }, [op])
  return (
    <View style={styles.root} accessibilityRole="progressbar" accessibilityLabel="Loading Praani">
      {Platform.OS === 'web' ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundImage:
                'radial-gradient(80% 50% at 50% 34%, #14231D 0%, #0B1411 62%, #0B1411 100%)',
            } as object,
          ]}
        />
      ) : null}
      <Animated.View style={{ opacity: op }}>
        <PraaniLogo size={64} />
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0B1411' },
})
