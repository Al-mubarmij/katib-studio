# Project-first shell walkthrough — in a real browser (2026-08-20)

**This is evidence, not authority.** It records what was checked live for the project-first
shell (ADR 0049), what passed, and what was found on the way — including the findings that
are NOT this phase's. Authority is [`NOW.md`](../NOW.md), the roadmap and the ADR.

## Method

- The already-running dev server on `http://localhost:5175`, driven through the in-app
  browser in a **fresh tab** at the native viewport, **1280×720**. Every figure below is a
  computed value read live (`getBoundingClientRect` / `getComputedStyle` / attribute reads
  / a direct read of the IndexedDB stores), never read off a screenshot.
- The store as found: **four real projects** — Rome's roads (2 documents), Untitled
  project, Long video, F5 walkthrough — the empty hidden **Writing** fallback, and one
  **Untitled Short** in Trash.
- The pass ran in English first, then Arabic: a project created through the front door's
  own card, a Short added to it, moved to another project and undone, renamed to
  **تجربة المشروع**, written into in Arabic, saved, reloaded, then emptied and deleted.
- Text entry used the harness's own `type` action into the focused canvas — it reaches
  ProseMirror in this build (HANDOFF constraint 7 (7), as corrected by F5).
- Chorded shortcuts (⌥⌘B, ⌥⌘I, ⌘B, ⌘S) were driven the only way that works here: a
  `KeyboardEvent` dispatched with the real `code`, per constraint 7 (3). State was always
  read in a **separate** call from the dispatch that changed it.
- Narrow widths were **measured only** — the viewport was resized and then read with
  JavaScript, with no clicking afterwards (constraint 7 (1)).

## What passed

