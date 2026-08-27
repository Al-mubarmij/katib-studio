# ADR 0146 — Press states and drag cursors, pattern-level

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner live review 2026-08-27
  ([`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  register row 44 — the craft-dimension pass), §G23's craft tail item 1: the two
  dimensions the audit scored DONE PARTIALLY that need pattern-level fixes across many
  existing controls rather than one surface — A2 (press/active states) and F5
  (drag-and-drop cursor feedback).
- **Grounding:**
  [`reference/continuation-grounding-2026-08-27.md`](../reference/continuation-grounding-2026-08-27.md)
  §Q1, and
  [`research/interaction-craft-and-polish.md`](../research/interaction-craft-and-polish.md)
  — its A2/F5 dimensions plus the 2026-08-27 extension (the three-recipe `:active`
  census, Adobe Spectrum's states registry, the native-HTML5-drag cursor limit with its
  dated practitioner citation). Built from that spec with no re-research.
- **Amends:** nothing. Extends the token file the same way ADR 0087's mark tokens and
  the B5 motion-token fix already did.

## Context

Only 3 of the app's 29 stylesheets defined `:active` at all, against 19 with `:hover` —
and the three that did could not agree with each other. `mobileMenu.css` pressed with
`--w-surface-sunken`, the exact value hover uses elsewhere, so pressed read as hover.
`library.css` pressed with a 1px `translateY` — a real physical cue, the one place in
the app that had one. `editor.css` gave the splitter's `:active` the same treatment as
its hover and focus, so it added nothing. A press that looks identical to hover
communicates nothing; a press that looks different in every corner of one app is not a
convention either.

On the drag side, the two real drag-reorder surfaces were not equally equipped: the
binder's rows carry a grip with `cursor: grab` at rest, while the project tree's rows —
just as draggable — showed only `cursor: pointer`, no drag affordance at all. Neither
surface switched to `grabbing` anywhere: a repo-wide grep found zero matches.

**The sources, honestly stated.** Adobe Spectrum's own states registry names
"Active"/"Down" as states distinct from hover — a real, shipped design system saying
pressed is its own named state — but publishes no numbers. Material 3's state-layer
percentages could not be re-confirmed by direct fetch and are not asserted here. So the
values below lean on the studio's own shipped precedent (`library.css`'s 1px
down-stroke) and the studio's own existing pressed idiom (the accent tint that
`aria-pressed` controls already wear), never on numbers no checked source stands
behind.

## Decision

### 1. A `--w-press-*` token family in `warraq.css`

Three tokens, the `--w-motion-*` shape — named once, consumed by every `:active` rule:

- `--w-press-shift: 1px` — the down-stroke, `library.css`'s own shipped press promoted
  to a token. Discrete controls consume it as `transform: translateY(var(--w-press-shift))`.
- `--w-press-surface: var(--w-accent-nile-tint)` — the pressed ground for full-width
  rows. It is the studio's existing pressed idiom (the skim toggle, the match-case
  button and every `aria-pressed` control already wear this tint), which is also what
  keeps it distinct from the `--w-surface-sunken` hover ground — the failure the audit
  named. It is also what a native menu row's activation flash looks like. *("Every
  `aria-pressed` control" was an overstatement — see the correction note below.)*
- `--w-press-line: var(--w-accent-nile-hover)` — the pressed strength of an accent-lit
  seam. One consumer today: the splitter's seam, whose hover lights the accent and
  whose held state now deepens it one step, using the accent's own already-shipped
  stronger value.

The shift is a held state, not motion, so reduced motion keeps it; the transitions that
animate toward it were already routed through the `--w-motion-*` tokens, which the
central reduced-motion block zeroes (the B5 lesson — no new hardcoded duration
anywhere in this change, checked by the census test). The three ink roles are
contrast-guarded against `--w-press-surface` in `colorContrast.test.ts`, keyed to the
press token itself so a future value change cannot slip below 4.5:1 unguarded.

### 2. The census — which families press, and which deliberately do not

**Rewritten (the three pre-existing rules):** `mobileMenu.css`'s row now takes the
pressed ground, not the hover sunken, and never when greyed; `library.css`'s New button
keeps its 1px press through the token; the splitter's `:active` left the
hover/focus group and takes `--w-press-line`.

**Gained a press state — 19 stylesheets, two recipes by control shape:**

- *Down-stroke (discrete controls — buttons, icon buttons, chips, cards, tabs,
  segments):* the editor chrome (back, banner buttons, dock collapse, find bar,
  section tools, Add section, the shared `.ed-control` base — which covers the
  prompter transport, the Inspector's buttons, Hand off, Run checks and the reels
  jump in one rule — chips, thread remove, status-bar toggles, lanes toggle), the
  canvas toolbar and format buttons and swatches, the tree's hover-revealed
  move/add buttons, the library front door (import, back, icon buttons, search
  clear, search results, the Trash card, and the project card — which sinks only
  when its open control is the thing pressed), the Inspector tabs and status
  segments, the takes switch, the materials add button, the craft picker, the
  timeline cards, the overview rows in Deliverables, the toast's dismiss, the
  prompter's settings segments, and the crash screen's reload.
- *Pressed ground (full-width rows — menu, tree, list and palette rows, and mobile
  tap feedback):* menu-bar tops and menu rows (which also covers the context menu
  and the "@" menu — same implementation), binder rows, tree rows, lanes rows, skim
  rows, findings rows, coverage rows, clips rows, the materials section toggles,
  the Preferences and Help sidebars, the command palette rows, the mobile menu rows
  and the mobile tab bar (where, with no hover on a touch screen, the press ground
  is the whole tap acknowledgement — the A6 family).

**Deliberately left, and why:**

- *Text inputs, textareas, selects and number fields* — press has no meaning there;
  the caret is the feedback.
- *Word-sized text actions inside a line* (`.ed-link`, `.ed-help-link`, the toast's
  underlined Undo, the rename-in-place names, the materials source links, the
  do-not-translate remove glyph, the prompter's cue-line and pace links) — sinking a
  word inside a text line moves the line; no checked source presses inline text.
- *In-canvas content annotations* (`.pc-marker`, `.pc-promise`, the delivery /
  pronunciation / breath markers) — they are the writing, not chrome.
- *Chart marks* (the exposure map's segments) — their position is the data; a
  positional press cue would misstate it.
- *Greyed controls everywhere* — excluded by selector (`:not(:disabled)`,
  `:not([aria-disabled='true'])`, matching each family's own hover guards): a control
  that cannot act must not claim the press did something.
- *The scrollbar system* — it has its own shipped state ladder (D1) and the thumb is
  the browser's.

### 3. Drag cursors

- **The tree's rest-state affordance is the cursor, scoped to the rows that really
  reorder:** `.pt-row[draggable='true'] { cursor: grab }`. The two options the spec
  offered were weighed: a grip element matching the binder's `.ed-grip` would be one
  shared drag-handle treatment, but it is new row furniture on a shipped surface —
  a visual change needing its own precedent pass — and the tree's whole row IS the
  drag handle (unlike the binder, where the grip is the handle and the row is the
  click target), so the cursor belongs on the row itself. Scoping to
  `[draggable='true']` keeps every other row's `pointer` click affordance intact,
  which makes the cursor say something the tree never said before: this row can be
  picked up, that one cannot. The grip option stays open if a later pass wants a
  visible handle; nothing here blocks it.
- **Both `.is-dragging` rules now declare `cursor: grabbing` — as a best-effort
  claim, recorded as such in a comment beside each rule.** The platform limit, from
  the grounding's dated citation: browsers largely ignore a CSS cursor override
  during an active native HTML5 drag — Firefox, Safari and Edge reliably, Chrome
  inconsistently. Both drag surfaces here use native HTML5 drag-and-drop, so the
  rule is correct where the browser honours it and inert where it does not. This is
  a platform ceiling, not a studio bug: the comments exist so a future pass does not
  "fix" the unmoved cursor as if it were one. The reliable escape — a pointer-event
  drag with a body-level cursor class — is the Resizer's own shipped mechanism, and
  moving the two surfaces onto it would be its own unit, not this one.

## Guards and tests

- **No new `patterns.test.ts` row, on purpose.** That guard parses `.ts`/`.tsx` only —
  it cannot police a CSS token convention. The right shape for a CSS-only convention
  is the one B5 already built: a vitest test that reads the stylesheets as text.
  `apps/studio/src/app/pressStates.test.ts` is that census — it walks EVERY stylesheet
  under `apps/studio/src` and `packages/ui/src` (files not written yet included),
  asserts every `:active` rule references a `--w-press-*` token, that none reuses the
  hover ground, that no `translateY(1px)` literal survives outside the token, that the
  19 swept files each keep at least one press rule (so the census cannot rot), and
  pins the stylesheet-level drag-cursor facts. If a later pass wraps pressing in a
  shared React class, THAT earns a `patterns.test.ts` row; a token does not. No
  vocabulary or precedents change: no new writer-facing word or surface.
- **Proven red first, both halves.** The vitest census was run against the pre-fix
  `mobileMenu.css`: two assertions failed, naming the offending selector
  (`.mobile-menu__item:active` with no token and the hover ground). The e2e rest-state
  test (`e2e/dragCursor.spec.ts`) was run against the pre-fix bundle FIRST and failed
  on all three engines — `Expected: "grab", Received: "pointer"` on Chromium, Firefox
  and WebKit — then passed on all three after the fix (3 passed, 16.6s).
- **The e2e claim is honestly scoped.** Only the rest-state `grab` (and the plain
  row's surviving `pointer`) is asserted as a computed style in a real browser. The
  active-drag `grabbing` is asserted at the stylesheet level only — a mid-drag
  computed-style assertion could pass in the harness while a real screen shows the
  browser's own drag cursor, exactly the trap HANDOFF constraint 7 warns about.

## Gate

Full gate green 2026-08-27: typecheck · core 1179 · studio 1974 (154 files) · lint ·
build · size (entry JS 178.31 kB of 195; CSS 29.21 kB of 30) · feature register ·
`git diff --check`. Three-engine e2e for the new spec: red before, green after, as
above.

## Deliberately open

- A pointer-event drag (the Resizer's mechanism) for the two native-DnD surfaces,
  which would make `grabbing` reliable everywhere — a separate unit if ever wanted.
- A visible grip on tree rows (the spec's other fork) — open, not blocked.
- The press tokens' values are starting points sourced from the studio's own shipped
  precedents; if a real look-pass wants a different depth, the change is one token,
  which is the point of the family.

## Correction note — 2026-08-27 (row-27 audit): the pressed precedent was overstated

This ADR says the accent tint is "the pressed idiom the app's `aria-pressed` controls
already wear." That names ONE user too many: **two pressed idioms ship**, and the
tint is the smaller one. The status-bar and lanes toggles (and the find bar's toggles
and chips) wear the accent tint — but the more numerous pre-existing `aria-pressed`
controls (`.pc-format-btn` in `canvas.css`, `.pv-play`/`.pv-cc`/`.pv-full`/`.pv-layer`
in `preview.css`, `.tp-play` and `.tp-layer` in `teleprompter.css`) wear
`--w-surface-sunken` plus a 1px inset border, under `canvas.css`'s own comment: a
filled key, "legible with no colour perception at all" (Warraq law 12 §2.3).

The choice itself stands, now for the honest reason rather than the inflated one:
`--w-press-surface` reuses the accent-tint idiom because its consumers are the
MOMENTARY `:active` case, and the filled-key rule binds STANDING state — a toggle
that must stay legible as "on" long after the finger leaves. A momentary press is
released the instant it is seen, is accompanied by the click itself, and (for the
discrete controls) rides the 1px down-stroke that carries the cue without hue anyway
— so the colorblind-legibility law for persistent toggles does not bind it, and the
tint keeps pressed distinct from the sunken hover ground, which was this unit's whole
point. No code changes under this note; the record's claim shrinks to what the
stylesheets really show.
