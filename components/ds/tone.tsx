import React, { createContext, useContext } from 'react'
import Day from '../../constants/theme'
import NightTheme from '../../constants/night/theme'

export type Tone = 'day' | 'night'
export type Palette = { [K in keyof typeof Day.color]: string }

const ToneContext = createContext<Tone>('day')

/** Shared components inside use the night palette: sessions, sleep, cards drawn over photos. */
export function Night({ children }: { children: React.ReactNode }) {
  return <ToneContext.Provider value="night">{children}</ToneContext.Provider>
}

export const useTone = (): Tone => useContext(ToneContext)
export const usePalette = (): Palette =>
  useContext(ToneContext) === 'night' ? NightTheme.color : Day.color

/** Wraps a screen component so everything it renders, sheets included, is on the night palette. */
export function withNight<P extends object>(Inner: React.ComponentType<P>): React.ComponentType<P> {
  const Wrapped = (props: P) => (
    <Night>
      <Inner {...props} />
    </Night>
  )
  Wrapped.displayName = `Night(${Inner.displayName ?? Inner.name ?? 'Screen'})`
  return Wrapped
}
