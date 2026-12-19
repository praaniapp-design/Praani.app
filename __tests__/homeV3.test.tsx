import fs from 'fs'
import path from 'path'
import { render } from '@testing-library/react-native'
import React from 'react'
import { WeekStrip } from '../components/home/v3/WeekStrip'
import { timeGlyphFor } from '../components/home/v3/HomeGlyphs'
import { dayKey, type ResetEntry } from '../moment/state/resetStore'

const NOW = new Date(2026, 9, 27, 16, 0)
const entry = (back: number): ResetEntry => {
  const d = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - back)
  return { id: 'joining-in-a-minute', day: dayKey(d), at: d.getTime() }
}

describe('Home v3', () => {
  it('Your week is built only from the person\u2019s own log', () => {
    const { getByTestId } = render(
      <WeekStrip log={[entry(2), entry(1), entry(0)]} now={NOW} streak={3} resets={3} />
    )
    const label = getByTestId('home-week-strip').props.accessibilityLabel as string
    expect(label).toContain('3 days in a row')
    expect(label).toContain('Tuesday done')
    expect(label).toContain('Monday done')
    expect(label).toContain('Sunday done')
    expect(label).toContain('Saturday not yet')
  })

  it('shows a single reset honestly, never an invented streak', () => {
    const { getByTestId } = render(<WeekStrip log={[entry(0)]} now={NOW} streak={1} resets={1} />)
    expect(getByTestId('home-week-strip').props.accessibilityLabel).toContain('1 reset this week')
  })

  it('time-of-day glyph follows the clock', () => {
    expect(timeGlyphFor(7)).toBe('sunrise')
    expect(timeGlyphFor(13)).toBe('sun')
    expect(timeGlyphFor(18)).toBe('sunset')
    expect(timeGlyphFor(23)).toBe('moon')
  })

  it('Home sources keep to the copy locks', () => {
    const files = [
      'screens/Home/HomeScreen.tsx',
      'moment/components/MomentRail.tsx',
      ...fs
        .readdirSync(path.join(__dirname, '../components/home/v3'))
        .map((f) => `components/home/v3/${f}`),
    ]
    const src = files.map((f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n')
    for (const bad of [
      /reimburs/i,
      /\bbank\b/i,
      /lind[a]/i,
      /medit[o]/i,
      /youtube/i,
      /worth/i,
      /₹/,
    ]) {
      expect(src).not.toMatch(bad)
    }
  })
})
