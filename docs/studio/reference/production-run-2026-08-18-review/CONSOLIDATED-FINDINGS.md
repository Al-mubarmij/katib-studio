# Consolidated findings — production run 2026-08-18

**What this is.** The one deduplicated list the fix prompt requires. Every distinct problem found
by the production run, numbered `C-…`, grouped by CAUSE, with the source IDs that reported it and
how many independent sightings it had. Source IDs refer to the digests of the five findings files
and the diary: `M` = main report (60 findings), `P` = sitting-1 partial (40), `S2` = sitting-2
negatives (68), `S3` = sitting-3 negatives (53), `D` = diary items, `QA` = package-QA report,
`H` = the two handoff files. Nothing is dropped: an ID that does not appear under a `C-` item
appears in §L (not-a-defect / artifact / positive / out-of-run-scope), so every recorded ID ends
somewhere.

**Disposition states** (per the fix prompt): `open` · `fixed (commit)` · `not a defect (reason)` ·
`deliberately not fixed (owner decision)` · `needs owner decision` · `needs triage` (suspected
automation artifact — must be reproduced with a real browser before it may be closed as one).

The fix plan that consumes this list is [`FIX-PHASES.md`](FIX-PHASES.md). Phase assignments are
marked `F1`–`F11`.

**Ledger reconciled 2026-08-20 for F1, F2 and F3.** This file is the ledger, and for a day and a
half it was not being kept: F1 shipped as ADR 0040 (`d62161d`) and F2 as ADR 0041 (`3e8b7e3`), and
**not one of their 28 rows was moved off `open`** — only F3's C-056 and C-057 had ever been closed.
Each F1 and F2 row has now been read against its ADR's own text and, in nearly every case, against
a source comment or test that cites the C-number by name, and given the disposition that is
actually true rather than a blanket "the phase shipped, so it is fixed":

- **20 fixed** — 10 in F1 (C-001…C-009, C-011), 10 in F2 (C-012…C-016, C-018, C-021, C-025…C-027).
- **1 deliberately not fixed** — C-010, an owner decision ADR 0040 states in its "Refused" section.
- **4 not a defect** — C-017, C-022, C-023, C-024, each with the reason ADR 0041 recorded and, for
  three of them, real-click evidence that they did not reproduce.
- **1 triage resolved** — C-025 was `needs triage`; it reproduced, was traced, and is fixed.
- **1 needs a live check** — C-075, which no ADR names: F1 plausibly closed its reachability half
  and F4 owns its link-model half, and only running the app settles the rest.
- **2 still open, and this is the part worth acting on: C-019 and C-020.** Both sit inside the
  C-012…C-027 block ADR 0041 took as its evidence, and neither is fixed, refused, or explained
  anywhere in it — F2 simply shipped without them. They are left `open` rather than quietly
  swept up with their neighbours, but their phase has already closed, **so nothing will pick them
  up unless the owner gives them a home.** Flagged rather than reassigned: reordering an adopted
  sequence is not this pass's call.

---

## A. The materials / reading system — one cause: there is no real reading surface

The app holds research perfectly (28,235 characters intact, `P-extra-11`) and gives the writer
three different part-built ways to look at it, none of which is a reading surface beside the
script. This is the owner's named top priority. → **F1**

- **C-001** · friction/broken · The read-beside pane renders the full material body at **0px
  computed height** — title, source, one quotation and links show; the 28,235-character body is
  in the DOM and invisible; no scrollbar, no error, no empty state. Sightings: M2, D45, D46,
  S3-46. (4) · fixed (F1 — ADR 0040, `d62161d`) · F1
- **C-002** · friction · Three separate, differently incomplete research views — the dock card's
  fixed box, the read-beside summary pane, and "Open in full" which replaces the script — and no
  way to read research and the script at once. Sightings: S3-4, D41, D48. (3) · fixed (F1 — ADR 0040, `d62161d`) · F1
- **C-003** · friction · One material at a time is a hard budget (ADR 0031), so several sources
  cannot be consulted side by side at all. Owner directive 2026-08-19: one pane, materials
  stacked as an accordion, each collapsible to its title row. Sightings: owner directive; implied
  by S3-4. (1+) · fixed (F1 — ADR 0040, `d62161d`) · F1
- **C-004** · cosmetic/friction · With the pane open the manuscript column collapses to 358px
  against the pane's 288px; a three-word Arabic heading wraps to three lines (81px tall). The
  pane is a hard-coded `flex: 0 0 40%` with no divider and no floor on the script's measure.
  Sightings: M18, S3-45, D47. (3) · fixed (F1 — ADR 0040, `d62161d`) · F1
- **C-005** · friction · Discoverability chain: nothing near the manuscript points to reading
  research beside it; the writer found it only via the View menu after being told to keep
  looking; clicking "Read beside" while on the material's own page shows no visible change until
  you separately navigate back to the Script. Sightings: M19, D40, D42, D43, D44, D52, S2-50. (7)
  · fixed (F1 — ADR 0040, `d62161d`) · F1
- **C-006** · friction · "Open" and "Read beside the script" sit as two adjacent look-alike
  controls with opposite behaviours (replace the script vs. split beside it). Sightings: S3-5,
  D41. (2) · fixed (F1 — ADR 0040, `d62161d`) · F1
