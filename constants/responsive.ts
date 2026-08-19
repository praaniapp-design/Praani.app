import { useWindowDimensions } from 'react-native'
import type { ViewStyle } from 'react-native'

/**
 * Shared breakpoints + helpers for adapting the (mobile-first) layouts to
 * larger PC/tablet viewports on web. Values are deliberately conservative —
 * below `tablet` width these helpers are no-ops, so native phone layouts are
 * unaffected.
 */
export const BREAKPOINTS = {
  tablet: 768,
  desktop: 1024,
  wide: 1400,
}

export const CONTENT_MAX_WIDTH = 480
export const GRID_MAX_WIDTH = 1100

export type ResponsiveInfo = {
  width: number
  isTablet: boolean
  isDesktop: boolean
  isWide: boolean
  /** 2 columns on phone/tablet, 3 on desktop+ */
  gridColumns: 2 | 3
  /** 2 columns on phone/tablet, 3 on desktop, 4 on wide desktop */
  gridColumnsWide: 2 | 3 | 4
}

export function useResponsive(): ResponsiveInfo {
  const { width } = useWindowDimensions()
  const isTablet = width >= BREAKPOINTS.tablet
  const isDesktop = width >= BREAKPOINTS.desktop
  const isWide = width >= BREAKPOINTS.wide

  return {
    width,
    isTablet,
    isDesktop,
    isWide,
    gridColumns: isDesktop ? 3 : 2,
    gridColumnsWide: isWide ? 4 : isDesktop ? 3 : 2,
  }
}

/**
 * Caps and centers a content container once the viewport is wider than the
 * given max width. On phones (width < maxWidth) this is a no-op since
 * `width: 100%` already fits — so it's safe to spread into any
 * contentContainerStyle without platform checks.
 */
export function webMaxWidth(maxWidth: number = CONTENT_MAX_WIDTH): ViewStyle {
  return {
    width: '100%',
    maxWidth,
    alignSelf: 'center',
  }
}
