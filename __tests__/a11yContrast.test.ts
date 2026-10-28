/** WCAG AA contrast for the Evergreen Night text tokens on every surface they sit on. */
import Theme from '../constants/theme'

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const lum = (h: string) => {
  const [r, g, b] = hex(h).map(lin)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const ratio = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

const C = Theme.color
const surfaces = { bg: C.bg, bgAlt: C.bgAlt, surface: C.surface, elevated: C.elevated }
const text = {
  textPrimary: C.textPrimary,
  textSecondary: C.textSecondary,
  textMuted: C.textMuted,
  accent: C.accent,
  warm: C.warm,
  danger: C.danger,
}

describe('WCAG AA contrast', () => {
  for (const [tn, tc] of Object.entries(text)) {
    for (const [sn, sc] of Object.entries(surfaces)) {
      it(`${tn} on ${sn} is at least 4.5:1`, () => {
        expect(ratio(tc, sc)).toBeGreaterThanOrEqual(4.5)
      })
    }
  }
  it('button text on accent is at least 4.5:1', () => {
    expect(ratio(C.onAccent, C.accent)).toBeGreaterThanOrEqual(4.5)
  })
})
