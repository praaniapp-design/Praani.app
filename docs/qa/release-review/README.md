# Praani Release Review Program (web/PWA)

**Extends:** [../README.md](../README.md) (Phases 0–7)  
**Findings:** append to [../findings-log.md](../findings-log.md) as `F-020+`  
**Ship target:** web/PWA at `praani.app`  
**Out of scope:** Razorpay checkout; native store builds (see [deferred-native.md](./deferred-native.md)); billing gates (`EXPO_PUBLIC_BILLING_DISABLED=true`)

## Agent policy

1. **Audit and report only** — agents do not edit application code.
2. Every row needs evidence (URL, command output, screenshot note, or file:line).
3. Coverage accounting: `attempted / total` rows per checklist.
4. Prefer defects over reassurance. Never claim Go without R7 evidence.
5. Severity: reuse [../README.md](../README.md) P0–P3 definitions.

## Phases

| Phase | Checklist | Exit |
|-------|-----------|------|
| **R1** | [R1-code-health.md](./R1-code-health.md) | `npm run typecheck` = 0 errors; CI workflows use npm/Node 20 |
| **R2** | [R2-dead-code.md](./R2-dead-code.md) | Orphan routes decided; dead components removed; TS error count drops |
| **R3** | [R3-theme-contract.md](./R3-theme-contract.md) | Theme token Jest test green; no missing token refs in shipping code |
| **R4** | [R4-deep-links.md](./R4-deep-links.md) | All linking paths: valid OK, missing/garbage → safe UI (no crash) |
| **R5** | [R5-content-integrity.md](./R5-content-integrity.md) | Sound catalog resolved; bundled audio off Netlify; load-failure UI |
| **R6** | [R6-web-compat.md](./R6-web-compat.md) | Walk desktop handled; banner arbitration; KAV; a11y gaps closed |
| **R7** | [R7-release-gate.md](./R7-release-gate.md) | Phase 1 smoke + media matrix re-run; Go/No-Go signed |

## Execution rhythm

```
Agent audit (phase N) → findings-log → fix cycle → human sign-off → phase N+1
```

R1 → R2 → R3 are sequential. R4, R5, R6 may run in parallel after R3.

## Go criteria (R7)

- `npm run typecheck` — 0 errors
- `npm run lint` — 0 errors (warnings documented)
- `npx jest --watchAll=false` — green
- P0 = 0; P1 = 0 or waived with owner
- Media-stop matrix 100% on web
- Custom Daily Flow Start verified
- Deep-link smoke: no param-crash routes
- Native deferrals listed in [deferred-native.md](./deferred-native.md)

## Related

- [baseline.md](./baseline.md) — measured numbers at program start
- [agent-prompts.md](./agent-prompts.md) — deployable agent prompts per phase
- [deferred-native.md](./deferred-native.md) — native-only gaps
