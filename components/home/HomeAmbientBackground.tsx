import React from 'react'
import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

/** Depth behind the overlapping content sheet only. */
export const HomeAmbientBackground: React.FC = () => (
  <View style={[StyleSheet.absoluteFill, styles.wrap]} pointerEvents="none">
    <LinearGradient
      colors={['#F8FAFF', '#EEF3FC', '#F5F0FF']}
      locations={[0, 0.5, 1]}
      style={StyleSheet.absoluteFill}
    />
    <View style={[styles.blob, styles.blobTeal]} />
    <View style={[styles.blob, styles.blobViolet]} />
  </View>
)

const styles = StyleSheet.create({
  wrap: {
    top: '42%',
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
  blobTeal: {
    width: 200,
    height: 200,
    top: 40,
    left: -80,
    backgroundColor: 'rgba(13, 148, 136, 0.1)',
  },
  blobViolet: {
    width: 240,
    height: 240,
    bottom: -40,
    right: -60,
    backgroundColor: 'rgba(91, 79, 207, 0.08)',
  },
})
