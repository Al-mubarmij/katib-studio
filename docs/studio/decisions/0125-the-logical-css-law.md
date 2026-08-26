# 0125 — The logical-CSS law joins the gate

**Status:** Accepted (2026-08-26). Unit 3 of the accessibility & real-browser hardening
phase (ADR 0122). Grounded by
[`../research/rtl-chrome-hardening-and-logical-css.md`](../research/rtl-chrome-hardening-and-logical-css.md)
(extending
[`rtl-and-localization.md`](../research/rtl-and-localization.md) and
[`mobile-text-editing-and-rtl.md`](../research/mobile-text-editing-and-rtl.md)); build spec
[`../reference/a11y-hardening-grounding-2026-08-26.md`](../reference/a11y-hardening-grounding-2026-08-26.md)
§"Work item 2".

## Context

ADR 0046 named its own gap honestly: no CSS accessibility linting existed. The discipline
was already followed by hand — `MenuBar.tsx`/`ContextMenu.tsx`'s own code comments state
the logical-properties rule explicitly and the tree was already ~330 logical uses strong —
but nothing mechanical caught a regression. The legacy `tools/lint-logical-css.mjs`
(146 lines, zero dependencies) is exactly this class of guard, but its own root
`package.json` wiring (`"lint:logical"`) passes only `app/src` and `stories`; `apps/studio`
and `packages/ui` were never covered.

**A real, dated precedent, not just documentation**: [Mozilla Bugzilla 1956526, "Enable a
stylelint plugin to enforce using logical properties"](https://bugzilla.mozilla.org/show_bug.cgi?id=1956526)
(fetched 2026-08-26) — filed against Firefox's own Developer Infrastructure, fixed and
shipped in Firefox 146. Its own stated motivation: "Theme reviewers frequently have to
manually flag that logical properties should be used over physical properties during CSS
code reviews" — this studio's own situation exactly, evidenced by `MenuBar.tsx`'s own
comments doing that flagging by hand. The bug's own domain expert also records a real,
worth-keeping nuance: exceptions are legitimate (their own devtools/ code has LTR-only
regions) and the enforcement should allow scoped overrides, not an absolute ban.

**No new dependency.** The third-party plugin landscape (`stylelint-use-logical`, checked
directly) points AWAY from itself: its own README states "this project is largely in
maintenance mode. Consider using the Layout Mappings rules which are now built into
Stylelint." Stylelint's own core has shipped `property-layout-mappings` (plus siblings
`unit-layout-mappings`, `value-keyword-layout-mappings`) since `17.8.0` (2026-04-15).
`apps/studio/package.json` already pins `"stylelint": "^17.14.1"` — this is a config-only
addition, joining the four hand-written `katib/*` rules already in
`apps/studio/stylelint.config.mjs`.

## Decision

1. **`property-layout-mappings: ['flow-relative', { ignoreProperties: [...] }]`** joins
   `stylelint.config.mjs`'s `rules` object, with
   `languageOptions.directionality: { block: 'top-to-bottom', inline: 'left-to-right' }`
   at the config root (required for the rule to emit an exact "X should be Y" fix instead
   of a bare rejection; states how the source is WRITTEN, not a claim the app never
   renders RTL).
2. **`ignoreProperties` excludes the SIZE/AXIS half of Stylelint's own physical map**:
   `width`, `height`, `min-width`, `min-height`, `max-width`, `max-height`, `overflow-x`,
   `overflow-y`, `contain-intrinsic-width`, `contain-intrinsic-height`. These have no
   inline start/end polarity — `width`/`inline-size` and `overflow-x`/`overflow-inline`
   name the exact same physical axis whenever writing-mode is horizontal, which is the
   ONLY writing-mode this studio ships (`block` is pinned `top-to-bottom` above); they
   diverge only under a vertical writing mode (`vertical-rl`/`vertical-lr`), never under
   RTL/LTR direction. Converting them is safe but a pure no-op for RTL correctness — the
   config comment states this reasoning in full, and it decided the scope of what "run the
   rule, then triage" actually meant for this unit (see §"What the rule found" below).
   `margin`/`padding`/`border` physical SIDES, the four `left`/`right`/`top`/`bottom` inset
   longhands, `scroll-margin`/`scroll-padding` sides, and the four border-radius corner
   properties all stay enforced — these DO carry inline (or, for the corners, mixed)
   polarity and are the genuine RTL-relevant half of the rule.
