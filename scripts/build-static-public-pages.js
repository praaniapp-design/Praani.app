/**
 * Static, crawlable public pages for praani.app (Google OAuth brand verification and anyone without JS).
 *
 * Writes (committed, served by Cloudflare Pages as static files ahead of the SPA fallback):
 *   public/about-praani.html        -> served at /about-praani
 *   public/privacy-policy.html      -> served at /privacy-policy   (full Privacy policy from data/legal/documents.ts)
 *   public/terms-of-service.html    -> served at /terms-of-service (full Terms of use)
 *   public/refund-policy.html       -> served at /refund-policy    (full Refund policy)
 *
 * Flat .html files are used on purpose: Cloudflare Pages serves them at the extensionless URL with 200.
 * A folder form (about-praani/index.html) makes /about-praani answer 308 -> /about-praani/, and an explicit
 * _redirects rewrite to .../index.html is rejected as an infinite loop. So no _redirects change is needed.
 *
 * The legal text is rendered from data/legal/documents.ts, so re-run after editing that file:
 *   npm run build:static-pages          regenerate the pages
 *   npm run check:static-pages          fail if the committed pages are out of date
 *
 * The one addition on top of documents.ts is the "Google sign-in and Google user data" section on the
 * privacy page (GOOGLE_DATA_SECTION below). It is only added when documents.ts does not already mention
 * Google sign-in. If that wording moves into documents.ts, this section is skipped automatically.
 */
const fs = require('fs')
const path = require('path')
const { loadTs, root } = require('./static-public-pages.lib.js')

const { LEGAL_DOCUMENTS, LEGAL_UPDATED_ON } = loadTs('data/legal/documents.ts')
const { ProductCopy } = loadTs('constants/ProductCopy.ts')
const { AppConfig } = loadTs('constants/AppConfig.ts')
const { MEMBERSHIP_CORPORATE_RUPEES, MEMBERSHIP_FULL_RUPEES } = loadTs(
  'constants/MembershipPricing.ts'
)

const SITE = AppConfig.siteUrl
const SUPPORT = AppConfig.supportEmail

const PAGES = {
  about: { dir: 'about-praani', path: '/about-praani' },
  privacy: { dir: 'privacy-policy', path: '/privacy-policy' },
  terms: { dir: 'terms-of-service', path: '/terms-of-service' },
  refund: { dir: 'refund-policy', path: '/refund-policy' },
}

