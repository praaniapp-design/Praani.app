import React from 'react'
import { TouchableOpacity, StyleSheet, ViewStyle } from 'react-native'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { Icon } from '../ui/Icon'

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
    <Icon
      name={isFavorite ? 'heart' : 'heart-outline'}
      size={size}
      color={isFavorite ? '#E11D48' : HomeStudioTheme.textSecondary}
    />
  </TouchableOpacity>
)

const styles = StyleSheet.create({
  btn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PraaniTheme.card,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...PraaniTheme.shadowCard,
  },
})
