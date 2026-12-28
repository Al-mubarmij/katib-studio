# ADR 0023 — A project is a workspace you open and work inside

**Status:** Accepted (2026-08-16). Amended by ADR 0262 (2026-12-28): the default project, Writing, is the Notebook, a place above the projects.

**Supersedes, narrowly:**
- **One rule of ADR 0012/0016** — "a project is a shelf in the LIBRARY, never something you are inside while writing" ([`commands.ts:159`](../../../apps/studio/src/app/commands.ts)) — replaced by "a project is a workspace you open and work inside." **Everything else in ADR 0012 and ADR 0016 stands unchanged:** `document.projectId` remains the sole owner of membership, `Project.documentIds` remains validated display order, lifecycle transitions still protect visible dirty work, Rename stays metadata-only, Duplicate/Trash/Move are untouched, and one `.ktb` is still one selected Project copy with its validation, remint, journal and readback intact.
- **ADR 0022 in full** — the rooms layer is retired. See ADR 0022, now marked Superseded by this record.

**Does not touch:** ADR 0013's five containers or their budgets; ADR 0003's non-modal continuous page; ADR 0011's explicit-save model; ADR 0004's honest-values rule. All four are load-bearing here and all four are obeyed rather than amended.

**Basis:** the long-video build-plan ledger (`docs/_archive/2026-09-11/long-video-project-buildplan-WORKING-2026-08-16.md`, archived 2026-09-11, §0a, §0b, §1) and the owner's project-first proposal (`reference/project-first-workspace-and-export-contract-proposal-2026-08-13.md`). Grounded in the researched behaviour of Scrivener's Binder, VS Code's Explorer/Outline, Word's Navigation Pane, InDesign's Pages and Links panels, DaVinci Resolve, and the WAI-ARIA Authoring Practices Tree View pattern.

## Context

Two things were true at once and could not both stay true.

**The shipped rule.** A project was a grouping on the library shelf. `File ▸ New project…` greyed out in the editor "so the row does not do something surprising there"; there was no "open a project" action anywhere in the product; the only way in was to click one document card. That rule was correct for what projects were when ADR 0012 wrote it: an optional, invisible-at-zero-state grouping that must never become a setup gate.

**What a long-video production actually is.** It is one script, its research, its packaging, and what the edit needs — planned, written, packaged, handed off, shipped. The writer is inside that production for days. A shelf you pick a file off cannot hold it, and the shipped Navigator could not either: its four tabs (Sections · Materials · Cuts · Clips) were all *document*-scoped, so nothing in the workspace could name the project at all.

**The false start.** ADR 0022 answered this with a room bar over the workspace — `Plan · Write · Package · Hand off · Ship`, DaVinci's pages model. It shipped and was browser-accepted. The owner then chose differently: *"the project tree is how you move."* The room bar is therefore retired here, deliberately and by ADR rather than by quiet deletion, and the one piece of it worth keeping — the pinned promise strip — is kept.

## Decision

### 1. A project is somewhere you are

`openProject(id)` enters a project and lands on its first document, in the existing editor. It adds no opening machinery: it picks the document and hands it to `openDocument`, which already protects visible work and settles takes and history. The Library's project header gains **Open** as its primary action — visible rather than hover-revealed, because the only route in must not need hunting for.

`File ▸ New project ▸ <type>` works from anywhere, including inside another project. The old greyed-out-in-the-editor rule was a consequence of the shelf model and goes with it.

The library's own **zero-state rule is untouched**: with one project it still shows no project chrome. What changed is the editor, which now always names the project you are inside — and because `projectIdOf` resolves an unfiled document to the default project, that name is always real, never a blank. The default project was called Writing until 2026-12-28. It is the Notebook now (ADR 0262): the Library's first row and not one of its projects, with a list by day where a project has its name and tree, and the documents that were in Writing are in it as they were.

### 2. A project has a TYPE, and the type is data

A **project type** is the production kind — "Long video" is one. It is the level above a document Format, and the two are now cleanly separated:

| level | example | what it is |
|---|---|---|
| project type | **Long video** | the production you are making |
| document Format | **Video script** | the writing surface one document uses |

A *Long video project* contains a *Script document* in the *Video script format*.

