import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { useServiceWorkerUpdate } from '../hooks/useServiceWorkerUpdate'

export function PwaUpdateBanner() {
  const { updateAvailable, applyUpdate } = useServiceWorkerUpdate()

  if (Platform.OS !== 'web' || !updateAvailable) {
    return null
  }

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>A new version of Hey Linda is ready.</Text>
      <Pressable style={styles.btn} onPress={applyUpdate}>
        <Text style={styles.btnText}>Update</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1001,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#152238',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 12,
  },
  text: {
    flex: 1,
    color: '#fff',
    fontSize: 13,
  },
  btn: {
    backgroundColor: '#6b9bd1',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
})
