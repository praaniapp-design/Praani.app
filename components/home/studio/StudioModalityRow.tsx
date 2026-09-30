import React, { useEffect, useRef } from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native'
import { HOME_PRIMARY_MODALITIES } from '../concepts/homeConceptData'
import type { HomeModalityConfig, HomeModalityId } from '../concepts/homeConceptData'
import { Icon } from '../../ui/Icon'
import { HomeFonts } from '../../../constants/HomeTypography'
import { HomeStudioTheme } from '../../../constants/HomeStudioTheme'
import { StudioLibraryCard } from './StudioLibraryCard'

type Props = {
  onSelectModality: (id: HomeModalityId) => void
  onOpenMindTools?: () => void
  compact?: boolean
}

const SCROLL_CLASS = 'studio-modality-scroll'
const GAP = 12
const PRACTICE_CARD = 228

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
    ;(
      node.style as CSSStyleDeclaration & { webkitOverflowScrolling?: string }
    ).webkitOverflowScrolling = 'touch'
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

export function StudioModalityRow({
  onSelectModality,
  onOpenMindTools,
  compact = false,
}: Props): React.ReactElement {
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
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <ModalityStrip
        items={HOME_PRIMARY_MODALITIES}
        onSelectModality={onSelectModality}
        cardWidth={PRACTICE_CARD}
      />

      <View style={styles.linkColumn}>
        {onOpenMindTools ? (
          <Pressable
            style={({ pressed }) => [styles.mindLink, pressed && styles.videoLinkPressed]}
            onPress={onOpenMindTools}
            accessibilityRole="button"
            accessibilityLabel={`${HomeStudioTheme.copy.mindToolsTitle}. ${HomeStudioTheme.copy.mindToolsSub}`}
          >
            <View style={styles.mindIconWrap}>
              <Icon name="bulb-outline" size={22} color={HomeStudioTheme.leaf} />
            </View>
            <View style={styles.videoLinkBody}>
              <Text style={styles.mindEyebrow}>CLEAR YOUR HEAD</Text>
              <Text style={styles.videoLinkTitle}>{HomeStudioTheme.copy.mindToolsTitle}</Text>
              <Text style={styles.videoLinkSub}>{HomeStudioTheme.copy.mindToolsSub}</Text>
            </View>
            <Icon name="chevron-forward" size={20} color={HomeStudioTheme.leaf} />
          </Pressable>
        ) : null}

        <Pressable
          style={({ pressed }) => [styles.videoLink, pressed && styles.videoLinkPressed]}
          onPress={() => onSelectModality('guided')}
          accessibilityRole="button"
          accessibilityLabel={`${HomeStudioTheme.copy.videoLibraryTitle}. ${HomeStudioTheme.copy.videoLibrarySub}`}
        >
          <View style={styles.videoLinkBody}>
            <Text style={styles.videoLinkTitle}>{HomeStudioTheme.copy.videoLibraryTitle}</Text>
            <Text style={styles.videoLinkSub}>{HomeStudioTheme.copy.videoLibrarySub}</Text>
          </View>
          <Icon name="chevron-forward" size={20} color={HomeStudioTheme.leaf} />
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 20,
  },
  wrapCompact: {
    marginTop: 14,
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
  linkColumn: {
    marginTop: 20,
    gap: 10,
  },
  mindLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: HomeStudioTheme.cardRadius,
    borderWidth: 1.5,
    borderColor: HomeStudioTheme.accentLine,
    backgroundColor: HomeStudioTheme.accentWash,
  },
  mindIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  mindEyebrow: {
    fontFamily: HomeFonts.bold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: HomeStudioTheme.leaf,
    marginBottom: 2,
  },
  videoLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: HomeStudioTheme.cardRadius,
    borderWidth: 1,
    borderColor: HomeStudioTheme.glassBorder,
    backgroundColor: HomeStudioTheme.cream,
  },
  videoLinkPressed: {
    opacity: 0.92,
  },
  videoLinkBody: {
    flex: 1,
  },
  videoLinkTitle: {
    fontFamily: HomeFonts.semiBold,
    fontSize: 16,
    color: HomeStudioTheme.textPrimary,
    letterSpacing: -0.2,
  },
  videoLinkSub: {
    fontFamily: HomeFonts.medium,
    fontSize: 13,
    color: HomeStudioTheme.textSecondary,
    marginTop: 2,
    lineHeight: 18,
  },
})
