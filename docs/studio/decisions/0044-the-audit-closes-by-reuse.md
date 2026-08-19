# ADR 0044 — The accessibility audit closes by reuse, not by a second copy

- **Status:** Accepted
- **Date:** 2026-08-19
- **Phase:** an owner-directed fix pass (the N10/Ink-theme sense: not a sequence row, not
  a feature phase, and not part of the separate F1–F11 production-run fix sequence,
  whose in-progress work this pass does not touch).
- **Evidence:** an accessibility audit (2026-08-19) naming ten defects, each stated as a
  PAIR — the correct implementation already shipped somewhere in the studio, and a
  second surface that needed the same thing and did not reach for it.
- **Changes no data model, no persistence shape, no export shape, and adds exactly one
  new shared component or module per pair.** Nine fixes, nine (or ten, where one pair
  named three call sites) small diffs, each reusing code that was already correct.

## The rule this pass exists to keep

Every finding in the audit had the same shape: the studio had already solved this
problem once, correctly, and a later surface solved it again, worse, instead of calling
the first solution. That is not ten unrelated bugs — it is one discipline lapsing ten
times. The fix for each is the same move: delete the second, worse implementation, and
make the broken surface call the correct one. Nothing here invents a new pattern; every
fix below cites the shipped code it reuses.

## The ten findings, and what each one reuses

### 1. The Packaging preview's surface picker had no `role="tabpanel"` and no arrow keys

`PackagingView.tsx` hand-rolled a `role="tablist"` of `role="tab"` buttons with no
`aria-controls`, no roving `tabIndex`, no arrow-key handler, and no `role="tabpanel"`
anywhere in the file — a screen reader had no way to know a tabpanel existed, and a
keyboard user had no way to move between tabs except Tab-ing through every one. The
Navigator, Properties and Shelf docks all already share one `TabStrip`/`TabPanel`
(`pages/editor/TabStrip.tsx`) that implements the full WAI-ARIA Tabs pattern. Packaging
now imports and uses the same two components; `.pk-tabs`'s now-dead CSS rule is removed
and the surface content moves inside a `flush` `TabPanel` (packaging's own preview card
already brings its padding and background, exactly the exception `.ed-tabpanel.is-flush`
exists for).

### 2. Three hand-rolled `role="radio"` groups, where native `<input type="radio">` already works elsewhere

The Inspector's document Status switch, the craft drawer's Act-count ruler, and the
Materials pane's "Show sources" filter each built a `role="radiogroup"` of `role="radio"`
**buttons**, toggled by `onClick` and `aria-checked` — with no arrow-key navigation,
because that behaviour belongs to the browser's native radio-group widget and a button
can never have it. Preferences' `ChoiceGroup`, Packaging's candidate lists and the
quote-card chooser (ADR 0032) already use real `<input type="radio">`. The three broken
spots now share one new component, `ChipRadioGroup` (`pages/editor/ChipRadioGroup.tsx`):
a real radio per option, visually hidden (`w-visually-hidden`, promoted to
`packages/ui/src/base.css` so the studio has one hiding technique rather than Packaging's
own scoped copy) and wrapped in a `<label>` carrying the existing chip CSS class
unchanged, so the segmented-control look does not move. The three call sites
(`InspectorTab.tsx`, `CraftTab.tsx`, `materials/MaterialReader.tsx`) each shrank to a few
lines. `.ed-status-btn:focus-visible`/`.ed-craft-seg-btn:focus-visible` became
`:has(:focus-visible)`, since focus now lands on the input inside the label.

### 3. `MarkedText` drew every formatting kind as a `<span>`; the exported HTML already knew better