- **C-007** · friction · The Materials dock card's Notes box is a fixed ~288px box with resize
  disabled, holding text that needs ~94× that height; the title and source inputs clip long
  Arabic; the narrowness is itself what made correct RTL text "look reversed". (The bounded EDIT
  box is right per N1; what is missing is the READING surface — fixing C-001/C-003 resolves the
  complaint at the root.) Sightings: M16, S2-10, D6, D9, P20, S2-36, S2-37, P36, P22. (9) ·
  fixed (F1 — ADR 0040, `d62161d`) (the dock edit-form is gone; a material is EDITED in its own page, READ in the pane, LISTED in the tree) · F1
- **C-008** · friction · The Materials section of the left dock does not scroll its own content
  proportionally: the passage-link button sat 1,380px down inside a 256px-tall panel that would
  not scroll to it. Sightings: S3-14. (1) · fixed (F1 — ADR 0040, `d62161d`) · F1
- **C-009** · friction · Tree row "Materials" opens a cramped strip in the dock, and the full
  view needs a second, separate "Open" click inside it. Sightings: S3-23. (1) · fixed (F1 — ADR 0040, `d62161d`) · F1
- **C-010** · friction · No file/document attachment exists on a material, so a whole source
  document must live in the Notes field. (Product scope — the pack's own posture; the reading
  surface must handle it regardless.) Sightings: P21. (1) · deliberately not fixed (owner decision, ADR 0040 “Refused”: attachment is
  new scope, its own owner decision, not smuggled into F1 — the reading surface it was a workaround for did ship) · F1 declined it
- **C-011** · friction · Adding a material scrolls the form's Title/Source off-screen above the
  visible panel; a freshly added empty material immediately marks the project dirty. Sightings:
  S2-51, S2-52. (2) · fixed (F1 — ADR 0040, `d62161d`) · F1

## B. Where typed text lands — one cause family: caret placement and selection scope

The run's "closest thing to real, silent data loss" (M4's own words), three sittings, many
shapes. → **F2**

- **C-012** · data-loss · A click that visibly targets a section body places the caret at the end
  of the PREVIOUS section or inside the heading; typed paragraphs fuse into the heading or the
  neighbour with no space; in one case two of three typed paragraphs were silently discarded and
  the count read 0. Sightings: P4, S2-4, S2-39, D5, D13, M4. (6) · fixed (F2 — ADR 0041, `3e8b7e3`) · F2
- **C-013** · data-loss · Select-all while renaming a heading escapes the heading and selects up
  to the document title; typing then overwrites the title. Triple-click is the only safe rename
  and nothing says so. Sightings: M5, S2-5, D11, M53, S2-60, S3-extra-11. (6) · fixed (F2 — ADR 0041, `3e8b7e3`) · F2
- **C-014** · friction · End then Down from a heading does not reliably enter the body; Tab from
  a heading jumps focus to the top of the document. Sightings: S2-13, S2-14, D14. (3) · fixed (F2 — ADR 0041, `3e8b7e3`) · F2
- **C-015** · friction · An empty section shows no caret and no focus change on its "Write…"
  placeholder — nothing confirms where typing will land, which after C-012 forced a
  check-the-caret-before-every-keystroke ritual. Sightings: S2-16, M57, S2-61, P-extra-3, H16.
  (5) · fixed (F2 — ADR 0041, `3e8b7e3`) · F2
- **C-016** · friction · A new section reveals itself pinned to the bottom edge with its body
  below the fold, on nearly every add. Sightings: S2-15, S2-40, M56, S2-63. (4) · fixed (F2 — ADR 0041, `3e8b7e3`) · F2
- **C-017** · cosmetic · A ghost "Write…" placeholder line can appear between two finished
  paragraphs; Backspace does nothing; the count never moves. Sightings: S2-17, M52, D12. (3) ·
  not a defect (ADR 0041: a mid-section empty paragraph was always removable — the guard only protects the heading boundary; now pinned by byte-round-trip tests. The reported immortality is consistent with the synthetic-input caret drift the run itself suspected) · F2
- **C-018** · data-loss risk · Deleting a selected paragraph silently deletes the quote card
  anchored in it, with no warning. Sightings: S3-19. (1) · fixed (F2 — ADR 0041, `3e8b7e3`) · F2
- **C-019** · friction · Clicking a heading always enters rename mode; there is no way to
  "select" a section by its heading. Sightings: S3-29. (1) · open (F2 SHIPPED WITHOUT IT — ADR 0041 does not cover this row and no later phase has claimed it; left open deliberately rather than swept up with its neighbours) · F2
- **C-020** · friction · Off-screen paragraphs are unmounted from the DOM, so whole-document
  reads (search tools, screen readers) see only the visible portion. Sightings: S3-28, S3-47
  (its inverse: a hidden surface stays mounted and confuses page-wide reads). (2) · open (F2 SHIPPED WITHOUT IT — ADR 0041 does not cover this row and no later phase has claimed it; left open deliberately rather than swept up with its neighbours) · F2

## C. The page moves under the writer's hands — one cause: chrome layout is not stable

- **C-021** · data-loss · The unsaved-changes banner inserts above and shifts the whole page
  including the open File menu by one row, so a click aimed at Save landed on the adjacent
  "Duplicate", silently creating a full second document. Sightings: S2-6, S2-28, M46, D19. (4) ·
  fixed (F2 — ADR 0041, `3e8b7e3`) · F2
