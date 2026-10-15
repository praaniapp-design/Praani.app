// Runtime scan: AA contrast of every text node + any computed colour outside Evergreen Night. node scripts/scan-colours.mjs
import { chromium } from 'playwright'
const B = 'http://localhost:8082'
const R = (process.env.R || 'breathe,breathe/technique/box,breathe/box?durationSec=120,walk,video,yoga,sound,listen,clear-head,habits,checkin,mood-journey,daily-flow,reset,explore,membership,membership/headphones,profile/about,privacy-promise,legal/privacy,stats,profile,mind,moment,resets,program/work-stress-reset-7d,program/calm-before-meetings,nope-404,yoga/course/morning-flow,yoga/journey/starter-5,yoga/pose/archer').split(',')
const browser = await chromium.launch({ headless: true, executablePath: '/usr/bin/google-chrome' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } })
const page = await ctx.newPage()
await page.goto(`${B}/?at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded', timeout: 180000 })
await page.waitForTimeout(6000)
for (const t of [/^Continue$/, /^Start my first reset$/, /^Continue$/, /^Skip for now$/]) { await page.getByText(t).locator('visible=true').first().click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(1200) }
const scan = () => page.evaluate(() => {
  const parse = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b, a = 1] = m.map(Number); return { r, g, b, a } }
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 })
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
  const base = { r: 11, g: 20, b: 17, a: 1 }
  const bgOf = (el) => { const chain = []; for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0) { chain.push(c); if (c.a >= 0.98) break } } let bg = base; for (const c of chain.reverse()) bg = over(c, bg); return bg }
  const TOK = [[11,20,17],[15,28,23],[20,35,29],[27,46,38],[238,243,238],[157,176,166],[126,147,137],[143,209,168],[63,111,88],[233,201,139],[242,160,151],[168,216,143],[5,10,8],[23,50,41]]
  const hsl = ({ r, g, b }) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l]; const s = d / (1 - Math.abs(2 * l - 1)); let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; return [h, s, l] }
  const offPalette = (c, prop0) => { if (c.a < 0.04) return false; if (prop0 === 'fill' && c.r + c.g + c.b === 0) return false; if (c.r > 240 && c.g > 240 && c.b > 240 && c.a <= 0.4) return false; const [h, s, l] = hsl(c); if (l > 0.97 || (l < 0.012 && c.a > .5)) return 'pure white/black'; if (s < 0.2) return false; if (h >= 95 && h <= 185) return false; if (h >= 25 && h <= 55) return false; if (h >= 0 && h <= 15 || h >= 345) return l > 0.5 ? false : 'red'; return `hue ${Math.round(h)}` }
  const lowC = [], off = new Map()
  const seen = new Set()
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue
    let skipBg = false; for (let e = el; e; e = e.parentElement) { const bi = getComputedStyle(e).backgroundImage; if (bi && bi !== 'none') { skipBg = true; break } }
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (own) {
      const fg = parse(cs.color); const bg = bgOf(el); const eff = over(fg, bg); const ratio = cr(eff, bg)
      const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700
      const need = size >= 24 || (size >= 18.66 && bold) ? 3 : 4.5
      const op = parseFloat(cs.opacity)
      const key = el.textContent.trim().slice(0, 30) + ratio.toFixed(1)
      if (!skipBg && ratio < need && !seen.has(key) && op > 0.3) { seen.add(key); lowC.push(`${ratio.toFixed(2)} ${cs.color} on rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)}) "${el.textContent.trim().slice(0, 28)}" ${size}px`) }
      if (((size < 14 && el.textContent.trim().length >= 20) || size < 11) && !seen.has('s' + key)) { seen.add('s' + key); lowC.push(`SMALL ${size}px "${el.textContent.trim().slice(0, 28)}"`) }
    }
    for (const prop of ['color', 'backgroundColor', 'borderTopColor', 'fill', 'stroke']) {
      if (prop === 'color' && !own) continue
      if (prop === 'borderTopColor' && parseFloat(cs.borderTopWidth) === 0) continue
      const v = cs[prop]; if (!v || v === 'none' || v.startsWith('url')) continue
      const c = parse(v); if (!c) continue
      const why = offPalette(c, prop); if (why) { const k = `${prop} ${v} ${why}`; off.set(k, (off.get(k) || 0) + 1) }
    }
  }
  return { lowC, off: [...off.entries()].map(([k, n]) => `${n}x ${k}`) }
})
let total = 0
for (const r of R) {
  await page.goto(`${B}/${r}${r.includes('?') ? '&' : '?'}at=15:30&day=2026-10-14`, { waitUntil: 'domcontentloaded' })
  await page.waitForTimeout(3500)
  const x = await scan(); total += x.lowC.length + x.off.length
  console.log(`\n## ${r}  contrast:${x.lowC.length} offpalette:${x.off.length}`)
  x.lowC.slice(0, 12).forEach((l) => console.log('  C ', l)); x.off.slice(0, 12).forEach((l) => console.log('  O ', l))
}
console.log('\nTOTAL hits', total)
await browser.close()
