/**
 * Minimal PDF text helpers for the standard Helvetica Type1 fonts.
 *
 * Two things matter here:
 *
 * 1. Encoding. The PDF body is assembled as a JS string and then UTF-8
 *    encoded, so any literal byte above 0x7E would be mangled into two bytes.
 *    Characters outside ASCII are therefore emitted as octal escapes, which
 *    stay ASCII in the source and are decoded by the reader against
 *    WinAnsiEncoding. Without this, punctuation such as `·` rendered as `?`.
 *
 * 2. Metrics. Right-aligned currency columns need real glyph widths, so the
 *    Adobe AFM width tables for Helvetica and Helvetica-Bold are inlined.
 */

export type PdfFont = 'F1' | 'F2'

/** Unicode -> WinAnsi code point, for the punctuation this document uses. */
// prettier-ignore
const WIN_ANSI: Record<string, number> = {
  '\u2018': 0x91, '\u2019': 0x92, '\u201C': 0x93, '\u201D': 0x94,
  '\u2013': 0x96, '\u2014': 0x97, '\u00B7': 0xb7, '\u00A9': 0xa9,
  '\u00AE': 0xae, '\u00E9': 0xe9, '\u00A3': 0xa3, '\u20AC': 0x80,
}

/** Characters with no WinAnsi slot; expanded before measuring or drawing. */
// prettier-ignore
const ASCII_FALLBACK: Record<string, string> = {
  '\u20B9': 'INR ', '\u2026': '...', '\u00A0': ' ', '\u2212': '-',
}

// Adobe AFM widths, per 1000 units of the em square.
// prettier-ignore
const HELVETICA: Record<string, number> = {
  ' ': 278, '!': 278, '"': 355, '#': 556, '$': 556, '%': 889, '&': 667, "'": 191,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
  '8': 556, '9': 556, ':': 278, ';': 278, '<': 584, '=': 584, '>': 584, '?': 556,
  '@': 1015, 'A': 667, 'B': 667, 'C': 722, 'D': 722, 'E': 667, 'F': 611, 'G': 778,
  'H': 722, 'I': 278, 'J': 500, 'K': 667, 'L': 556, 'M': 833, 'N': 722, 'O': 778,
  'P': 667, 'Q': 778, 'R': 722, 'S': 667, 'T': 611, 'U': 722, 'V': 667, 'W': 944,
  'X': 667, 'Y': 667, 'Z': 611, '[': 278, '\\': 278, ']': 278, '^': 469, '_': 556,
  '`': 333, 'a': 556, 'b': 556, 'c': 500, 'd': 556, 'e': 556, 'f': 278, 'g': 556,
  'h': 556, 'i': 222, 'j': 222, 'k': 500, 'l': 222, 'm': 833, 'n': 556, 'o': 556,
  'p': 556, 'q': 556, 'r': 333, 's': 500, 't': 278, 'u': 556, 'v': 500, 'w': 722,
  'x': 500, 'y': 500, 'z': 500, '{': 334, '|': 260, '}': 334, '~': 584,
  '\u00B7': 278,
}

// prettier-ignore
const HELVETICA_BOLD: Record<string, number> = {
  ' ': 278, '!': 333, '"': 474, '#': 556, '$': 556, '%': 889, '&': 722, "'": 238,
  '(': 333, ')': 333, '*': 389, '+': 584, ',': 278, '-': 333, '.': 278, '/': 278,
  '0': 556, '1': 556, '2': 556, '3': 556, '4': 556, '5': 556, '6': 556, '7': 556,
  '8': 556, '9': 556, ':': 333, ';': 333, '<': 584, '=': 584, '>': 584, '?': 611,
  '@': 975, 'A': 722, 'B': 722, 'C': 722, 'D': 722, 'E': 667, 'F': 611, 'G': 778,
  'H': 722, 'I': 278, 'J': 556, 'K': 722, 'L': 611, 'M': 833, 'N': 722, 'O': 778,
  'P': 667, 'Q': 778, 'R': 722, 'S': 667, 'T': 611, 'U': 722, 'V': 667, 'W': 944,
  'X': 667, 'Y': 667, 'Z': 611, '[': 333, '\\': 278, ']': 333, '^': 584, '_': 556,
  '`': 333, 'a': 556, 'b': 611, 'c': 556, 'd': 611, 'e': 556, 'f': 333, 'g': 611,
  'h': 611, 'i': 278, 'j': 278, 'k': 556, 'l': 278, 'm': 889, 'n': 611, 'o': 611,
  'p': 611, 'q': 611, 'r': 389, 's': 556, 't': 333, 'u': 611, 'v': 556, 'w': 778,
  'x': 556, 'y': 556, 'z': 500, '{': 389, '|': 280, '}': 389, '~': 584,
  '\u00B7': 278,
}

/** Expand characters that have no WinAnsi slot. */
function preNormalise(value: string): string {
  let out = ''
  for (const ch of value) {
    out += ASCII_FALLBACK[ch] ?? ch
  }
  return out
}

export function textWidth(value: string, font: PdfFont, size: number): number {
  const table = font === 'F2' ? HELVETICA_BOLD : HELVETICA
  let units = 0
  for (const ch of preNormalise(value)) {
    units += table[ch] ?? 556
  }
  return (units / 1000) * size
}

/** Escape for a PDF literal string, emitting octal for WinAnsi punctuation. */
export function pdfEscape(value: string): string {
  let out = ''
  for (const ch of preNormalise(value)) {
    if (ch === '\\') {
      out += '\\\\'
    } else if (ch === '(') {
      out += '\\('
    } else if (ch === ')') {
      out += '\\)'
    } else if (ch >= ' ' && ch <= '~') {
      out += ch
    } else {
      const code = WIN_ANSI[ch]
      out += code ? `\\${code.toString(8).padStart(3, '0')}` : '-'
    }
  }
  return out
}

export function text(font: PdfFont, size: number, x: number, y: number, value: string): string {
  return `BT /${font} ${size} Tf ${x} ${y} Td (${pdfEscape(value)}) Tj ET`
}

/** Draw `value` so that it ends at `right`. Used for currency columns. */
export function textRight(
  font: PdfFont,
  size: number,
  right: number,
  y: number,
  value: string
): string {
  return text(font, size, right - textWidth(value, font, size), y, value)
}

/** Draw `value` centred on `cx`. Used for badges. */
export function textCenter(
  font: PdfFont,
  size: number,
  cx: number,
  y: number,
  value: string
): string {
  return text(font, size, cx - textWidth(value, font, size) / 2, y, value)
}

export function rect(x: number, y: number, w: number, h: number, mode: 'f' | 'S' = 'f'): string {
  return `${x} ${y} ${w} ${h} re ${mode}`
}

export function line(x1: number, y1: number, x2: number, y2: number): string {
  return `${x1} ${y1} m ${x2} ${y2} l S`
}
