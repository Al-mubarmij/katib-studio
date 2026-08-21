# Open questions — what is waiting, and what is deliberately left open

_Last reconciled: **2026-08-21**, after a **decision-recording pass** stamped **§A** with the owner's Phase-1 calls so no session re-asks a settled decision: **A5, A2b, A2d, A3 are DECIDED** (label-only, pending build — see each row's ► line for the exact chosen value and scope), **A2e is researched with a recommendation** (awaiting the owner's yes), and **A4 and §A6 carry Claude's recommendations** pending the owner. Every ► line says whether a row is DECIDED, RECOMMENDED, or still open. Earlier the same day: the F7–F11 reconciliation (phased-plan Phase 2) added **§A6** — seven owner-decisions it surfaced, not defects. Earlier the same day: the shorts regrouping shipped (ADR 0059 — the Shorts export view now presents its four per-short fields as their true 3+1 shape; adds A5 above — the two per-short label collisions, raised as owner rename decisions). Earlier: the de-personalization pass's #6 captions-per-language / transcript-cut shipped (ADR 0053, superseding ADR 0036 §3; adds B10 below — the deferred per-language packet files). Earlier the same day: #5 quote card → an outside voice pinned by position (ADR 0052, superseding ADR 0032; opened or closed nothing here). Earlier: #4 shot-list → anchored passages (ADR 0025 addendum; adds B9 below), #3 estimated position (ADR 0051; opened or closed nothing here), strikethrough as the sixth mark (ADR 0035 addendum, which closed A2b — see §C), the colour-picker grid (ADR 0048 addendum) and the timing-pace fix (ADR 0042 addendum)._

**What this file is for.** ADR 0008's rule is that nothing is dropped by omission: a thing
is either built, or refused on purpose with the reason written down. Two kinds of thing
kept falling between those — a decision only the owner can make, and a defect a phase
deliberately did not fix — and they had no home, so they lived in the tail of whichever
ADR happened to mention them and were found again by accident. **This file is that home.**

It **schedules nothing and authorizes nothing.** `roadmap.md` owns sequence and `NOW.md`
owns the live stop boundary; a row here moves only when the owner says so, and it is
deleted only when it is genuinely answered — with the answer recorded in its owning ADR,
not here.

**How to use it:** read it at the start of a session, raise anything under §A early rather
than at the end, and add a row whenever you leave something unfixed on purpose.

---

## A. Waiting on the owner — raise these early

### A1. The Properties dock does not wear its panel material

**Deferred by the owner to after F4, on 2026-08-20. F4 has shipped, so this is due.**

`.ed-tabpanel` paints canvas tone over roughly 85% of the Properties dock while the
Navigator beside it wears panel tone, so two docks made of the same thing read as two
different materials. Named in **ADR 0045** and deliberately not fixed there.

**It is COUPLED, and the order matters.** ADR 0045 recorded that at its shipped step the
Inspector's cards sit only 1.7 L\* below the panel on paper and read mushy against it.
Fixing the dock's tone FIRST is what would create that mushiness. IBM Carbon's own
layering rule (a card steps back toward the content tone, not further from it) is the
cited answer for the card half. **So this is one pass over both, not two changes.**

Everything needed to do it is already sourced: ADR 0045 measured ten published systems
(VS Code, IntelliJ, GitHub Primer, Zed, Fluent 2, Material 3, Adobe Spectrum, IBM Carbon,
Atlassian) and `reference/panel-depth-mockup-2026-08-19.html` draws both treatments in the
studio's own tokens, in both themes.

### A2. Should Skim and Coverage become one columned overview?

Proposed in `roadmap.md`'s later bucket with its **Scrivener Outliner** precedent. Not
sequenced, and it is a product question rather than a fix: two lenses that answer related
questions might read better as one table with columns, or might be two things a writer
genuinely wants separately. **Nobody has asked a writer.** No work should start on it
without the owner adopting it.

### A2b. Should strikethrough get a keyboard shortcut? — DECIDED, pending build

**► DECIDED 2026-08-21 (owner, "go with all five"): the chord is ⌘⇧X.** Not yet wired — a
Tier-1 execution item: add ⌘⇧X for strikethrough, checked against the duplicate-shortcut
guard AND the A2d forbidden-key guard, then move this row to §C. Do NOT re-ask.

Strikethrough shipped as the sixth mark (ADR 0035 addendum) **without a chord**, and
deliberately: unlike ⌘B/⌘I/⌘U there is no universal one — Google Docs (Mac), Slack, GitHub
and Discord use ⌘⇧X; Notion uses ⌘⇧S; Word ships none by default — so picking one would
import a single app's convention as if it were the standard, the exact move the
de-personalization pass exists to avoid. It is reachable from the contextual bar, the Edit
menu and right-click, exactly as highlight and text colour are. **To close it:** the owner
picks a chord (⌘⇧X is the most common in the modern web-editor cohort), and it is checked
against the duplicate-shortcut guard AND the forbidden-key concern A2d raises (browsers
eat some accel chords) before it is wired.

_The original A2b — "should strikethrough become a sixth mark?" — is answered: yes, it
shipped. See §C._

### A2d. File ▸ Close prints ⌘W, and ⌘W can never fire — DECIDED, pending build

**► DECIDED 2026-08-21 (owner, "go with all five"): drop the dead ⌘W from File ▸ Close
(show no shortcut), and add a forbidden-key guard so no menu advertises a browser-reserved
chord. Leave Preferences ⌘, as-is.** A Tier-1 execution item, not yet built. Do NOT re-ask.

Found by F5's shortcut work (`research/keyboard-and-popover-contracts.md`): browsers
reserve accel+W for closing the tab and never dispatch it to page content — `preventDefault`
cannot rescue it — so the File menu advertises a key that is structurally dead in this
runtime. `Mod+,` (Preferences) is contested the same way in some browsers. The duplicate-
shortcut guard F5 added cannot catch this class; it needs a small forbidden-key table
beside it, and a NEW key for Close is a File-menu decision the owner should make (the
research entry holds the candidates). Until then the menu row overstates what the key
can do.

### A2e. Does a one-script project need the "Documents" group and the "Video script" note? — RESEARCHED, awaiting owner's yes

**► RESEARCHED + RECOMMENDATION 2026-08-21** (corpus: `startup-and-project-models.md`,
"Single-child groups and one-type badges — checked 2026-08-21", committed `20e1228` — do
NOT re-research): **KEEP the "Documents" group** (a structural container is shown regardless
of child count — Scrivener's Draft, Resolve's Master, VS Code never compacts a leaf-holding
folder), and make the **"Video script" badge CONDITIONAL** — show it only when a second
document/format exists (it is a qualifier that differentiates nothing with one document), or
render type as a quiet persistent icon rather than a bold text label. **Awaiting the owner's
yes → then its own ADR + the projectTreeModel/Navigator fix.**

Looking at the Navigator in a YouTube video project, the owner asked why the tree says
`Documents ▸ Script  Video script` when the project type already implies all of it —
"these things act as differentiators and there is nothing to differentiate them from."
By the studio's own rules the point stands: the format note is a qualifier, and a
qualifier with no siblings differentiates nothing (ADR 0013); it exists for the
multi-document case (ADR 0037/0038 — Shorts, Newsletter/Thread/Article), and nobody ever
decided whether it should hide until that case arrives. The "Documents" GROUP is the same
question one step up, with a wrinkle: it is a container beside Brief/Materials/Packaging,
and the Script row under it is a real destination (the way back to the manuscript). ADR
0049's root-row removal used exactly this test — a row is earned by being a destination
or by telling siblings apart — but only for the project-name row; the level below was
never examined. **Owner's instruction: do not improvise a fix — decide from established
practice.** **To close it:** a small research pass (Scrivener always shows its Draft
group; Obsidian/Ulysses/Resolve treatments of single-child groups and format badges),
then the owner's decision, then an ADR.

### A4. Two Material fields wait on the owner: Direct quotation, and Rights — RECOMMENDATION on the table

**► RECOMMENDATION 2026-08-21 (Claude — pending the owner's final call): CUT BOTH.** The
reasoning the owner and Claude worked through together: a quote card cites the MATERIAL,
which is only a copy pasted from outside — never the source of truth — and the studio cannot
verify a quote (that is Deewan / out of scope), so both fields promise a rigor the studio
does not back. Cutting **Direct quotation** means the ADR 0052 quote-card "pull" goes (the
writer pastes the quote onto the card, which already works); cutting **Rights** means Phase
5's rights tracker (ROOM-019) is re-scoped from scratch when it is built, rather than
inheriting a dangling field. **A4 gates Phase 5.** The owner has NOT finalised — the three
options remain: cut both (rec), keep both, or keep DQ + cut Rights. If cut, re-point/remove
the pull — its own ADR.

Raised by the owner's 2026-08-21 test pass ("this Direct quotation needs to go and the
fourth input needs to go as well") and checked by the materials audit
(`research/research-materials-and-reference-readers.md`):

- **Direct quotation** is the SOLE data source of ADR 0052's quote-card "pull the
  source's exact words" button (`documentDeliverables.ts` — `screenNoteSourcePull`),
  shipped the day before the report. Removing the field silently breaks that pull.
  The honest choice is the owner's: keep both, or cut both (the pull falls back to
  its `no-quotation` message forever), or re-point the pull at something else — each
  is its own small ADR.
- **Rights** matches a real Zotero field name but has ZERO live consumers in the
  studio (its own footnote already says "read by nothing"). Cutting it is cheap and
  clean; keeping it needs a consumer someday. Owner's call.

The rest of the owner's materials report shipped 2026-08-21 (ADR 0040 addendum).

### A5. Two per-short labels collide with unrelated features — DECIDED, pending build

**► DECIDED 2026-08-21 (owner, "go with all five"): rename both, label-only.** Per-short
**"Caption" → "Description"** (it IS the promoted short's description — YouTube Shorts' own
word for the post text — and it no longer collides with the Captions subtitle deliverable),
and **"Hook" → "Opening line"** (a line of the short's script; no longer collides with the
Video-script Hook section role). D8 evidence: YouTube Shorts names the post text
"description". **Not yet built — a Tier-1 execution item.** Scope: rename the on-screen
labels (`DeliverablesView.tsx` SHORT_*_FIELDS) + the Shorts Help glossary/prose
(`helpContent.ts`) + `tutorialProject.ts` + the pack notes (`deliverableSpecs.ts` 284/360) +
the coupled tests (`DeliverablesView.test.tsx`, `helpContent.test.ts:245`). The CSV
`shortColumns` headers STAY "Hook"/"Caption" (handed-off bytes = Batch B, ADR 0059 — named
divergence); NO vocabulary-table row is needed ("Hook"/"Captions" are pervasive legitimate
words and the rename removes the one competing use). Lands as an **ADR 0059 addendum**, then
moves to §C. Do NOT re-ask the rename.

Raised by ADR 0059 (the shorts regrouping) and the corpus pass behind it
(`research/creator-content-types-and-project-axes.md`, "Per-short metadata"). The
Shorts export view has two field labels that share a writer-facing word with something
unrelated, and the vocabulary table (ADR 0039) polices neither:

- **Per-short "Caption" vs the "Captions" deliverable.** One is a hand-typed
  social-post line (hashtags and all — the code writes it into the promoted document's
  `description`); the other is a derived, untimed subtitle draft of the whole script.
  They sit in the same Deliverables area under near-identical English names. This is
  very likely the literal source of the owner's "why caption AND captions" confusion.
- **Per-short "Hook" vs the Video-script's "Hook" section role.** One is a short's own
  opening line; the other is the whole video's opening beat (`formats.ts`). The
  promotion code already had to dodge this once — it relabels a promoted hook "Cold
  open" so "Hook" does not appear twice on one screen — proof the collision is real.

ADR 0059 fixed the STRUCTURE (the 3+1 grouping) and deliberately left the LABELS alone:
a rename is label-only (ids, fields, classes never move) and needs broader-than-one-user
evidence (D8), so it is the owner's decision and its own ADR. **To close it:** the owner
decides whether either word is renamed; whatever is chosen must clear
`apps/studio/src/app/vocabulary.test.ts` first (the collision would need a reserved-word
row, or the rename removes it). Until then the two words are documented here rather than
found again by accident.

### A3. The dock-clearing mode's name — DECIDED

**► DECIDED 2026-08-21 (owner, "go with all five"): the name is "Minimal"** (Ulysses' own
shipped name for exactly this job; "Focus" is already the paragraph dimmer). The mode itself
is UNBUILT (C-048), so this is a recorded NAME decision only — when the mode is built it must
add its "Minimal" row to `apps/studio/src/app/vocabulary.test.ts`. No build now; do NOT
re-ask the name.

The survey of what real tools call this now lives in the corpus at
`research/focus-and-distraction-free-modes.md` (moved and re-verified from FIX-PHASES'
F6 section on 2026-08-20, with two corrections: Ulysses' current controls are named
**Hide Toolbar** and **Highlight**, and Scrivener ships *both* kinds — a Focus dimmer
nested inside Composition Mode — though still as two separately named controls). It
holds **five** candidates now, the fifth being **Minimal** — Ulysses' own shipped name
for exactly this job. The owner deferred the choice.

**Whatever is chosen must clear `apps/studio/src/app/vocabulary.test.ts` first** — ADR
0039's rule is one word, one meaning, and that table has already caught a collision
nobody knew about. A rename is label-only: ids, fields and classes never move, and per
D8 a rename needs broader-than-one-user evidence.

### A6. Owner-decisions surfaced by the F7–F11 reconciliation (2026-08-21)

The phased-plan Phase 2 reconciliation of the F7–F11 fix cuts against HEAD found seven items
that are **owner-decisions, not defects** — a shipped behaviour a later ADR chose, or a call the
old fix plan itself parked for the owner. They are raised here so a decision session can settle
them; the full evidence is the [Reconciliation section of
`FIX-PHASES.md`](../reference/production-run-2026-08-18-review/FIX-PHASES.md#reconciliation-of-f7f11-against-head--2026-08-21-phased-plan-phase-2).

**► CLAUDE'S RECOMMENDATIONS 2026-08-21 (pending the owner's accept/adjust — the owner has
seen a writer's-eye tl;dr of each, has not finalised):** C-072 **add** the neutral
"Chapter"/"Section" role (feeds Phase 9 seed-structure); C-059 **keep** tick-dirtiness; C-080
**keep** the held-back default; C-083 add a **runtime line only** to the package index (skip
roles/keywords/promise); C-084 **keep** Shorts geometry excluded; C-086 **keep** verbatim;
C-069/C-088 **keep** the derived-doc naming. Each is recorded into its owning ADR/phase (8/9)
once accepted.

- **C-059 — do craft beat-ticks mark the document "Unsaved"?** Toggling a 15-beat tick runs an
  `applyEdit`, so it dirties the document. That is coherent (a beat mark IS document state) and
  predates the finding, but F7 named it a fork: keep it, park the record outside the dirty flag,
  or drop the ticks. Owner's call; no silent change.
- **C-072 — a neutral "Chapter"/"Section" role.** The Video-script structure is hook/context/
  payoff/sponsor/cta only, so a long script's middle sections sit at "No role". A pack-data
  addition, and it overlaps the **Phase 9 seed-structure** work — decide there or before it.
- **C-080 — Hand-off default for brief/research/rights:** included by default, or held back by
  default (the current posture, with a per-item "tick it to send it" report)?
- **C-083.1–.4 — metadata inside the recipient package:** should the package state the runtime,
  the roles, the keywords, and ADR 0038's verbatim promise, or stay silent on them?
- **C-084 — Shorts geometry:** in/out points and aspect/safe-area are currently a deliberate
  pre-production exclusion (the studio ends at Hand off). Confirm that stands, or scope it in.
- **C-086 — digit-to-words in derived documents:** normalising numerals would rewrite the writer's
  own words, against ADR 0038's no-rewrite promise. Keep verbatim (current), or normalise?
- **C-069 — derived-doc "Script —" titles and the "project-" empty-slug filename** are by-design
  ADR 0037/0038 output the original QA disliked. Reopen only if the owner wants the shared "Script
  —" prefix or the empty-slug fallback changed. (**C-088** carries a minor sub-decision: the
  verbatim-copy statement ships as a transient toast — add a *persistent* on-page line, or not?)

**To close each:** the owner rules; the label-only / pack-data ones can then land in their owning
phase (Phase 8 for the package items, Phase 9 for the Chapter role) with an ADR.

---

## B. Deliberately left open, with the reason

These are **not** forgotten and **not** backlog. Each was refused by a named phase for a
stated reason, and each names what closing it would take.

### B1. `openDocument` has no pending affordance (C-029) — ADR 0047 §7

The wiring is correct and code-confirmed; the path is genuinely async over IndexedDB and
shows nothing while it works. **Whether a writer can perceive that cannot be measured in
this project's browser pane**, which has no animation clock (working constraint 7). F4's
own environment finding says in terms that a pending-state feature must not be built on an
unmeasured lag, and F4 did not build one.

**To close it:** size the delay on a real browser with a running clock, on a project big
enough to matter. If it is imperceptible, close the row as not-a-defect. If it is not,
a pending affordance is then a real, measured requirement.

### B2. A passage link cannot point at a Direct quotation (C-073) — ADR 0047 §7

`MaterialRangeAnchor` carries offsets into `material.body` and **has no field naming which
of a material's strings it means**. So the Direct quotation field is structurally
incapable of arming "Link selection", and wiring an `onSelect` there would produce a link
pointing into the body at the quotation's offsets — silently wrong. F4 made the control
honest instead: the greyed command names which text to select, and the field says so
beside itself.

**To close it:** a data-model change (a field on the anchor saying which string it means,
and migration for existing links), which needs its own ADR.

### B3. "Lock draft" commits on Enter — unverified in this environment — ADR 0047 §7

"Lock draft" is a real `<form>` with a real `type="submit"` button, which is HTML's own
implicit submission. **This project's browser harness cannot perform implicit submission
at all** — established with a positive control: a bare `<form><input></form>` AND a form
with a real submit button both record ZERO `submit` events on a synthetic Enter. jsdom
cannot either. The structural conditions the spec attaches implicit submission to are
pinned by tests instead.

**To close it:** press Enter in that field on a real keyboard, once. This is the single
smallest open item in the studio and it wants a human.

### B4. No download can honestly say "Saved" — ADR 0047 §3

A page cannot know what a browser did with a file: `<a download>` fires no completion
event and exposes no error. The studio says what is true instead.

**To close it:** the File System Access API (`showSaveFilePicker`) gives a real completion
signal and would allow a truthful "Saved" — but it changes how every download in the
studio behaves (a save dialog instead of the download shelf), so it is a product decision
needing its own ADR.

### B5. The two floating-menu positioners are still separate — ADR 0047

`MenuBar`'s own `useFloatStyle` and `shared/floatingMenu.ts`'s `useFloatingMenuStyle` are
two implementations of "measure and place a floating menu". They align differently
(below/beside versus below/end-aligned), and unifying them risks the carefully-measured
work in the ADR 0044 addendum.

**To close it:** a refactor an ADR should call for, not a fix pass taking it on. Note that
the *hazard* they share — the hidden-until-measured frame — IS already unified and guarded
by `patterns.test.ts`.

### B6. Accessibility guarding stops short in three named places — ADR 0046

- **No runtime accessibility testing** (`axe-core` / `jest-axe`). `jsx-a11y` reads source
  and cannot see a computed contrast, a focus order, or a live region firing.
- **No CSS accessibility linting.**
- **No `patterns.test.ts` rows** for `role="tree"`, `role="menu"`, `role="dialog"` or the
  live regions, because the census found several independent implementations of each and
  deciding which is canonical is a design decision rather than a guard one.

### B7. Two `patterns.test.ts` exceptions are live — ADR 0046

Preferences' vertical tab rail (needs an orientation prop on `TabStrip` before it can
reuse it) and CraftTab's hand-written panel div (already half-reusing `TabStrip`). Both
are checked to STILL carry the pattern, so neither excuse can outlive the code it
excuses.