- **C-022** · friction · Tree rows shift position as counts change and the tree scrolls, causing
  repeated wrong clicks (opened Packaging, hit "← Library" and got ejected). Sightings: S2-12.
  (1) · not a defect (ADR 0041: did not reproduce with a real Short-marker toggle — three rows below the changed group held their exact positions — and the “← Library” ejection is structurally unexplained, since that is not a tree row. Insert-a-row-while-expanded is ordinary list behaviour every surveyed tool shares) · F2
- **C-023** · friction · The page reflows while typing, so a click aimed at the next heading
  lands mid-paragraph in the section above. Sightings: S2-35. (1) · not a defect (ADR 0041: inherent to live text; the stable-chrome rules of F2 remove the compounding causes) · F2
- **C-024** · friction · The writing area's clickable boundary ends higher than it visually
  appears; a click below a heading lands on the status bar. Sightings: S2-34. (1) · not a defect (ADR 0041: not reproduced with real clicks in two independent live sessions — the measured 651/867 gap was the OPEN Shelf’s own grid row working as designed, now pinned by `stageStretch.test.ts`. The genuine residual it did expose — the Shelf’s and docks’ 8px margin insets are dead to clicks — was recorded as a NEW finding for the chrome-polish phases rather than folded in silently) · F2
- **C-025** · data-loss consequence · The accidental duplicate then split the work: a save
  appeared to hold at 1,277 words but the ORIGINAL document later showed the pre-edit 1,218 with
  an unsaved-backup banner, the copy holding the newer text. Sightings: S2-7, M45, S2-30, S2-67.
  (4) · fixed (F2 — ADR 0041, `3e8b7e3`) — triage resolved: reproduced and traced to Duplicate not clearing the original’s now-redundant crash backup, fixed by rule 10 and pinned by a test naming C-025 · F2
- **C-026** · friction · Destructive actions ask nothing: one-click project delete, document
  delete, version Restore with no preview/confirm — the agent refused to test Restore for fear
  of overwriting the draft. Sightings: P16, M33, S3-10, D32, H12, S3-extra-1. (6) · fixed (F2 — ADR 0041, `3e8b7e3`) · F2
- **C-027** · friction · A "Moved to Trash — Undo ✕" toast never fades, its ✕ ignores clicks,
  it survives navigation and covers controls; only a reload clears it. Sightings: P11, S2-20,
  M17, D4, D21, H11, S3-extra-4. (7) · fixed (F2 — ADR 0041, `3e8b7e3`) · F2

## D. Controls that do not do what they say — one cause family: unwired or half-wired controls

- **C-028** · crash-grade friction · Library "Open", per-document "Open Script", crash-banner
  "Restore" and "← Library" all ignored ordinary clicks in sitting 2 (reload did not help; raw
  JS clicks worked); in sitting 3, on a fresh tab, Open and Restore worked first click.
  Sightings: S2-1, S2-2, S2-3, S2-25, S2-64, S2-65, D17, D18, M3, M50. (10) · needs triage
  (PARTIAL, 2026-08-20: 2 of its 4 named controls cleared with real clicks on a fresh tab — Library open and “← Library” each worked FIRST click. Per-document “Open Script” and the crash-banner “Restore” are still untested, so this row is NOT closed) · F4
- **C-029** · friction · Clicking a document row in the tree only changes which row LOOKS
  selected; the open document does not switch. Clicking the document's own name does nothing.
  Sightings: S2-8, M49, D20, P19, M35. (5) · open, NARROWED — the wiring is correct and code-confirmed (`ProjectTree.tsx:376` → `activateTreeRow` case `open-document` → `StudioProvider.openDocument`, genuinely async over IndexedDB), so this is not a dead control. What is real is that the path has **no pending state anywhere** — no spinner, no disabled row — so any lag reads as "did nothing". **How perceptible that lag is could NOT be measured here**: the preview pane is a hidden tab whose `requestAnimationFrame` never fires and whose timers run long, so every duration taken through it is invalid. Needs a real browser to size · F4
- **C-030** · friction · Clicking a section in the tree changes the Inspector but does not
  scroll/jump the page, contradicting the app's own tutorial ("jumps here and pulses").
  Sightings: P6, S2-11, H10. (3) · open, but NOT for the reason written — corrected twice on 2026-08-20 and this is the settled reading. **The literal claim is false**: the page DOES go there. Re-tested with a settle, the click scrolled the manuscript from `scrollTop` 0 to 208 of 487 and the pulse rendered visibly in a screenshot. (The first triage called it reproduced on two bad measurements: reading `scrollTop` in the same breath as the click, and hunting a `.pulse` CSS class that `pulseSection` deliberately does not use — its own comment says ProseMirror strips `class` on re-render, which is why it uses the Web Animations API.) **What IS real is a code-confirmed gap**: `locateSection` (`EditorPage.tsx`) calls the page-local `scrollToSection` + `pulseSection` and NEVER the canvas bridge `focusSection`/`focusSectionOn`, so the caret and focus do not move. Three of the four reveal paths — add-a-section, locate-comment, locate-link — do call it. The tree section row is the lone exception, against ADR 0041 rule 5's own stated "one jump for every reveal" · F4
- **C-031** · friction · Two tree rows are decoration: "Versions" only switches the Properties
  panel tab (appears to do nothing if that panel is closed) and "Shorts to cut" does not change
  the main view. Sightings: M13, S3-16, D55. (3) · open · F5
