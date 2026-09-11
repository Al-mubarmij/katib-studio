# ADR 0138 — The front door is cards: press-anywhere, the ⋯ menu, and no menu bar on the launcher

- **Status:** Accepted. The card grid here is live. **ADR 0199** (2026-09-05) declared this superseded, and **ADR 0201** reverted ADR 0199 the same day without the code ever reaching `main`, so this record stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- **Date:** 2026-08-27
- **Authority:** owner rulings 2026-08-27 (the live-review follow-up messages; recorded
  in [`reference/owner-feedback-2026-08-27.md`](../reference/owner-feedback-2026-08-27.md),
  Goal-directives section), built to the owner's stated rules for the pass: roots not
  patches, no invented implementations, conventional form only.
- **Grounding:** [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)
  §G10, and its three corpus entries:
  [`research/startup-and-project-models.md`](../research/startup-and-project-models.md)
  (2026-08-27 G10 section — cards vs. list, the press-anywhere pattern, the bar
  question), [`research/menu-ordering-and-command-names.md`](../research/menu-ordering-and-command-names.md)
  (fourth pass — the card-overflow menu's content and order),
  [`research/icon-systems.md`](../research/icon-systems.md) (2026-08-27 — the download
  glyph, transcribed from Lucide's own source).
- **Amends:** ADR 0049 §3 (the front door keeps its project-first chooser shape; its
  ROW becomes a card, and its "menu bar stays and greys itself" line is revised — see
  §5), ADR 0136 (its kebab + ContextMenu pair gains a second host), ADR 0134 (its
  "Download a copy (.ktb)…" words move surface, unchanged).

## Context

The owner's follow-up rulings on the library front door: the project rows should be
CARDS; a card opens by pressing ANYWHERE on it (no "Open" button); the per-project acts
belong behind a standard ⋯ menu; Download should be an icon, not a labelled text
button; and the launcher should not carry the editor's menu bar at all. §G10 grounded
every ruling against real launch surfaces before this build started; this ADR records
what shipped and why, ruling by ruling.

## Decision

1. **Text-only cards.** `LibraryPage.tsx`'s `<ul className="project-list">` is a CSS
   grid (`auto-fill, minmax(16rem, 1fr)`); `ProjectRow.tsx`'s root `<li>` is the card
   (`.project-card` — the list/listitem semantics stay, the base structure Inclusive
   Components' own pattern assumes). The card carries exactly the facts the row
   already knew — title, type label, document count, last-worked time — and NO image
   slot: Craft, the closest text-only peer, draws card previews from the document's
   own content and never an invented graphic, and a script has no honest thumbnail
   (the studio never invents a visual — ADR 0025 + the owner's standing rule). The
   card-grid form itself is the dominant launch-surface shape (Resolve — this front
   door's own cited precedent — Docs, Figma, Craft all ship it).
2. **Press anywhere opens** — Heydon Pickering's Inclusive Components "Cards" pattern,
   followed exactly: the ONE open control is a button on the card's HEADING, wearing
   the old Open button's own unique accessible name (`Open ⟨title⟩`); its `::after`
   stretches across the card (`position: relative` on the card, `inset: 0` on the
   stretch) so the whole card is the pointer target while focus, the tab order and the
   accessible name stay on the heading alone; the nested ⋯ button sits
   `position: relative` above the stretch — the pattern's own "just the positioning is
   needed" — so it keeps its own clicks and its own tab stop. The separate Open button
   is gone. Double-click on the name still starts the rename; the menu's Rename… row
   is the primary route now (in a real browser the first click of a double-click
   already opens the project — stated plainly rather than papered over; the
   double-click handler stays as the legacy gesture and for the auto-rename flow's
   sibling path, it just can no longer be the only route, and is not).
3. **The ⋯ menu — reuse, not a new component.** The card's corner wears `MoreIcon` +
   `ContextMenu`, the exact pair the manuscript toolbar's overflow shipped in ADR 0136
   (one kebab glyph, one popover implementation — ADR 0046 by construction), anchored
   to its trigger with the toolbar's own RTL-aware measurement and reopen latch. Rows,
   in Material 3's card-overflow order with the house destructive-last fence:
   **Rename… · Download a copy (.ktb)… · ⎯ · Delete…**. Rename… is the registry's own
   word for the same act (`file.rename`); Delete… takes the ellipsis because a confirm
   step comes first (the recorded house rule — document Delete correctly takes none
   because it is undoable). The Delete row keeps ADR 0047 whole: on a project that
   cannot go it stays in the menu, `aria-disabled`, carrying the true reason as its
   `title` — greyed, never hidden, now one level in. Its confirm step is the same
   `useInlineConfirm` swap the row always had — "Delete “⟨title⟩”? [Delete] [Cancel]"
   in the card's corner, no modal — the same hook, its new host.
4. **Download is a row with an icon, not a labelled button.** The labelled
   "Download a copy" TEXT button dies; the act lives in the ⋯ menu as a row carrying
   ADR 0134's exact words plus a new `DownloadIcon` (Lucide's `download`, path data
   transcribed verbatim — `icon-systems.md`) as decorative reinforcement
   (`aria-hidden`, per icons.tsx's house rule that the name never lives on the glyph;
   a menu row, unlike a bare corner button, keeps its text per Material's own
   guidance). `MenuBarAction` gained an optional `icon` field for this; `ContextMenu`
   renders it, the menu bar ignores it.
5. **No menu bar on the launcher.** `AppShell` renders `MenuBar` only for
   `studio.view === 'editor'`. This REVISES how ADR 0049 §3 is read, not what it
   built: its "menu bar stays and greys itself" line answered a question about menu
   ROWS staying browsable inside a workspace — correctly, against Apple's
   dim-don't-remove rule — but no launch-surface survey at the time asked whether the
   CHOOSER screen should carry the editing bar at all. The survey now run says it
   should not (Figma's file browser, the checked precedent: a launch surface carries
   its own controls). Reachability audit of the six commands genuinely live from the
   library: the ⌘K palette works everywhere (AppShell's unconditional listener) and
   reaches `file.preferences`, `help.home` and `help.tutorial`; `file.importProject`
   already had its on-page button; **`file.importWriting` had NO on-page control** —
   it gets one, "Import older writing (.txt, .md)…" (the registry row's exact words),
   beside its `import`-group sibling "Add a Project Copy (.ktb)…" — a pointer must be
   actionable, not just findable. The COMPACT shell keeps its Menu sheet on the
   library on purpose: a phone has no ⌘K, hiding the sheet would orphan Preferences
   and Help there, and the launch-surface evidence was checked on the desktop surface
   type only (see §6).
6. **The root-cause rule, recorded for the precedents guard's practice** (§G10(f)):
   **a `Precedent:` citation settles the WORD question and the SURFACE-TYPE question
   independently — citing a source that settles one does not settle the other.** The
   Download text button was exactly that failure: `commands.ts` correctly cites
   Excalidraw's "Download as .excalidraw file" for a MENU ROW, where text is the only
   form, and the row/card button then borrowed the same citation onto a surface type
   where every surveyed per-item action is an icon. A menu-row precedent cannot by
   itself justify a button's form.

## Consequences

- `ProjectRow.test.tsx` re-pins the card honestly: the Open-button assertions died
  with the button; press-anywhere is asserted through the heading control's name and
  siblinghood with the ⋯ button (axe's `nested-interactive` runs over the composed
  card in `LibraryFrontDoor.test.tsx`, menu closed and open); the kebab's contents,
  the Download row's icon, the greyed Delete… row and the two-click confirm all go
  through the real menu. `AppShell.test.tsx` pins bar-absent-on-library /
  bar-present-in-editor. `libraryMobile.test.ts` narrows its stack guard to the Trash
  row (the grid card is stacked by construction) and pins the ⋯ control's no-hover
  reveal by name. `rtl.spec.ts` renames through the ⋯ menu and opens by clicking the
  CARD — the stretched hit area proven in a real engine.
- **Stated limits.** (a) `ContextMenu` and the menu-row types still LIVE under
  `pages/editor/` — the library imports them across the page boundary (within
  ADR 0002's enforced law, which binds LAYERS; the lint allows it). Promoting the menu
  machinery to `shared/` the way `useInlineRename` moved is the named follow-up if a
  third page ever needs it — not done silently inside this unit because it drags the
  menu bar's types and stylesheet with it. (b) The desktop launcher now has no
  mouse-only route to Preferences/Help (palette or a project first); §G10's Figma
  precedent ships corner controls for account/help, and adding them is a small later
  unit if the owner wants them — recorded rather than improvised. (c) A list-view
  toggle beside the cards has real precedent (Resolve, Docs) and is a legitimate later
  extension, not part of this ruling.
- No data change: pack/format data, `ProjectRowModel`, `projectsView.ts` and every
  provider action are untouched — the whole unit is presentational form and wiring
  moves.

## Addendum — the launcher's New control takes the corner form (2026-08-27)

**Authority:** owner register row 35 ("i don't want these rows... nothing looks like
this"). **Grounding:** build-wave grounding §G16 and
`research/startup-and-project-models.md`'s 2026-08-27 (G16) section. This ADR's own
scope note said the New control was not covered by the card pass; this addendum closes
that gap.

**The evidence.** Four card-grid launchers checked: Figma ("New design file"), Canva
("Create a design"), Notion ("+ New page"), Craft (the sidebar "+"). Four for four,
"new" is a FIXED CORNER/header control — never a tile or row inside the grid — and
every tool with more than one creatable kind defers the type choice to a SECOND step
(a picker/menu) rather than baking a type name into the button's own label. The
shipped full-width in-list "New video" row matched neither half: wrong position and
wrong content, exactly as the owner said.

**What shipped.**

1. **The corner control.** The long `.new-start__primary` row and its "New project"
   section heading are gone. The header is now the launcher's own control surface: the
   name block at the inline-start, a control cluster at the inline-end corner
   (`.library__controls` in `library.css`; logical flex, so RTL mirrors it). The
   primary is one filled button, "+ New project" (`.library__new`) — the generic act,
   never a production kind's name.
2. **The type choice is a second step, and the data makes the transition.** With one
   OFFERED kind (`listOfferedProjectTypes` — today just the YouTube video), pressing
   the button creates it directly: the same collapse-to-a-direct-action rule
   `File ▸ Add document ▸` follows with a single Format (G5). The moment pack data
   offers a second kind, the SAME button opens a type menu (one row per kind) through
   `ContextMenu`, the studio's one popover implementation (ADR 0046) — no code change
   needed at that day, and no hardcoded type anywhere in the page (ADR 0002).
   `LibraryFrontDoor.test.tsx` pins both branches, widening the offer at the pack
   seam in the second one. The registry's `file.newProject.<type>` rows are untouched
   (ids never move, ADR 0039); the phone still reaches New through the compact
   shell's Menu sheet (§5) as well as this on-page control.
3. **The import buttons joined the corner cluster.** "Add a Project Copy (.ktb)…" and
   "Import older writing (.txt, .md)…" keep their exact words and quiet form
   (`.library__import`, formerly `.new-start__secondary`) but now sit beside the
   primary in the same fixed cluster — Resolve's Project Manager, this front door's
   own structural precedent, keeps New Project and Import Project in one fixed
   control row the same way. With the section gone they had no on-page home left, and
   §5's rule stands: a pointer must be actionable, not just findable.
4. **What went with the row.** The type's `blurb` caption is no longer rendered on
   the front door (its standing-prose exemption row was removed with it); the blurb
   remains pack data and still serves the File menu row and the tree's project node.
   The first-run screen keeps its orienting sentence and its "make your first one
   above" empty state — the one filled control is now the corner button.

**Consequences.** `e2e/helpers.ts`'s `newProject` (and the three specs that clicked
the row directly) now click the button named "New project" — the locator followed the
accessible name, which is the suite's own stated rule. `colorContrast.test.ts`'s tint
pairs are unchanged (`--w-accent-nile-tint` is still painted, now by `.library__new`).
The precedents census citation for `LibraryPage.tsx` extends to the corpus's G16
section.
