# 0041 — Nothing lands where the writer did not put it

- **Status:** Accepted (owner-adopted fix sequence, F2 — 2026-08-19)
- **Evidence:** the 2026-08-18 production run's data-safety family, C-012…C-027 in
  [`../reference/production-run-2026-08-18-review/CONSOLIDATED-FINDINGS.md`](../reference/production-run-2026-08-18-review/CONSOLIDATED-FINDINGS.md),
  plus a read-only code diagnosis that traced every mechanism to its seam before any fix.
- **Changes no data model, no persistence shape, no export.** Every fix is a rule about how
  the page and the chrome behave under the writer's hands.

The run called this family "the closest thing to real, silent data loss in the whole job":
typed paragraphs fusing into headings, select-all overwriting the document title, a click
landing a section away from where it visibly pointed, a Save click silently making a second
document. Three sittings hit the same shapes independently. Eleven rules close them at the
root; two reported symptoms were closed as automation artifacts with real-click evidence; one
suspected defect proved already correct and is now pinned by tests.

## The rules

1. **A click lands in the section it touches.** Caret resolution from a page click is
   section-scoped: the click first resolves to the section whose box holds its y (or the
   nearest edge in a gap), then to that section's own nearest body paragraph — never to a
   neighbour's because it happened to be vertically closer (the old search was document-wide
   and y-only). Verified live in Arabic RTL both sides of a gap.
2. **Select-all is progressive and scoped.** ⌘A selects the current textblock's own content
   first — a heading selects that heading, never the document title — and only a second ⌘A
   on an exact whole-block selection widens to the whole document (Notion's block→all, Word's
   cell→table→doc). The overwrite-the-title disaster is structurally impossible.
3. **A heading has exits.** Enter (as before), and now ArrowDown at the heading's last line
   and Tab, all walk into the section's first body paragraph through one shared command. Tab
   in a body paragraph stays unclaimed — the keyboard's own way out of the manuscript is not
   trapped.
