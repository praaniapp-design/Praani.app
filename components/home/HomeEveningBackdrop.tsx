import { LinearGradient } from 'expo-linear-gradient'
import React from 'react'
import { StyleSheet, View } from 'react-native'

/** Dark evening canvas — gradient + soft orbs (setup_.md). */
export function HomeEveningBackdrop(): React.ReactElement {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={['#0F1020', '#14162B', '#2A1B3D']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.orb, styles.orb1]} />
      <View style={[styles.orb, styles.orb2]} />
      <View style={[styles.orb, styles.orb3]} />
    </View>
  )
}

const styles = StyleSheet.create({
  orb: {
    position: 'absolute',
    borderRadius: 9999,
    opacity: 0.2,
  },
  orb1: {
    width: 240,
    height: 240,
    backgroundColor: '#A78BFA',
    top: -70,
    left: -80,
  },
  orb2: {
    width: 200,
    height: 200,
    backgroundColor: '#5CE1E6',
    top: -50,
    right: -70,
    opacity: 0.15,
  },
  orb3: {
    width: 320,
    height: 320,
    backgroundColor: '#7C3AED',
    bottom: -140,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -160,
    opacity: 0.1,
  },
})
