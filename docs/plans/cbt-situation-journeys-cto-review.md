# Clear your head — CTO review brief

**Product:** Praani (`praani.app`)  
**Feature:** Prebuilt CBT / skills **situation journeys** → **solution cards**  
**Status:** v1 shipped in app (Home entry live)  
**Audience for this doc:** CTO + product review — intention, current design, content inventory, and how to harden the algorithm next  

---

## 1. Intention (why this exists)

Praani already has strong **practice libraries** (breathe, yoga, meditate, walk, video) and **Daily Flow / Mood Journey** routing into those libraries.

Users still hit **situational mental knots** that are not solved by “open a practice”:

- Boss gave hard feedback  
- Can’t stop worrying  
- Putting something off  
- Being harsh on myself  

**Intention of this layer**

| We want | We do **not** want |
|--------|---------------------|
| A **guided decision path** (forced-choice questions) | Free-text chat or AI-generated advice at runtime |
| **Prewritten solution cards** (plans, scripts, reframes) | Dumping users into breathe/yoga as the “answer” |
| Content grounded in **established CBT / skills frameworks** | Claiming diagnosis, treatment, or therapy replacement |
| Something that feels like a **workbook turned into an app** | A meme punchline (“don’t worry”) with no useful leaf |
| Expandable **content graph** authors can grow | One opaque model that nobody can audit |

**One-line product promise**

> “Tell us what’s going on in taps — we give you clear next-step cards from a prebuilt playbook.”

**Clinical / liability stance (must stay explicit in product)**

- Self-help skill guidance adapted from public CBT / DBT / ACT / PST structures  
- **Not** medical advice, **not** a substitute for therapy  
- Card wording is **original Praani copy**; frameworks are cited internally (`sourceNote`), not pasted from copyrighted workbooks  

---

## 2. How it is involved now (live wiring)

### User path

```
Home
  → practice carousel (yoga / breathe / meditate / habits)
  → [Situation guide] “Clear your head”     ← NEW (above Video library)
  → [Video library]                         ← existing
       ↓
CbtJourneyHub  (“What’s going on?”)
       ↓
CbtJourneyPlay  (Question 1…N → solution cards)
       ↓
Done → Home  |  Answer again  |  Pick another situation
```

### Code map

| Piece | Location |
|-------|----------|
| Journey + card data | `data/cbtJourneys/*.ts` + `index.ts` |
| Types / graph helpers | `data/cbtJourneys/types.ts` |
| Hub UI | `screens/CbtJourneyHubScreen.tsx` |
| Player UI | `screens/CbtJourneyPlayScreen.tsx` |
| Home entry | `components/home/studio/StudioModalityRow.tsx` (`onOpenMindTools`) |
| Home wire | `screens/Home/concepts/HomeConceptStudio.tsx` → `navigateMain('CbtJourneyHub')` |
| Routes | `CbtJourneyHub`, `CbtJourneyPlay` in `types.tsx` / `MainNavigator.tsx` |
| Deep links | `clear-head`, `clear-head/:journeyId` |

### Runtime algorithm (v1 — deliberately simple)

1. Load journey by `journeyId`  
2. Show `startNodeId` question  
3. User picks an **option** with a `next` pointer  
4. If `next` is another node id → show that question  
5. If `next` is `cards:id1+id2` → resolve prewritten cards and show them  
6. No scoring, no ML, no free text, no personalization beyond the path taken  

**Why v1 is this simple**

- Auditable and reviewable by clinical / content advisors  
- Zero hallucination risk  
- Fast to author and ship  
- Proves UX before investing in a heavier engine  

### What this is *not* wired to (on purpose)

- Does **not** auto-start Daily Flow, Mood Journey, or modality sessions  
- Does **not** log clinical notes to a care team  
- Does **not** adapt by demographics, diagnosis, or prior answers across days (yet)  

---

## 3. Content inventory (v1) — for review

### Journeys

| ID | User-facing title | Domain | Framework backbone (internal) | Depth |
|----|-------------------|--------|-------------------------------|-------|
| `boss-scolded` | Boss gave hard feedback | Work | Check-the-facts + Problem-Solving Therapy + DEAR MAN–style scripts | ~6 questions, branching; multi-card leaves |
| `cannot-stop-worrying` | Can’t stop worrying | Worry | CBT worry decision tree | Short tree; park / act / accept leaves |
| `putting-things-off` | Putting something off | Avoid | Behavioral activation + implementation intentions + perfectionism CBT | Medium |
| `harsh-self-talk` | Being hard on myself | Self | Cognitive restructuring / fair-friend scripts | Medium |

### Card kinds (solution vocabulary)