Types live in `packages/packs/src/projectTypes.ts` as DATA (ADR 0002), registered exactly as formats are, so adding a type adds a `File ▸ New project` row with no code change. A type declares its starting documents and which one you land in, its tree's root nodes, its deliverable sets, and its publish recipe. The last two are declared-but-empty: ADR 0021's registry has no first-party recipe yet, and a dangling id stays inert rather than rendering as a promise that is kept.

**The `long-video` Format is relabelled "Video script".** The change is one line — the `label`. The stored `id` and `family` stay `format.long-video`, because every document already on disk carries that `formatId` and renaming it would silently fall all of them through `formatFor`'s fallback.

### 3. Migration is lossless in both directions, and nothing on disk is rewritten

The chosen type is recorded in `Project.metadata` — the forward-compat bag ADR 0012 already provides — under `projectTypeId`. A project written before types existed simply has no key, resolves to the plain `project.blank` type, and is never rewritten to gain one. An id from a pack that is no longer installed resolves the same way, mirroring `formatFor`'s fallback policy.

The consequence that matters: **a plain project's tree shows only `Documents` and `Materials`** — the two nodes every project really has. It never grows a `Brief`, `Packaging` or `Deliverables` node with nothing behind it. Existing projects and documents appear exactly as they did.

### 4. The Navigator is one project tree

ADR 0013's Navigator is still the Navigator — browsable lists you jump to or drag from — but its four tabs become one tree over the *same* data, at **zero tabs**, comfortably inside the container's budget of four. Nothing changed container, and nothing was dropped:

| was | is |
|---|---|
| Sections tab (the binder) | the outline, as the tree's own rows under each document — **including its drag-reorder and its keyboard Move-up/Move-down pair** |
| Clips tab | "Shorts to cut" rows (the code id stays `reel`; only the writer-facing word changed) |
| Cuts tab | still its own panel under the tree — the tray also holds removed *takes*, which are not sections and have no row shape in a tree |
| Materials tab | still its own panel — its rows are editable and are the drag source for source links, which is exactly why ADR 0013 put them on this side |

So the tree is the **navigation** and the panel is the **workbench**. This is the VS Code sidebar shape (a tree plus a view beneath it). `Versions` is a tree row that **reveals Properties ▸ History**, its existing ADR 0013 home — the tree navigates to where a fact already lives and never grows a second copy of it.

A layout saved by an older build names a *tab*, and is **read forward**: `materials` and `cuts` select their panel; `sections` and `clips` open with the tree alone. Nothing is discarded and nothing is guessed.

### 5. Two click behaviours, one tree

- A **primary** row goes somewhere: it opens a document, swaps the middle to a project view, or reveals a list in the container that owns it.
- A **locator** row (a section, a comment, a short-candidate) **jumps to where that thing lives and pulses it**, without taking over the middle. It reuses the existing jump machinery verbatim — including the established comment route, which leaves any read lens, aims the section commands, then focuses the exact range, or the section when the anchor has visibly detached.

These are not two roles. They are two default **actions** on one `role="tree"`, which is how the APG's own navigation treeview and WinUI's always-enabled `ItemInvoked` model it. The difference is expressed in ARIA as **currency**: `aria-current="page"` marks the one row whose view fills the middle, and a locator never takes it, because a jump does not change what the middle is showing. `aria-selected` is the separate fact of where the tree's cursor is.

The tree follows the APG Tree View pattern: one tab stop with roving `tabindex`; `↑`/`↓` move, `→`/`←` expand/collapse or step in/out, `Home`/`End` jump to the ends. Rows are rendered flat, so `aria-level`, `aria-setsize` and `aria-posinset` are **declared** rather than left for the browser to compute. The disclosure triangle is its own hit target that only ever expands, so opening a document and looking inside it never compete for one click. **Enter** activates and goes; **Space** activates and stays — the keyboard's version of look-vs-go, borrowed from VS Code's `preserveFocus` select.

**Auto-reveal is deliberately damped.** Opening a document expands its branch so the tree shows where you are, but never scrolls the tree or moves its cursor. Figma tested full auto-reveal and rejected it as disorienting; Scrivener refuses it outright, because a binder is a working space, not a mirror.

