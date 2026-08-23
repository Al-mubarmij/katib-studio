# ADR 0098 — Deliverable header stays visible while its list scrolls; the Shelf → Panel rename is BLOCKED, not built

- Status: accepted (item 7 only)
- Date: 2026-08-23
- Phase: P10 (chrome debt & string honesty), item 7 of the seven-item cut named by
  `reference/p10-grounding-2026-08-23.md`. **Item 1 of that spec (the Shelf → Panel
  rename) is explicitly NOT built here** — investigated, found to collide with
  pre-existing shipped vocabulary, and stopped rather than forced through. See "Item 1"
  below and `OPEN-QUESTIONS.md` §A11.
- Grounding: `reference/p10-grounding-2026-08-23.md` §1 (Shelf → Panel) and §7
  (`ScreenNotesView.tsx`'s sticky head).
- Relates: ADR 0039 (one word, one thing — the guard this ADR's own probe run proved
  correct), ADR 0013 (the workspace law naming the containers), ADR 0024 (the container-
  query lesson `.dl-preview` already applies, now mirrored by `.dl-head`).

## In plain terms

Two small items from the P10 cut. One shipped: a deliverable's own page (Shot list,
On-screen text, Quote cards, …) now keeps its title and word-count line on screen while
the list of cards scrolls under it, the same way its own preview frame already does. The
other — renaming "Shelf" to "Panel" — turned out to be unsafe to do as scoped: the word
"Panel" is not free. It is already the studio's own everyday word for "a docked pane,"
used in real sentences a writer reads today, including the seeded tutorial's own prose.
Giving one specific container that exact proper name would put two different meanings on
one word — precisely what ADR 0039 exists to catch, and it caught it the moment the row
was added.

## Item 7 — `.dl-head` is sticky, mirroring `.dl-preview`'s own shape

**The defect.** Opening a screen-note or quote-card list scrolls the writer to whichever
card the write action (or the freshly-created card's own reveal effect,
`ScreenNotesView.tsx:84-92`, ADR 0078) lands on. On a list long enough that the card sits
partway down, that scroll carries the page's own title and blurb (`.dl-head`) off the top
of the view — the same scrollport, `.dl-view` (`overflow: auto`), that both share. The
writer loses the one line that says which deliverable they are editing.

**The fix, transcribed from the same file's own shipped precedent.** `.dl-preview`
(`deliverables.css:392-403`) already solves the identical problem on the same scrollport
for the frame drawing beside the list: `position: sticky; inset-block-start: 0`, with a
`@container (max-width: 56rem) { position: static; }` fallback so a narrow dock
arrangement (both side docks open) does not leave a sticky element fighting a column that
has collapsed under it — the container-query lesson ADR 0024 already named. `.dl-head`
now carries the same two rules, plus an explicit `background-color: var(--w-surface-page)`
— `.dl-preview` did not need this because it is a card with its own opaque surface token,
but `.dl-head` is a plain in-flow header with no background of its own, and a sticky
element without one lets scrolled content show through underneath it. `var(--w-surface-
page)` is the exact token `.dl-view` itself already paints, so the head now stays visually
solid over anything that scrolls beneath it.

**Files.** `apps/studio/src/pages/editor/deliverables/deliverables.css` (`.dl-head`,
`:30-41`). No `.tsx` change — `ScreenNotesView.tsx`, `DeliverablesView.tsx` and
`HandoffView.tsx` all render the same `<header className="dl-head">` shape (ADR 0025's
one-component posture), so the fix reaches every deliverable page's header at once, not
only the one the launcher named.

**Not verified in a real browser this pass**, per the anti-stall instruction this unit
was built under (no dev server, no preview). The grounding spec itself flagged this as
unverified by both its passes — `.dl-head`'s and `.dl-preview`'s sticky ranges do not
overlap in the DOM (the head sits above the two-column area `.dl-preview` lives in,
outside its container), so they should not compete, but a real-browser confirmation is
still owed before this is called fully closed.

## Item 1 — Shelf → Panel: investigated, found to collide, NOT built

**What the grounding spec said.** `reference/p10-grounding-2026-08-23.md` §1 stated "no
existing writer-facing use of the bare word 'Panel' anywhere in `apps/studio/src`
(checked: the one hit, `CommandPalette.tsx:213`'s `className="cmdk-panel"`, is a CSS
class, not rendered text — no collision to resolve)."

**That check was incomplete, and re-verifying it before touching any file was this unit's
own first step (per the standing rule: verify before designing, don't force a spec's
premise through unchecked).** A broader grep, followed by an actual run of the guard the
spec itself asked to be built, found the word is not free:

- `apps/studio/src/app/contextMenus.ts:210` — `label: 'Panel'`, the accessible name
  (`aria-label`, confirmed live in `ContextMenu.tsx`) of the right-click menu shown on
  ANY container's title bar (Navigator, Properties or Shelf) — a generic, already-shipped
  sense: "a panel" as a class of thing, not one specific container's proper name.
- `apps/studio/src/app/commands.ts:1778` — `label: 'Hide panels'` (a live View-menu row,
  id `view.hidePanels`), and `:1800` — a `whyDisabled` tooltip, "...then this puts the
  panels back where they were." Both use "panels" collectively for all three containers.
- `apps/studio/src/pages/preferences/PreferencesWindow.tsx:396` — rendered Preferences
  prose: "Panels, tree rows and the project bar always show the studio's menu…"
