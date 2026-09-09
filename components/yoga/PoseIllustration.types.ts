import type { ImageResizeMode, ImageStyle, StyleProp } from 'react-native'

export interface PoseIllustrationProps {
  poseSlug: string
  englishName?: string
  style?: StyleProp<ImageStyle>
  resizeMode?: ImageResizeMode
  /** Ground the figure on the mat (web object-position). Default center. */
  contentPosition?: 'center' | 'bottom'
}
