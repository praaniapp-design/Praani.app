// Serve dist/ the way Cloudflare Pages does: applies dist/_headers and the SPA fallback. For local CSP checks.
//   node scripts/serve-dist-with-headers.mjs [port]
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const dist = path.resolve('dist')
const port = Number(process.argv[2] || 4174)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.map': 'application/json', '.ico': 'image/x-icon' }
function parseHeaders(text) {
  const rules = []
  let cur = null
  for (const raw of text.split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue
    if (!/^\s/.test(raw)) { cur = { pattern: raw.trim(), headers: [] }; rules.push(cur) }
    else if (cur) { const i = raw.indexOf(':'); cur.headers.push([raw.slice(0, i).trim(), raw.slice(i + 1).trim()]) }
  }
  return rules
}
const rules = parseHeaders(fs.readFileSync(path.join(dist, '_headers'), 'utf8'))
const matches = (pattern, p) => new RegExp('^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(p)
http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  let file = path.join(dist, p)
  if (!file.startsWith(dist) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dist, 'index.html')
  const urlPath = file.endsWith('index.html') && !p.endsWith('index.html') ? p : p
  for (const r of rules) if (matches(r.pattern, urlPath)) for (const [k, v] of r.headers) res.setHeader(k, v)
  res.setHeader('Content-Type', MIME[path.extname(file)] || 'application/octet-stream')
  fs.createReadStream(file).pipe(res)
}).listen(port, () => console.log(`serving dist with _headers on http://127.0.0.1:${port}`))