- `apps/studio/src/pages/help/helpContent.ts:161` and `:309` — published Help-page prose:
  "…open Materials as a panel in the dock…", "The Materials panel filters to what you
  have drawn on…"
- `apps/studio/src/pages/editor/materials/MaterialReader.tsx:790` — the exact same
  sentence as the Help entry above, shown as a UI tooltip title (`USAGE_STAMP_TITLE`).
- `packages/packs/src/tutorialProject.ts:52` and `:111` — the SEEDED TUTORIAL PROJECT's
  own body text, which every new writer reads on first open: "A composer opens in the
  panel on the right…", "…the Materials panel will say '1 used · 0 unused'…"

**Proven, not assumed.** A probe row was added to `vocabulary.test.ts` — `word: 'panel'`,
minimal exceptions (only `cmdk-panel`, as the spec itself suggested) — and the guard ran.
It failed with 19 offences (the writer-facing subset above, plus several internal
discriminated-union literals like `'open-panel'` that would need `literals` entries of
their own regardless). The probe row was then reverted; `git status`/`git diff` on
`vocabulary.test.ts` confirm the file carries no residue of it. `pnpm install` was run
first — this worktree had no `node_modules` (a fresh worktree, not a regression; the
main tree already has its own), so every check in this unit's gate ran against real
dependencies, not skipped.

**Why this is a real collision, not a technicality the guard is too strict about.**
ADR 0039 exists precisely because a word already carrying one meaning silently
acquiring a second one is confusing to the writer who reads both sentences — and here
the two meanings are not close cousins: "a panel" (any docked pane; you can put Materials
in one) versus "the Panel" (the one specific container that used to be called Shelf)
would sit in the SAME sentence's neighbourhood ("open Materials as a panel," "Panels…
always show the studio's menu") the moment the rename shipped. VS Code's own convention —
the precedent the whole rename is grounded in — does not have this problem: VS Code calls
its Explorer/sidebar region "the Side Bar" and its docked content areas "views," never
"a panel" in ordinary prose, so "Panel" is free there to name the one specific bottom
region. This studio's own code independently reached for "panel" as its plain-English
word for "a docked pane" well before this rename was proposed (`contextMenus.ts`'s menu
predates this phase by weeks — `0e43d9b`, 2026-08-17; `commands.ts`'s `Hide panels`
predates it further still — `ea7eb11`, 2026-08-12), so the words are not free to reuse
without either changing the older, pervasive sense first or choosing a different name for
the newer, narrower one.

**What this blocks, concretely.** None of `EditorPage.tsx`, `Shelf.tsx`, or
`helpContent.ts:357` (the sites the spec correctly identified as needing edits, re-
verified at current HEAD: the button text and title moved to `EditorPage.tsx:4073,4076`,
drifted from the spec's `:4043,4046` by eight commits landed since the spec was written;
`Shelf.tsx:129,132,143,147,154` and `helpContent.ts:357` matched the spec exactly; the two
test literals at `AppShellRhythm.test.tsx:106` and `ReadAndRecord.integration.test.tsx:210`
also matched) were touched. No writer-facing string changed for this item.

**Raised to the owner, not resolved here.** `OPEN-QUESTIONS.md` §A11 records the finding
and the real forks: keep "Shelf," pick a different name for the bottom container, or do a
larger, separately-scoped pass that first moves the generic sense (`contextMenus.ts`'s
menu title, `commands.ts`'s "Hide panels," the Preferences/Help/tutorial prose) onto a
different word — the studio's own architectural term "container" (already used this way
in code comments, e.g. `commands.ts:1365-1367`, "ADR 0013's containers") is one candidate,
not a decision made here. This is a naming call, not a defect, and ADR 0039 says a rename
needs evidence broader than one pass's convenience.

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** No new row added — the probe proved one
  is not safe to add without a larger, separately-scoped cleanup first (see above). Ran
  green, unchanged, after the probe was reverted.
- **`patterns.test.ts` (one pattern, one implementation).** Unaffected — no new
  interactive control; `.dl-head` reuses the existing sticky pattern `.dl-preview`
  already carries in the same file.
- **`precedents.test.ts` (one surface, one named precedent).** Unaffected —
  `deliverables.css` is a stylesheet, not a censused surface file; `ScreenNotesView.tsx`'s
  own `Precedent:` citation (P11's scope, per the grounding spec's own note) is untouched
  here, deliberately, per that spec's instruction not to let P10 and P11 fight over one
  file's head comment.
- **`studio:a11y`.** Green — CSS-only change, no new interactive element, no new
  exception.
- **`standingProse.test.ts`.** Unaffected — no `.w-note` paragraph added or changed.

## `PUBLISH_BUILDER_REVISION`

**Unchanged.** Confirmed by reading `packages/core/src/publish.ts` after this build. The
only shipped change is a CSS `position`/`background-color` rule on a deliverable page's
header — display-only, nothing an exporter reads.

## Feature Register

No `FR-U###` row moves. Item 7 is a chrome fix to an already-shipped surface (ADR 0025);
item 1 was not built.

## What was deferred, not built

**Item 1, the Shelf → Panel rename, in full** — see above and `OPEN-QUESTIONS.md` §A11.
Nothing in the studio's writer-facing vocabulary changed for this item; "Shelf" remains
the shipped word everywhere (`EditorPage.tsx`, `Shelf.tsx`, `helpContent.ts`, and the two
tests naming it) until the owner rules on a name that does not collide.
