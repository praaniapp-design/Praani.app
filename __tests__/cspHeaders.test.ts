// eslint-disable-next-line @typescript-eslint/no-var-requires
const { buildPolicy, inlineScriptHashes } = require('../scripts/write-csp-headers.js')
import crypto from 'crypto'

const HTML = `<html><head><script>window.a=1</script><script src="/x.js"></script><script>
  window.b = 2
</script></head></html>`

describe('content security policy', () => {
  const env = {
    EXPO_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co',
  }
  const policy: string = buildPolicy(HTML, env)
  const directive = (name: string) => policy.split('; ').find((d) => d.startsWith(`${name} `)) ?? ''

  it('hashes each inline script and ignores external ones', () => {
    const hashes: string[] = inlineScriptHashes(HTML)
    expect(hashes).toHaveLength(2)
    const h = crypto.createHash('sha256').update('window.a=1', 'utf8').digest('base64')
    expect(hashes[0]).toBe(`'sha256-${h}'`)
  })
  it('never allows inline or eval scripts', () => {
    expect(directive('script-src')).not.toMatch(/unsafe-inline|unsafe-eval|\*\s|https:\s*$/)
    expect(directive('script-src')).toContain("'self'")
  })
  it('lets Razorpay checkout, the OTP widget and Supabase through', () => {
    expect(directive('script-src')).toContain('https://*.razorpay.com')
    expect(directive('script-src')).toContain('https://*.msg91.com')
    expect(directive('frame-src')).toContain('https://*.razorpay.com')
    expect(directive('connect-src')).toContain('https://abc.supabase.co')
    expect(directive('connect-src')).toContain('wss://abc.supabase.co')
  })
  it('allows Cloudflare Web Analytics and no stale audio hosts', () => {
    expect(directive('script-src')).toContain('https://static.cloudflareinsights.com')
    expect(directive('connect-src')).toContain('https://cloudflareinsights.com')
    expect(policy).not.toMatch(/cdn\.he/)
    expect(directive('media-src')).not.toMatch(/youtube/)
    expect(policy).not.toMatch(/youtube|ytimg/)
  })
  it('allows Google Identity Services (GIS) script, style, frame, and connect', () => {
    expect(directive('script-src')).toContain('https://accounts.google.com/gsi/client')
    expect(directive('style-src')).toContain('https://accounts.google.com/gsi/style')
    expect(directive('connect-src')).toContain('https://accounts.google.com/gsi/')
    expect(directive('frame-src')).toContain('https://accounts.google.com/gsi/')
  })
  it('blocks plugins, framing and base-tag tricks', () => {
    expect(directive('object-src')).toBe("object-src 'none'")
    expect(directive('frame-ancestors')).toBe("frame-ancestors 'none'")
    expect(directive('base-uri')).toBe("base-uri 'self'")
  })
})