`runsToHtml` (`packages/core/src/export.ts`) has always picked `<strong>`/`<em>`/`<u>`
by mark kind, falling back to a named `<span>` only for highlight and colour. The
studio's own read-only `MarkedText` component (`shared/MarkedText.tsx`) — the prompter,
the Shorts lens, every read-only preview — wrapped every kind in a `<span>` instead, so
bold and italic text (a real semantic distinction, not a style) was silent to a screen
reader everywhere the writer's own formatting is shown outside the canvas and the
exported file. The kind-to-tag decision is now `markSemanticTag`
(`packages/core/src/textMarks.ts`), the ONE place both `runsToHtml` and `MarkedText`
read it from, so bold reads as `<strong>` in the file a recipient opens and in the app,
never disagreeing.

### 4. The binder guards its nested buttons from its own row keydown; the project tree did not

`Binder.tsx`'s row handler checks `event.target !== event.currentTarget` before treating
Enter/Space as "activate this row" — so pressing Enter on the row's own nested
Move-up/Move-down button acts on the button, not on the row. `ProjectTree.tsx` has the
identical shape (a twisty, a Move-up/Move-down pair, both nested inside the row) and no
such guard: a keydown bubbling up from a nested button both wrongly activated the row
**and** called `preventDefault()` unconditionally, suppressing the button's own native
Enter activation. The same one-line guard now opens `ProjectTree`'s `onKeyDown`.
Verified with a DOM-level test (`ProjectTree.test.tsx`) rather than the in-app browser
harness, per the studio's own recorded finding that synthetic keydowns do not reliably
reach native button activation there — a real `dispatchEvent` against a real
`EventTarget` is the tool that actually proves the bubbled-event path, and reverting the
guard by hand was used to confirm the test genuinely fails without it.

### 5. `TensionStrip` puts the value in the label; the Timeline's duration cards put it only in a CSS width

`TensionStrip.tsx` marks its own bar `aria-hidden="true"` and states the percentage in
the section's `aria-label` instead — a screen reader gets the number, not a decorative
bar it cannot read. `TimelineLanes.tsx`'s `SectionCard` (used by the sections, threads,
promises, takes and Shorts lanes) encoded a section's spoken duration purely as a CSS
custom property, `--lane-width`, with `aria-label="Open {title}"` carrying no duration
at all — and because `aria-label` replaces the accessible name for descendant content
too, the card's own preview line was already invisible to a screen reader before this
fix, on top of the missing duration. `SectionCard`'s label now reads
`"Open {title} — {mm:ss}"`, `formatSeconds` from `@katib/core` — the same "value in the
label" move TensionStrip and the Timeline's own held-beats card (which already got this
right) both make.

### 6. `useInlineRename` focuses the field it opens; `useInlineConfirm` focused nothing

`useInlineRename` moves focus into the field the moment it opens, so a keyboard user
never loses their place. `useInlineConfirm` — the shared "Delete “X”? [Delete] [Cancel]"
hook behind the library's project delete, Trash's permanent erase, and History's version
restore — did nothing: its trigger button unmounts the instant the confirm step swaps
in, so a keyboard user's focus silently dropped to `<body>` and a screen reader
announced nothing about the two new buttons that just appeared. `useInlineConfirm` now
focuses the confirm step's own first (danger) button once it opens, using
`focusableWithin` — extracted from `StudioWindow.tsx`'s own focus trap into
`shared/focusableWithin.ts` so both callers read one definition of "focusable" rather
than each guessing a selector. Landing on the danger button, not Cancel, matches the
hook's own "second click" framing: the writer already stated intent with the first
click, so a keyboard user's very next Enter completes it exactly where a mouse user's
second click would.

### 7. `BackCatalogueImport` announces its results; `SearchResults` announced nothing

`BackCatalogueImport.tsx` wraps its import results in `aria-live="polite"` with a plain
sentence of what happened. `SearchResults.tsx` updated its list on every query with no
live region at all — a screen reader user typing a search got no signal that anything
had changed. The whole results view (searching / no matches / the list, with a new
"N matches for …" summary line ahead of it) is now one `aria-live="polite"` region,
following the same shape.

### 8. Four `.ed-resizer` splitters, no shared component, none reachable by keyboard