3. **The two sibling rules were run against the tree and left OFF**, decided from their
   own findings rather than assumed:
   - **`unit-layout-mappings`** (`vw`/`vh`/`dvh` → `vi`/`vb`/`dvb`): 19 hits, every one a
     viewport unit (`padding-block-start: 14vh`, `max-block-size: min(40vh, 22rem)`,
     `font-size: clamp(1.25rem, 3.2vw, 2rem)`, etc.). A viewport's width is physically
     horizontal and its height physically vertical regardless of the page's text
     direction — `vw`/`vh` and `vi`/`vb` are identical lengths in this studio always. Same
     writing-mode-not-direction reasoning as `ignoreProperties` above, stated in the
     config comment in the rule's own README-equivalent words (no README ships in the
     installed package; verified by reading `unit-layout-mappings/index.mjs` directly).
   - **`value-keyword-layout-mappings`** (`text-align`/`float`/`clear`/`resize`/
     `offset-anchor`/`offset-position` physical keywords → logical): exactly 5 hits, every
     one `resize: vertical` on a textarea-shaped field (`craft.css`, `properties.css`,
     `brief.css`, `materials.css`, `packaging.css`) — the rule's own `axis` mapping
     (horizontal↔inline, vertical↔block), again writing-mode-relevant only. **Zero
     hits** on the genuinely RTL-relevant half of this rule (`text-align: left/right`,
     `float`/`clear`) — the discipline already holds there too, confirmed by running the
     rule rather than assumed.
4. **What the rule found, triaged one by one** (36 raw violations before
   `ignoreProperties`; re-run after adding it):
   - **35 sites silenced by `ignoreProperties`** (not "converted," not "disabled" — simply
     out of the rule's now-scoped reach): 21 `overflow-y`, 9 `overflow-x`, 3 `min-width`
     (`basisCard.css:27`, `properties.css:387`, `tension.css:165`), 1 `max-width`
     (`basisCard.css:28`), 1 `width` (`tension.css:164`) — all confirmed, by direct read,
     to be ordinary size/scroll declarations with no RTL implication (a popover's
     `max-width: min(320px, 90vw)`, a select's `min-width: 10rem`, a scrollable panel's
     `overflow-y: auto`).
   - **1 site converted**: none required conversion — the tree's own discipline (already
     ~330 logical uses) meant zero genuine "physical-with-a-safe-logical-swap" stragglers
     turned up once the size/axis family was scoped out.
   - **1 site disabled with a per-site reason** — the ONE genuinely physical,
     genuinely-RTL-relevant finding: `tension.css:163`'s
     `.ed-exposure-segment { left: var(--exposure-left, 0%); }`. This file's own header
     comment already states the reason (unchanged by this unit, only now enforced): "Time
     always runs physically left to right here regardless of page direction... a timeline
     is a clock face, not prose, so it does not mirror for Arabic." `--exposure-left` is a
     JS-computed percentage of that fixed physical time axis; converting to
     `inset-inline-start` would SILENTLY FLIP the segment to the wrong end under
     `dir="rtl"` — a real behavior change, not a safe rewrite (rule 3 of this unit's own
     brief: never change a computed pixel's meaning silently). Carries
     `/* stylelint-disable-next-line property-layout-mappings -- <reason> */`, the ADR
     0046 per-site pattern, never the rule switched off.
   - **`env(safe-area-inset-*)` padding checked, needed no action**: `app/styles.css:72-73`
     uses the physical `padding` SHORTHAND with all-physical `env()` values (not the
     individual `padding-left`/`-right`/`-top`/`-bottom` longhands `property-layout-
     mappings` maps), so it was never flagged — confirmed by direct read and by the clean
     lint run. This is correctly physical regardless (a device notch does not mirror for
     text direction, per the mobile corpus), it simply never entered the rule's syntactic
     reach.
   - **`ContextMenu.tsx`'s JS-measured pointer position checked, needed no action**: its
     own CSS writes only `inset-inline-*` custom properties (confirmed by the grounding
     spec and re-confirmed by the clean lint run) — already compliant, the exact scoped-
     exception shape Mozilla's own bug and this unit's `ignoreProperties` both anticipate.

## Verification — zero behavior change

The studio's chrome is LTR today (no Arabic UI-chrome yet, `FR-U216` remains a later-bucket
item per `roadmap.md`), so every property this unit actually converted or left alone
resolves identically under `dir="ltr"` whether spelled physically or logically — there was
nothing to convert in the end (see §4), so this is stated for completeness, not because a
real conversion needed re-verifying. The full studio suite (**136 files, 1740 tests**) and
core suite (**40 files, 1101 tests**) both stayed green, unchanged in count — this unit
touched no component logic, only CSS property spellings plus one comment.