### B7c. The session-recovery banner overlays the formatting toolbar — pre-existing banner, new occupant beneath it

`.ed-banner` (z-index 20) draws over the top of the manuscript pane; since F5 the first
thing under it is the formatting toolbar, fully covered while the banner shows. The banner
is dismissible, so nothing is unreachable for long, but a notice that hides a control
surface it is not about needs its own small design decision (push-down versus overlay).
Not decided in passing during F5.

### B7d. The File menu is taller than a 720px viewport, and cannot scroll — pre-existing, found by ADR 0049's walkthrough

At 1280×720 the File dropdown measures 773px: clamped to the top it covers the menu bar
including its own trigger, `Preferences… ⌘,` renders entirely below the fold and
`Close ⌘W` is clipped — and the drop has no `max-block-size` and no scroll, so nothing
below the fold is reachable by mouse at that height. Pre-existing (19 rows at the prior
HEAD, 18 now — ADR 0049 made it slightly better, not worse). Every OS menu scrolls when
it exceeds the screen; this one needs that behaviour, which is a `MenuBar`/portal change
with its own keyboard implications (scroll-into-view for the roving focus), so it is not
patched in passing. **To close it:** give the portalled drop a viewport-bounded
`max-block-size` and overflow scrolling with focused-row reveal, in its own pass.
**Re-measured by F6's acceptance walkthrough (2026-08-20), and F6 made it slightly
worse, honestly recorded:** the File menu is now **791px** (+18px from step 7's two new
separators; `Close` and `Preferences…` both entirely below a 720px fold), and the View
menu is **785px** — F6's own `view.back` row plus its separator (47px) is what pushed
"Save current layout" off-screen at 720p. Keyboard consequence measured: `End` focuses a
row no pointer can reach and no scroll exists. The urgency of this row went up.

