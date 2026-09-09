import React from 'react'
import { Image, Platform, StyleSheet, useWindowDimensions } from 'react-native'
import type { ImageSourcePropType } from 'react-native'

const PLAYER_ATMOSPHERE = require('../../assets/session/player-atmosphere.png')

function resolveAtmosphereUri(source: ImageSourcePropType): string | undefined {
  if (typeof source === 'string') {
    return source
  }
  if (typeof source === 'object' && source && 'uri' in source) {
    const uri = (source as { uri?: string }).uri
    return typeof uri === 'string' ? uri : undefined
  }
  if (typeof source === 'number') {
    try {
      const AssetRegistry = require('react-native/Libraries/Image/AssetRegistry') as {
        getAssetByID?: (id: number) => {
          httpServerLocation?: string
          name?: string
          type?: string
        }
      }
      const asset = AssetRegistry.getAssetByID?.(source)
      if (asset?.httpServerLocation && asset.name && asset.type) {
        return `${asset.httpServerLocation}/${asset.name}.${asset.type}`
      }
    } catch {
      return undefined
    }
  }
  return undefined
}

/**
 * Full-bleed portrait wellness atmosphere for breathe / meditate players.
 * Cover + center so the arch stays in view across mobile sizes.
 */
export function PlayerAtmosphereBackground() {
  const { width, height } = useWindowDimensions()

  if (Platform.OS === 'web') {
    const uri = resolveAtmosphereUri(PLAYER_ATMOSPHERE)
    if (uri) {
      return (
        <img
          src={uri}
          alt=""
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
            pointerEvents: 'none',
          }}
        />
      )
    }
  }

  return (
    <Image
      source={PLAYER_ATMOSPHERE}
      style={[styles.atmosphere, { width, height }]}
      resizeMode="cover"
      accessibilityIgnoresInvertColors
    />
  )
}

const styles = StyleSheet.create({
  atmosphere: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
})