## The orchestrator's real-browser evidence (2026-08-26, chromium, built bundle)

A long Arabic project title (`حلقة تجريبية طويلة العنوان جداً…`) was loaded and checked
against the ellipsis-truncation-with-bidi risk class the grounding pass named (§5 of the
research entry) but explicitly left unconfirmed either way: it renders in the project bar
through the shipped `<bdi className="isolate-auto">` (`Bidi`, `ProjectBar.tsx:212`, wrapping
`.ed-project-name`, `ProjectBar.tsx:211`) with a resolved `direction: rtl`, and the title's
`text-overflow: ellipsis` clip (`.ed-row-title`, `editor.css:1002-1008`, the same clamp
convention `ProjectTree.tsx:404`/`Binder.tsx:88` use) falls on the CORRECT logical end —
visual left, the true reading-start-ward end for RTL text — not the wrong physical end a
direction-blind truncation would produce. The risk class the grounding pass flagged as
"a real risk class, not a confirmed bug" is now confirmed HANDLED by the existing `<Bidi>`
primitive alone; no fix was needed. The library's own row (`.project-name`,
`library.css:494`, `unicode-bidi: isolate` via `.isolate-auto`, `base.css:341-342`) carries
no truncation CSS at all and renders the same long title unclipped — the correct negative
case, not a gap.

## Consequences

- `apps/studio/stylelint.config.mjs` gains one enforced rule and two documented,
  evidence-based declines — both categories of decision (the `ignoreProperties` scoping
  and the two sibling declines) share one reasoning, stated once in the config's own
  comments rather than repeated per site: RTL flips only the inline axis's start/end
  polarity; size/axis/viewport properties and `resize`'s axis keyword have none, so they
  vary only with a vertical writing mode this studio never ships.
- One new per-site exception, `tension.css:163`, following the existing ADR 0046 pattern
  (a reason, never the rule off) — the exposure lane's own header comment already carried
  the reasoning; this unit only makes the compiler enforce what the comment already said.
- No `FR-U###` row moves — a guard is not a capability (ADR 0046's own reasoning, restated
  in ADR 0122).
- **Closes OPEN-QUESTIONS §B6's second bullet ("No CSS accessibility linting") for the
  RTL/logical-property class specifically** — annotated in place, not removed, since the
  bullet's broader scope (contrast, non-logical CSS classes generally) is not what this
  unit built. The section's other two bullets (no runtime a11y testing — closed by ADR
  0123; no `patterns.test.ts` rows for tree/menu/dialog/live-region roles — still open)
  are unaffected by this unit.
- Full record of what remains for the phase: unit 4, cross-browser real-driver acceptance
  (ADR 0126), including the RTL screenshot-diff visual-regression layer this research entry
  names as the OTHER half of RTL correctness (§6) — a rendered-pixel check no CSS-source
  rule can do, out of scope for this unit by the same fast/gate-vs-slow/E2E split ADR 0122
  already decided.
