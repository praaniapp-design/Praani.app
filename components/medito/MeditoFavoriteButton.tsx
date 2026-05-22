import React from 'react'
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

type Props = {
  isFavorite: boolean
  onPress: () => void
  style?: ViewStyle
  size?: number
}

export const MeditoFavoriteButton: React.FC<Props> = ({
  isFavorite,
  onPress,
  style,
  size = 22,
}) => (
  <TouchableOpacity
    onPress={onPress}
    style={[styles.btn, style]}
    hitSlop={10}
    accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
  >
    <Ionicons
      name={isFavorite ? 'heart' : 'heart-outline'}
      size={size}
      color={isFavorite ? '#E11D48' : '#fff'}
    />
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  btn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
})