| Kind | Meaning on card |
|------|-----------------|
| `plan` | Concrete steps |
| `script` | What to say / write |
| `reframe` | Fairer thought |
| `boundary` | Assertive / protective language |
| `park` | Delay / schedule / stop rumination |
| `facts` | Separate fact vs story |

### Example leaf (Boss path — illustrative)

Path sketch: *Work deliverable → can fix in 24h → own it and show a plan*  
→ Cards such as **24-hour repair plan** + **Short status line** (prewritten bullets).

Full copy lives in `data/cbtJourneys/bossScolded.ts` (and sibling files) for line-by-line review.

---

## 4. Success criteria for v1 (product)

- User understands entry without jargon (“Clear your head” / situation names)  
- Every path ends on **useful cards**, never an empty state or joke-only punchline  
- Home placement is visible next to Video library without stealing Daily Flow  
- Content is reviewable as static files (CTO / advisor can diff PRs)  
- Disclaimer visible on hub  

---

## 5. Ask the CTO agent — how to go deeper

Use this section as the **brief for a CTO / architecture agent**. Goal: move from “simple tree” toward **high-coverage, high-correctness** situation algorithms — still **prebuilt / deterministic** unless we explicitly choose AI with guardrails.

### 5.1 Primary question

> How do we evolve this into a **more complex, theory-correct decision system** that reaches **as many real-life situations as practical**, with **the most accurate possible replies**, without becoming an unsafe or unauditable chatbot?

### 5.2 Constraints the CTO agent must respect

1. **Prefer deterministic content** (graphs, rules, card libraries) over open-ended LLM answers  
2. If AI is proposed, it must be **constrained** (retrieve card IDs only / fill slots from approved templates) — never free clinical advice  
3. Must remain **reviewable** (every leaf traceable to framework + author)  
4. Must scale **authoring** (editors, not engineers, for most new situations)  
5. Must define **coverage vs correctness** tradeoffs (more situations ≠ better if leaves are wrong)  
6. Must address **edge cases**: crisis language, abuse, self-harm, legal/HR, medical — **escalate / redirect**, don’t “solve” in-app  
7. Must stay aligned with Praani brand and **praani.app** as the product surface  

### 5.3 Evaluation dimensions (ask the agent to score options)

| Dimension | Question |
|-----------|----------|
| Correctness | How do we maximize “right leaf for this path” vs popular but wrong advice? |
| Coverage | How do we map the long tail of situations without 10,000 handwritten trees? |
| Complexity | Decision DAG, scoring, multi-axis state, hierarchical taxonomies? |
| Personalization | Session-only vs persisted preferences / prior journeys — what’s safe? |
| Governance | Clinical review workflow, versioning, A/B of cards, kill switches |
| Measurement | What telemetry proves a card helped (without being creepy)? |
| Cost / ops | Authoring tooling, CMS, translation, localization |
| Risk | Misadvice, dependency, regulatory (wellness vs medical device claims) |

### 5.4 Candidate architectures — ask which combination is best

Ask the CTO agent to compare and recommend **most possible ways**, including hybrids:

#### A. Deeper handcrafted graphs (status quo ×10)
- More nodes, multi-select where needed, gated “safety screens”  
- Pros: maximum auditability  
- Cons: authoring cost; coverage ceiling  

#### B. Situation taxonomy + shared subroutines
- Top: domain pick (Work / Worry / Avoid / Self / Relationship…)  
- Mid: reusable modules (Anger gate, Facts vs story, DEAR MAN pack, Worry park)  
- Leaf: compose 1–3 cards from a **shared card library**  
- Pros: DRY correctness; faster coverage  
- Cons: needs good ontology design  

#### C. Multi-axis state machine (not a single tree)
- Track axes while asking: *controllability, time-urgency, emotion intensity, interpersonal risk, certainty*  
- Rules engine maps axis vector → card bundle  
- Pros: fewer duplicate questions; theory-aligned (PST / worry tree / check-the-facts)  
- Cons: harder to explain to users; needs careful UX  

#### D. Card retrieval with hard filters (deterministic “RAG” without LLM)
- Tag every card with: domain, emotion, controllability, audience, do-not-use-when  
- Questions set tags → retrieve ranked card set by rules  
- Pros: scalable leaves; still auditable  
- Cons: ranking quality depends on tag discipline  

#### E. Template slots (structured fill-in, still prebuilt)
- Cards with slots: `[person]`, `[deadline]`, `[ask]` chosen from **chip lists** (not free text)  
- Pros: feels personal; still controlled  
- Cons: more UI complexity  

#### F. LLM as **compiler / authoring assistant** only (offline)
- Humans + AI draft trees/cards offline; humans approve; runtime stays static  
- Pros: speed of content creation; runtime safety  
- Cons: still need review bandwidth  