### 6. Switching is navigation, never a mode

A project view fills the middle; **the manuscript is hidden, never unmounted.** That is what keeps "nothing is committed or lost on a switch" true (ADR 0003) — the caret, the current lens, the find bar, the live ProseMirror document and its undo history all survive a trip to Packaging and back. This is the one rule ADR 0022 got right, and it is carried over intact.

The Shelf shows for the script only: it holds things positioned *along* the manuscript, and with a project view in the middle there is no manuscript for it to be along. It returns in the same state when the script does.

### 7. The chrome is the menu bar and the project name

The document toolbar is retired. The project bar carries the way back to the Library, the project's name and type, and the pinned promise strip. **No Save, Export or Publish buttons** — those are File-menu items, the desktop-app convention (ledger §0). `File ▸ Add document ▸ <format>` adds a blank document to the project you are inside.

`Brief`, `Packaging` and `Deliverables` render as labelled, reachable destinations whose views later phases build. Each says plainly what it is for and that it is not built yet — no invented fields, no dead controls, no placeholder data mistakable for the writer's own (ADR 0004). Hiding them until their phase lands would make the tree lie about the shape of the project.

### 8. The pulse

A locator leaves one short highlight on what it jumped to. Its shape is Chrome DevTools' own `dom-update-highlight`: ~1.4s, **one** iteration, colour held to 80% and released only in the last fifth. The dwell-then-decay is the point — a linear fade is usually over before the smooth scroll has finished and the eye has arrived, and smooth-scroll duration is not something a page can control, so the pulse waits for the scroll to settle (`scrollend`, with a timer fallback for the already-visible case).

Checked rather than assumed: one flash passes WCAG 2.3.1 outright; it is never `infinite`, which is what would make it "blinking" under 2.2.2; it lasts well under five seconds, so no pause control is required; and a colour change is **not** "motion animation" under 2.3.3 — so reduced motion keeps the highlight and suppresses the *scroll*, which is the part that really is motion. The tint is not the only carrier (a leading bar rides with it, WCAG 1.4.1), and it is translucent so decorations underneath stay visible. There is **no `aria-live`**: moving focus is the announcement, and firing both makes screen readers talk over themselves.

## Consequences

- **ADR 0013 is untouched.** The Navigator went from four tabs to zero; no container was added, moved or over budget.
- **Save is unchanged, and this is a known gap.** The ledger's §0 asserts the studio autosaves. **It does not** — ADR 0011's explicit-save model still stands: `⌘S` / `File ▸ Save` writes durably *and* records a restorable version, which is the "save a version" the ledger asks for, while a debounced crash-backup plus the restore-on-reopen banner is what protects work between saves. Removing the Save *button* is therefore safe, but continuous autosave was **not** invented here: it would supersede ADR 0011's persistence contract, which this phase is explicitly told to keep. It needs its own authorization.
- **Project-shared Materials remain undecided.** The `Materials` root node opens the existing document-scoped Materials panel. Project-level versus document-private Materials is named in the owner proposal as needing a product decision, and this record does not take it.
- **The tree sits at four levels below its root** (Documents → Script → Comments → one comment). That is at Microsoft's stated ceiling for tree depth and deeper than Apple's two-level sidebar guidance; the research recommended moving locator lists out to a panel instead. The owner's ledger (§1.2) specifies the leaves in the tree, so they are in the tree — recorded here as a known trade-off, with the panel split available if depth proves to be a problem in use.
- **Retired files:** `app/RoomBar.tsx`, `app/RoomScaffold.tsx`, `app/RoomShell.tsx`, `app/rooms.ts`, `app/rooms.css`, and their tests; `pages/editor/EditorToolbar.tsx`. `app/PromiseStrip.tsx` moved to `pages/editor/` (the layering rule: a page may not import from `app`) and its CSS was rehoused in `editor.css`. The `.app-shell__view > .ed-root` height contract is restored, so the editor is the shell's direct child again and the chain is one hop.
- **New files:** `pages/editor/projectTreeModel.ts` (the pure row builder), `ProjectTree.tsx`, `ProjectBar.tsx`, `ProjectNodeView.tsx`, `projectTree.css`; `packages/packs/src/projectTypes.ts`; `projectTypeIdOf`/`withProjectType` in `packages/core/src/project.ts`.
- **Deferred, logged, not built:** auto-promoting a short-candidate into a Short document; the contents of the Brief, Packaging and Deliverables views; the idea inbox; `File ▸ Publish`.

