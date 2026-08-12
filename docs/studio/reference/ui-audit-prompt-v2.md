# Studio UI Audit v2 — Craft, Complexity & Familiarity (enhanced, project-bound)

_This replaces the generic v1 audit prompt. v1 was run on 2026-08-12 (results: `ui-craft-audit-2026-08-12.md`); the gaps found while running it are folded in below. Hand this to an audit agent on the strongest model; it spawns subagents for muscle work._

**Fill in:**
- `UI_SOURCE` = `apps/studio/src` (pages/editor, pages/library, app) + `packages/ui/src` (tokens, base, fonts)
- `RUNNING_APP` = `http://localhost:5175` (`pnpm --filter @katib/studio dev`)
- `PLANNED_SURFACES` = `docs/studio/roadmap.md` Phases 2–4 + `docs/studio/reference/salvage.md`
- `MOCKUP` = `docs/studio/reference/final-feel-mockup.html` (reference input, **not law** — see Posture)

---

## Posture (changed from v1 — these are the rules of engagement)

1. **Nothing is sacred.** Assume NO prior choice is an owner decision — not the fonts, not the accent, not the palette, not the mockup. Every choice was made by a model and is on trial. Judge against one bar only: *would this pass in a professional studio instrument (Final Cut, Logic, Scrivener, iA Writer, InDesign)?* If a past choice survives the audit, say so and why; if it doesn't, kill it in writing.
2. **The mockup is evidence, not authority.** It contains good structural ideas (instrument rack, bottom timeline shelf, ⌘K) — credit them where they match pro convention; ignore it where it doesn't.
3. **Patterns and root causes only.** No individual-screen nitpicks. Every finding = recurring pattern + root cause + a systemic fix at the design-system/layout-primitive level + how the fix binds future surfaces.
4. **Counts, not vibes.** Every density/redundancy/conformance claim carries a number and a citation (file:line or a named screenshot state).
5. **Audit only — propose, don't apply** (unless told otherwise). Report in full designer rigor; end with a plain-English summary for the owner (no jargon, every unavoidable term explained in the same breath).

## Evidence protocol (v1's biggest gap — static reading misses the worst defects)

Code reading alone missed, in the v1 run: the right-dock clipping bug, the teal-vs-terracotta focus-ring seam, the menu-switch defect, and the focus-lens dead state. So:

1. **Run the app and drive it.** Not just screenshots — interactions: open every menu (and try sliding between menus while one is open), press every documented shortcut, drag a section, toggle every lens *in combination*, click into text and watch the focus state, resize every dock to its min, collapse/restore, reload mid-edit.
2. **Seed realistic content first.** An empty doc hides density and scale problems. Create: (a) a full-length long-video script (≥1,500 words, 8+ sections, threads, materials, versions, cuts); (b) an Arabic/mixed-direction document. Judge every surface against BOTH, plus the empty state.
3. **Screenshot matrix** (capture each, name them, cite them): library (empty + full), editor default, each right-dock tab, each menu open, find bar, each lens on, lenses stacked, focused text field, drag-in-progress, narrow window (1100px), wide (1600px), the Arabic doc, and any state that clips/overflows.
4. **Read the accessibility tree** (or equivalent): unlabeled buttons, focus order, roles. A studio app is keyboard-first; the AX tree is where that claim is tested.

## Audit dimensions

**A. Studio grammar & IA** (v1 core, kept): dominant canvas, restrained chrome; library/binder left, inspector right, secondary panels tucked; progressive disclosure; contextual not permanent controls. Map every surface to its closest pro analog and measure the gap. NEW: also audit **container integrity at scale** — what happens to each dock/tab strip/list as features and content multiply (the v1 run found the right dock horizontally scroll-clipping its own content at 6 tabs).

**B. Interaction fidelity of borrowed idioms** (new — the difference between a pattern and a *picture* of a pattern): for every pro idiom the app borrows (menu bar, tabs, binder drag, find bar, status bar, layouts), test the micro-behaviors that make the real thing: menus switch on hover/click while open; Escape/arrow-key navigation; tabs overflow gracefully; drag shows an insertion point; toggles reflect state; disabled items say why. List every borrowed idiom and which of its defining behaviors are missing.

**C. Typography & reading measure** (new — this is a *writing* tool; type is the canvas): reading face/size/leading/measure vs long-form norms (45–75ch, ~1.4–1.65 serif leading); hierarchy (display vs reading vs UI vs mono roles, and whether the division is consistent); UI type floor (≥11px); font loading (self-hosted? CDN dependency?); how many distinct sizes exist and whether they form a scale.

