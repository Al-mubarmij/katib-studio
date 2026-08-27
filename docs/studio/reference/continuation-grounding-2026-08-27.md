# Continuation grounding — 2026-08-27

**What this is.** Implementation grounding for five small, already-adopted units carried
over from [`continuation-playbook-2026-08-27.md`](continuation-playbook-2026-08-27.md)
§(a) A2 "Queued work" and the register's own "Issues found along the way" — the craft
tail's press-states/drag-cursors item (register row 44, §G23), the status bar's
still-clipping overflow (register row 17, ADR 0137's deferral), and found-items F3, F4
and F5. Each section below names the real precedent, the exact shipped studio
mechanism it reuses (file:line), the concrete change shape, the guard obligations, and
the test obligations, so a build agent can implement with no re-research. Corpus-first
throughout: existing entries were read and reused before any new web search, and every
new finding was written back to the corpus as it landed (three extended entries, one
INDEX.md bullet touched per entry — see "Files written" at the end). Docs only — no
app code, no browser, no commit, per this pass's own binding rules.

---

## §Q1 — Press states and drag cursors (craft dimensions A2 and F5, register row 44)

**(a) The real source/precedent.** Two published sources, both already partly in the
corpus, now read for the fix's SHAPE rather than just its existence: Apple's HIG frames
all interaction feedback as showing "what will happen when people perform an action"
(cited in `interaction-craft-and-polish.md` already). Freshly fetched this pass, Adobe's
Spectrum design system (`opensource.adobe.com/spectrum-design-data/registry/states`,
2026-08-27) formally names **"Active"**/**"Down"** as a state DISTINCT from hover in a
real, shipped design system's own state registry — confirming "pressed is its own named
state" as a real cross-vendor convention, though without published numeric values
(an honest gap, not invented past). Material 3's own "state layer" concept is the
closest published NUMERIC recipe by reputation, but this pass could not independently
re-confirm its exact percentages by direct fetch (`m3.material.io` did not return
readable content to the fetch tool) — recorded as a gap, not asserted from memory. For
the drag-cursor half, a real, dated practitioner source
([xjavascript.com, 2026](https://www.xjavascript.com/blog/custom-cursor-with-drag-and-drop-an-html-element-without-libraries/))
supplies a load-bearing technical fact the brief did not anticipate: **browsers largely
ignore a CSS `cursor` override during an ACTIVE native HTML5 drag** (Firefox/Safari/Edge
reliably; Chrome inconsistently) — this is a platform ceiling, not a studio oversight.
Full detail, quotes and dates in `research/interaction-craft-and-polish.md`'s new
2026-08-27 extension.

**(b) The exact shipped control/mechanism it reuses.**
- There is **no existing press-state token or shared button reset** to extend — checked
  directly: no `reset.css`/`base.css`/bare `button {}` rule anywhere in the app, and the
  three existing `:active` rules do not even agree with each other:
  `mobileMenu.css:161` (`background: var(--w-surface-sunken)`, IDENTICAL to `:hover`),
  `library.css:272` (`transform: translateY(1px)`, a physical cue), and
  `editor.css:860-864` (`.ed-resizer:active` grouped with `:hover`/`:focus-visible`,
  same treatment as both). The studio's own working PRECEDENT for a token family is
  `--w-motion-*` in `packages/ui/src/tokens/warraq.css:54-57` (durations/easing named
  once, consumed everywhere) — the shape a `--w-press-*` family should copy.
- For the drag-cursor half, the studio's own **Resizer already proves the correct
  fix for a POINTER-based drag**: `EditorPage.tsx:1522-1554`'s `startResize` drives the
  splitter with `pointermove`/`pointerup` on `window` (never native `dragstart`), and
  `body.ed-resizing { cursor: col-resize }` (`editor.css:888-895`) reliably locks the
  cursor for the whole drag because no native browser drag operation ever starts to
  override it. This is the reusable MECHANISM (a body-level class set by JS, held for
  the drag's duration), even though the Resizer's own cursor VALUE (`col-resize`) is
  correctly not `grab`/`grabbing` (a divider, not a pick-up-and-move object).
- The two real drag-reorder surfaces, `ProjectTree.tsx` (rows, `draggable`, no grip
  element, `cursor: pointer` at rest — `projectTree.css:169`) and `Binder.tsx`
  (`.ed-grip`, `cursor: grab` at rest — `editor.css:1005-1011`), both use **native HTML5
  drag-and-drop** (`onDragStart`/`dataTransfer.effectAllowed = 'move'` —
  `ProjectTree.tsx:292-312`), which is exactly the mechanism the xjavascript.com finding
  says does not reliably honour a CSS cursor override mid-drag.

**(c) The concrete change shape.**
1. Add a `--w-press-*` token or small family to `packages/ui/src/tokens/warraq.css`
   (at minimum a value distinct from `--w-surface-sunken`, reusing `library.css`'s
   already-shipped `translateY(1px)` as the one physical-press precedent already in the
   codebase rather than inventing a new recipe from nothing).
2. Rewrite the three existing `:active` rules, and add new ones to controls that
   currently have none, all consuming the shared token(s) — a many-file, small-edit
   sweep across existing CSS, not a new component (matches §G23's own framing:
   "pattern-level fixes across many existing controls rather than one surface").
3. Give `ProjectTree.tsx`'s row a rest-state `cursor: grab` — either a grip element
   matching `Binder.tsx`'s own `.ed-grip` (the roots-not-patches answer: one shared
   drag-handle treatment for both surfaces, since `ProjectTree.tsx` has NO visual drag
   affordance today, a bigger gap than Binder's missing `grabbing`), or at minimum a
   `cursor: grab` rule scoped to `[draggable="true"]` so it doesn't fight the row's own
   click-affordance `cursor: pointer`.
4. Add `cursor: grabbing` to both `.is-dragging` rules (`editor.css`, `projectTree.css`)
   for the browsers/moments it does apply, with a code comment recording the platform
   limit (mirroring how `teleprompterView.ts` documents Safari's own rounding quirk) so
   a future pass does not "fix" the remaining Firefox/Safari/Edge behaviour as a bug.

**(d) Guard obligations.** `patterns.test.ts` parses only `.ts`/`.tsx` (JSX roles,
classes, style object literals, drawn elements, key comparisons) — it **does not read
`.css` files at all**, so it cannot directly police a CSS custom-property convention
the way it polices a shared React component. No new `patterns.test.ts` row is the
honest answer for a token-only fix. If a LATER pass wraps this in a shared React
class/hook (e.g. a `.w-pressable` class applied via `className`), THAT would earn a
`patterns.test.ts` classes-row exactly like `ed-resizer`/`w-tooltip`/`ed-list-more` —
but it is not a prerequisite here. No `vocabulary.test.ts` or `precedents.test.ts`
change: no new writer-facing word, no new writer-facing FORM/surface is introduced.

**(e) Test obligations.** The studio's own precedent for guarding a CSS-only convention
is `apps/studio/src/pages/editor/teleprompterReducedMotion.test.ts` (built for the B5
fix) — it reads a `.css` file's TEXT directly in vitest and asserts no hardcoded literal
remains outside the shared token. A sibling test in that shape is the honest guard here:
read the touched stylesheets as text, assert every `:active` rule references the new
`--w-press-*` token(s), not a literal. **Positive control, honestly scoped**: the
rest-state `cursor: grab` is a plain, reliable CSS fact — assert it with a real
browser check (`e2e/*.spec.ts`, matching `e2e/toolbar.spec.ts`'s own computed-style
assertions) before/after the fix. The active-drag `cursor: grabbing` claim must **NOT**
be asserted as a cross-browser computed-style fact in the e2e suite — per (a)/(b) above,
a passing `getComputedStyle().cursor === 'grabbing'` assertion during a simulated native
drag could pass in the harness while showing something different on a real screen,
exactly the harness-blindness trap HANDOFF.md constraint 7 warns about. The honest e2e
claim is scoped to what the platform actually guarantees: the CSS rule exists and is
reachable (a jsdom/vitest stylesheet assertion), not a live-drag cursor screenshot.

---

## §Q2 — Status bar overflow at narrow widths (register row 17, ADR 0137's deferral)

**(a) The real source/precedent — and a direct refutation of this pass's own starting
assumption.** The brief presupposed VS Code's status bar "has a documented
priority/hiding behaviour." Checked directly (the official UX guideline, the extension
API docs, and the live issue tracker), **that does not hold**: VS Code's own first-party
guideline (`code.visualstudio.com/api/ux-guidelines/status-bar`, fetched 2026-08-27)
documents item ORDERING only ("primary items left, contextual items right," "limit the
number of items") — nothing about what happens on overflow. What actually happens,
confirmed from VS Code's own tracker: items are silently clipped off the right edge
([issue #117861](https://github.com/microsoft/vscode/issues/117861), fetched
2026-08-27, describing the studio's own exact symptom), a real overflow design was
requested in 2016 and remains unbuilt
([issue #6651](https://github.com/Microsoft/vscode/issues/6651), still open), and a 2022
PR that touches this area explicitly preserves "existing overflow behaviour (items drop
from left to right)" rather than fixing it
([PR #155649](https://github.com/microsoft/vscode/pull/155649)). A second real rail,
macOS's own native menu bar, tells the same story: it hides icons that don't fit with no
built-in overflow indicator at all — the familiar chevron-reveal (Bartender/Ice/Hidden
Bar) is a **third-party** convention, not Apple's own (search-aggregated 2023-2024
Sonoma-notch sources, fetched 2026-08-27). **Neither real rail checked offers a working,
first-party "priority-hiding without a kebab" to transcribe** — the honest landscape is
clip-with-no-recovery, clip-with-manual-per-item-hide, or a third-party bolt-on.

**(b) The exact shipped control/mechanism it reuses.** Given (a), the studio's OWN
`FormattingToolbar.tsx` (ADR 0136 addendum) becomes the evidenced reuse **by elimination
as much as by precedent**: it already ships, live and e2e-proven
(`e2e/toolbar.spec.ts`), the Fluent UI `CommandBar` "dynamic overflow" pattern this
corpus already cites (`toolbars-and-formatting-controls.md`, eighth pass) — a
`ResizeObserver` resets a hidden-count to zero on width change, a `useLayoutEffect` asks
"does content overflow?" after every render and collapses one more trailing item per
pass (`scrollWidth > clientWidth`), and the overflowed items land in a `MoreIcon` button
opening the SAME `ContextMenu` component the right-click menu and the stacked-marks
chooser already use (ADR 0046, one pattern one implementation). No other real precedent
surveyed does better, and the studio already owns a working instance one file away —
both halves of "evidenced choice" point the same way.

**(c) The concrete change shape.** `EditorPage.tsx`'s footer (`~4264-4516`) renders,
trailing: the Navigator toggle (pinned, leading corner, outside the collapsing
cluster) · format · save-state · storage · two clocks · length · target · ONE trailing
`.ed-statusbar-toggles` span holding **13 buttons** (six lens icons, a separator, three
project-view icons added by ADR 0137, a separator, Materials, two TEXT buttons — Shelf,
Findings — and Properties). `.ed-statusbar` (`editor.css:1830-1843`) is plain
`display: flex; white-space: nowrap` with **no `overflow-x`, no `flex-wrap`, no
measurement** — `.ed-statusbar-item` readouts can shrink/ellipsis, but
`.ed-statusbar-toggles` is `flex: none` (`editor.css:1852-1858`) and never yields width.
The change: give `.ed-statusbar-toggles` the SAME ResizeObserver + converging-measure +
kebab shape `FormattingToolbar.tsx` already implements — a hidden-count state, a
layout effect collapsing one trailing item per pass, a "More" icon button opening a
`ContextMenu` with the collapsed rows. Priority order (which collapses first) should
follow the SAME rule this corpus's own view-switchers entry already established for this
exact cluster ("cluster tracks panel position," and the third addendum's "never grey
the view rail") — Materials/Shelf/Findings/Properties (augment-whichever-view-is-up
panel toggles, added latest) are the natural first candidates to tuck away, never
Navigator (pinned outside the cluster) nor the always-on readouts (a structurally
different, non-collapsing family). **What the rail holds and roughly where it clips**:
a prior pass's own in-code measurement (`EditorPage.tsx` comment, `~4360-4364`) found
the six-lens run alone measured 566px against a 303px available gap at 1280px width
BEFORE the icon-only collapse was chosen — i.e. it did not fit even before ADR 0137
added three more buttons; ADR 0137's own text records its three added buttons make an
already-narrow threshold "slightly wider" without fixing it. No fresh browser
measurement was taken this pass (docs-only; the existing code comments already
demonstrate the threshold sits close to ordinary desktop widths).

**(d) Guard obligations.** `precedents.test.ts`'s existing `Precedent:` line for
`EditorPage.tsx` (already citing the view-switchers corpus per ADR 0137) should extend
to cite this addendum too, since the overflow MECHANISM is now a second, explicit reuse
of `FormattingToolbar`'s own pattern. If the collapse/kebab logic is factored into a
shared hook/component (recommended, since two surfaces — the toolbar and the status
bar — would now share it, which is exactly what `patterns.test.ts` exists to enforce
going forward: "one pattern, one implementation"), it earns a new `patterns.test.ts`
row keyed on that shared module's path, the same shape as the `Resizer`/`Tooltip` rows,
so a THIRD hand-rolled overflow-collapse never ships un-caught. No `vocabulary.test.ts`
change (no new writer-facing word — "More actions" already exists).

**(e) Test obligations.** Mirror `e2e/toolbar.spec.ts`'s own shape exactly: a real-
browser (Playwright) spec that resizes the viewport narrow enough to force the status
bar's own overflow, asserts the kebab appears and the collapsed rows are reachable
inside it with their labels/greyed-with-reason states intact, and asserts the never-
grey-by-current-view contract (ADR 0137) still holds for whichever lens/view buttons
remain on the bar. **Positive control**: the spec should first assert the CURRENT code
clips silently (no kebab, a button genuinely unreachable at a narrow width) before the
fix lands, then assert the same width shows every control via the bar or the kebab
after — proving the fix, not just describing it, the same discipline
`e2e/recoveryBanner.spec.ts` already applied to a different fix this session.

---

## §Q3 — Teleprompter: Play stops silently when there is no distance to cover (F3)

**(a) Is the branch still reachable, after ADR 0132's lead-in/lead-out padding fix?**
**Mostly no — ADR 0132 already closes the general case; a narrow edge remains.** Read
directly: `.tp-scroll`'s padding (`teleprompter.css:111-112`) is
`padding-block-start: calc(var(--tp-box) * var(--tp-lead, 0.4))` and
`padding-block-end: calc(var(--tp-box) * (1 - var(--tp-lead, 0.4)))` — the two padding
values ALWAYS sum to exactly one full box-height (0.4 + 0.6 = 1), regardless of content.
Working through the arithmetic: `distance = scrollHeight - clientHeight`, and since
`scrollHeight = content + padding(=box)` and `clientHeight = box`, `distance` reduces
to just the CONTENT height. So `distance <= 0` is now mathematically equivalent to
"the script has literally zero content height" — not "the script is short," which ADR
0132 (and its own `e2e/teleprompter.spec.ts`, "a one-line script has scroll room and
plays") already confirms is fixed for any real, non-empty script. The sibling condition,
`seconds <= 0` (`TeleprompterLens.tsx:462`, `seconds = (words / tempo) * 60`), collapses
to the same case in practice: `tempo` (the speaking pace) is always a positive
Preferences value, so `seconds <= 0` really means `words <= 0` — again, a genuinely
EMPTY script. **Verdict: the branch is reachable only for a script with zero words at
all** (e.g. a freshly created, entirely blank Video script) — narrower and rarer than
the case ADR 0132 fixed, consistent with the register's own "rare in practice" note.

**(b) What real prompter/player apps do when Play is pressed with nothing to play — and
which convention actually applies here.** Rather than buy new external research for an
edge this narrow, the more load-bearing fact is that **the studio already has, and
uses pervasively, its own in-house convention for exactly this shape of problem**: a
control that cannot currently do anything gets `aria-disabled` plus a reachable reason
sentence (`ControlAvailability`/`ADR 0047`), never a silent no-op — e.g.
`FormattingToolbar.tsx`'s Link/Comment buttons (`anchored.whyDisabled`), the status
bar's per-type view buttons (`commandFacts.ts`'s "why" sentences). If this is fixed at
all, the evidenced, ALREADY-SHIPPED shape is: grey Play with a reason ("Nothing to
read.") when `distance <= 0`/`seconds <= 0`, rather than letting the click flip
`playing` on and immediately back off with no message.

**(c) The concrete change shape, and the honest recommendation.** Given how narrow this
now is (a truly empty script — arguably a state the writer would notice from the empty
canvas well before ever reaching for the prompter's Play button), and matching the
first branch of the fork this brief itself offered: **the honest verdict is "record it
plus a defensive test, no UI change" rather than building a new greyed-state affordance
for an edge ADR 0132 already narrowed by an order of magnitude.** If the owner wants
zero silent no-ops anywhere in the app as a matter of policy, the cheap follow-up is
adding `aria-disabled` + a reason to the Play button gated on `words <= 0`, reusing the
existing `ControlAvailability` shape verbatim — no new mechanism, a small, well-bounded
addition, not a research-worthy design decision.

**(d) Guard obligations.** None new if left as "record + defensive test" (no UI
surface changes, so no `patterns.test.ts`/`vocabulary.test.ts`/`precedents.test.ts`
row is triggered). If the grey-with-reason follow-up is built, it reuses the existing
`ControlAvailability` pattern already guarded implicitly by every other consumer of it —
no new row needed there either, since it is not a NEW pattern, just another use of one
already in the codebase.

**(e) Test obligations.** A defensive unit test (not e2e — this needs no real browser,
it is pure arithmetic) asserting that a zero-word script's computed `distance`/`seconds`
are both `<= 0` and that `setPlaying(false)` is the resulting behaviour — pinning the
CURRENT, now-narrow, intentional silent-off as a known, tested state rather than an
unexamined one. If the grey-with-reason follow-up ships, it needs the same
`aria-disabled`-plus-reachable-title assertion every other `ControlAvailability`
consumer already carries, plus one `e2e/teleprompter.spec.ts` addition confirming the
Play button is genuinely unclickable (not just visually dim) against a real empty
script — a positive control, since a `disabled`-vs-`aria-disabled` mistake here would
silently make the button unfocusable, the exact class of defect ADR 0047 exists to
prevent.

---

## §Q4 — Directional glyphs in an RTL UI (found item F4 + §B7e's two neighbours)

**(a) `ProjectBar.tsx:190`'s literal `←` — the studio-wide convention.** Real source:
Material Design's bidirectionality guidance (`m1.material.io/usability/bidirectionality`,
fetched 2026-08-27) states the rule directly — **"an icon that shows forward movement
should be mirrored"** — naming back/forward arrows, volume sliders and undo/redo as
examples that DO mirror, and clocks/refresh, physical objects, and media-transport
controls as examples that do NOT (because they refer to real-world time/objects, not
reading direction). Apple's current HIG states the identical split (icons that
communicate direction are mirrored; most of the interface mirrors automatically via
layout direction) — two independent first-party vendors, one rule. Mechanically, both
describe this as a layout-direction-level flip (a CSS-transform-shaped rule keyed to
resolved direction), never a second hand-drawn asset — and the studio already has this
exact mechanism in its own codebase for an unrelated reason:
`teleprompter.css:130`'s `.tp-scroll--mirrored { transform: scaleX(-1) }` (the prompter's
physical mirror-for-the-glass toggle). Unlike the plain `>` this corpus already proved
self-mirrors under UAX #9, **`←`/`→` (U+2190/U+2192) are NOT registered
`Bidi_Mirrored` characters** — nothing free happens here; an authored rule is required.
**The honest scope call**: the studio's UI chrome is English-only TODAY — confirmed by
grep, no `document.dir`/`documentElement.dir` toggle exists anywhere in
`apps/studio/src`, only per-content `dir="rtl"` via `<Bidi>`. There is no live RTL UI
state to build or verify a mirroring rule against yet. **Verdict: record the convention
now (this document plus the corpus extension below); do not build the CSS mirror rule
yet** — building it with nothing to test against would be exactly the kind of
"improvise before verifying where the studio stands" the owner's own standing rule
warns against. **A second, previously-unnoticed instance of the identical defect** was
found this pass: `TrashPage.tsx:120` renders the SAME literal `←` in the SAME
`aria-hidden` span shape — its own comment even claims "same markup as the project
bar's own back control... never a second implementation," which is aspirational, not
true (there is no shared component backing either). A future fix should close both at
once, in one shared control, per ADR 0046.

**(b) `publishRecipeVocab.ts:176`'s hand-mirrored `◀` — already researched, reuse
directly, do not re-buy.** `research/rtl-path-separator-conventions.md` (2026-08-24)
already answers this exactly: the plain `>` is a registered `Bidi_Mirrored` character
(UAX #9 Rule L4) that flips itself automatically inside RTL-resolved text — confirmed
from the Unicode spec, a first-hand browser test, AND Microsoft's own live Arabic
support prose, which reuses the identical `>` unchanged. The shipped Arabic string is
PROSE with an inline path mention (not a breadcrumb-widget icon, which is the one case
that genuinely needs manual flipping), so it is squarely in the "reuse the punctuation
mark" category, exactly like its own English sibling in `publishRecipes.ts:305`
("File > Download a copy"). **The concrete change**: replace `◀` with a plain, spaced
`>` at `publishRecipeVocab.ts:176`, matching the English sibling's separator exactly.
(Found along the way, out of THIS unit's scope: the Arabic string's own WORDING —
"نسخ هذا المشروع إلى ملف", "copying this project to a file" — is stale relative to the
English label's current "Download a copy" phrasing, a translation-currency issue for
the separate §A12 Arabic-strings review, not this glyph fix.)

**(c) §B7e's still-unbuilt accessible `>` form.** ADR 0108 already names the exact
deferred shape: Google's own `<span aria-label="and then">></span>`, wrapping the
separator so a screen reader does not read "Menu > Go To > Folders" as "Menu Go To
Folders" (Microsoft's own named risk) — deferred there as "a rendering refactor, not a
label change." The rendering refactor: 62 occurrences across 11 files (ADR 0108's own
table) currently emit `>` as a plain string inside larger prose/labels — turning each
into markup means either (i) a small shared helper/component,
e.g. `<PathSeparator />` rendering the exact `<span aria-label="and then">></span>`
markup, imported at each of the 11 call sites in place of the bare string, or (ii) for
the sites that build a whole sentence as one string (Help content, Preferences prose),
splitting the sentence into JSX fragments around the separator. Given 11 files and one
exact, repeatable markup shape, a shared component is the evidenced form (ADR 0046 —
one implementation, not 11 hand-rolled instances of the same span). **This earns a
`patterns.test.ts` row** once built: a `<span aria-label="and then">` (or the component
that renders it) becomes the ONE place a rendered path separator's accessible form may
come from, closing off a 12th hand-rolled copy the same way `ed-resizer`/`w-tooltip`
already close off theirs.

**(d) Guard obligations (all three pieces together).** (a): no guard yet — nothing
ships until an RTL UI chrome exists to verify against; when it does, the mirror rule
(wherever it lands — likely a shared icon-mirroring utility class) would earn its own
`patterns.test.ts` classes-row. (b): no guard needed — a same-line character
substitution inside an already-shipped string, exactly like ADR 0108's own 62 changes,
which needed none. (c): a new `patterns.test.ts` row for the shared separator component,
as above; no `vocabulary.test.ts` change (no new writer-facing word, an accessibility
markup refinement of an existing one).

**(e) Test obligations.** (a): none now (nothing built); when the mirror rule ships, a
real-browser test forcing the future RTL-UI-chrome toggle and asserting the icon's
computed transform, with a positive control (the un-mirrored glyph must fail the same
assertion first). (b): a plain string-content assertion (existing test infrastructure
already has this shape from ADR 0108's own six updated assertions) confirming the new
`>` renders where `◀` did. (c): a real-browser accessibility-tree assertion (the
screen-reader-facing name is `aria-label`-derived, not visible-text-derived) that the
wrapped separator announces "and then" rather than the raw glyph — with the current,
unwrapped `>` kept in the SAME test as the failing positive control, per this project's
own rule that a test which never fails proves nothing.

---

## §Q5 — The recovery banner cannot be seen from a project view (F5)

**(a) The real source/precedent.** Three real, independently-designed precedents,
re-read for the specific "is this app-level or document-view-level" question: **Word's
Document Recovery task pane** is a genuine side panel, structurally outside any one
document's own body — window/session-level by construction. **Word/Excel's own
AutoRecover "yellow bar"** sits between the ribbon and the document body, but the RIBBON
(the application's persistent chrome) is common to every view a document can show — the
bar is not scoped to "only page-layout view." **VS Code's session-restore notification**
is a corner toast at the WORKBENCH (window) level, outside any one editor tab's content
area. **None of the three ties session/crash recovery to one specific content view being
on screen.** This corroborates the studio's own banner TEXT independent of any
precedent: `crashBanner` (`EditorPage.tsx:3612`) reads "Unsaved changes from a previous
session were found" — a fact about the whole local-first session/project (the SAME
crash-backup mechanism that would just as easily have caught an edited Brief field or a
Packaging change as a manuscript paragraph), not a manuscript-only fact.

**Verdict: this is a real defect, not correct scope.** The notice's own content is
project-wide; hiding it because one of several equally-valid views of that SAME project
happens to be showing withholds a project-wide fact from views it is equally true of.

**(b) The exact shipped mechanism, and the constraint it must respect.** `crashBanner` is
built once (`EditorPage.tsx:3612-3626`) and today handed ONLY to `ProseCanvas` as its
`banner` prop (`:3803`), which renders it in normal flow directly below
`FormattingToolbar` — the shape ADR 0041 rule 7's 2026-08-27 addendum built specifically
to stop a real production bug (C-021: an appearing/disappearing banner shifting the
project bar and everything below it, landing a Save click on Duplicate). **The manuscript
wrapper `.ed-centre` is `hidden` exactly when `.ed-project-stage` (Brief/Packaging/
Deliverables' shared wrapper, `:3870-3875`) mounts** — they occupy the identical CSS
grid area (`grid-area: stage` — `editor.css:518-519` for `.ed-centre`, `:607-612` for
`.ed-project-stage`), and are
mutually exclusive. So the banner, riding inside the hidden `.ed-centre` subtree, is
removed from the accessibility tree and invisible the instant a project view is shown.
**The hard constraint this fix must not violate**: ADR 0041's own addendum names, and
explicitly REJECTS, "a normal-flow row between the project bar and `.ed-body`, whose
mount/unmount shifted the WHOLE body (Navigator, the formatting toolbar, Properties)" as
the FIRST, already-tried-and-rejected shape of this exact banner. A naive "hoist the
banner one level up, above `.ed-body`, so it's visible everywhere" fix would be that
precise rejected shape, reintroduced one level higher in the tree — the single most
important thing to get right here.

**(c) The concrete change shape.** `.ed-project-stage` is ONE wrapping `<div role="main">`
that Brief, Packaging and Deliverables all render inside as conditional children
(`EditorPage.tsx:3870` onward) — so ONE shared insertion point (the exact same,
already-computed `crashBanner` JSX value, passed a second time) covers all three views
at once, no per-view-component changes needed. Because `.ed-project-stage` occupies
precisely the `stage` grid cell — not a wrapper around Navigator, Properties or the
Shelf — adding `{crashBanner}` as its first child shifts only THAT view's own content
below it, never the surrounding chrome, honouring the addendum's "only content below an
already-stable chrome moves" rule. There is no secondary toolbar inside a project view
to protect from displacement (unlike the manuscript's `FormattingToolbar`), so the
residual risk here is smaller than the original C-021 bug — though a future project view
that grows its own fixed action row near its top edge should re-check this reasoning
before assuming it still holds automatically. The manuscript-side rendering (inside
`ProseCanvas`, below `FormattingToolbar`) is UNCHANGED — this is an addition, not a
relocation, so the already-fixed C-021 case stays exactly as fixed.

**(d) Guard obligations.** No new `patterns.test.ts`/`vocabulary.test.ts`/
`precedents.test.ts` row: this is the SAME `crashBanner` markup/handlers rendered a
second time, not a second hand-authored banner — one implementation, invoked from two
render sites, which is what "one pattern, one implementation" (ADR 0046) actually asks
for, not a ban on ever reusing a value twice.

**(e) The e2e obligation, with its positive control.** Mirror
`e2e/recoveryBanner.spec.ts`'s own proof shape exactly (that spec was "verified to fail
against the pre-fix overlay CSS before landing" per ADR 0041's addendum): a new spec (or
an extension of that one) that arranges a pending crash-restore, opens a project view
(Packaging is the most content-rich, good default), and asserts the banner and its
Restore/Dismiss controls are visible and operable there — **first confirmed to FAIL
against today's code** (the banner is inside the hidden `.ed-centre` subtree and absent
from the accessibility tree while a project view is up — a real, reproducible red
state), **then confirmed to pass** once `{crashBanner}` is added inside
`.ed-project-stage`. This proves the fix rather than merely describing it, per the
project's own standing rule that a test which has never failed has proven nothing.

---

## Files written

- `docs/studio/reference/continuation-grounding-2026-08-27.md` — this document (new).
- `docs/studio/research/interaction-craft-and-polish.md` — extended (§Q1: the
  three-recipe `:active` census, Adobe Spectrum's state registry, the native-HTML5-DnD
  cursor limitation with its practitioner citation, the fix shape and guard obligations).
- `docs/studio/research/view-switchers-and-window-chrome.md` — extended, fourth
  addendum (§Q2: VS Code's and macOS's own real overflow behaviour, both refuting the
  "documented priority/hiding" premise; the FormattingToolbar-reuse verdict; what the
  rail holds today and the prior in-code width measurement).
- `docs/studio/research/rtl-and-localization.md` — extended (§Q4a: Material's and
  Apple's icon-mirroring rules, the `←`/`→` non-mirroring finding, the second duplicate
  instance at `TrashPage.tsx:120`, and the honest scope call).
- `docs/studio/research/error-boundaries-and-recovery-ui.md` — extended, new §8 (§Q5:
  Word/Excel/VS Code's own window-level scoping of session recovery, the fix seam and
  the C-021-recurrence constraint).
- `docs/studio/research/INDEX.md` — four existing bullets extended with a clause each
  (no new bullets — all four topics already had a home).

## Web sources used, with dates checked (2026-08-27 throughout)

- Material Design — bidirectionality (`m1.material.io/usability/bidirectionality`)
- Apple HIG — right-to-left (search-aggregated; the live page did not return readable
  body text to the fetch tool)
- Adobe Spectrum — states registry (`opensource.adobe.com/spectrum-design-data/registry/states`)
- xjavascript.com — custom grab/grabbing cursors for native HTML5 drag-and-drop
- VS Code — status bar UX guidelines (`code.visualstudio.com/api/ux-guidelines/status-bar`)
- VS Code GitHub issues #117861, #6651, and PR #155649
- Search-aggregated coverage of macOS Sonoma menu-bar/notch overflow behaviour (2023-2024)

## Divergences and dead ends, said plainly

- The brief's own premise for §Q2 ("VS Code has a documented priority/hiding behaviour")
  did not survive direct checking — reported as a refutation, not quietly worked around.
- Material 3's exact state-layer opacity PERCENTAGES could not be independently
  re-confirmed by direct fetch this pass (`m3.material.io` is a JS-rendered app shell the
  fetch tool could not read past the page title); recorded as an honest gap rather than
  asserted from memory or from the earlier search-engine summary's own conflicting
  numbers (8%/12%/16% depending on which secondary source was quoted).
- Apple's own HIG page for right-to-left (`developer.apple.com/design/human-interface-guidelines/right-to-left`)
  also did not return readable body content to the fetch tool; the Apple-side finding
  rests on search-aggregated secondary summaries rather than a first-party page fetch —
  weaker sourcing than the Material citation, flagged rather than smoothed over.
- §Q3's verdict leans on the studio's own existing `ControlAvailability` convention
  rather than new external prompter-app research, because the branch is narrow enough
  (a literally empty script) that the brief's own first fork ("record it + a defensive
  test, no UI") is the honestly-supported answer — no new source was bought for a
  question this small once the code arithmetic settled it.
