import React from 'react'
import { TextStyle } from 'react-native'

import { StyleProp } from 'react-native'
import { useThemeColor } from './Themed'
import { Icon } from './ui/Icon'

interface Props {
  isFavourited: boolean
  onPress: () => void
  style?: StyleProp<TextStyle>
}

export default function FavouriteButton(props: Props) {
  const { isFavourited, onPress, style } = props
  const primary = useThemeColor({}, 'primary')

  return (
    <Icon
      name={isFavourited ? 'heart' : 'heart-outline'}
      style={[style]}
      size={25}
      color={primary}
      onPress={onPress}
    />
  )
}
