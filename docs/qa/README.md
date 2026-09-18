# Praani pre-production QA program

## Launch now

**Start here for go-live:** [go-live-test-command.md](./go-live-test-command.md)  
Phased command (0–7) covering stuck/exit, premium wording, navigation, money, Welcome Kit claim, deep links, and SHIP / NO-GO.  
Paste the agent block from that file into Cursor Agent to run a phase.

**Also tick:** [launch-test-checklist.md](./launch-test-checklist.md) (onboarding → payment → Supabase rows)

---

**Master strategy:** [test-strategy.md](./test-strategy.md) (layers L0–L8, CI gates, entry/exit, ownership)  
**Risk register:** [risk-register.md](./risk-register.md) · **Traceability:** [traceability.md](./traceability.md)

**Product:** Praani (`praani.app`)  
**Codebase:** `wellness-main`  
**Payments:** Razorpay / membership checkout **are in scope** for security and correctness (price, auth, idempotency, RLS). Use Razorpay test mode and edge-function contract tests — not a server ₹1 shortcut.  
**Also in scope:** Functionality, navigation/back, media lifecycle, content routing, session chains, persistence, platforms, chaos, structured UX study, **premium copy / no-stuck UX**  
**Out of scope:** Visual design polish as a ship blocker; native store builds (see [release-review/deferred-native.md](./release-review/deferred-native.md))

**Rule:** Prefer finding defects. Never rubber-stamp “ready for production” without Phase 7 evidence.

---

## Severity

| Sev | Definition |
|-----|------------|
| **P0** | Crash, data loss, ghost media, core path blocked, wrong gated unlock, **or any incorrect charge / price bypass / auth bypass** |
| **P1** | Major flow broken / wrong content ID / back lands wrong place / paid user shown failure |
| **P2** | Edge / rare / awkward workaround |
| **P3** | Minor (usability block only if task fails) |

## Bug template

```text
Title:
Sev: P0|P1|P2|P3
Build/SHA:
Platform: web|android|ios + version
Module: breathe|yoga|meditate|walk|sounds|video|dailyflow|mood|cbt|habits|nav|media
Preconditions:
Steps:
Expected:
Actual:
Media still playing? Y/N
Evidence:
Frequency: always|intermittent
```

---

## Agents / roles

| # | Role | Owns |
|---|------|------|
| 1 | QA Lead | Plan, severity, Go/No-Go |
| 2 | Smoke & Navigation | Back stack, tabs, modals, deep links |
| 3 | Media Lifecycle | Audio/video stop on leave |
| 4 | Session Flow | Daily Flow, Mood, CBT, Reset chain |
| 5 | Library & Catalog | Each modality open correct IDs |
| 6 | Composer & State | Daily Flow save/persist/custom Start |
| 7 | Platform | Web / Android / iOS / PWA |
| 8 | Reliability / Chaos | Offline, kill mid-session, slow net |
| 9 | UX Research (~100) | Task success / friction |
| 10 | Automation | Jest + critical E2E |
| 11 | Release Gate | Final Go/No-Go |

---

## Phases

| Phase | Name | Exit |
|-------|------|------|
| **0** | Freeze & baseline | SHA locked; matrix; severity agreed |
| **1** | Basic smoke (nav + media + correct open) | P0 = 0 on smoke matrix |
| **2** | Library & session depth | Per-library happy + abandon signed |
| **3** | Cross-flow & state | Persist + multi-flow green |
| **4** | Platform & chaos | No crash loops; limits documented |
| **5** | Agent swarm (module specialists) | Coverage % + P0/P1 closed/waived |
| **6** | ~100-user task study | Top frictions → tickets |
| **7** | Release gate | Go only if criteria met |

### Phase 7 Go criteria
- P0 = 0  
- P1 = 0 or written waiver + owner  
- Media-on-back matrix 100% on ship platforms  
- Custom Daily Flow Start verified  
- Deep-link smoke pass  
- Phase 6 critical themes fixed or deferred with owner  

### Automatic No-Go
Ghost audio; broken custom Daily Flow Start; crash on common library open; Home back-stack trap.

---

## Calendar (lean)

| Days | Work |
|------|------|
| 0–1 | Phase 0 + Phase 1 start |
| 2–4 | Phase 1 done + Phase 2 |
| 5–7 | Phase 3–4 |
| 8–12 | Phase 5 + fix cycle |
| 10–14 | Phase 6 (overlap OK) |
| 15 | Phase 7 |

---

## Related files
- **[Go-live test command](./go-live-test-command.md)** ← launch from here  
- **[Go-live run 2026-09-18](./go-live-run-status-2026-09-18.md)** — SHIP WITH WAIVERS  
- **[Launch checklist](./launch-test-checklist.md)** (payment + Supabase verify)  
- **[Test strategy](./test-strategy.md)** (L0–L8, gates, ownership)  
- [Risk register](./risk-register.md) · [Traceability](./traceability.md)  
- [Phase 0 baseline](./phase-0-baseline.md)  
- [Phase 1 smoke checklist](./phase-1-smoke-checklist.md)  
- [Media stop matrix](./media-stop-matrix.md)  
- [Findings log](./findings-log.md)  
- [Agent prompts](./agent-prompts.md)  
- [100-user study script](./phase-6-user-study.md)  
- **[Release review program R1–R7](./release-review/README.md)** (web/PWA ship gate)  