1. **The front door boots as a project list.** `<h1>` reads **"Your projects"**, the four
   projects are listed **newest-worked first** — F5 walkthrough (`Blank project`, "No
   documents", 47 min ago) · Rome's roads (`YouTube video`, "2 documents", 1 hour ago) ·
   Untitled project (`Blank project`, "No documents", 2 hours ago) · Long video
   (`YouTube video`, "1 document", 3 hours ago). The empty **Writing** fallback is not
   there: the string "Writing" does not appear anywhere in the rendered page
   (`document.body.innerText.includes('Writing') === false`), while the project record is
   still on disk untouched.
2. **The NEW PROJECT card offers exactly one type.** One primary button, "YouTube video —
   A video script, its packaging, and what the edit needs.", and beneath it the secondary
   **"Add a Project Copy (.ktb)…"**. No format tiles anywhere.
3. **Trash is still on the front door.** `TRASH 1` → "Untitled Short — In Trash" with
   **Restore** and **Erase permanently**.
4. **The global search works and names the project.** Typing `road` gave "1 match for
   road" → **Script · Rome's roads · HOOK · Why the roads outlasted the empire.** The
   clear × emptied it.
5. **The menu greys itself in the library.** `File ▸ Add document ▸` is
   `aria-disabled="true"`, `title="Open a project first."`, `disabled === false`.
   `File ▸ Move to ▸` is greyed the same way. Rename…, Hand off…, Version history, Compare,
   Lock draft…, Close, Duplicate, Export ▸, Delete and New from Script ▸ all carry a
   reason. **There is no `File ▸ New ▸ <format>` submenu at all** — the File menu's rows
   are New project ▸ · Add document ▸ · New from Script ▸ · Save · Rename… · Duplicate ·
   Move to ▸ · Export ▸ · Hand off… · Save a Project Copy · Add a Project Copy · Import
   older writing · Version history · Compare selected versions · Lock draft… · Delete ·
   Close · Preferences…
6. **Creating lands you in the Script.** The front door's YouTube video card made a
   project and dropped straight into its seeded Script (Hook / Context / Payoff beat /
   CTA).
7. **The project bar names it once.** `.ed-project-name` reads "YouTube video" and
   `.ed-project-type` **is absent** while the project is still called what its type called
   it. After the rename to Arabic the chip reappeared, reading "YouTube video" beside the
   Arabic name — the suppression rule works in both directions.
8. **The tree roots at the project's children.** Four top-level rows — **Brief ·
   Documents · Materials · Transcripts** — each `aria-level="1"`, `aria-setsize="4"`,
   posinset 1–4. **No project-name row.** 23 rows in all, levels **1, 2, 3, 4** with none
   skipped and nothing deeper than 4, and exactly **one tab stop** (`tabindex="0"`).
9. **`File ▸ New project` from inside the editor shows exactly one row: "YouTube video".**
   The same one row from the library.
10. **`File ▸ Add document` greys the Script row properly.** "Video script" is
    `aria-disabled="true"`, `title="This project already has its Video script."`,
    `disabled === false`; Short, Newsletter, Thread and Article stay live.
11. **A new Short lands in THIS project.** Clicking "Short" added `Untitled Short` at
    `aria-level="2"` beside `Script`, with `aria-current="page"` on it.
12. **`File ▸ Move to` lists the right projects.** Four rows — F5 walkthrough, Rome's
    roads, Untitled project, Long video. **Never the project you are in, never "Writing".**
13. **The move announces itself and the Undo really undoes it.** Moving the Short to
    Rome's roads showed `Moved "Untitled Short" to Rome's roads · Undo · ✕`, and the studio
    followed the document into Rome's roads (bar and tree both changed). Pressing the
    toast's **Undo** brought it back: the bar returned to the new project, the tree read
    `Script · Untitled Short`, and back on the front door Rome's roads read "2 documents"
    again — the count it started with.
14. **Import older writing offers the five real projects and defaults sensibly.** The
    project `<select>` held exactly **YouTube video · F5 walkthrough · Rome's roads ·
    Untitled project · Long video**, selected on the most recently worked one, with **no
    "Writing"**. The Format select held the five Formats.
15. **The tree's keyboard contract holds.** Focus on the tab stop, **ArrowDown ×3** walked
    Brief → Documents → Script → Untitled Short; **ArrowUp ×2** walked back to Documents.
    At every point exactly **one** row carried `tabindex="0"` and it was the focused one.
16. **⌥⌘B and ⌥⌘I toggle the docks.** ⌥⌘B took `.ed-body`'s grid from
    `232px 726px 322px` to `958px 322px` with the tree gone, and back. ⌥⌘I took it to
    `232px 1048px` with only "Navigator" left, and back.
17. **⌘B is still Bold, not the Navigator.** With the caret in a body paragraph, a keydown
    with `code: "KeyB"` + `metaKey` set Bold's `aria-pressed="true"` and left the grid at
    `232px 726px 322px` with the tree present. Typing then produced
    `<strong class="w-mark-bold">Bold check.</strong>` at `font-weight: 650`.
18. **Arabic on the front door.** Renamed to **تجربة المشروع** through the row's pencil:
    the name renders as `<bdi class="isolate-auto">` computing `direction: rtl` /
    `unicode-bidi: isolate` inside a row computing `direction: ltr`, and the row's meta
    chips stayed in LTR order left-to-right (type 202 → count 329 → · 407 → time 419).
19. **Arabic in the project bar.** Same `<bdi>` isolate, bar `direction: ltr`, order
    ← Library · name · type chip · promise strip at x 16 / 118 / 229 / 341. No horizontal
    overflow.
20. **Arabic in the writing.** `الطرق الرومانية بقيت بعد الإمبراطورية.` typed into the
    Script's Hook computes `direction: rtl`, counted as 5 words, saved with ⌘S ("Saved
    11:20 AM"), and came back intact after a full reload — with the Arabic project name
    still on the front-door row.
21. **The two-step delete works and is properly gated.** With both documents gone the row
    grew a **Delete** button; pressing it replaced the row's actions in place with
    `Delete تجربة المشروع? [Delete] [Cancel]` — no modal — and confirming removed the
    project. The front door went back to `PROJECTS 4`.
22. **No horizontal overflow at any width measured.** `documentElement.scrollWidth ===
    clientWidth` on the front door at **1280** (1280/1280), **700** (700/700) and **420**
    (420/420), and in the editor at **1280** and **700**. At 700 in the editor not one
    element's box extends past the viewport and the four containers stack (Navigator
    y 97→417 full width, manuscript y 417→865, the body scrolling vertically). At 420 the
    project row is 356px wide inside a 420px viewport and the menu bar needs no internal
    scroll.
23. **Nothing on the front door is nameless or undersized.** A walk over **29** controls
    found **zero** without an accessible name and **zero** below 24 × 24 CSS px. Every row
    action names its project ("Open Rome's roads", "Save a copy of Rome's roads",
    "Rename Rome's roads", "Delete Untitled project", "Restore Untitled Short",
    "Erase Untitled Short permanently").
24. **`library.css` carries no dead selectors.** Every class named in the stylesheet still
    appears in a non-test source file, after `DocumentCard`, `ProjectHeader`, `MoveToMenu`
    and `sortFilter` were deleted.
25. **A fresh tab: zero console errors.** After the whole English + Arabic pass, a
    brand-new tab holds three lines: two Vite connection debugs and React's DevTools
    notice. No errors, no warnings — including after opening a project, walking the menus
    and coming back.

## Defects found — this phase's own

**1. Deleting a project orphans its trashed documents, and restoring one makes a real
document invisible.**

This is the sharpest thing in the pass, it is reproducible, and it contradicts §2's
headline promise in the writer's own words.

- **What happened, exactly.** In the project I made, `File ▸ Delete` sent both documents to
  Trash. The front-door row then read "No documents" and grew its **Delete** button; the
  project was deleted. Both trashed documents still pointed at it. Pressing **Restore** on
  one produced the toast "Restored from Trash." — and the document appeared **nowhere**:
  not in Trash any more, not in any project row, and no "Writing" row appeared either.
  `PROJECTS` stayed 4 and every count was unchanged.
- **Measured in the store.** `documents` held `{id: c9aeac2c…, title: "Script", projectId:
  "c0399a71…"}` — a live document whose project record no longer exists. No project's
  `documentIds` contains it.
- **Where it can still be reached, and what it says there.** The global search **does**
  find it (`الرومانية` → "Script · HOOK · الطرق الرومانية…"), but the hit renders **no
  project name at all** — the `.search-result__project` element is simply absent, where the
  earlier "road" hit carried "Rome's roads". Clicking the hit opens the document, and the
  project bar reads **"Writing"** — the retired fallback, presented as the place the
  writer is now working in.
- **The root, in three parts, each provable in the source.**
  1. `LibraryPage.tsx:315` computes `canDelete` from `row.documentCount === 0`, and
     `StudioProvider.tsx:2209`'s guard counts `documentsRef.current` — both count only
     LIVE documents, so a project whose only remaining documents are in Trash reads as
     empty and deletes.
  2. **`heldBy()` in the new `projectsView.ts` dropped a fallback the code it replaced
     had.** It keys every document by `projectIdOf(doc)` and never re-homes an id that
     matches no project. The core function the old document-first library used,
     `groupDocumentsByProject` (`packages/core/src/project.ts:238`), does exactly that
     re-homing — `byId.get(projectIdOf(doc)) ?? fallback` — so before this phase an orphan
     appeared under the Writing group and Writing appeared because it held something.
     **That core function now has zero callers.**
  3. `EditorPage.tsx:2696` and `:2881` pass `projectTitle={activeProject?.title ??
     DEFAULT_PROJECT_TITLE}`. `activeProject` is `null` for an unknown id
     (`StudioProvider.tsx:3610` ends `?? null`), so the bar prints the literal string
     "Writing" as a label for no project at all.
- **Why it is this phase's.** The delete rule and the trash model are older than the phase
  and were carried across verbatim. What is new is that the front door is now the ONLY
  surface that lists anything, that `heldBy` replaced `groupDocumentsByProject` without its
  fallback, and that §2's whole claim is "there has never been a document outside a
  project". Here there is one, and the studio tells the writer it is in the container the
  phase just retired.

**2. `File ▸ Save a Project Copy (.ktb)…` is live in the Library with no project open, and
its refusal names a gesture the new front door does not have.**

- **Measured:** in the library the row has `aria-disabled === null` while every other
  project-scoped row in the same menu is greyed with "Open a project first." Clicking it
  produced the toast **"Choose a Project in the Library before saving a Project copy."**
- **Root:** `commands.ts:638` (`file.exportProject`) declares neither `enabled` nor
  `whyDisabled`, so the ADR 0047 pair does not apply and the command is always offered;
  `StudioProvider.tsx:1950` then fails at run time when it can infer no project.
- **The sentence is stale as of this phase.** There is no "choosing a Project in the
  Library" any more — the front door lists projects and each row carries its own **Save a
  copy**. The message points at a gesture ADR 0049 §3 removed.

**3. `File ▸ Move to` does not honour ADR 0029's one-Script rule — and this phase's own
migration used it to break that rule on the real store.**

- **Measured live:** Rome's roads holds **two** documents both of the `Video script`
  Format (`Script` and `Untitled Video script`, both `format.long-video`; the tree prints
  "Video script" under each). In that same project, `File ▸ Add document ▸ Video script`
  is greyed with **"This project already has its Video script."** — singular — while two
  are visible in the tree behind the open menu.
- **Root:** `formatsAtDocumentLimit` (`packages/packs/src/projectTypes.ts:282`) has exactly
  one caller, `AppShell.tsx:112`, the Add-document menu. `moveDocumentToProject` never
  consults it.
- **Provenance:** the provider act predates the phase and ADR 0049 §2 says so plainly. But
  the phase gave it a menu home, made it the sanctioned way to empty the fallback, and used
  it on the real store to move `Untitled Video script` into a project that already had a
  Script. The state on disk today is one the studio refuses to create by any other route.

**4. Deleting the open document throws you out of the project even when it still holds
documents.**

- **Measured:** in a project with `Script` and `Untitled Short`, `File ▸ Delete "Script"`
  showed `Moved "Script" to Trash · Undo` and landed on the **front door**. The project
  still held one document; the front-door row read "1 document".
- **Why it counts more now:** before this phase you landed on a document list with the
  sibling one click away. Now you land on a project list and have to find and Open the
  project again to reach a document that never went anywhere.

**5. Three of a project row's four actions are invisible at rest, and invisible does not
mean unclickable.**

- **Measured:** `.project-actions .icon-btn:not(.icon-btn--primary)` computes
  `opacity: 0` with `pointer-events: auto`. That covers **Save a copy**, **Rename** and
  **Delete** on every project row. Hovering the row takes them to `opacity: 1`. The same
  rule shape governs `.doc-actions`, which is what the Trash rows use — so **"Erase
  permanently"**, the one irreversible control in the studio, is also invisible-but-hittable
  at rest.
- **Against the studio's own rule:** ADR 0041 fixed this exact shape at the root — "an
  invisible affordance (`opacity: 0`) carries `pointer-events: none` until genuinely
  revealed". `.project-actions` is new in this phase and copies the older pattern rather
  than the rule that replaced it.
- **Honest mitigation, stated:** with a real mouse the hover that lets a pointer reach the
  button is the same hover that reveals it, so this is not the blank-canvas click-swallow
  ADR 0041 traced. The exposure is a tap with no hover state, a click during the fade, and
  a scripted click. Lower confidence than the rule violation itself, which is plain.
- **Separately, as discoverability:** ADR 0049 §3 says Open, Save a copy, Rename and Delete
  were "moved onto each row". Three of the four are not visible on the studio's front door
  until the pointer is already on the row.

**6. Delete is HIDDEN on a project that has documents, not greyed with its reason.**

- **Measured:** Rome's roads and Long video render three row buttons (Open, Save a copy,
  Rename); F5 walkthrough and Untitled project render four. The rule is
  `canDelete && (…)` in `ProjectRow.tsx`, so the control does not exist rather than
  greying.
- **Against the studio's own rule:** ADR 0047 §2 made "greyed, never hidden" a typed
  contract, and ADR 0013 states it as law. The reason `ProjectRow.tsx` writes in its own
  header — "a project never takes documents down with it" — is never said to the writer.
- **Provenance:** identical to `ProjectHeader.tsx` at HEAD, carried across unchanged into a
  new surface.

**7. Trash rows say neither which project a document came from nor when it was deleted.**

- **Measured:** after the pass, Trash held three rows — "Untitled Short / In Trash",
  "Script / In Trash", "Untitled Short / In Trash". Two rows with the same words, each with
  its own **Erase permanently**, and nothing on either row to tell them apart. The stored
  record carries `deletedAt` and the document's `projectId`; neither is rendered.
- **Why it is worse now:** the front door lists projects, so Trash is the only place on the
  studio's home screen where a document appears by name — and it is the one place with an
  irreversible button.

**8. An empty project's "last worked on" is the confidently-wrong date `projectsView.ts`
names in its own comment.**

- **Measured:** the project read "12 min ago" with one document; after its last document
  went to Trash the same row read **"6 min ago"** — the time went backwards, because
  `lastWorkedAt` falls back to `project.updatedAt`, which was stamped by the rename six
  minutes earlier.
- The module's own doc comment says `project.updatedAt` "is stamped when the project record
  itself changes (a rename) … A row reading '3 weeks ago' over work done this morning is
  exactly the kind of confident-but-wrong number ADR 0004 forbids." The fallback branch is
  that number. It bites empty projects, which the front door now shows.

## Findings that are NOT this phase's

**9. The File dropdown does not fit a 720px-high window, and its last row is unreachable.**

- **Measured at 1280×720, in a fresh tab, on the front door:** `.ed-menu-drop` is
  **773.2px** tall with `--mb-block-start: 8px`, so it starts at y 8 — **over the 41.4px
  menu bar, including its own File trigger** — and ends at **781.2**, 61px below the
  viewport. `overflow-y: visible`, `max-block-size: none`, and setting `scrollTop` leaves
  it at 0: it cannot be scrolled. **`Preferences… ⌘,` renders at y 737.8 → 776.2, entirely
  below the fold**, and `Close ⌘W` (690 → 729) is clipped at its bottom edge.
- **Not caused here, and slightly improved here:** the File menu had **19** top-level rows
  at HEAD and has **18** now (`File ▸ New ▸` removed, `File ▸ Move to ▸` added), so the
  drop is one row shorter than the code this phase started from. ADR 0044's addendum
  already measured this menu at 773px.
- ⌘, and the command palette still reach Preferences, so nothing is lost — but the menu row
  is unhittable at any window shorter than about 815px, which includes a 768px laptop
  screen.

## Smaller things noticed, and not acted on

- **The type chip renders the platform name in capitals.** `.project-meta .tag` carries
  `text-transform: uppercase`, so the pack's "YouTube video" reads **YOUTUBE VIDEO** on
  screen. The stored label is right and ADR 0039's table states in its own words that it
  cannot see capitalisation — worth knowing, not worth changing.
- **Two orphan storage keys.** `katib.library.sort` and `katib.library.formatId` are still
  in `localStorage` and nothing in the source reads them any more, `sortFilter.ts` having
  been deleted. Harmless; they will sit in every existing writer's browser forever.
- **`groupDocumentsByProject` is now dead code** in `packages/core` — zero callers. It is
  also the function whose unknown-id fallback defect 1 is about, so deleting it and porting
  the fallback are the same decision.
- **The Undo on the move was exact.** After Undo the tree, the project bar and the front
  door's counts all agreed, and the store read back identical to before the move.
- **The ask-for-name flow behaved.** A project still called "YouTube video" gets no type
  chip; after the Arabic rename the chip returned; and saving a project that already had a
  writer's name did not re-open the rename field.
- **Two projects named "Script".** Rome's roads and Long video each hold a document called
  `Script`, and so did the one I made. Nothing is wrong with that — but with the front door
  listing projects and Trash listing bare document names, "Script" is not a distinguishing
  word anywhere.
- **The front door's inline confirm reads well in Arabic.** `Delete تجربة المشروع?` keeps
  the question mark at the end of the English sentence with the Arabic name isolated
  inside it.

## What the harness did and did not do

Recorded so the next session does not re-learn it, and so nothing above is claimed on a
surface that could not support it.

- **Coordinate clicks are in the SCREENSHOT frame; `ref` clicks are in CSS pixels.** The
  screenshot is 800 × 450 for a 1280 × 720 viewport, and `computer{action:"left_click",
  coordinate:[…]}` takes those 800 × 450 numbers (×1.6 into CSS). Passing a CSS coordinate
  is **rejected outright** when it exceeds 800 × 450 and would land silently wrong when it
  does not. A click through `ref` reported the element's CSS-pixel centre and landed
  correctly. Every measurement in this record converted CSS → frame with ×0.625 before
  clicking, and every outcome was confirmed from the DOM.
- **`innerWidth` reads 0 in a tab that has not been fronted.** The first measurement
  attempt in a new tab returned `{vw: 0, vh: 0, scrollW: 0}` while `document.title` and the
  DOM were already correct. Fronting the tab (or taking one screenshot) fixed it. A "no
  overflow" claim read in that state would have been meaningless.
- **The `javascript_tool` evaluation context persists between calls.** A second call
  re-declaring a `const` of the same name fails with `SyntaxError: Identifier 'rows' has
  already been declared`. Wrap every snippet in an IIFE.
- **`computer{action:"scroll"}` timed out after 30s** with "The Browser pane is currently
  hidden", while `javascript_tool` in the same tab answered instantly. Setting
  `.app-shell__view.scrollTop` from JavaScript scrolled the page reliably; the front door
  scrolls its own `.app-shell__view` (scrollHeight 1305 vs clientHeight 679), not the
  document.
- **`computer{action:"hover"}` over a menu row did not open that row's submenu.** Hovering
  the greyed `Add document ▸` left the previously-open `New project ▸` flyout up and did
  not highlight the hovered row, so **whether a greyed submenu parent opens on hover is not
  established here** and nothing above claims it. Hovering a project ROW did work — the
  row's actions went from `opacity: 0` to `1` and the button appeared in
  `document.querySelectorAll(':hover')`.
- **Reading state in the same call as the dispatch was avoided throughout**, per F5's
  finding; every ⌥⌘B / ⌥⌘I / ⌘B reading below was taken in the next call.
- **Downloads were never triggered.** `File ▸ Save a Project Copy` was pressed only in the
  state that fails before the file dialog (no project open), which is what made defect 2
  safe to test.

## What changed in the local library

The store was left as found **except for two rows in Trash**, and this section says exactly
what they are because the next session will see them.

- **Projects: unchanged.** Rome's roads (2 documents) · Long video (1) · Untitled project
  (0) · F5 walkthrough (0) · the hidden Writing fallback (0) — read back from IndexedDB at
  the end and identical to the reading taken at the start.
- **Live documents: unchanged.** The same three (`Script` in Long video, `Script` and
  `Untitled Video script` in Rome's roads).
- **Trash went from 1 entry to 3.** The pre-existing `Untitled Short` is still there. The
  two added are `Script` and `Untitled Short` from the walkthrough project
  (`c0399a71-…`), which was deleted. **They were deliberately not erased permanently.**
- **They are the reproduction case for defect 1.** Both point at a project that no longer
  exists, so pressing **Restore** on either one puts a document back into the store with no
  front-door home and a project bar reading "Writing". Erasing them permanently is the
  clean way to remove them; restoring them is not.
- The project created for this pass (`تجربة المشروع`, formerly "YouTube video") and both
  of its documents are gone from the live stores.

---

**Postscript (same day).** All eight defects above, and a ninth their fixing surfaced
(`openProject`'s own membership filter had the same missing stale-id fallback as the
counter — the "Writing" row said "1 document" and refused to open it), were fixed before
the phase's commit; the record of each fix is ADR 0049 §5. The store repair for defect 3
was performed through the fixed control itself: "Untitled Video script" moved out of
Rome's roads into "Untitled project", restoring D1 compliance. The two Trash entries this
walkthrough left ("Script", "Untitled Short" from the deleted walkthrough project) are now
SAFE to restore — they land on the fallback row — or to erase, as the owner prefers.
