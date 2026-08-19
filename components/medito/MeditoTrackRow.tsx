import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import { MeditoPlayButton } from './MeditoPlayButton'

type Props = {
  index?: number
  title: string
  subtitle?: string | null
  onPress: () => void
  onPlay?: () => void
}

export const MeditoTrackRow: React.FC<Props> = ({ index, title, subtitle, onPress, onPlay }) => (
  <View style={styles.row}>
    {index != null ? <Text style={styles.index}>{index}</Text> : null}
    <TouchableOpacity
      style={styles.info}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityLabel={`View ${title}`}
    >
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.meta}>{subtitle}</Text> : null}
    </TouchableOpacity>
    <MeditoPlayButton
      onPress={() => (onPlay ?? onPress)()}
      size={40}
      accessibilityLabel={`Play ${title}`}
    />
  </View>
)

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: PraaniTheme.card,
    borderRadius: PraaniTheme.radius.button,
    borderWidth: 1,
    borderColor: PraaniTheme.border,
  },
  index: { width: 24, fontSize: 16, fontWeight: '700', color: HomeStudioTheme.textMuted },
  info: { flex: 1, paddingHorizontal: 12 },
  title: { fontFamily: HomeFonts.extraBold, fontSize: 16, color: HomeStudioTheme.textPrimary },
  meta: { fontSize: 13, color: HomeStudioTheme.textSecondary, marginTop: 4 },
})