---

## Addendum — the left dock is a stack of sections (N2, 2026-08-17)

**Status:** Accepted (2026-08-17). It **revises the wording of §4 of this record deliberately**, and supersedes nothing else in it. The tree is still the Navigator's primary navigation; the four tabs stay retired; every container, budget and click behaviour above is untouched.

**Basis:** [`reference/menus-terminology-research-2026-08-17.md`](../reference/menus-terminology-research-2026-08-17.md) Task 6 (VS Code's Views, Ulysses' Library, Premiere's stacked-versus-tabbed docks, Scrivener's Collections, Final Cut's sidebar panes), [`reference/interaction-qa-2026-08-17.md`](../reference/interaction-qa-2026-08-17.md) findings 2, 3 and 19, [`reference/register-gap-analysis-2026-08-17.md`](../reference/register-gap-analysis-2026-08-17.md) items 2b and 23 and §4, and the walkthrough residual in [`reference/long-video-walkthrough-2026-08-16.md`](../reference/long-video-walkthrough-2026-08-16.md) Finding 3. Semantics: the [WAI-ARIA APG Accordion pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/), the sibling of the Tree View pattern §5 already follows.

### What was wrong with the shipped shape

§4 above says the dock is "the VS Code sidebar shape (a tree plus a view beneath it)" at "zero tabs", and `NavigatorDock.tsx` carried the same sentence in its own header. Both halves of the citation were half right. **VS Code's sidebar is not a tree plus one view slot**: the Explorer is a view *container* holding several stacked Views, each with its own header, its own disclosure chevron and its own independent state. What shipped was one `NavigatorPanelId | null` — a single either/or slot — with no header controls at all.

Two consequences, both confirmed against the running build before any design was done:

1. **A panel could not be closed.** Nothing in the dock set that state back to `null`; the only path was restoring a saved layout that happened to have been saved with it empty. Once a writer looked at Materials even once, it was glued under the tree for the session, eating the height the tree needed (QA 2).
2. **Only one of the two could show.** Clicking Cuts replaced Materials, though the two are not alternatives to each other or to the tree.

This was a **gap, not a reversal**: the two shapes §4 weighed were "four exclusive tabs" and "one tree plus one panel"; a tree plus N independently collapsible sections was never on the table.

### The decision

**1. The dock is a stack of sections: the tree, then Materials, then Cuts.** Any number open at once, each collapsible on its own. The tree stays first, stays open by default, and stays the primary navigation.

**2. Tabs are refused here, on the rule that decides between the two families.** Tab-switching (Scrivener's Collections, Final Cut's three sidebar panes, Premiere's "tabbed" docks) is for sections that are **substitutes** — alternate views of the same thing, or domains you work in one at a time. Stacked sections (VS Code's Explorer, Ulysses' Library, Premiere's "stacked" docks) are for **complements**. Katib's are complements: a writer wants the tree open, to see where they are, *while* Materials is open, to link a source — which §4's own consequence note ("a drag-FROM list… this is also what makes drag-to-link possible later") already implied. **This does not resurrect the four tabs**, and the dock is still at zero of ADR 0013's budget of four: a tab is a way of showing one thing INSTEAD of another, and there is no such control here.

**3. Two controls, because they are two different acts.** The **chevron** folds a section to its header; it stays in the dock, one click from returning. The **×** takes the section out of the dock; the tree row that opened it opens it again. The old panel had neither. **The tree has a chevron and no ×** — folding navigation away is a choice a writer makes and can see; losing it is not.

**4. Opening from the tree always ends with the section in front of you.** A tree row that names a list opens it, and *unfolds* it if the writer had collapsed it. Clicking the row again is not a toggle: an ADR 0023 primary row goes somewhere, and "somewhere" that sometimes means "away" is a different promise. Closing is now always possible in place, which is what the row never needed to carry.

**5. WAI-ARIA Accordion semantics.** Each header is a real `button` inside a heading element, carrying `aria-expanded` and `aria-controls`; the body is a `region` labelled by that button, and a collapsed body is `hidden`, so it leaves the tab order and the screen reader's view rather than merely being unstyled. Headers sit in the tab order in visual order, and the × follows its own header.

**6. The sections share the column, with floors.** Each sizes from its own content and yields in proportion (the fix already made for Finding 3), and **each keeps a floor**: about three rows for the tree, and header-plus-two-rows for an open panel. A section's header never shrinks, so the way out of a squeezed section is the last thing on screen, not the first to go. When the floors together outgrow the dock, **the stack scrolls** rather than clipping a section away. Found in a fresh browser while building this: without the panel floor, a third open section rendered as its header plus twelve pixels of body — expanded, and showing nothing.

**7. The 700px stacked layout is settled by the same structure.** The walkthrough left this residual explicitly for the owner: at that width the dock had a fixed 12rem row to divide between the tree and whichever panel was open — cramped by arithmetic, whatever it held. The row is now `auto` with the dock floored at **20rem** (the tree's floor plus one open section's, with room over for both to breathe) and capped at **50vh**, because the manuscript is the reason the page exists; past the cap the stack scrolls itself. Navigation is never lost at any height.

**8. A saved layout is read forward, one more rung.** The stored shape is now `navigatorPanels` (which sections are open) plus `navigatorCollapsed` (which are folded, the tree included). The ladder is `navigatorPanels` → `navigatorPanel` → `navigatorTab`: a layout saved by the ADR 0023 build restores its one panel as a stack of one, and a pre-0023 layout still resolves its tab exactly as §4 promised. Nothing is discarded and nothing is guessed. The dock renders its sections in one **declared order** whatever order they were opened in, so the stack is a place rather than a pile.

**9. The Library's front door leads with the project.** The home screen's most prominent offer was three format tiles, so a first-time writer following the biggest thing on the page got the least intentional result available: one document filed into the default "Writing" project they never chose (QA 19). **New project** is now the primary action and the format tiles are a quieter secondary row that says, in words, where a single document goes. **This is presentation only.** Both buttons call exactly what they called before; the default-project model is correct and untouched — an unfiled document has always resolved to a real project, which is why there is no such thing as writing "outside" one (GAP 23), and ADR 0007's "every format is an equal starting point" still holds, since no format was demoted below another.

This **narrowly revises the zero-state wording** in §1 ("with one project it still shows no project chrome"). A *New project* button is an action, not grouping chrome: `File ▸ New project` is already offered unconditionally, including from the Library at zero state. What that rule exists to protect — that a project must never become a setup gate before a writer can type — is kept exactly: starting one document is still one click, and it still files itself. The contextual `+ New project` in the Documents heading is kept as it was, still appearing only once grouping does.

### Not included

- **No reordering or hiding of sections**, and no per-view "reset locations". VS Code has both; there are three sections here, and neither has been asked for.
- **No new tree rows, and no change to what any section contains.** Materials and Cuts open the same panels, unchanged.
- **No persisted expansion state for the tree's own nodes** — still session state, still deliberately not persisted (this record's standing boundary).
- **No mirrored disclosure chevron.** A collapsed section's chevron points along the reading direction and rotates down when open, exactly as the tree's row twisty does. Both would need mirroring together if the bilingual-chrome seam (`FR-U216`) is ever decided; neither is mirrored today, and the chrome is LTR.