### B7e. The `▸` path separator has no published backing — found by F6 step 8's research

`research/pointing-at-a-fact-that-lives-elsewhere.md`: three vendors specify **`>` spaced
and unbolded** as the separator for a written UI path; `▸` and `»` have zero published
support, and Google ships an accessible form (`<span aria-label="and then">`) the studio
has nowhere. The studio already uses `▸` in Preferences, Help, greyed reasons and the
palette's computed paths — so this is a **studio-wide sourced debt**, not one label's.
**To close it:** one label-only pass over every path string plus the accessible-form
decision, in its own unit; not patched per-surface.

_(B7f — the three reveal copies — closed 2026-08-21 by ADR 0054: the fourth caller
arrived exactly as the row predicted, and `revealInProperties` now carries all four.
See §C.)_

### B7g. Should the runtime target get a third pointer? — F6 step 8, deliberately not decided

The status bar still reads `Target 8 min · …` (its slot measured 303px in F5 — "Runtime
target" costs 8 more characters), and Preferences' Speaking-pace note names the runtime
target without saying where it lives. Both are candidate pointer sites; a third pointer
is a product decision, not a tidy-up, so step 8 shipped two and stopped.

### B7h. Two small "which surface is showing" disagreements — found by F6's acceptance walkthrough, deliberately not fixed in F6

Both are stated in ADR 0050's Consequences as known limits. **(1)** A deliverable's own
page exposes the landmark name of its PARENT ("Deliverables") while its heading says
"On-screen text" — `projectViewTitle()` has one entry per `ProjectViewId` and the child
page is not a `ProjectViewId`; the back control already tells the two levels apart, the
landmark does not. **To close it:** append the child's own name at the landmark seam.
**(2)** With the Hand off surface up, the Navigator still shows the PREVIOUS row (e.g.
Packaging) as selected, because Hand off has no tree row to take the selection — two
homes for "where am I" that can now disagree routinely, since step 4's button made Hand
off a standing route (ADR 0013 tension). **To close it:** clear the tree selection when
the shown surface has no row, or give Hand off a row — a small design decision, not a
patch.

### B7i. "Open" on a zero-document project is a silent no-op — ADR 0049's family, found by F6's walkthrough

In the Library, `Open` on a blank project with no documents does nothing and says
nothing (positive control: the identical click on a one-document project opened it).
Exactly the control-does-nothing family F4/F6 exist to close, but it lives in ADR
0049's front-door code, not F6's scope. **To close it:** open the project to its empty
state (or grey the button with the reason), decided against the front-door research.

### B11. The packet ships a headed, row-less shot-list CSV for an unmarked script — ADR 0058

The publish recipe's "shot list ships whenever the script has sections" gate survives
ADR 0058, but its recorded reason (one row per section, so always a real list) died
with the per-row grain — an unmarked script now hands off an empty-but-headed CSV, the
exact "empty file ambiguity" the surrounding comment warns about. The comment was
corrected to the truth; the behavior was left as shipped. **To close it:** decide in
Batch B's packet-revision pass whether the packet omits the file when no rows exist —
a packet decision with a builder-revision bump, not a patch.

### B8. Whether an Arabic UI localizes the B/I/U letterforms — ADR 0048

Microsoft localizes the three letterform icons per UI language (German F/K/U, French
G/I/S, Spanish N/K/S); Google ships one glyph set worldwide. **What an Arabic-locale
editor shows on those buttons could not be verified from any authoritative source** —
Arabic help pages name the commands (غامق / مائل / تسطير) but never show the glyph
(`research/icon-systems.md`). The studio's UI is English today, so F5 ships B/I/U and
nothing is wrong yet.

**To close it:** check a real Arabic build of Word or Docs before the studio ever ships
an Arabic UI locale, and record the answer in the corpus entry.

### B10. The Hand off packet has no per-language caption files yet — ADR 0053

Captions per language (de-personalization #6) ship on the Captions deliverable, with a
language switcher and a per-language download. The **Hand off packet** does not carry them:
its recipe is a static registry of serializers keyed by artifact id, so a folder of N
per-language caption files needs dynamic per-translation file generation — a
`PUBLISH_BUILDER_REVISION` change, exactly the packet-revision shape #3's deferred
shorts-CSV column has. The old `05-transcripts/` folder was removed, not replaced, so a
translation reaches a recipient today only through the in-app per-language caption download.

**To close it:** a packet-revision pass that adds a per-language caption folder to the
recipe (dynamic files), bumps the builder revision, and updates the packet tests — its own
small piece of work, named here so it is not lost by omission (ADR 0008).

---

## C. Answered — kept briefly so a closed question is not reopened

- **B9 — the anchored shot list's two deferred halves** — both closed 2026-08-21. The
  canvas voice by ADR 0054 (the dashed `--w-chart-3` rung, the View ▸ Marks row,
  detached-draws-nothing, the click-through). Per-passage delivery by ADR 0058 (the
  trade's per-row grain restored to `ShotRow` with a read-time fold, the gutter marker
  moved to each passage's own line, the empty groups dead, `FR-U264`'s text true
  again). What ADR 0058 left open is B11 above.
- **B7f — three copies of "reveal a Properties row"** — closed 2026-08-21 (ADR 0054):
  the fourth caller arrived (the comment/source-link click reveals), which was the row's
  own stated trigger, and one `revealInProperties` now carries all four with the three
  originals' behavior preserved.

- **C-019 and C-020 needed a home.** The owner gave them one in F4 on 2026-08-20; both
  closed as not-a-defect (ADR 0047 §6).
- **Should F4 be built as re-scoped, or re-cut?** Built as re-scoped, on the owner's word,
  2026-08-20.
- **The project type's label — "YouTube" or "YouTube video"?** Settled by the studio's own
  law, not by taste (2026-08-20): bare "YouTube" already means the Packaging DESTINATION,
  ADR 0039 refuses a second meaning, no surveyed tool ships a bare-platform project type,
  and Google's rule wants the adjective. Shipped as **"YouTube video"** (ADR 0049 §4), with
  the `youtube` vocabulary row enforcing the split. If the owner still wants the bare word,
  the collision has to be resolved first — that is the table doing its job.
- **B7b — the Materials pane below the fold at a narrow stage** — closed by F6 (ADR 0050,
  2026-08-20) by the first of its own two named options: the narrow stage now **stacks as a
  column** (pane capped at 60% of the stage, `flex-wrap` retired), so the pane can no longer
  land below the viewport. The bug was wider than the row said — every project at a narrow
  stage, not just the 1280px two-docks case.
- **A2f — `File ▸ Duplicate` breached the one-Script rule** — closed 2026-08-20 by
  enforcing the rule ADR 0029 already made at the surface N3 missed. Duplicate now greys
  when the open document's Format is at its project's limit, reading the same
  `formatsAtLimit` seam Add-document and Move-to read (against a new `formatId` companion
  on the command context) and showing the Add row's own sentence; every route to it — menu,
  ⌘D, palette, tree right-click — runs the guarded registry command. Recorded in the
  **ADR 0029 addendum**; proved by `oneScript.test.ts`. The stray documents on disk are
  the owner's to delete. No new decision was needed.
- **A2b — should strikethrough become a sixth formatting mark?** — answered **yes** and
  shipped 2026-08-20 (ADR 0035 addendum), the third build of the de-personalization pass.
  The original ADR 0035 excluded it on the studio's own reading ("struck = cut"); the pass's
  design-for-the-standard rule surfaced that a Cut REMOVES words while a strikethrough mark
  removes nothing (the struck words stay counted, clocked and spoken), so the two are
  different operations — and every surveyed editor, including the genre peer Final Draft,
  ships strikethrough as an ordinary mark. It is a value-less span like B/I/U, rendered as
  the semantic `<s>`. What is NOT yet decided is only its keyboard shortcut — see §A2b,
  reframed to that remaining question.
- **The Phase 5 questions** — the action is named **Hand off**; no-break spaces in pasted
  writing are deferred without their own ADR; one project = one video's job with exactly
  one Script (D1, ADR 0029). All three settled; see `NOW.md`.