The Navigator, Properties, Shelf and Materials-beside-the-script docks each hand-rolled
an almost identical `role="separator"` div: a pointer-drag handler, and nothing else —
no `tabIndex`, so a keyboard user could never reach one, and no `aria-valuenow`, so a
screen reader had no size to report even if they had. One `Resizer`
(`pages/editor/Resizer.tsx`) now backs all four, implementing the WAI-ARIA Window
Splitter pattern: a vertical splitter (`edge` `start`/`end`) resizes on
ArrowLeft/ArrowRight, a horizontal one (`edge` `block-start`, the shelf) on
ArrowUp/ArrowDown, Home/End jump to the panel's own minimum and maximum, and
`aria-valuenow`/`aria-valuemin`/`aria-valuemax` state the current size. `edge` is reused
verbatim as the existing `ed-resizer--start|end|block-start` modifier class, and it also
decides the arrow key's sign: a splitter on a panel's trailing edge (`end`) grows the
panel in the same screen direction a mouse would drag it; a splitter on a leading edge
(`start`/`block-start`) grows it in the opposite direction — exactly mirroring each
caller's own pointer-drag math in `EditorPage.tsx`, which is otherwise completely
unchanged (the mouse-drag path is untouched; the component only adds the keyboard path
beside it).

### 9. The menu bar had no overflow rule; the tab strips beside it already do

`.ed-tabs` (`properties.css`) has always been "the ONLY horizontally scrollable element
in a container — never the frame, never the tabpanel below" for exactly the reason a
narrow dock still needs every tab reachable. `.ed-menubar` had no `overflow` rule of any
kind: at a narrow window (measured — 320px available against ~370px of File…Help
content) the browser drew the trailing menus, Help included, past the window edge
instead of inside any visible, scrollable box — not clipped by a rule, simply
unreachable. `.ed-menubar` now gets the identical treatment (`overflow-x: auto;
overflow-y: hidden`) and joins `app/scrollbars.css`'s explicit quiet-scrollbar list in
both its base rule and its hover/focus-reveal rule — the file says by name that a
scroller left out of either list is either permanently invisible or never revealed, so
both are checked by `menubar.test.ts`, which reads the actual stylesheets rather than
trusting a comment.

## Why one ADR for nine fixes

N10 (ADR 0039) shipped four unrelated defects and a word collision under one ADR,
because the record that matters is the RULE each one installs, not the file it touched —
and the rule here is the same rule nine times: reuse the correct implementation. Filing
nine ADRs would have restated that sentence nine times and made the actual pattern
harder to see, not easier.

## Consequences

- Nine small, targeted diffs, each with its own test(s); no shared refactor risk between
  findings, because the only two fixes that touch the same file
  (`InspectorTab.tsx`, `PackagingView.tsx`) land in regions the in-progress, unrelated F3
  work (ADR 0042) never touches.
- Two small new shared primitives now exist for future call sites to reach for instead
  of re-inventing: `ChipRadioGroup` for a compact single-choice control, and `Resizer`
  for any future dock splitter. `focusableWithin` and `markSemanticTag` are likewise now
  each one function instead of two near-identical ones.
- Existing tests that queried the old `role="radio"` buttons or the old `.pk-tab`
  buttons by text content were rewritten to query the real native controls
  (`MaterialReader.test.tsx`, `MaterialsBesidePane.integration.test.tsx`,
  `MaterialsUsage.test.tsx`, `PackagingView.test.tsx`) — behaviour unchanged, only the
  markup they had to select against.
- **No `FR-U###` row moved.** An accessibility defect is not a capability, the same
  reasoning N10 and the Ink-theme fix both record.

## Not included, deliberately

- **No broader radio/tab/resizer refactor.** Preferences' `ChoiceGroup`, Packaging's
  candidate lists and the quote-card chooser were already correct and are untouched;
  this pass fixes the broken surfaces, not everything that happens to share a shape with
  them.