### Reconsidered 2026-08-20, and left standing

A later session proposed dropping the **"Project"** section header whenever the tree is the only
section — which it is by default, since Cuts appears only once the writer opens it, so the common
state is *Navigator ▸ Project ▸ tree*, three nested labels for one list. The proposal carried real
evidence: VS Code's own UX guidelines say that "if only one View is used, the Sidebar will
automatically consolidate the UI to use the Sidebar Toolbar to render all of the actions specific to
that View", and accessibility guidance is clear that a single expand/collapse region is a
**disclosure**, not an accordion — the APG pattern this addendum cites is for two or more.

**It was not adopted, and the reason is the rule rather than the merits.** The owner's standing
instruction is not to overturn something already settled on evidence. This addendum is settled on
evidence: it cites five tools by name and the APG pattern, and the lone-section state was not
assumed — it was checked in a fresh browser and written down as row 1 of
[`reference/left-dock-walkthrough-2026-08-17.md`](../reference/left-dock-walkthrough-2026-08-17.md)
("One section, 'Project', expanded, holding the `role=\"tree\"`"). Three assertions in
`NavigatorSections.integration.test.tsx` pin it, one of them by the literal string.

Recorded here rather than dropped, so the counter-evidence is not lost by omission (ADR 0008) and a
future pass does not have to rediscover it. **If it is ever taken up it is a decision, not a tidy-up**,
and it costs more than it looks: the three test assertions, three rows of the walkthrough evidence
(including the recorded tab order, which has the Project header as a stop), and — for consistency —
`MaterialReader.tsx`'s `PaneSection`, which is a hand-copied mirror of `DockSection` rather than a
shared import, so nothing makes the two move together.