const GOOGLE_DATA_SECTION = {
  heading: 'Google sign-in and Google user data',
  paragraphs: [
    'Praani offers “Continue with Google” to create and sign in to your account. When you use it, Google shares your name, email address and profile picture with Praani.',
    'We use this Google user data only to create your Praani account and sign you in to it. We do not sell it, and we do not share it, except with the infrastructure providers needed to run Praani (hosting and authentication) or as required by Indian law.',
    `To delete your account and the data linked to it, open Profile → Manage data → Delete account in the app, or email ${SUPPORT}.`,
  ],
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Escape, then turn the support email and praani.app into links. */
function rich(value) {
  let html = esc(value)
  html = html.replace(
    new RegExp(SUPPORT.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'),
    `<a href="mailto:${SUPPORT}">${SUPPORT}</a>`
  )
  return html
}

const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`

const CSS = `
@font-face{font-family:'Fraunces';src:url('/fonts/Fraunces_500Medium.woff2') format('woff2');font-weight:500;font-display:swap}
@font-face{font-family:'Fraunces';src:url('/fonts/Fraunces_600SemiBold.woff2') format('woff2');font-weight:600;font-display:swap}
@font-face{font-family:'Inter';src:url('/fonts/Inter_400Regular.woff2') format('woff2');font-weight:400;font-display:swap}
@font-face{font-family:'Inter';src:url('/fonts/Inter_500Medium.woff2') format('woff2');font-weight:500;font-display:swap}
@font-face{font-family:'Inter';src:url('/fonts/Inter_600SemiBold.woff2') format('woff2');font-weight:600;font-display:swap}
:root{--bg:#0B1411;--surface:#14231D;--elevated:#1B2E26;--border:rgba(220,235,225,.14);--text:#EEF3EE;--text2:#9DB0A6;--muted:#869A90;--accent:#8FD1A8;--accent-deep:#3F6F58;--warm:#E9C98B}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font-family:'Inter',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;font-size:16px;line-height:1.65;-webkit-font-smoothing:antialiased;background-image:radial-gradient(90% 42% at 50% 0%,#1D3A2E 0%,rgba(11,20,17,0) 70%);background-repeat:no-repeat}
a{color:var(--accent);text-decoration:none}
a:hover{text-decoration:underline}
a:focus-visible,.btn:focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:6px}
.wrap{max-width:760px;margin:0 auto;padding:0 20px}
header.top{padding:22px 0 6px}
.brand{display:inline-flex;align-items:center;gap:12px;color:var(--text)}
.brand:hover{text-decoration:none}
.brand img{width:34px;height:46px;object-fit:contain;display:block}
.brand span{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:24px;letter-spacing:.01em}
main{padding:28px 0 40px}
.eyebrow{margin:0 0 10px;font-size:12px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:var(--accent)}
h1{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:clamp(34px,7vw,52px);line-height:1.08;letter-spacing:-.01em;margin:0 0 16px}
h2{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:clamp(22px,4.4vw,28px);line-height:1.2;margin:0 0 12px}
h3{font-size:17px;font-weight:600;margin:0 0 6px}
p{margin:0 0 14px;color:var(--text2)}
.lead{font-size:clamp(18px,3.6vw,21px);line-height:1.55;color:var(--text);max-width:620px}
.muted{color:var(--muted);font-size:14px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 28px;border-radius:999px;background:var(--accent);color:#0B1411;font-weight:600;font-size:17px;box-shadow:0 10px 30px rgba(143,209,168,.18)}
.btn:hover{text-decoration:none;background:#A3DCB8}
.hero{padding:26px 0 8px}
.hero .mark{width:72px;height:98px;object-fit:contain;display:block;margin:0 0 22px}
.hero .cta{margin-top:26px}
section.block{margin-top:44px}
.cards{display:grid;grid-template-columns:1fr;gap:14px;margin-top:18px}
.card{background:linear-gradient(180deg,var(--elevated) 0%,var(--surface) 100%);border:1px solid var(--border);border-radius:20px;padding:22px 22px 18px}
.card .tag{display:inline-block;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);margin-bottom:10px}
.price{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:40px;line-height:1;color:var(--text);margin:4px 0 6px}
.price small{font-family:'Inter',sans-serif;font-size:15px;font-weight:500;color:var(--text2);margin-left:6px}
ul.clean{list-style:none;padding:0;margin:12px 0 0}
ul.clean li{position:relative;padding:6px 0 6px 28px;color:var(--text2)}
ul.clean.features li{font-size:17px;color:var(--text);padding-top:8px;padding-bottom:8px}
ul.clean li::before{content:'';position:absolute;left:2px;top:14px;width:14px;height:8px;border-left:2px solid var(--accent);border-bottom:2px solid var(--accent);transform:rotate(-45deg)}
.note{margin-top:14px;color:var(--muted);font-size:14px}
.doc-head{padding:18px 0 8px;border-bottom:1px solid var(--border);margin-bottom:8px}
.doc-head h1{font-size:clamp(32px,6.5vw,44px)}
.doc-section{padding:26px 0 6px;border-bottom:1px solid var(--border)}
.doc-section:last-of-type{border-bottom:0}
.doc-section p:last-child{margin-bottom:18px}
.doc-section.added{background:rgba(143,209,168,.05);border:1px solid rgba(143,209,168,.22);border-radius:18px;padding:22px 22px 4px;margin-top:26px}
.backlinks{margin-top:36px;display:flex;flex-wrap:wrap;gap:10px}
.pill{display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:999px;border:1px solid var(--border);color:var(--text);font-size:14px;font-weight:500}
.pill:hover{text-decoration:none;border-color:rgba(143,209,168,.5)}
footer.site{border-top:1px solid var(--border);padding:28px 0 40px;margin-top:24px}
footer .foot-brand{display:flex;align-items:center;gap:10px;margin-bottom:14px}
footer .foot-brand img{width:22px;height:30px;object-fit:contain}
footer .foot-brand span{font-family:'Fraunces',Georgia,serif;font-weight:600;font-size:18px}
footer nav{display:flex;flex-wrap:wrap;gap:8px 22px;margin-bottom:14px}
footer nav a{color:var(--text2);font-size:15px}
footer nav a:hover{color:var(--accent)}
footer .legal{color:var(--muted);font-size:13px;margin:0}
@media (min-width:680px){.cards.two{grid-template-columns:1fr 1fr}.cards.three{grid-template-columns:1fr 1fr 1fr}}
`.trim()

function layout({ title, description, canonicalPath, body }) {
  const canonical = `${SITE}${canonicalPath}`
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index,follow">
<meta name="theme-color" content="#0B1411">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/og.png">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<style>
${CSS}
</style>
</head>
<body>
<header class="top"><div class="wrap">
<a class="brand" href="${
    PAGES.about.path
  }" aria-label="Praani"><img src="/brand/praani-mark.png" alt="" width="34" height="46"><span>Praani</span></a>
</div></header>
<main><div class="wrap">
${body}
</div></main>
${footer()}
</body>
</html>
`
}

function footer() {
  return `<footer class="site"><div class="wrap">
<div class="foot-brand"><img src="/brand/praani-mark.png" alt="" width="22" height="30"><span>Praani</span></div>
<nav aria-label="Policies and support">
<a href="${SITE}/">Open Praani</a>
<a href="${PAGES.about.path}">About Praani</a>
<a href="${PAGES.privacy.path}">${esc(ProductCopy.profile.privacy)}</a>
<a href="${PAGES.terms.path}">${esc(ProductCopy.profile.terms)}</a>
<a href="${PAGES.refund.path}">${esc(ProductCopy.profile.refund)}</a>
<a href="mailto:${SUPPORT}">${esc(ProductCopy.profile.support)}</a>
</nav>
<p class="legal">${esc(
    ProductCopy.about.supportBody
  )} <a href="mailto:${SUPPORT}">${SUPPORT}</a> · © Praani · praani.app</p>
</div></footer>`
}

function aboutPage() {
  const m = ProductCopy.membership
  const features = ProductCopy.paywall.valueProps
  const eligibility = LEGAL_DOCUMENTS.terms.sections.find((x) => x.heading === 'Eligibility')
    .paragraphs[0]
  const body = `<section class="hero">
<p class="eyebrow">${esc(ProductCopy.brand.companion)}</p>
<h1>Praani —<br>${esc(ProductCopy.brand.tagline)}</h1>
<p class="lead">${rich(ProductCopy.about.whatBody)}</p>
<div class="cta"><a class="btn" href="${SITE}/">${esc(ProductCopy.install.joinOpenApp)}</a></div>
</section>

<section class="block">
<h2>What you get</h2>
<ul class="clean features">
${features.map((f) => `<li>${esc(f)}</li>`).join('\n')}
</ul>
</section>

<section class="block">
<h2>Who it is for</h2>
<p>${esc(eligibility)}</p>
<ul class="clean">
<li>${esc(m.planCorporate)} — ${esc(m.planCorporateTag.toLowerCase())}</li>
<li>${esc(m.planStandard)} — ${esc(m.planStandardTag.toLowerCase())}</li>
</ul>
</section>

<section class="block">
<h2>Membership</h2>
<div class="cards two">
<div class="card">
<span class="tag">${esc(m.planCorporateTag)}</span>
<h3>${esc(m.planCorporate)}</h3>
<div class="price">${rupees(MEMBERSHIP_CORPORATE_RUPEES)}<small>${esc(
    m.planCorporatePeriod
  )}</small></div>
<ul class="clean">
${m.planCorporateBullets.map((b) => `<li>${esc(b)}</li>`).join('\n')}
</ul>
</div>
<div class="card">
<span class="tag">${esc(m.planStandardTag)}</span>
<h3>${esc(m.planStandard)}</h3>
<div class="price">${rupees(MEMBERSHIP_FULL_RUPEES)}<small>${esc(m.planPeriod)}</small></div>
<ul class="clean">
${m.planStandardBullets.map((b) => `<li>${esc(b)}</li>`).join('\n')}
</ul>
</div>
</div>
<p class="note">${esc(m.oneTimeNote)}. Prices are in Indian rupees and include applicable taxes.</p>
<div class="cta" style="margin-top:26px"><a class="btn" href="${SITE}/">${esc(
    ProductCopy.install.joinOpenApp
  )}</a></div>
</section>`
  return layout({
    title: 'About Praani — desk-day reset and wellness studio',
    description:
      'Praani is a digital wellness studio for yoga, breath, walking, sound, and guided resets. Corporate employee plan ₹1,999, others ₹3,999 for 12 months. One-time payment.',
    canonicalPath: PAGES.about.path,
    body,
  })
}

function privacySections() {
  const doc = LEGAL_DOCUMENTS.privacy
  const mentionsGoogle = doc.sections.some(
    (s) =>
      /google/i.test(s.heading) ||
      s.paragraphs.some((p) => /google sign-in|google user data/i.test(p))
  )
  const sections = doc.sections.slice()
  if (!mentionsGoogle) {
    const idx = sections.findIndex((s) => /sign in/i.test(s.heading))
    sections.splice(idx >= 0 ? idx + 1 : sections.length, 0, GOOGLE_DATA_SECTION)
  }
  return { doc, sections }
}

function legalPage(key) {
  let doc
  let sections
  if (key === 'privacy') {
    ;({ doc, sections } = privacySections())
  } else {
    doc = LEGAL_DOCUMENTS[key]
    sections = doc.sections
  }
  const page = PAGES[key]
  const body = `<div class="doc-head">
<p class="eyebrow">Praani · praani.app</p>
<h1>${esc(doc.title)}</h1>
<p>${rich(doc.summary)}</p>
</div>
${sections
  .map(
    (s) => `<section class="doc-section${s === GOOGLE_DATA_SECTION ? ' added' : ''}">
<h2>${esc(s.heading)}</h2>
${s.paragraphs.map((p) => `<p>${rich(p)}</p>`).join('\n')}
</section>`
  )
  .join('\n')}
<div class="backlinks">
<a class="pill" href="${PAGES.about.path}">About Praani</a>
<a class="pill" href="${SITE}/">${esc(ProductCopy.install.joinOpenApp)}</a>
</div>`
  const descriptions = {
    privacy: `Praani privacy policy, last updated ${LEGAL_UPDATED_ON}. What stays on your device, what we store, how Google sign-in data is used, and how to delete your account.`,
    terms: `Praani terms of use, last updated ${LEGAL_UPDATED_ON}. Membership, eligibility, acceptable use and liability for praani.app.`,
    refund: `Praani refund and cancellation policy, last updated ${LEGAL_UPDATED_ON}. One-time memberships, no auto-renew, and how to request a refund.`,
  }
  return layout({
    title: `${doc.title} — Praani`,
    description: descriptions[key],
    canonicalPath: page.path,
    body,
  })
}

function buildAll() {
  return {
    [PAGES.about.dir]: aboutPage(),
    [PAGES.privacy.dir]: legalPage('privacy'),
    [PAGES.terms.dir]: legalPage('terms'),
    [PAGES.refund.dir]: legalPage('refund'),
  }
}

function main() {
  const check = process.argv.includes('--check')
  const pages = buildAll()
  let stale = 0
  for (const [dir, html] of Object.entries(pages)) {
    const out = path.join(root, 'public', `${dir}.html`)
    const current = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null
    if (current === html) {
      console.log(`up to date  public/${dir}.html`)
      continue
    }
    if (check) {
      stale++
      console.error(`OUT OF DATE public/${dir}/index.html — run: npm run build:static-pages`)
      continue
    }
    fs.writeFileSync(out, html, 'utf8')
    console.log(`wrote       public/${dir}.html`)
  }
  if (stale) process.exit(1)
}

if (require.main === module) main()

module.exports = { buildAll, PAGES, GOOGLE_DATA_SECTION }
