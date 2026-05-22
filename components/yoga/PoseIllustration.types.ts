import type { ImageResizeMode, ImageStyle, StyleProp } from 'react-native'

export interface PoseIllustrationProps {
  poseSlug: string
  englishName?: string
  style?: StyleProp<ImageStyle>
  resizeMode?: ImageResizeMode
}