- **C-032** · friction · History "Compare A and B" — under a heading promising to compare exact
  text — does nothing when pressed: no panel, no error. Sightings: M8, S3-10, D30. (3) · not reproduced (2026-08-20 diagnosis) — with two saved versions selected as A and B, “Compare A and B” rendered a correct read-only diff: the A→B heading, both dates, the changed section and the inline highlighted text. The path is whole (`VersionsTab` → `openComparison` → `transitionReadLens('comparison')` → the comparison lens rendered in `ProseCanvas`) and untouched by F1/F2/F3, so there was no fix that could have closed it — it reads as the same artifact class the ledger already accepted for C-022/C-023/C-024. **Closing it needs one confirmation in a REAL browser**, because the rendering was watched through the preview pane · F4
- **C-033** · friction · "Lock draft" gives zero confirmation, silently clears its field, resets
  the A/B pickers, and the named version is buried at the bottom of an oldest-first list of
  every ordinary save. Sightings: M9, D31, S3-48, S3-12, D34. (5) · open, CONFIRMED IN CODE (2026-08-20 diagnosis) and three separate defects, not one: `StudioProvider.lockDraft` contains **no `setNotice` call at all**, so nothing is said; `VersionsTab`'s `LockDraftBar` clears its own field with no confirmation; and the A/B reset is deliberate (any change to `historyVersionIdentity` clears `comparisonSelection`) but silent. The oldest-first order is `flatten(buildVersionTree(versions))`, parent-before-child, so a new milestone genuinely lands at the bottom · F4