### Corrected 2026-08-21 — the outline follows the scroll again

**The regression.** Before `f477e6f` (2026-08-12, "audit wave A"), the left dock's `<Binder>`
highlighted the section the manuscript viewport was showing, driven by one shared
`activeSectionId`. That commit's split of "what am I looking at" (`visibleSectionId`, the
scroll-spy) from "what am I working on" (`pickedSectionId`) was a genuine improvement — but the
visual wire into the tree was never rebuilt, and no ADR discusses dropping it, so from that day
the outline stopped telling the writer where they were. The owner found it in testing
("when you scroll past a section nothing happens"), and the research pass confirmed the
convention (Word's Navigation Pane highlights the scrolled-to heading; no tool moves the caret
or an inspector on scroll alone — `research/tracking-position-in-long-documents.md`). This is a
plain accident of a recorded phase, fixed as such.

**What shipped.** Section rows can now carry a `location` flag: the scroll-spy's answer, marked
only while the manuscript itself is the showing surface. It renders as `aria-current="location"`
— ARIA's own value for "the current location within an environment", distinct by the spec from
the `aria-current="page"` a view row carries, so the two currencies cannot collide — and as a
`.is-location` voice that echoes the current row's leading-bar shape at a quieter strength
(never colour alone, per the same WCAG 1.4.1 reasoning as the current row's own comment). The
damped auto-reveal rule above stands untouched: the tree colours a row that is already visible
and never scrolls itself.

**Two defects found under it, each fixed at the root.**

1. **The scroll-spy resolved from the wrong list.** An `IntersectionObserver` callback reports
   only the entries whose intersection *changed*; the shipped callback reduced over those
   entries alone. A section leaving the band as the only change produced an empty list and a
   stale answer that never updated again; a lower section entering while a higher one still sat
   in the band produced "topmost among the changes" — the wrong section. Found live the day the
   restored highlight made the answer visible; it had been feeding the Inspector's
   picked-else-visible fallback silently since the split. The arithmetic now lives in
   `scrollSpy.ts` as two pure functions (fold the deltas into a tracked set; measure the
   topmost live), pinned by `scrollSpy.test.ts` including both failure directions — pure
   because jsdom has neither IntersectionObserver nor layout, so the logic is what a test can
   honestly pin.
2. **The observer's subjects were elements, its lifetime was keyed to ids.** A document restore
   (or any canvas rebuild) replaces the section DOM nodes without changing section ids, so an
   observer that only met the elements at effect time was left watching detached nodes and the
   spy went silent until the section *list* changed. The observer now lives in a ref and the
   one registration funnel (`registerSection`) observes and unobserves elements as they come
   and go — the subjects track element identity, which is what an observer actually watches.

**Verified live** (fresh tab, 2026-08-21): on open the Hook row carries the location bar and
`aria-current="location"`; after a restore the spy still answers (the old code's silent case);
scrolled to the bottom, the bar moved to Context — with the Inspector correctly staying on the
caret's section, demonstrating the two facts stay split. One harness note recorded in
`HANDOFF.md` constraint 7: IntersectionObserver delivery starves in the frameless preview pane
until a screenshot forces a frame, so the scroll-driven change is only observable there after
one.
