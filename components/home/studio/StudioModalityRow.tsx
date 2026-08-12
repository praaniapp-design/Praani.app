import React, { useEffect } from 'react'
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native'
import { HomeConceptModalityTile } from '../concepts/HomeConceptModalityTile'
import { HOME_MORE_MODALITIES, HOME_PRIMARY_MODALITIES } from '../concepts/homeConceptData'
import type { HomeModalityConfig, HomeModalityId } from '../concepts/homeConceptData'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'

type Props = {
  onSelectModality: (id: HomeModalityId) => void
}

const SCROLL_CLASS = 'studio-modality-scroll'

function ModalityStrip({
  items,
  onSelectModality,
  delayOffset,
  tileFlex,
}: {
  items: HomeModalityConfig[]
  onSelectModality: (id: HomeModalityId) => void
  delayOffset: number
  tileFlex?: boolean
}): React.ReactElement {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      {...(Platform.OS === 'web' ? { className: SCROLL_CLASS } : {})}
    >
      {items.map((modality, i) => (
        <View key={modality.id} style={[styles.tileWrap, tileFlex && styles.tileWrapWide]}>
          <HomeConceptModalityTile
            modality={modality}
            variant="portrait"
            dark
            delay={(delayOffset + i) * HomeStudioTheme.motion.staggerMs}
            onPress={() => onSelectModality(modality.id)}
          />
        </View>
      ))}
      <View style={styles.scrollEnd} />
    </ScrollView>
  )
}

export function StudioModalityRow({ onSelectModality }: Props): React.ReactElement {
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      return
    }
    const id = 'studio-modality-hide-scrollbar-style'
    if (document.getElementById(id)) {
      return
    }
    const style = document.createElement('style')
    style.id = id
    style.textContent = `
      .${SCROLL_CLASS}::-webkit-scrollbar { width: 0 !important; height: 0 !important; display: none !important; }
      .${SCROLL_CLASS} { scrollbar-width: none !important; -ms-overflow-style: none !important; }
    `
    document.head.appendChild(style)
  }, [])

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.label}>{HomeStudioTheme.copy.modalitySection}</Text>
        <Text style={styles.sub}>{HomeStudioTheme.copy.modalitySub}</Text>
      </View>
      <ModalityStrip
        items={HOME_PRIMARY_MODALITIES}
        onSelectModality={onSelectModality}
        delayOffset={0}
      />

      <View style={[styles.header, styles.headerSpaced]}>
        <Text style={styles.label}>{HomeStudioTheme.copy.moreSection}</Text>
        <Text style={styles.sub}>{HomeStudioTheme.copy.moreSub}</Text>
      </View>
      <ModalityStrip
        items={HOME_MORE_MODALITIES}
        onSelectModality={onSelectModality}
        delayOffset={HOME_PRIMARY_MODALITIES.length}
        tileFlex
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 28,
  },
  header: {
    marginBottom: 14,
  },
  headerSpaced: {
    marginTop: 8,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: HomeStudioTheme.accent,
    textTransform: 'uppercase',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  scroll: {
    marginHorizontal: -20,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  tileWrap: {
    width: 168,
  },
  tileWrapWide: {
    width: 196,
  },
  scrollEnd: {
    width: 8,
  },
})
