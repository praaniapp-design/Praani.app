/** Moment orb / button / entrance CSS — ported from praani-app +html.tsx */
export const MOMENT_PREMIUM_CSS = `

html, body, #root { height: 100%; }
body {
  margin: 0;
  background: #F8F1E4;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
:root {
  --e-out: cubic-bezier(.16,1,.3,1);
  --e-io: cubic-bezier(.65,0,.35,1);
  --e-soft: cubic-bezier(.37,0,.63,1);
}

/* ---------- Living orb ---------- */
.praani-orb-wrap {
  position: relative;
  display: grid;
  place-items: center;
  transition: opacity .9s var(--e-io);
}
.praani-orb-wrap.dim { opacity: .72; }
.praani-orb-halo,
.praani-orb-aura,
.praani-orb-breath,
.praani-orb-flare,
.praani-orb-ripple {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}
.praani-orb-halo {
  inset: -52%;
  background: radial-gradient(closest-side, var(--glow) 0%, var(--glow) 22%, transparent 100%);
  animation: praani-glow 10s infinite;
  will-change: transform, opacity;
}
.praani-orb-aura {
  inset: -17%;
  box-shadow: inset 0 0 0 1px var(--line);
  animation: praani-aura 10s infinite;
  will-change: transform, opacity;
}
.praani-orb-aura.a2 {
  inset: -33%;
  animation-delay: -.6s;
  opacity: .6;
}
.praani-orb-breath {
  inset: 0;
  animation: praani-breath 10s infinite;
  will-change: transform;
}
.praani-orb-mist {
  position: absolute;
  inset: -5%;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--c2) 55%, transparent 100%);
  filter: blur(18px);
  opacity: .85;
}
.praani-orb-core {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  overflow: hidden;
  isolation: isolate;
  background:
    radial-gradient(circle at 36% 30%, var(--c1) 0%, transparent 46%),
    radial-gradient(circle at 50% 56%, var(--c2) 0%, var(--c2) 36%, var(--c3) 100%);
  box-shadow:
    inset 0 -26px 60px -18px var(--deep),
    0 34px 80px -34px var(--deep);
  -webkit-mask-image: -webkit-radial-gradient(white, black);
}
.praani-orb-core::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.22),
    inset 0 10px 34px rgba(255,255,255,.22);
}
.praani-orb-drift {
  position: absolute;
  inset: -30%;
  border-radius: 50%;
  will-change: transform;
}
.praani-orb-drift.d1 {
  background: radial-gradient(circle at 30% 30%, var(--c1) 0%, transparent 30%);
  opacity: .9;
  animation: praani-spin 23s linear infinite;
}
.praani-orb-drift.d2 {
  background: radial-gradient(circle at 72% 68%, var(--c3) 0%, transparent 32%);
  opacity: .75;
  animation: praani-spin 37s linear infinite reverse;
}
.praani-orb-drift.d3 {
  background: radial-gradient(circle at 64% 26%, rgba(255,255,255,.55) 0%, transparent 22%);
  opacity: .55;
  animation: praani-spin 17s linear infinite;
}
.praani-orb-sheen {
  position: absolute;
  left: 18%;
  top: 8%;
  width: 46%;
  height: 30%;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(255,255,255,.55), transparent);
  opacity: .55;
  transform: rotate(-22deg);
}
.praani-orb-specks {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 1.8s;
  pointer-events: none;
}
.praani-orb-specks.on { opacity: 1; }
.praani-orb-specks i {
  position: absolute;
  width: 1.6px;
  height: 1.6px;
  border-radius: 50%;
  background: #fff;
  animation: praani-twinkle 4s ease-in-out infinite;
}
.praani-orb-flare {
  inset: -34%;
  background: radial-gradient(closest-side, rgba(238,243,238,0.06) 0%, var(--c1) 22%, var(--glow) 46%, transparent 100%);
  opacity: 0;
}
.praani-orb-flare.go {
  animation: praani-flare 5s cubic-bezier(.33,1,.68,1) both;
}
.praani-orb-ripple {
  inset: 0;
  box-shadow: inset 0 0 0 1.5px var(--c2);
  opacity: 0;
}
.praani-orb-ripple.go {
  animation: praani-ripple 2.4s var(--e-out) both;
}
.praani-orb-ripple.r2.go { animation-delay: .25s; }

/* Session-mode orb (smaller, softer sheen on dark bloom) */
.praani-orb-wrap.session .praani-orb-halo {
  inset: -45%;
  animation: none;
  opacity: .5;
  transform: scale(.62);
  background: radial-gradient(closest-side, var(--glow) 0%, var(--glow) 30%, transparent 100%);
}
.praani-orb-wrap.session .praani-orb-core {
  transform: scale(.58);
  box-shadow: inset 0 -24px 60px -18px var(--deep), 0 0 60px -10px var(--glow);
}
.praani-orb-wrap.session .praani-orb-drift.d1 { opacity: .6; }
.praani-orb-wrap.session .praani-orb-drift.d3 { opacity: .3; }
.praani-orb-wrap.session .praani-orb-sheen { opacity: .35; }
.praani-orb-wrap.session .praani-orb-core::after {
  box-shadow: inset 0 0 0 1px rgba(255,255,255,.1), inset 0 10px 34px rgba(255,255,255,.12);
}
.praani-orb-wrap.session .praani-orb-aura { display: none; }
.praani-orb-wrap.session .praani-orb-breath {
  animation: none;
}

/* Soft primary button */
.praani-btn {
  position: relative;
  width: 100%;
  height: 58px;
  border-radius: 999px;
  border: 0;
  cursor: pointer;
  font-family: Inter, system-ui, sans-serif;
  font-size: 16.5px;
  font-weight: 600;
  letter-spacing: -.01em;
  color: var(--btnInk);
  background: linear-gradient(180deg, var(--btn1), var(--btn2));
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.5),
    inset 0 -1px 0 rgba(0,0,0,.06),
    0 14px 30px -14px var(--deep);
  transition: transform .35s var(--e-out);
  display: flex;
  align-items: center;
  justify-content: center;
}
.praani-btn::before {
  content: "";
  position: absolute;
  inset: -14px -4px;
  z-index: -1;
  border-radius: 999px;
  background: radial-gradient(closest-side, var(--glow), transparent);
  filter: blur(10px);
  animation: praani-glow 10s infinite;
}
.praani-btn:active { transform: scale(.975); }
.praani-btn:focus-visible {
  outline: 2px solid var(--deep);
  outline-offset: 3px;
}
.praani-btn:disabled { opacity: .55; cursor: default; }
a:focus-visible, button:focus-visible, [role="button"]:focus-visible, [role="link"]:focus-visible {
  outline: 2px solid rgba(42,32,23,.45);
  outline-offset: 3px;
}

/* Session bloom backdrop — extra stops reduce banding on phone OLED */
.praani-bloom {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(circle at 50% 42%, var(--c3) 0%, var(--deep) 24%, var(--deep) 44%, var(--deep2) 74%, var(--deep2) 100%);
  opacity: 1;
}
.praani-bloom.warm {
  background:
    radial-gradient(circle at 40% 36%, var(--c1) 0%, var(--c2) 34%, var(--c3) 100%);
}

/* Chip glass */
.praani-chip {
  -webkit-backdrop-filter: blur(16px) saturate(1.3);
  backdrop-filter: blur(16px) saturate(1.3);
}

/* Right Now need chips — never shrink / wrap mid-glyph */
.praani-need-chip {
  flex-shrink: 0 !important;
  white-space: nowrap;
}
.praani-need-chip * {
  white-space: nowrap;
}
.praani-need-scroll {
  -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 calc(100% - 52px), rgba(0,0,0,.35) calc(100% - 22px), transparent 100%);
  mask-image: linear-gradient(90deg, #000 0%, #000 calc(100% - 52px), rgba(0,0,0,.35) calc(100% - 22px), transparent 100%);
}

/* Luminous glass cards — column stack so RN Text never glues inline */
.praani-glass {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  width: 100%;
  box-sizing: border-box;
}
.praani-glass > * {
  position: relative;
  max-width: 100%;
}

/* Session bloom grain — Moment atmosphere on dark field */
.praani-session-grain {
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
  background-repeat: repeat;
  background-size: 180px 180px;
  mix-blend-mode: soft-light;
}

/* Ring halo pulse for walk / yoga / clear */
.praani-ring-halo {
  will-change: transform, opacity;
}

/* Soft palette / time wash transitions */
.praani-wash {
  transition: background-color 1.6s cubic-bezier(.65,0,.35,1), background 1.6s cubic-bezier(.65,0,.35,1), opacity 1.6s cubic-bezier(.65,0,.35,1);
}

@keyframes praani-breath {
  0%   { transform: scale(.93); animation-timing-function: cubic-bezier(.42,0,.38,1); }
  40%  { transform: scale(1.045); animation-timing-function: cubic-bezier(.45,0,.4,1); }
  100% { transform: scale(.93); }
}
@keyframes praani-glow {
  0%   { opacity: .5; transform: scale(.9); animation-timing-function: cubic-bezier(.42,0,.38,1); }
  40%  { opacity: 1; transform: scale(1.07); animation-timing-function: cubic-bezier(.45,0,.4,1); }
  100% { opacity: .5; transform: scale(.9); }
}
@keyframes praani-aura {
  0%   { opacity: .35; transform: scale(.9); animation-timing-function: cubic-bezier(.42,0,.38,1); }
  40%  { opacity: 1; transform: scale(1.07); animation-timing-function: cubic-bezier(.45,0,.4,1); }
  100% { opacity: .35; transform: scale(.9); }
}
@keyframes praani-spin { to { transform: rotate(360deg); } }
@keyframes praani-flare {
  0%   { opacity: 0; transform: scale(.7); }
  9%   { opacity: 1; transform: scale(1); }
  40%  { opacity: .62; transform: scale(1.12); }
  100% { opacity: 0; transform: scale(1.3); }
}
@keyframes praani-ripple {
  0%   { opacity: .9; transform: scale(1); }
  100% { opacity: 0; transform: scale(1.9); }
}
@keyframes praani-twinkle {
  0%,100% { opacity: .08; transform: scale(.7); }
  50%     { opacity: .85; transform: scale(1); }
}
@keyframes praani-wordIn {
  from { opacity: 0; transform: translateY(.38em); }
  to   { opacity: 1; transform: none; }
}

@media (prefers-reduced-motion: reduce) {
  .praani-orb-halo,
  .praani-orb-aura,
  .praani-orb-breath,
  .praani-orb-drift,
  .praani-btn::before,
  .praani-orb-specks i {
    animation: none !important;
  }
  .praani-orb-flare.go {
    animation: praani-fadeFlare 1.6s linear both !important;
  }
  .praani-orb-ripple.go { animation: none !important; }
}
@keyframes praani-fadeFlare {
  0% { opacity: 0; } 20% { opacity: .8; } 100% { opacity: 0; }
}

@keyframes praani-fadeOnly { from { opacity: 0; } to { opacity: 1; } }

/* Caption + action entrances (home) */
.praani-caption-in {
  animation: praani-riseIn .65s var(--e-out) both;
}
.praani-acts-in {
  animation: praani-riseIn .7s var(--e-out) .08s both;
}
/* Soft secondary-screen entrances */
.praani-soft-in {
  animation: praani-riseIn .75s var(--e-out) .1s both;
}
.praani-soft-in-late {
  animation: praani-riseIn .8s var(--e-out) .26s both;
}
.praani-card-in {
  animation: praani-riseIn .7s var(--e-out) both;
}
@keyframes praani-riseIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}

/* Session bloom expand */
.praani-bloom {
  animation: praani-bloomIn 1.05s var(--e-io) both;
}
@keyframes praani-bloomIn {
  from { opacity: .55; transform: scale(.42); border-radius: 50%; }
  to { opacity: 1; transform: scale(1); }
}

/* Guide crossfade helper */
.praani-guide {
  transition: opacity .55s var(--e-io), transform .55s var(--e-io);
}


/* AppDock glass chrome */
.praani-dock {
  -webkit-backdrop-filter: blur(18px) saturate(1.35);
  backdrop-filter: blur(18px) saturate(1.35);
}

/* Soft typography optical sizing on Fraunces surfaces */
.praani-display {
  font-optical-sizing: auto;
  font-variation-settings: "SOFT" 50, "WONK" 0;
  letter-spacing: -0.014em;
}

/* Desk-family solid luminous mass — zone squash + layered volume (Senior must-fixes) */
.praani-desk-core {
  overflow: hidden;
  isolation: isolate;
  -webkit-mask-image: -webkit-radial-gradient(white, black);
  mask-image: radial-gradient(white, black);
}
/* Glass rim / limb darkening — silhouette as form, not glow puddle */
.praani-desk-core::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  pointer-events: none;
  box-shadow:
    inset 0 0 0 1px rgba(255,248,239,.24),
    inset 0 10px 28px rgba(255,248,239,.16),
    inset 0 -16px 26px rgba(74,40,12,.22);
}
.praani-desk-drift {
  position: absolute;
  inset: -30%;
  border-radius: 50%;
  will-change: transform;
  pointer-events: none;
}
.praani-desk-sheen {
  pointer-events: none;
}
@keyframes praani-desk-bloom {
  0%   { opacity: .32; transform: scale(.96); animation-timing-function: cubic-bezier(.42,0,.38,1); }
  42%  { opacity: .5; transform: scale(1.04); animation-timing-function: cubic-bezier(.45,0,.4,1); }
  100% { opacity: .32; transform: scale(.96); }
}
@keyframes praani-desk-core {
  0%   { opacity: .94; transform: scale(.97); animation-timing-function: cubic-bezier(.42,0,.38,1); }
  40%  { opacity: 1; transform: scale(1.03); animation-timing-function: cubic-bezier(.45,0,.4,1); }
  100% { opacity: .94; transform: scale(.97); }
}
@keyframes praani-desk-sheen {
  0%,100% { opacity: .5; transform: rotate(-20deg) scale(.98); }
  50%     { opacity: .7; transform: rotate(-20deg) scale(1.03); }
}
@keyframes praani-desk-drift {
  to { transform: rotate(360deg); }
}

@media (prefers-reduced-motion: reduce) {
  .praani-caption-in, .praani-acts-in, .praani-bloom,
  .praani-soft-in, .praani-soft-in-late, .praani-card-in {
    animation: praani-fadeOnly .5s linear both !important;
  }
  .praani-ring-halo { animation: none !important; opacity: .5 !important; }
  .praani-desk-bloom, .praani-desk-core, .praani-desk-sheen,
  .praani-desk-drift {
    animation: none !important;
  }
}

`;