4. **An empty body says where the caret is.** Every section whose body is empty shows the
   "Write…" invite (not only the document's first), and the empty paragraph actually holding
   the caret is visibly distinct, so the writer sees where typing will land before typing.
5. **One jump for every reveal.** Adding a section, jumping from a comment, a locator row —
   all reveals share one mechanism (`focusSectionOn`: element scroll to the section's start
   plus the caret in the heading). The add-path's minimal caret-scroll that pinned new
   sections to the viewport's bottom edge is gone at the shared root.
6. **Invisible means unclickable.** A hidden affordance (`opacity: 0`) carries
   `pointer-events: none` until it is genuinely revealed — the invisible section-tools row
   that swallowed a blank-canvas click and silently inserted a section can no longer claim a
   click. Same rule the project tree's hover controls already declared; now the canvas obeys
   it too.
7. **Appearing chrome never displaces content under the pointer.** The crash-restore banner
   is an overlay (absolute, its own depth token) — nothing in flow moves when it appears or
   leaves. This is the rule behind the run's Save-click landing on Duplicate.
8. **Destroying takes a confirmation or a stated undo.** Project delete (already guarded to
   empty projects) and Trash's permanent erase get a two-step inline confirm on the control
   itself — no modal; version Restore gets the same plus the sentence that is provably true
   ("Your current draft stays one Undo away" — the restore path commits the outgoing snapshot
   to the undo stack first). Document delete already had Trash plus Undo and is untouched.
9. **One toast, honest lifetimes.** Both screens render one shared toast component (the
   duplicated logic that let a toast outlive navigation is gone). The Trash-undo notice
   auto-dismisses — its Undo remains permanently available in the Trash view, so a sticky
   toast bought nothing; sticky remains for errors. The "✕ ignores clicks" report did not
   reproduce with real clicks against stacked toasts and is closed as an automation artifact
   with the probe recorded.
10. **Duplicate announces itself and cleans up after itself.** Duplicating lands the writer
    in the copy WITH a notice saying so, and clears the original's now-redundant crash
    backup (its dirty text just became the copy's saved text) — which is the traced root of
    the run's "save that did not hold": type → Duplicate misclick → silent context switch →
    save lands in the copy → the original later waves a stale unsaved-changes banner.
11. **An edit that detaches anchored records says so, once.** A body edit that newly
    detaches comments, source links or screen notes posts one aggregate notice ("1 quote
    card lost its place — see Findings"), counted by record identity so a same-edit reattach
    never miscounts, and Findings now lists detached screen notes beside the other two
    families — the run's "silently deleted quote card" was in fact a correct detach that
    nothing announced (the detach-never-delete contract is verified in core and pinned by a
    new studio test).

## Closed without a code change

- **C-017** (the immortal ghost paragraph): a mid-section empty paragraph was always
  removable — the guard only protects the heading boundary; pinned by byte-round-trip tests.
  The recorded immortality is consistent with the synthetic-input caret drift the run itself
  suspected.
- **C-027's dead ✕**: artifact, real-click evidence recorded above.
- **C-022** (tree rows shifting → the "← Library" ejection): did not reproduce with a real
  Short-marker toggle — three rows below the changed group held their exact positions — and
  the ejection was already structurally unexplained ("← Library" is not a tree row). Closed
  as not reproduced; the insert-a-row-while-expanded mechanism remains ordinary list
  behaviour every surveyed tool shares.
- **C-023** (typing reflow moving click targets): inherent to live text; the stable-chrome
  rules above remove the compounding causes. Closed with that explanation.
- **C-024** (the click zone below the page): not reproduced with real clicks in either of
  two independent live sessions — the walkthrough's measured 651/867 gap was the OPEN
  Shelf's own grid row, working as designed, and a click 7px above the status bar lands in
  the last section's body in every layout tried (six configurations, the stretch chain now
  pinned by `stageStretch.test.ts`). The genuine residual is small and different: the
  Shelf's and docks' 8px margin insets are dead to clicks — recorded as a new finding for
  the chrome-polish phases, not silently fixed here.
- **The heading-click scare** (a harvest raised that on-glyph heading clicks might land in
  the body after this phase's caret change): proven to be automation coordinate drift — the
  dispatched click's real `event.clientX/Y` was ~270px from the intended glyph; after
  recalibration, on-glyph clicks landed the caret in the heading and triple-click selected
  it for rename, three headings, both languages, every time. The exemption for
  `.pc-heading-text` runs before any of this phase's routing.

## Addendum — 2026-08-27: the overlay rule 7 chose was itself a defect (G20, owner register row 40)

Rule 7's fix ("the crash-restore banner is an overlay… nothing in flow moves") stopped the
Save-click-lands-on-Duplicate shift, but it did so by covering the formatting toolbar while
the banner showed — and the owner flagged that directly during the 2026-08-27 live-review
pass: no real editor covers its own toolbar (OPEN-QUESTIONS §B7c, owner-confirmed;
`reference/owner-feedback-2026-08-27.md` issue 40). Grounded against real precedents
(Word/Excel's AutoRecover yellow bar, Chrome's restore infobar —
`research/error-boundaries-and-recovery-ui.md` §7, `reference/build-wave-grounding-2026-08-27.md`
§G20): every one of them reserves the notice its own slot BELOW the toolbar in normal flow,
so the toolbar's layout already accounts for it and nothing is ever covered.

`.ed-banner` is now that third shape — a normal-flow row `ProseCanvas.tsx` renders directly
below `FormattingToolbar` and above the find bar / manuscript body, `flex: none` in the
manuscript's own flex column. This is NOT a reversion to the original push-down bug: the
formatting toolbar (and everything above it — the project bar, Navigator, Properties) still
never moves, because the banner's slot sits entirely below it; only the find bar and the
writing area shift, which is the exact distinction rule 7 itself did not yet have language
for. Pinned by `editorBanner.test.ts` (the CSS mechanism: no more `position`/`z-index` on
`.ed-banner`) and `e2e/recoveryBanner.spec.ts` (a real Chromium layout proof — the toolbar's
own "Add comment" button stays hit-testable while the banner shows; verified as a positive
control to fail against the pre-fix overlay CSS before landing).

## Second addendum — 2026-08-27: the banner shows on the project views too (register found-item F5)

The addendum above gave the banner its slot below the formatting toolbar — but that slot
rides inside `ProseCanvas`, whose wrapper `.ed-centre` is `hidden` the whole time a
project view (Brief, Packaging, Deliverables) fills the middle. So a writer sitting on a
project view was never told there was work to restore, and Restore/Dismiss were
unreachable until they went back to the script. The register recorded this as F5,
"flagged not diagnosed": is it a real defect, or correct scope?

**The precedent says defect** (`reference/continuation-grounding-2026-08-27.md` §Q5;
`research/error-boundaries-and-recovery-ui.md` §8): Word's Document Recovery pane is a
side pane outside any one document view; Word/Excel's AutoRecover bar sits under the
ribbon, which every view shares; VS Code's session-restore notice is a window-level
toast. None of the three ties session recovery to one content view. And the banner's own
words — "Unsaved changes from a previous session were found" — state a fact about the
whole project, not about the manuscript view.

**The fix is one insertion, not a relocation.** The same already-built `crashBanner`
value now renders a second time, as the first row inside `.ed-project-stage` — the one
wrapper Brief, Packaging and Deliverables all share, so one insertion point covers all
three. The manuscript-side rendering (below `FormattingToolbar`, the addendum above) is
unchanged. `.ed-project-stage` became a flex COLUMN so the banner sits above the view
(with one child, a row and a column resolve to the same box, so the views' own layout
is untouched), and `.ed-project-stage > .ed-banner { flex: none }` keeps the banner one
row tall against the stage's own stretch rule. No guard-table row: this is one
implementation invoked from two render sites, which is what ADR 0046 asks for.

**Why this does not reopen C-021.** The shape this ADR's first addendum rejected — a
row above `.ed-body` whose mount shifted the WHOLE body — would have been the obvious
"hoist it up so every view sees it" fix, and it is exactly what was NOT done.
`.ed-project-stage` occupies only the `stage` grid cell (`editor.css` — the same cell
`.ed-centre` holds, the two being mutually exclusive), so the banner mounting there
shifts only that view's own content: the project bar, the Navigator, the Properties dock
and the status bar hold their exact boxes. A project view has no secondary toolbar near
its top edge to displace, so the residual risk is smaller than the original bug — a
future project view that grows its own fixed action row up there should re-check this
reasoning.

**Proven red first.** The new test in `e2e/recoveryBanner.spec.ts` (arrange a pending
restore, open Packaging, assert the banner and both controls visible and operable, and
that the chrome's bounding boxes do not move when the banner leaves) failed against the
pre-fix code on all three engines — the banner was absent from the accessibility tree
while a project view was up — and passes on all three after. `editorBanner.test.ts`
became `editorBanner.test.tsx` (same home, now also rendering): it pins the new CSS
mechanism (the column, the `flex: none`) and the structure — the banner and its
controls in the exposed project-stage subtree, the manuscript copy still in the hidden
one, and one Dismiss clearing both sites.

## Refused

- No modal confirmations anywhere (ADR 0003's spirit) — every confirm is inline on the
  control that asked.
- No autosave smuggled in through the backup work (ADR 0011 untouched).
- No change to `keepSectionsWhole`'s heading boundary: Backspace still cannot join a body
  into its heading.