#### G. LLM at runtime with **strict tool-use** (only if CTO accepts risk)
- Model may **only** return approved `card_ids` / next `node_id` from a schema  
- Reject any free prose not in allowlist  
- Pros: flexible routing  
- Cons: jailbreak / drift risk; needs eval harness and monitoring  

#### H. Expert system / production rules (classic CBT worksheets as rules)
- Encode Beck / PST / Linehan decision tables as explicit rules  
- Pros: “textbook correct” when rules are faithful  
- Cons: brittle; needs clinical owner  

#### I. Progressive profiling + journey memory
- Remember last domains/cards used; bias next hub ranking  
- Pros: feels smarter  
- Cons: privacy, stale advice, confirmation loops  

#### J. External protocol licensing
- License a validated digital CBT protocol / workbook publisher  
- Pros: credibility, speed on coverage  
- Cons: cost, brand fit, integration lock-in  

### 5.5 “Absolute correct reply” — ask the agent to redefine this

“Absolute correct” is not realistic for human psychology. Ask the CTO agent to propose a **practicable correctness bar**, for example:

1. **Path-correct** — given the answers, the leaf matches the intended protocol  
2. **Harm-avoidant** — never suggests unsafe / illegal / confrontational-without-context actions in high-risk branches  
3. **Actionable** — every leaf has ≥1 concrete next step  
4. **Non-overclaiming** — language stays wellness/self-help  
5. **Evaluated** — golden-path test suite + expert review sample  

Ask for a **test strategy**: golden journeys, adversarial answers, crisis keyword gates, card lint rules (banned phrases, missing disclaimer domains).

### 5.6 Coverage strategy — “reach everyone”

Ask the CTO agent for a phased coverage plan:

| Phase | Goal |
|-------|------|
| P0 | Work + worry + avoidance + self-talk (done in spirit) |
| P1 | Relationships, money stress, health-anxiety *non-diagnostic*, sleep rumination, social performance |
| P2 | Long-tail via taxonomy + shared modules (not one tree per meme) |
| P3 | Locale / culture variants of scripts (India workplace norms, etc.) |

Ask: **minimum card library size** and **minimum module set** to cover ~80% of Home taps with high leaf quality.

### 5.7 Explicit deliverables we want back from the CTO agent

1. Recommended **target architecture** (pick/combine A–J) with rationale  
2. **Data model** evolution (beyond current `nodes` + `cards:`)  
3. **Authoring workflow** (who writes, who reviews, what tooling)  
4. **Safety / escalation** design  
5. **Correctness evaluation** plan (automated + human)  
6. **Roadmap** (30 / 60 / 90 days) with effort estimate  
7. Clear **no-go** list (what we should never automate)  

---

## 6. Suggested prompt to paste to the CTO agent

```text
You are advising Praani (praani.app), a wellness app.

We shipped v1 “Clear your head”: forced-choice CBT situation journeys ending in
prewritten solution cards (no AI at runtime, no free text). Home entry sits above
Video library. Data lives in data/cbtJourneys/. Journeys today: boss feedback,
worry, procrastination, harsh self-talk.

Read the brief: docs/plans/cbt-situation-journeys-cto-review.md

Recommend how to evolve this into a more complex, theory-aligned algorithm that
maximizes coverage and correctness while remaining auditable and safe.
Compare architectures (handcrafted graphs, shared modules, multi-axis state,
deterministic retrieval, template slots, offline LLM authoring, runtime LLM with
strict card-id tool use, production rules, licensing).
Redefine “correct reply” as a measurable bar.
Give a 30/60/90 plan, data model changes, safety gates, and explicit no-gos.
Prefer deterministic systems unless you can prove a constrained-AI design is safer.
```

---

## 7. Open product decisions (for CTO + founder sync)

1. Keep this layer **forever separate** from practice libraries, or allow optional “also regulate” footer later?  
2. Who is the **clinical / content owner** of card truth?  
3. Do we invest first in **more journeys** or in **engine complexity**?  
4. India-first workplace scripts — prioritize in P1?  
5. Analytics: only funnel (start/complete) vs card-level thumbs up?  

---

## 8. Appendix — v1 schema (current)

```ts
CbtJourney = {
  id, title, subtitle, domain, sourceNote, startNodeId,
  nodes: [{ id, prompt, hint?, options: [{ id, label, next }] }],
  cards: [{ id, kind, title, lead, bullets[] }]
}

// next = "<nodeId>" | "cards:<cardId>+<cardId>"
```

This is enough for v1. Any CTO recommendation should state whether to **keep this schema** and layer rules on top, or **migrate** to modules / axis state / card retrieval.
