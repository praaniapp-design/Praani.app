import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { HomeFonts } from '../../constants/HomeTypography'
import { HomeStudioTheme, PraaniTheme } from '../../constants/HomeStudioTheme'
import type { MeditoPackItem } from '../../types/medito'
import { displaySessionTitle } from '../../utils/displaySessionText'
import { isMeditoPackItemType } from '../../utils/meditoNavigationHandler'
import { MeditoPlayButton } from './MeditoPlayButton'
import { Icon } from '../ui/Icon'

type Props = {
  item: MeditoPackItem
  index?: number
  onPress: () => void
  onPlay?: () => void
}

export const MeditoPackItemRow: React.FC<Props> = ({ item, index, onPress, onPlay }) => {
  const isPack = isMeditoPackItemType(item.type)
  const title = displaySessionTitle(item.title)
  const meta = isPack
    ? 'Collection · tap to open'
    : item.subtitle
    ? displaySessionTitle(item.subtitle)
    : undefined

  return (
    <View style={styles.row}>
      {index != null ? <Text style={styles.index}>{index}</Text> : null}
      <TouchableOpacity
        style={styles.info}
        onPress={onPress}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={isPack ? `Open ${title}` : `View ${title}`}
      >
        <Text style={styles.title}>{title}</Text>
        {meta ? <Text style={styles.meta}>{meta}</Text> : null}
      </TouchableOpacity>
      {isPack ? (
        <TouchableOpacity
          onPress={onPress}
          style={styles.packAffordance}
          activeOpacity={0.75}
          accessibilityLabel={`Open ${title}`}
        >
          <Icon name="chevron-right" size={24} color={HomeStudioTheme.accent} />
        </TouchableOpacity>
      ) : (
        <MeditoPlayButton
          onPress={() => (onPlay ?? onPress)()}
          size={40}
          accessibilityLabel={`Play ${title}`}
        />
      )}
    </View>
  )
}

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
  packAffordance: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: HomeStudioTheme.accentWash,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