- **C-034** · friction · Enter does not commit: the section Keyword field (only blur commits, a
  second keyword can overwrite the first), the new-project rename field. Sightings: M10, D35,
  P34, H13. (4) · open, and it SPLITS (2026-08-20). **The Keyword field is real and now confirmed twice, independently**: a real Return left the text in the field, and a raw `KeyboardEvent` dispatched straight at the focused input came back with `defaultPrevented === false` — the handler never ran at all. That second check is not a timing measurement, which is why it survives the environment problem recorded below. Odder still, the code LOOKS right (`InspectorTab`'s `onDraftKeyDown` tests for Enter, calls `preventDefault()` and commits), so the seam is why that handler is not reached. **The new-project rename field does NOT reproduce** — it uses the shared `useInlineRename`, which commits on Enter correctly. So this row is one defect and one non-defect, and the fix is to make the Keyword field use the shared hook the other field already uses · F4
- **C-035** · friction · ⌘S and ⌘J are advertised in the menus and do not fire — ⌘S never
  fires while focus is in any text field (Rights, Materials), and did not fire at all in
  sitting 1. Sightings: P7, P13, M38, M55, S2-18, D10, H7, H8. (8) · open, and ISOLATED (2026-08-20 diagnosis): with the document dirty and focus in a plain Materials `<input>` (not ProseMirror, so outside the recorded synthetic-keydown gotcha), a real ⌘S chord did not save, and `File ▸ Save` from the menu saved immediately afterwards — proving the document was dirty and savable and the failure is the shortcut path alone. The code's stated intent is that chords SHOULD work while typing (`commandForEvent` only skips unchorded shortcuts when `typing`), so intent and behaviour disagree. Start at the single `window` keydown listener in `AppShell.tsx` and `commandForEvent` · F4
- **C-036** · friction · File ▸ Add document has a submenu arrow that opens nothing (four
  tries); its visual twin "New project" opens fine — identical controls wired oppositely, which
  actively misled the run. Sightings: P8, P15, M29, H4, H5. (5) · fixed (ADR 0044 addendum, `44aabec`) — NOT REPRODUCED 2026-08-20: `File ▸ Add document` opens its submenu on a real click, showing all five formats. The addendum re-rendered both menu drop sites through `createPortal`, which closed this as a side effect; the finding was a clipped menu, not an unwired one · F4
- **C-037** · friction · The menus have no keyboard path at all (Down/Right do nothing); the
  File menu can stay open after a choice and swallow the next keypress; it once reopened by
  itself after panel toggles. Sightings: P14, M36, S2-24, M58, S3-49. (5) · open, and SPLIT by triage 2026-08-20 — the keyboard half REPRODUCES (ArrowDown on a focused menu title does nothing: no menu opens, focus does not move; the control is that Escape on the same element does work, so the keypress reaches it). The “stays open and swallows the next keypress” half did NOT reproduce: Escape closes both levels and returns focus to the menu button, fixed by the ADR 0044 addendum · F4
- **C-038** · friction · Comment compose: text left in the box is silently discarded on
  navigation; in one case "Add comment" produced no mark, no count, a greyed button and no
  explanation, taking five checks to conclude it hadn't posted. Sightings: D36, S3-7. (2) ·
  open, CONFIRMED IN CODE (2026-08-20 diagnosis): the compose draft lives in a local `useState` in `InspectorTab`'s `CommentsGroup` with no persistence, no navigation guard and no restore. If the selection is cleared by any route other than commit or cancel, the form simply stops rendering and the typed text is orphaned and unreachable · F4
- **C-039** · friction · Downloads give no confirmation the press produced a file; the CSV
  export could not be confirmed landing on disk even with a real click. Sightings: S3-21, M1
  (narrowed by QA1), D59, D60. (4) · needs triage (browser save-prompt explains the zip — QA1;
  the missing app-side feedback is real) — ROOT FOUND (2026-08-20 diagnosis): `shared/download.ts`'s `save()` creates an object URL, synthesises an `<a download>` click and returns **`void`, synchronously**. There is no completion signal for any caller to read, so no download anywhere in the studio can honestly report success. One shared choke point, shared with C-040 · F4
- **C-040** · wrong-fact · The Hand off screen says "Saved" at a moment it only handed the file
  to the browser, and its pre-download summary ("4 documents · 25 items · about 270 KB")
  disagrees with what comes out (43 files, 298 KB); the success toast prints the Arabic name
  as "zip.حتمية الحرب". Sightings: QA3, QA4, QA84, S3-1, S3-2, QA5. (6) · open · F4 (bidi root
  in F8's C-078)
- **C-041** · friction · The greyed state explains nothing: Save greys with no reason shown;
  "Restore saved layout" greys with nothing saying what a saved layout is. Sightings: S2-54,
  S3-30. (2) · open, BROADER than reported and STRUCTURAL — measured 2026-08-20: the File menu alone carries FOUR disabled items with no reason anywhere on them (no `title`, no description): Save, “Hand off…”, “Import older writing (.txt, .md)…” and “Compare selected versions”. The root is the data shape, not the instances: a `Command` carries `enabled` as a predicate and `MenuBarAction` carries `disabled: boolean` — **there is nowhere for a reason to live**, and `MenuBar.tsx` renders no `title`/`aria-describedby` at all. Fix the shape · F4

## E. Navigation and reachability of surfaces — one cause: no obvious, standard way to and from

Owner directive: a standard, known solution; the prompter is easy to reach, Hand off and
Deliverables are not. → **F6**

- **C-042** · friction · The home screen's big "New project" builds a broken (typeless) project
  with no Brief/Packaging/Deliverables and no warning; the only correct path is a File submenu
  nothing points to; the banner then points at a Brief that does not exist. Sightings: P1, P2,
  M30, M31, D1, H2, P-extra-2. (7) · open · F6
- **C-043** · friction · An empty project is a dead end: Open shows "no documents yet", nothing
  offers to add one; quick-start tiles create documents into the generic Writing bucket instead
  of the project being worked in. Sightings: P9, D2, M29 (second half), H3, P35. (5) · open · F6
- **C-044** · friction · Hand off, Packaging and Deliverables are reachable only through the
  tree (depth 3–4, per document) or one File-menu row; there is no persistent, obvious
  destination for "the export step" as writers know it from every studio tool (Resolve's
  Deliver, Descript's Export, Docs' Share). Sightings: owner directive; S2-44, S2-56,
  S2-extra-2, S2-extra-4, S2-extra-5, M47's hunt. (6) · open · F6
- **C-045** · friction · There is no way BACK to the script from Brief/Packaging/Deliverables/
  Material/Publish views except re-clicking the document's tree row — no back control, no
  Escape. Sightings: S3-6, S3-17 (three full round trips to mark three phrases), recon. (3) ·
  open · F6
- **C-046** · friction · Marking On-screen text / Quote card from the selection bar NAVIGATES
  AWAY to the deliverable screen instead of applying in place, compounding C-045. Sightings:
  S3-17, S3-6. (2) · open · F6
- **C-047** · friction · The Inspector's Sources/Takes/Promises panels simply do not render at
  default window height — invisible for over an hour, no scroll affordance, no fold indicator.
  Sightings: S2-33, M51, D15, S2-extra-6. (4) · open · F6
- **C-048** · friction · Hide navigator / Hide properties leave the research pane and Shelf
  open (no "just the page"), and once hidden there is no visible way back but the View menu.
  Sightings: M20, M21, D49, D50, D51. (5) · open · F6
- **C-049** · friction · The File menu is 18 items with near-identical names, Save adjacent to
  Duplicate (see C-021), and no structure a writer can scan. Sightings: S2-66, S2-27, S2-26
  (unnamed on top). (3) · open · F6
- **C-050** · friction · The Brief renders over the script (page reads return the script), its
  fourth field is only discoverable by Tab, and Tab wraps silently. Sightings: S2-48, S2-46,
  S2-47. (3) · open · F6
- **C-051** · friction · The runtime target the job needed exists (Inspector, since Phase 4)
  but was never found across two sittings — checked Brief, then Packaging, then gave up.
  Sightings: S2-44, M47, H36, S3-extra-12, QA13/QA89 (Preferences hunt failed too). (5) · open
  · F6
- **C-052** · friction · The Hand off "Make the folder" button sits below four screens of
  explanation with no sticky action; the long page also would not scroll (see C-084).
  Sightings: D58. (1) · open · F6

## F. The formatting toolbar and the chrome's controls — owner directive

- **C-053** · friction · There is no standard formatting toolbar; formatting lives only in a
  floating selection bar built of letter glyphs (B/I/U/H/A), the Edit menu, and ⌘B/I/U; the
  right-click menu carries no formatting at all; highlight/colour have no toolbar affordance
  writers recognise (split button + swatches). Owner: "a proper standard familiar text editor
  toolbar and not this nonsense". Sightings: owner directive; recon; P-extra-12 (the bar's
  existence was liked — the construction is the issue). (2) · open · F5
- **C-054** · friction · Icon/label conventions are ad-hoc: one-off inline SVGs per component,
  no shared icon set, some controls labelled that need only an icon (owner directive), some
  icon-less controls that need names (see C-076). Sightings: owner directive; recon. (1) ·
  open · F5
- **C-055** · cosmetic · The lens chips row runs its labels together in page-text reads
  ("FocusSkimShorts…"), and a new "Keywords" chip appeared mid-session unannounced (that was
  N10 shipping mid-run — needs stating as such, not fixing). Sightings: S2-43, S3-40. (2) ·
  open (S3-40 → not a defect: N10 deployed during the run) · F5

## G. Honest numbers — one cause: one English rate applied to Arabic, and stale/false readouts

- **C-056** · wrong-fact · THE consequential one: every time figure is computed at 150 wpm
  (English); measured Arabic MSA reads ~105–141 wpm depending on study; every duration shown to
  an Arabic writer is understated ~12–25%; the run then padded a correct-length script "for no
  reason" chasing an English word target; three screens state three different rates (150, the
  Netflix 160–180 line, and 152 implied); no rate is language-labelled or discoverable-
  adjustable in one place. Fix at the root: the pace ladder already resolves in ONE place
  (N6) — the rate becomes honest, labelled, language-aware DATA with the QA report's own
  caveats (a range, not fake precision), never a hardcode. Sightings: QA7, QA8, QA9, QA10,
  QA11, QA12, QA13, QA15, QA36, QA54, QA88, S3-9, QA75. (13) · fixed (F3 — ADR 0042) · F3