**D. Duplication — "one fact, one home"** (new): count every fact rendered in >1 place simultaneously (format, word count, save state, section role vs title, runtime). Each duplicate is a finding; propose the single home.

**E. Density & disclosure** (v1, quantified): visible controls at default per surface; controls that should tuck (hover-reveal, context menu, menu bar); placeholder/helper-text repetition; chrome floating over the writing canvas (the stage stays empty in iA/Ulysses).

**F. Keyboard & command model** (new, mechanical): inventory every bound shortcut from code; diff against convention staples (⌘S/F/Z/N/W, panel toggles ⌘1..9, palette ⌘K); browser-conflict risks; menu completeness (every action in exactly one menu; every frequent action shows a working accelerator — and no decorative ones); shortcut-discovery surface.

**G. States & honesty** (new): per surface — empty/loading/error/destructive-confirm/undo; mode-stacking rules (which lenses/modes may combine, what shows when they do); dead states (e.g. a focus mode with nothing focused); scale states (50 sections, 3-hour script, 100 versions — virtualization/overflow strategy); disabled controls carrying an honest reason.

**H. Token & value discipline** (v1 implied, now explicit + quantified): % of color/spacing/type declarations on tokens; recurring raw values = missing tokens; dead tokens = false promises; accent/focus/selection coherence (ONE accent story); enforcement (is discipline lint-backed or habit-backed?).

**I. RTL / Arabic / bidi** (new — the product's stated edge): mirroring of the whole workspace under RTL; mixed-direction runs inside a line; Arabic type quality (face, size compensation, leading); direction of UI chrome vs content. Test with the Arabic seed doc.

**J. Accessibility floor** (new): unlabeled icon buttons; visible focus everywhere; non-color state carriers (already a house rule); contrast of the muted-ink tiers; keyboard-only completion of the core loop (create → write → reorder → save → export).

**K. Vibecoding / AI-tell hunt** (v1, kept + regression list): research current tells; audit each with file:line verdicts; ALSO re-check the project's own previously-fixed tells for regression (field borders; doubled labels) — the fixed-tell list grows with every audit and rides along as a permanent regression suite. Include consumer-casual-vs-instrument tells (cutesy copy, hero layouts, always-visible row actions, cards where rows belong).

**L. Forward audit & placement map** (v1 forward-audit, made concrete): for EVERY planned surface, one row: surface → named home (which dock/tab/lane/lens/menu/status-slot) → pro analog (product + specific feature) → invocation → drift risk. Enforce **container budgets** (hard tab/lane/lens caps; over budget = retire something or write an ADR). The map is the anti-junk-drawer instrument.

## Deliverables

1. **Systemic findings** ranked by impact; each: pattern · recurrence with citations + counts · root cause · convention broken + the app that does it right · systemic fix · how it governs future surfaces. Include an honest **"already good — keep"** list (an audit that can't see strengths can't rank weaknesses).
2. **Vibecoding & regression checklist** — verdict per tell, where, fix.
3. **Governing rules** — two registers, both enforceable as pass/fail tests:
   - *Design-system rules*: panel/inspector architecture + budgets; one-object-one-container; one-fact-one-home; borders-on-panels-never-fields; no overlay/modal over the manuscript; menu completeness with real accelerators; plain-writer language (internal names never leak; one word = one thing); honest readouts only; token-first (no raw values; new need = new token); the studio-familiarity acceptance test (5s analog naming · ≤2 clicks findable · first-guess interaction · one-action exit · no residue).
   - *Development-process rules* (so building continues from principles and research, never improvisation): surface brief before code (analog + home + reused primitives + complement + label + off-state); research-first with a checkable citation for any new pattern; complements ship together; budgets checked in review; any rule broken only via a written decision record in the same commit; mechanical checks (grep/lint) wherever a rule allows one.
4. **Severity × effort ranking and a sequenced fix plan** (new): each fix tagged S1–S3 severity and S/M/L effort; sequence them into (a) defects to fix now, (b) the owner-led look pass, (c) structural work tied to roadmap items. An unranked audit is a wish list.
5. **2–3 before/after sketches** making the root-cause fixes tangible.

## Orchestration

Spawn subagents for muscle work; keep judgment (visual pass, synthesis, ranking) in the lead agent. Suggested split: code architecture/density (strong model) · token/typography counts (mid model) · tell-hunt + web research (mid) · forward placement map + rules (strong) · mockup/reference diff (mid). The lead agent drives the live app itself — interaction findings don't survive delegation.
