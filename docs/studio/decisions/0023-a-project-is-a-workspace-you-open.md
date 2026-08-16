# ADR 0023 — A project is a workspace you open and work inside

**Status:** Accepted (2026-08-16).

**Supersedes, narrowly:**
- **One rule of ADR 0012/0016** — "a project is a shelf in the LIBRARY, never something you are inside while writing" ([`commands.ts:159`](../../../apps/studio/src/app/commands.ts)) — replaced by "a project is a workspace you open and work inside." **Everything else in ADR 0012 and ADR 0016 stands unchanged:** `document.projectId` remains the sole owner of membership, `Project.documentIds` remains validated display order, lifecycle transitions still protect visible dirty work, Rename stays metadata-only, Duplicate/Trash/Move are untouched, and one `.ktb` is still one selected Project copy with its validation, remint, journal and readback intact.
- **ADR 0022 in full** — the rooms layer is retired. See ADR 0022, now marked Superseded by this record.

**Does not touch:** ADR 0013's five containers or their budgets; ADR 0003's non-modal continuous page; ADR 0011's explicit-save model; ADR 0004's honest-values rule. All four are load-bearing here and all four are obeyed rather than amended.

**Basis:** the long-video build-plan ledger (`reference/long-video-project-buildplan-WORKING-2026-08-16.md`, §0a, §0b, §1) and the owner's project-first proposal (`reference/project-first-workspace-and-export-contract-proposal-2026-08-13.md`). Grounded in the researched behaviour of Scrivener's Binder, VS Code's Explorer/Outline, Word's Navigation Pane, InDesign's Pages and Links panels, DaVinci Resolve, and the WAI-ARIA Authoring Practices Tree View pattern.

## Context

Two things were true at once and could not both stay true.

**The shipped rule.** A project was a grouping on the library shelf. `File ▸ New project…` greyed out in the editor "so the row does not do something surprising there"; there was no "open a project" action anywhere in the product; the only way in was to click one document card. That rule was correct for what projects were when ADR 0012 wrote it: an optional, invisible-at-zero-state grouping that must never become a setup gate.

**What a long-video production actually is.** It is one script, its research, its packaging, and what the edit needs — planned, written, packaged, handed off, shipped. The writer is inside that production for days. A shelf you pick a file off cannot hold it, and the shipped Navigator could not either: its four tabs (Sections · Materials · Cuts · Clips) were all *document*-scoped, so nothing in the workspace could name the project at all.

**The false start.** ADR 0022 answered this with a room bar over the workspace — `Plan · Write · Package · Hand off · Ship`, DaVinci's pages model. It shipped and was browser-accepted. The owner then chose differently: *"the project tree is how you move."* The room bar is therefore retired here, deliberately and by ADR rather than by quiet deletion, and the one piece of it worth keeping — the pinned promise strip — is kept.

## Decision

### 1. A project is somewhere you are

`openProject(id)` enters a project and lands on its first document, in the existing editor. It adds no opening machinery: it picks the document and hands it to `openDocument`, which already protects visible work and settles takes and history. The Library's project header gains **Open** as its primary action — visible rather than hover-revealed, because the only route in must not need hunting for.

`File ▸ New project ▸ <type>` works from anywhere, including inside another project. The old greyed-out-in-the-editor rule was a consequence of the shelf model and goes with it.

The library's own **zero-state rule is untouched**: with one project it still shows no project chrome. What changed is the editor, which now always names the project you are inside — and because `projectIdOf` resolves an unfiled document to the default project, that name is always real ("Writing"), never a blank.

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
