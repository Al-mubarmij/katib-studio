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