- **No arrow-key-navigation test for `ChipRadioGroup`.** That behaviour is the browser's
  own native radio-group widget handling, not DOM event dispatch — jsdom does not
  implement it, the same family of gap as the studio's own recorded
  studio-browser-key-events finding and the Return-key/`execCommand` findings already on
  record. It is a real-browser fact, not a faked jsdom assertion.
- **No change to the F1–F11 production-run fix sequence**, including the in-progress F3
  (ADR 0042), which this pass's two file-overlapping edits (`InspectorTab.tsx`,
  `PackagingView.tsx`) were kept spatially clear of on purpose.

## Addendum — 2026-08-20: finding 9's own fix broke every menu it opened

**The regression.** Finding 9 above made the menu bar horizontally scrollable so its own
titles (File…Help) could not be drawn past the window edge at a narrow width —
`.ed-menubar { overflow-x: auto; overflow-y: hidden }`, shipped in commit `e4f883d`. At
that point the dropdown panels were rendered as CHILDREN of that bar. A scroll container
clips its descendants, and the dropdown is far taller than the 41px bar, so every open
menu was clipped to invisibility the moment that rule landed. Measured live before the
fix: the File dropdown rendered 773px tall starting at `y=40`, entirely inside
`.ed-menubar`'s own 41px box. The menu still opened and its items were still in the DOM —
they were simply invisible and unhittable by a real pointer. That is exactly why every
automated check kept passing: the existing tests asserted the items were PRESENT, never
that they were reachable, and a scripted `.click()` fires on a clipped element the same
as on a visible one. The fix meant to keep one menu TITLE reachable made every menu ITEM
unreachable.

**Why this ADR's own walkthrough did not catch it.** That session's browser check
confirmed the bar scrolled horizontally and that "Help" could be scrolled into view. It
never checked that a menu still opened and rendered visibly once the bar could scroll —
scrolling was verified, opening a menu afterward was not.

**The rule finding 9 broke without meaning to, and the rule that fixes it.** A popup may
not live inside an ancestor that clips. Removing finding 9's overflow rule was never an
option, because that would restore the exact bug it fixed — the menu bar's own titles
running off the window with no way to reach them. Both problems are real, and the only
way to keep both fixes is for the popup to leave the clipping container rather than for
the container to stop clipping.

**The fix.** Both drop sites in `MenuBar.tsx` — the top-level dropdown and the submenu
flyout — now render through `createPortal` onto `document.body`, positioned from their
own trigger's measured `getBoundingClientRect()`. This is the same escape
`SelectionCommentBar.tsx` already uses for "a floating thing that must escape its
container," and the same measure-after-mount technique `ContextMenu.tsx` uses to place
itself correctly near a screen edge. A new shared module,
`apps/studio/src/shared/floatingMenu.ts`, holds the measuring hook
(`useFloatingMenuStyle`) and the click-outside helper (`isWithinFloatingMenu`) so the
technique has one home rather than being reinvented per caller. The measured position is
written to two custom properties and consumed through `inset-inline-start` /
`inset-block-start` — never physical `left`/`top` — exactly the way `ContextMenu`'s own
`--ctx-*` variables already stay logical while the position itself has to be physical.
`.ed-menubar` keeps its `overflow-x: auto` unchanged; that part of finding 9 stands.
Because the drops left the bar's own DOM subtree, the click-outside and blur-out checks
had to widen from a plain `rootRef.contains(target)` to an `isWithinMenuBar()` test that
also checks the portalled drops — otherwise a click inside an open menu would have read
as a click OUTSIDE it and closed the menu on its own row.