- **C-057** · wrong-fact · The status strip prints the same number twice ("Speaking ≈ 8 min ·
  … · 8 min run"). Sightings: S3-53. (1) · fixed (F3 — ADR 0042) · F3
- **C-058** · wrong-fact · Library card counts go stale: card showed 1,218 while the work stood
  at 1,277; the document count disagreed with the tree; "Last updated" sort ignores renames.
  Sightings: S2-57, S2-29, P29, M43. (4) · open · F7
- **C-059** · wrong-fact · The Craft panel's read-only 15-beat ticks flip the document to
  "Unsaved changes" — a self-described nothing-changes tool wired into the content dirty flag.
  Sightings: M27, D33. (2) · open · F7
- **C-060** · wrong-fact · The checks panel shows a stale "2 to look at" until a manual Run
  reveals 13 present the whole time; the numbers check flags day-vs-year of one date as
  inconsistent and gives every numeral the same generic sentence. Sightings: S3-8, M15, D38,
  S3-51. (4) · open · F7
- **C-061** · wrong-fact · Word counts failed to reconcile after a large delete (single stale
  sighting, unconfirmed). Sightings: P28. (1) · needs triage · F7

## H. Words that mean the wrong thing — one cause: labels that lie or collide (ADR 0039's law)

- **C-062** · wrong-fact · Packaging's "Chosen / Choose 2 / Choose 3": one label names a state,
  two name positions; an empty first option reads as already chosen; titles landed in the wrong
  box at least twice across sittings. Sightings: M24, M54, S2-55, D24. (4) · open · F7
- **C-063** · wrong-fact · "Shelf" contains Findings and Rhythm — checks, not storage; the
  label misdirected the Brief hunt; its close control carries the identical label as its open
  control. Sightings: M14, P23, D37, S3-24, S3-50, S2-43 (partial). (6) · open · F7
- **C-064** · friction · File ▸ Rename renames the focused document when the writer means the
  project; the actual project rename is an unsignposted double-click in the top bar, whose red
  focus outline then reads as an error and the tree briefly keeps the old name. Sightings:
  S2-21, M22, D7, S2-32, M59. (5) · open · F7
- **C-065** · friction · "Long video" is simultaneously a type label, the literal default name
  of eight projects, and a heading — one string, three jobs; the type badge hangs off an Arabic
  project name with no separation. Sightings: P24, P10, S2-38, M39, M60 (partial). (5) · open ·
  F7
- **C-066** · cosmetic · New sections default to "Untitled section" (columns of identical rows;
  the placeholder even ships into delivered files); a section's heading and role tag start as
  the same word, hiding that the heading is renamable; the role tag reads red (error-coloured)
  and sits jammed against RTL headings with no gap. Sightings: P32, M40, P25, P26, S2-42, M60,
  QA42 (leak into package). (7) · open · F7
- **C-067** · cosmetic · The same saved version shows a raw ISO timestamp in the A/B pickers
  and a localised one two lines below. Sightings: S3-13, D29. (2) · open · F7
- **C-068** · wrong-fact · The Quote card's Source field pre-fills a full instructional
  paragraph styled exactly like saved content. Sightings: M25, D28. (2) · open · F7
- **C-069** · friction · Derived documents relabel roles with no explanation ("Context" →
  "Point", closing → "Closing post"), and all four documents are named "Script — …" so nothing
  distinguishes the real video at a glance (this naming also ships into the package: every
  filename starts "project-", "script" appears in all four folders). Sightings: S3-27, S3-41,
  QA43. (3) · open · F7 (in-app) + F9 (package)
- **C-070** · friction · Unexplained instruments: "Add take" auto-generates with no explanation
  of what a Take is; "Held Beats" is an empty heading explaining nothing; the Rhythm bars have
  no axis labels; the prompt deck has no counter; pronunciation rows are indistinguishable;
  Memory's "Save the selected line" acts on a stale selection. Sightings: S3-25, S3-26, S3-31,
  D39, S3-35, S3-38, S3-36. (7) · open · F7
- **C-071** · friction · "Direct quotation"'s purpose had to be reasoned out; no field help.
  Sightings: S2-49. (1) · open · F7
- **C-072** · friction · The role list has no neutral mid-content role (no "Chapter"), so a
  long-form script's middle sections all sit at "No role". Sightings: S2-45, M48. (2) · needs
  owner decision (pack data change) · F7

## I. The linking system — one cause: link affordances read from one field and refresh nothing

- **C-073** · friction · Linking a quotation works only when the words are selected in Notes;
  the same selection in "Direct quotation" does nothing silently. Sightings: M11, D26. (2) ·
  open, EXACT SEAM FOUND (2026-08-20 diagnosis): `MaterialReader`'s body textarea is the ONLY field carrying an `onSelect` that feeds the `selection` state which arms “Link selection”. The **Direct quotation** textarea has `onChange` and no `onSelect` at all, so selecting there can never arm the control — it is structurally incapable, not intermittently broken · F4
- **C-074** · wrong-fact · After a link succeeds the panel still reads "Not linked to a section
  yet" under a header that just flipped to USED. Sightings: M12, D27. (2) · likely already fixed by F1 (ADR 0040) — NEEDS ONE LIVE CONFIRMATION. The string “Not linked to a section yet” does not exist anywhere in the codebase, and the buggy panel the diary describes (a dock card with “Go to manuscript”/“Unlink passage”) no longer exists: F1 rebuilt this surface, and its replacements render a single reactive status line each. Inferred from code, not yet watched working · F4
- **C-075** · friction · The link-completing button was unreachable (C-008's scroll) and the
  Coverage-implied linking control was never found in sitting 1. Sightings: P39. (1) · **needs a live check** — F1’s dock-scroll and pane rework plausibly closes the reachability half (C-008 is fixed), but neither ADR names C-075, and the Coverage-implied linking control looks untouched; the link-model half is F4’s (C-073, C-074) ·
  F1/F4

## J. Accessibility — one cause: the control does not carry its own name

- **C-076** · friction · Menu items, tree rows, home-screen buttons and all twelve Shorts
  export inputs expose NO accessible name (labels sit on decorative children); automation and
  screen readers both hit "button, button, button". Sightings: S2-26, P38, M41, S3-20, H23.
  (5) · open · F5 (rule + guard test)

## K. Scroll and responsiveness — mixed: real app faults entangled with harness artifacts

- **C-077** · friction · Panel scrolling intermittently froze ~30s with "unresponsive renderer"
  across every sitting and different panels, while screenshots showed the page fine; wheel
  scrolling dead on some panels and fine on others; Packaging would not scroll at all (four
  sections went undiscovered); the Quote cards page opens mid-scroll and Page Up will not
  return; one outer scroll painted a blank band with a duplicate floating pinned-comment box.
  Sightings: S2-9, M23, D3, D8, P30, S3-15, S3-39, S3-52, D58. (9) · needs triage
  (real-browser repro; fix what reproduces; close the rest as artifact with evidence) · F10
- **C-078** · wrong-fact · RTL/bidi composition faults in generated strings and files: the
  toast prints "zip.حتمية الحرب"; half the delivered files carry no direction marks (the QA
  names U+200E/U+200F/isolates as the fix); Arabic quote marks land on the wrong side of
  on-screen text. Sightings: QA5, QA6, QA50, S3-2, S3-44. (5) · open · F8
- **C-079** · friction · The delivery badges (VOICE-OVER etc.) appear in the manuscript as a
  surprise side effect of a shot-list edit, unannounced. Sightings: S3-42. (1) · open · F7

## L. The package itself — content a recipient cannot use (beyond the clock, C-056)

- **C-080** · missing-content · Opt-in tick boxes silently held back the brief, the research
  and the rights note from the delivered package — a careful writer read the warning, noted he
  should tick them, and still shipped without; the index then lists these gaps beside the
  deliberate exclusions as if all were design. Sightings: QA16, QA17, QA22, QA23, QA24, QA25,
  QA37, S3-3. (8) · needs owner decision (default in/out; the QA argues the comment's
  exclusion is defensible) · F9
- **C-081** · format-defect · The editor-handoff page — "the one to send if you send one" —
  prints its three on-screen texts as blank "LOWER THIRD —" lines and shows empty interview
  Name/Role fields this video does not have; the on-screen-text CSV's first column is
  mislabelled "Script line"; its rows' only position field reads "attached" on every row.
  Sightings: QA18, QA33, QA38, QA48, QA41, S3-43, S3-33 (no export/copy control on the page
  either). (7) · open · F9
- **C-082** · format-defect · Derived documents (newsletter/thread/article) receive the full
  video-paperwork treatment: 18 of 43 files are blank shot lists, teleprompter scripts and
  2-second "chapters" for text media — including "Untitled section" printed into delivered
  files. Sightings: QA20, QA42, QA53 (partial). (3) · open · F9
- **C-083** · missing-content · Nothing states the runtime, the roles, the keyword or the
  promise anywhere in the package; chapters and description ship as two uncross-referenced
  files; a local machine path ships in two files; the plain-text quote card doubles its
  quotation marks; the pronunciation guide's IPA column is empty and its respelling is
  Arabic-script-only (useless to a non-Arabic-reading narrator) with one row that is a source
  note, not a pronunciation; the captions file carries four English instruction lines that
  would sync onto an Arabic video if forgotten; the index page is English-only, undated (raw
  ISO stamp), with 10 distinct descriptions across 42 files. Sightings: QA26, QA27, QA28,
  QA30, QA53, QA49, QA34, QA46, QA47, QA61, QA39, QA43, QA44, QA66, QA69. (15) · open · F9
- **C-084** · missing-content · The Shorts ship with no in/out points against the master, no
  aspect/safe-area facts (the Arabic RTL safe zone genuinely differs — TikTok publishes a
  separate file), and the shot list has one row per SECTION ("a section is not a shot"), no
  durations (archive is billed by the second), no shot size/angle/movement, sources blank on
  6/8 rows. Sightings: QA41, QA58, QA59, QA62, QA63, QA64, QA65, QA71, QA74, QA76, QA77,
  QA78. (12) · needs owner decision on scope (deliverable-spec deepening vs. deliberate
  pre-production posture; several rows are new capability, not defects) · F9
- **C-085** · format-defect · The untimed captions: 11 lines exceed the 42-char Arabic line
  standard, 9 captions dangle one–two words (the splitter counts characters, not structure);
  usable only by YouTube, as the file's own header says. Sightings: QA19, QA40, QA52, QA79.
  (4) · open (splitter rules) / the untimed posture itself is ADR 0025's declared decision ·
  F9
- **C-086** · wrong-fact · A generated thread carries a bare digit against a counted noun
  ("أكثر من 100 قتيل") which then flows into its teleprompter and captions — no digit-to-words
  care in derived documents (the writer's own script had spelled every number safely).
  Sightings: QA67. (1) · needs owner decision (normalisation would rewrite writer-visible
  text — ADR 0008/0038 tension) · F9
- **C-087** · friction · Hand off pre-flight warnings name the WRONG document's emptiness (the
  newsletter's untouched copies) without saying which document they mean. Sightings: S3-22.
  (1) · open · F9
- **C-088** · friction · The seeded copies of New from Script arrive as verbatim full copies
  requiring eight manual rewrite passes; the QA and diary judge the mechanism honest but the
  expectation unstated. ADR 0038 declares verbatim-by-design ("the seed is the writer's own
  words or nothing"). Sightings: S3-18, D57, QA91 (article accepted as honest). (3) · not a
  defect (ADR 0038's declared promise) — but the in-app sentence stating the promise is
  missing → that sentence is F7's · F7
- **C-089** · info · Package integrity positives recorded: nothing empty/truncated, Arabic
  bytes intact, BOM-led CSVs open correctly, all 42 checksums verify, YouTube limits met.
  Sightings: QA51, QA55, QA32, QA35. (4) · no action · —

## M. Closed by the QA's own corrections, artifacts, and out-of-run items

- **C-090** · "Hand off never produces a file" (M1's headline, HANDOFF-NEXT's worst finding) —
  **not a defect**: the zip was produced and offered; nobody was at the keyboard to answer the
  browser's save prompt; the owner saved it later (305,477 bytes, exactly as claimed).
  Sightings: QA1, H39, H40. The narrowed real defects are C-039/C-040.
- **C-091** · "43 files" claim — **not a defect**: the zip holds exactly 43 files; the earlier
  report conflated files with folder entries. Sightings: QA2.
- **C-092** · Automation artifacts, self-flagged by the run: screenshot/click scale offsets on
  Packaging (S2-22, S2-23, D22, D23), sequential scripted edits misfiring (M6, D56),
  wrong-field typing during comment testing (M7), programmatic caret moves not updating the
  Inspector (M28, D53), zoom/screenshot tooling limits (M44, P40, S2-extra-11, S2-extra-12,
  M-extra-2, H1, H14), synthetic-Enter drops (M4's Enter shape overlaps the repo's known
  synthetic-keydown gotcha; D25) — each **needs triage only where it overlaps a real-click
  sighting**; otherwise recorded as artifact with the run's own caveat.
- **C-093** · Source-material facts, not app defects: the run brief's "6,000 words" was wrong
  (the file measures ~4,237 words) — S2-68, M-extra-1, P-extra-1; the source `.docx` carries no
  metadata (H21).
- **C-094** · Search returned nothing for the project's own name "حتمية" — Sightings: P12, M37,
  H9. (3) · needs triage (project names may be excluded from content search by design; if so,
  the empty result must say what it searched) · F7
- **C-095** · Never-tested surfaces recorded by the run for completeness (not defects):
  S2-extra-1…10, S3-extra-2, S3-extra-3, S3-extra-5…10, S3-extra-13, P-extra-17, QA82–QA87,
  QA90. The end-to-end re-run (F11) must cover the ones the fixes touch.
- **C-096** · Positives recorded by the run (kept so praise is not lost): Arabic/bidi entry
  correct everywhere tried (P-extra-5, P-extra-6, H15), live Arabic counts (P-extra-7), the
  Brief's four questions (P-extra-8), the full tree shape (P-extra-9), Materials' field set
  (P-extra-10), no character loss (P-extra-11), the selection bar's existence (P-extra-12),
  Trash on delete (P-extra-13), the tutorial (P-extra-14), add/rename section paths
  (P-extra-15), package integrity (C-089).
- **C-097** · Process facts from the handoffs a fixer must keep: the durability rule (H26),
  scratchpad/session state (H27, H28), project identity and content state (H29–H35, H37, H38),
  the unresolved possible stray section between chapters 3 and 4 (H34) · needs triage in F11.
- **C-098** · The comment left in the box during sitting-3 (S3-7) doubles under C-038; the
  quote-card toast follow-up (S3-extra-4) doubles under C-027. Cross-referenced, not lost.
