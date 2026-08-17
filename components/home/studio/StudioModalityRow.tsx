import React, { useEffect, useRef } from 'react'
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { HOME_MORE_MODALITIES, HOME_PRIMARY_MODALITIES } from '../concepts/homeConceptData'
import type { HomeModalityConfig, HomeModalityId } from '../concepts/homeConceptData'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { StudioLibraryCard } from './StudioLibraryCard'
import { Icon } from '../../ui/Icon'

type Props = {
  onSelectModality: (id: HomeModalityId) => void
}

const SCROLL_CLASS = 'studio-modality-scroll'
const GAP = 12
const PRACTICE_CARD = 228
const LIBRARY_CARD = 280

function useWebDragScroll(
  ref: React.RefObject<ScrollView | null>,
  dragMoved: React.MutableRefObject<boolean>
) {
  useEffect(() => {
    if (Platform.OS !== 'web') {
      return
    }
    const node = (
      ref.current as unknown as { getScrollableNode?: () => HTMLElement } | null
    )?.getScrollableNode?.()
    if (!node) {
      return
    }

    let down = false
    let startX = 0
    let startLeft = 0

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && event.button !== 0) {
        return
      }
      down = true
      dragMoved.current = false
      startX = event.clientX
      startLeft = node.scrollLeft
      node.style.cursor = 'grabbing'
    }
    const onMove = (event: PointerEvent) => {
      if (!down) {
        return
      }
      const dx = event.clientX - startX
      if (Math.abs(dx) > 6) {
        dragMoved.current = true
      }
      node.scrollLeft = startLeft - dx
    }
    const onUp = () => {
      down = false
      node.style.cursor = 'grab'
      window.setTimeout(() => {
        dragMoved.current = false
      }, 80)
    }

    node.style.cursor = 'grab'
    node.style.webkitOverflowScrolling = 'touch'
    node.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      node.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [ref, dragMoved])
}

function ModalityStrip({
  items,
  onSelectModality,
  cardWidth,
}: {
  items: HomeModalityConfig[]
  onSelectModality: (id: HomeModalityId) => void
  cardWidth: number
}): React.ReactElement {
  const scrollRef = useRef<ScrollView>(null)
  const indexRef = useRef(0)
  const dragMoved = useRef(false)
  const step = cardWidth + GAP
  const snapOffsets = items.map((_, i) => i * step)

  useWebDragScroll(scrollRef, dragMoved)

  const scrollToIndex = (index: number) => {
    const next = ((index % items.length) + items.length) % items.length
    indexRef.current = next
    scrollRef.current?.scrollTo({ x: next * step, animated: true })
  }

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = event.nativeEvent.contentOffset.x
    indexRef.current = Math.round(x / step)
  }

  const openCard = (id: HomeModalityId) => {
    if (dragMoved.current) {
      return
    }
    onSelectModality(id)
  }

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      nestedScrollEnabled
      directionalLockEnabled
      disableIntervalMomentum
      snapToOffsets={snapOffsets}
      decelerationRate="fast"
      showsHorizontalScrollIndicator={false}
      showsVerticalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.scrollContent}
      onMomentumScrollEnd={onScrollEnd}
      onScrollEndDrag={onScrollEnd}
      scrollEventThrottle={16}
      {...(Platform.OS === 'web' ? { className: SCROLL_CLASS } : {})}
    >
      {items.map((modality, i) => (
        <View key={modality.id} style={[styles.tileWrap, { width: cardWidth }]}>
          <StudioLibraryCard
            layout="carousel"
            modality={modality}
            onPress={() => openCard(modality.id)}
            onChevronPress={() => scrollToIndex(i + 1)}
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
      .${SCROLL_CLASS} {
        scrollbar-width: none !important;
        -ms-overflow-style: none !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        -webkit-overflow-scrolling: touch !important;
        touch-action: pan-x !important;
      }
    `
    document.head.appendChild(style)
  }, [])

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.label}>{HomeStudioTheme.copy.modalitySection}</Text>
          <Text style={styles.sub}>{HomeStudioTheme.copy.modalitySub}</Text>
        </View>
      </View>
      <ModalityStrip
        items={HOME_PRIMARY_MODALITIES}
        onSelectModality={onSelectModality}
        cardWidth={PRACTICE_CARD}
      />

      <View style={[styles.header, styles.headerSpaced]}>
        <View style={styles.headerCopy}>
          <Text style={styles.label}>{HomeStudioTheme.copy.moreSection}</Text>
          <Text style={styles.sub}>{HomeStudioTheme.copy.moreSub}</Text>
        </View>
        <Pressable
          onPress={() => onSelectModality('guided')}
          style={styles.explore}
          accessibilityRole="button"
          accessibilityLabel="Explore library"
        >
          <Text style={styles.exploreText}>Explore library</Text>
          <Icon name="chevron-forward" size={14} color={HomeStudioTheme.leaf} />
        </Pressable>
      </View>
      <ModalityStrip
        items={HOME_MORE_MODALITIES}
        onSelectModality={onSelectModality}
        cardWidth={LIBRARY_CARD}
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
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerCopy: {
    flex: 1,
  },
  headerSpaced: {
    marginTop: 8,
  },
  label: {
    fontFamily: HomeFonts.bold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: HomeStudioTheme.leaf,
    textTransform: 'uppercase',
  },
  sub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  explore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingBottom: 2,
  },
  exploreText: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 12,
    color: HomeStudioTheme.leaf,
  },
  scroll: {
    marginHorizontal: -20,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: GAP,
  },
  tileWrap: {
    width: PRACTICE_CARD,
  },
  scrollEnd: {
    width: 8,
  },
})