**The sweep, because this is a rule and not one instance.** Two more popups in the studio
had the identical defect and are fixed the same way: the Keywords lane menu in
`ManuscriptMasthead` (clipped by `.ed-ms-scroll`, the manuscript's own scroller) and the
library's "Move to" menu (clipped by `.app-shell__view`). Every other popup-shaped
control in the studio was checked and found SAFE, with the reason recorded rather than
assumed: `ContextMenu` (already `position: fixed`, and nothing in its own ancestor chain
sets a transform, filter or perspective that would trap a fixed-position box inside a new
containing block); `.ed-tabs` (a tab strip, not a popup — its tabpanel is a sibling in the
DOM, never a child of the scrolling strip); the docks and the shelf (`overflow: hidden`,
but nothing that floats lives inside them — their `aria-expanded` controls are WAI-ARIA
APG accordion and tree disclosures that grow in place rather than popping over anything);
`CommandPalette` and `NoticeToast` (both already `position: fixed` and mounted outside any
scroller); `SelectionCommentBar`'s own swatch popover (already inside the portal
`SelectionCommentBar` itself creates); and native `<select>` popups (rendered by the
browser outside CSS overflow clipping entirely, which is not this studio's code to fix).

**A second defect, found live rather than by any test.** The first attempt at the fix
above left the submenu flyout landing at `x=1154` on a 1154px-wide viewport — entirely
off-screen. The measuring code itself was correct: it computed `238.95px`, the right spot
beside the parent row. The OLD `.ed-menu-flyout` rule was winning instead. Both selectors
— `.ed-menu-drop--float` and `.ed-menu-flyout` — are single classes, an exact specificity
tie at (0,1,0), and `.ed-menu-flyout` was declared LATER in `menubar.css`, so its
`inset-inline-start: 100%` and `inset-block-start: calc(-1 * var(--w-space-1))` won the
tie and overrode the float rule's measured values. Once the element became
`position: fixed`, that stale `100%` resolved against the VIEWPORT rather than the row it
used to sit beside. The fix was source order alone: the float rule moved to after every
in-flow rule that sets those same two properties, with no `!important` and no added class
to out-specify anything, because order was the actual cause, not specificity. The
top-level dropdown never showed this second bug, because it never wears both classes at
once — the collision only exists between the float rule and the flyout's own in-flow
rule. This is the same shape as the first defect one level down: a rule written correctly
for one context silently changed meaning when the context around it changed.

**The tests, and their honest limits.** `MenuBar.reachability.test.tsx` asserts
REACHABILITY rather than presence: it injects the real `.ed-menubar` rule read directly
out of `menubar.css`, then walks up from an open menu item's ancestor chain asserting that
nothing between it and the document root has a clipping computed `overflow` — for both
the top-level drop and the flyout, plus a sanity case that proves a plain, non-portalled
child really is flagged by the same check, so the two real cases cannot start passing for
a reason unrelated to the fix. It was run against the pre-fix `MenuBar.tsx` and fails
there. A source-order guard was added to `menubar.test.ts` asserting the float rule
carries no literal offset (only the measured custom properties) and is declared after
every in-flow rule that sets `inset-block-start` / `inset-inline-start`; it too was
verified to fail against the old rule order. Stated plainly, because it matters for
anything positional that follows: **jsdom has no layout engine, so no DOM test in this
repository can prove where a menu actually lands on screen** — the off-screen flyout above
was found by measuring the running app in a real browser, not by any test, and a test can
only pin a fix once the real defect has already been found that way.

**The lesson, stated as a rule rather than as this one incident.** A fix that changes a
container's `overflow` must be checked against everything that renders inside that
container — every popup, dropdown, tooltip and flyout with a DOM path through it — not
only against the one title or row the fix was written for. And presence in the DOM is not
evidence that a control is usable: a scripted `.click()` succeeding proves an element
exists and is clickable in the DOM sense, never that a person could see it or reach it
with a real pointer. Any test that only asserts an element is present, when that element
is meant to be visible, is not proof the feature works.

**Gate:** `pnpm -r typecheck` clean; 870 core tests; 1093 Studio tests; ESLint and
Stylelint clean; the production build; the Feature Register guard; `git diff --check`
clean. Verified in a fresh browser tab with real clicks, not scripted ones — the whole
lesson of this addendum — rather than the harness's own `.click()`: the File menu renders
in full and every item is hittable; `File ▸ New project` opens flush beside its row with
both items visible; and Escape closes both levels in turn and returns focus to the File
button.
