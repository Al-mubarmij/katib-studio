# ADR 0025 — Deliverables: what the edit needs, derived from the script

- **Status:** Accepted. Two later decisions changed parts of it, and both are live. **ADR 0052** (2026-08-21) revises the quote-card family here: what a card prints is its own field, no longer defaulted from the script, and the static frame gains a picture slot. **ADR 0058** (2026-08-21) revises the 2026-08-20 addendum below: delivery moves from the section onto the shot row. Everything else in this file stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- **Date:** 2026-08-16
- **Phase:** Phase 3 of the long-video build-plan ledger (`docs/_archive/2026-09-11/long-video-project-buildplan-WORKING-2026-08-16.md`, archived 2026-09-11, §4b, §5.6)
- **Builds on:** ADR 0023 (the project environment and its tree), ADR 0019 (durable range comments), ADR 0020 (exact Material-passage links), ADR 0024 (Packaging — the record-ownership decision this one reapplies)
- **Supersedes:** nothing. ADR 0011's explicit save, ADR 0012/0016's lifecycle, ADR 0013's containers and ADR 0021's packet engine are all untouched.

## The decision

The Deliverables node is built. It holds seven outputs, each its own child node in the
project tree: **Shot list · On-screen text · Quote cards · Captions · Pronunciation ·
Shorts export · Editor handoff.**

One rule decides the shape of all of them: **the studio makes WORDS, DATA and SPECS —
never a visual design.** A lower third here is two lines of text. A quote card is a
quote, a speaker and a source. There is no image, no font, no colour, no size and no
safe-area geometry anywhere in this feature. The preview frames are plainly-labelled
drawings that never become a file, exactly as the packaging previews are (ADR 0024).

And a second: **derived, not duplicated.** The shot list's rows *are* the script's
sections. The caption draft *is* the script's prose, re-chunked. The shorts list *is*
the sections already marked. Nothing here is a second copy the writer keeps in step.

## Where the record lives, and why that is not a new decision

`StudioDocument.deliverables`, optional and residue-free, read through
`deliverablesOf`. This is ADR 0024's decision applied again rather than re-taken: every
one of these records hangs off the script's own sections and ranges, so anywhere else
would mean a second persistence model and a second undo route for records that cannot
outlive the writing they point into. Document ownership buys one undo route, the dirty
mark, crash backup, explicit Save, History, Cuts, Duplicate/Trash/Move and `.ktb` in one
line. ADR 0011 is untouched — there is still no autosave.

The module is `core/documentDeliverables.ts`. It is deliberately **not**
`core/deliverables.ts`, which is the recipient-neutral Production Packet **engine**
(ADR 0021) and owns no document field. `ProjectType.deliverablesProfileId` (this) is
likewise not `ProjectType.deliverableSetIds` (ADR 0021). They will meet when File ▸
Publish is built; until then neither stands in for the other.

## One anchored family, two kinds

On-screen text and quote cards share ONE storage array (`screenNotes`), one anchor
lifecycle and one re-anchoring path — the durable-range substrate comments and exact
links already use. They are the same thing seen twice: words that go on screen,
belonging to an exact line of the script. Their fields, labels, views and preview frames
differ; their plumbing does not. Duplicating the anchor lifecycle per kind would have
been the same delicate code twice and twice the ways to get detachment wrong.

The QUOTE is never a field. It is `anchor.quote`, so a quote card cannot drift from what
the script says: rewriting the line either moves the note with it or shows it as
detached, by the identical rules a comment follows (ADR 0019).

A quote card's SOURCE is derived from the exact Material-passage link the script already
records for that passage (ADR 0020), with the writer's own line as an override — the
same posture as a chapter label. It is attribution, never fact checking, and the UI says
which of the two it is showing.

## What is a rule, what is a norm, what is a convention

The pack (`packs/deliverableSpecs.ts`) keeps three separate types, so the UI cannot
present one as another (ADR 0004):

- **Rule** — enforced by somebody. There are none here: no destination rejects a shot
  list, and these captions are untimed. The type exists so a future one cannot be
  smuggled in as a convention.
- **Norm** — a published editorial standard from a named body. Netflix's 42 characters
  a line (English *and* Arabic), two lines a caption, 20 characters a second; the BBC's
  160–180 words a minute and its broadcast figure of 37 characters (Teletext has 40
  bytes a line and some are control codes).
- **Convention** — what the trade does with nobody publishing it. ~30–40 characters on a
  lower-third line and 3–6 seconds on screen are both labelled as such. The only
  published number found for a lower third is CBC/Radio-Canada's, and that is their
  *advertising* spec, so it is quoted as a working default and not as an authority.

## Captions carry no timecodes, and say so

WebVTT and SRT are structurally timecodes with text hanging off them, and a timecode is
a measurement of recorded audio. There is no audio. The studio could multiply words by a
speaking rate and emit a plausible `00:01:23,400 --> 00:01:27,900`; it would be a
fabrication wearing the costume of a measurement, which is the exact thing ADR 0004
exists to prevent. So the node produces the text, split the way captions are split, and
its header reads **"Untimed draft"** before it says anything else. (`export.captions-srt`
was already deliberately absent from the export presets; that stands.)

This is not a dead end. It is a documented hand-off: YouTube's transcript upload takes
plain untimed text and syncs it to the video itself, and treats a **blank line as the
start of a new caption** — which is exactly how the file is written, so the splitting
survives into the timed result.

**What the chunker implements**, all language-independent and unambiguous: one caption
per sentence where a sentence fits (BBC §3.2, §3.9 — "random segmentation must certainly
be avoided"); never break inside a word (BBC §3.4); keep it on one line unless it exceeds
the limit (Netflix); break at a comma or dash when one is in range (the BBC's "ideal
line-break"); never strand a single word on line two (Netflix), preferring the longer
line at the bottom.

**What it deliberately does NOT implement:** the part-of-speech rules — do not split an
article from its noun, a preposition from its phrase, a conjunction from what follows.
They are real and published (BBC, Netflix and DCMP all agree), and applying them needs a
closed function-word list per language. Half the writing here is Arabic and no published
source gives that list for Arabic; inventing one would be inventing linguistics. So the
draft breaks where it can be certain and carries the BBC's own warning that
"implementers should avoid automatic line breaking" — it is a starting draft, to be read
over. Counting is in grapheme clusters: no caption standard says how to count an Arabic
character, so this is our choice and it is the studio's existing one.

## The shot list is an AV script, not a camera plan

One row per SECTION. That is not the classic shot list (one row per camera setup, with
shot size, angle, movement, lens and take) — it is the two-column **AV script** and the
documentary **paper edit**, the forms that really are one row per script beat: what they
hear on one side, what they see on the other. Celtx, Boords and StudioBinder all publish
that form for explainers and documentaries, and it is the only one a writing studio can
honestly fill in, because it knows the script and knows nothing about the camera.

The columns are the trade's words, with one trap avoided: **"Shot type" already means
CAMERA ANGLE** in StudioBinder's own template, so the column saying where the picture
comes from is **"Footage type"**. `Visual` is Boords' word; `Source` comes from
archival/stock and paper-edit practice; `Notes` is universal; `#`/`Section` are the row
identifier every published template carries.

## The CSV is written to actually open

`core/csv.ts`, and three separate things had to be right, each a documented failure mode:

1. **RFC 4180** — every field quoted, embedded quotes doubled, CRLF records. Quoting
   unconditionally rather than when-necessary removes a whole class of "it worked until
   a title had a comma in it".
2. **Formula injection** — a cell starting `=`, `+`, `-`, `@`, tab or CR is read as a
   formula. OWASP names exactly those and says the technique that survives Excel saving
   and re-opening is a TAB prefix inside the quoted field. That is what this does, and
   the writer-facing text says the tab stays in the data.
3. **A UTF-8 BOM** — Excel cannot know a CSV is UTF-8 and falls back to the system code
   page, which turns every Arabic character into symbols. Leading with U+FEFF is the
   documented fix and is why these files open with Arabic intact.

## Not included, deliberately

- **Timed captions**, and therefore real WebVTT/SRT files — see above. Logged, not built.
- **Music and SFX cues**; the **asset checklist / BOM** — out of this phase's scope,
  logged in the ledger's DEFER row and not begun.
- Any **visual output**: no thumbnail images, no rendered lower-third graphics, no
  safe-area guides, no fonts or colours.
- **Auto-promoting a short candidate into a Short document** remains deferred (ADR 0023).
- Nothing scores, ranks or judges. There is no "is this shot list complete" verdict, no
  readability grade on a caption, and no claim that a quote is accurate.

## The entry point, and why it is where it is

A screen note starts from a manuscript selection — but the Deliverables views HIDE the
manuscript, so they cannot start one. The comment discoverability failure (NOW,
2026-08-15) would have repeated exactly if the only entry were a menu. So the existing
selection bar gained two more actions beside "Add comment" — a bubble menu with several
actions is the convention everywhere it appears — and `edit.addOnScreenText` /
`edit.addQuoteCard` joined the registry for menu and palette parity. All routes run one
command each, and after creating a note the studio opens that deliverable's own view so
the writer lands where its two fields are.

## Acceptance

40 new tests (core: `csv`, `captions`, `documentDeliverables`, `deliverableExports`,
`ktb` round-trip; studio: `DeliverablesView`, `projectTreeModel`, `AppShell`). Totals:
**594 core + 510 Studio tests**, all workspace typechecks, Studio ESLint and Stylelint,
the production build, the Feature Register guard and `git diff --check` all green.

**Fresh browser, English and Arabic.** New Long video project → wrote a script →
Deliverables opened expanded in the tree with all seven children → the shot list drew one
row per section with the trade's column names → filling a row and downloading gave a CSV
whose first bytes are `EF BB BF`, every field quoted, the comma inside "Archive, control
room" safe, `-- clear the rights` tab-guarded, Arabic intact, CRLF-terminated, and the
footage type written as its label rather than its id → selecting a line raised the bar
with all three actions, and "Lower third" created the note and landed in its own view →
the frame drew the two lines live and said it is a drawing → the caption header read
**"Untimed draft"** with no `-->` and no `WEBVTT` anywhere → English and Arabic captions
chunked to ≤42 graphemes with whole words, each line resolving its own direction →
pronunciation added, edited and exported → a marked section appeared under Shorts export
→ the handoff page had **zero** inputs, buttons or selects and printed
`LOWER THIRD: "Anatoly Dyatlov — Deputy chief engineer"` → ⌘S saved, and a reload brought
back every field including the Arabic row and the still-attached anchor → **zero
horizontal overflow on all seven nodes at desktop and at 700px**, with the wide table
scrolling inside its own box.

**Two defects were found and fixed during that walkthrough:**

1. **The selection bar floated over a project view.** The canvas stays MOUNTED when a
   project view shows (ADR 0023) — the point of which is that the caret and undo history
   survive — but the bar renders through a PORTAL onto `document.body`, so hiding the
   manuscript did not hide it, and it hovered over Deliverables pointing at writing
   nobody could see. `ProseCanvas` now takes `manuscriptHidden`; regression test added.
2. **Two tree rows both read "Shorts to cut."** The document already has a "Shorts to
   cut" group of locator rows, and a tree with two identically-named rows cannot be
   navigated. The deliverable took the ledger's own word for it: **"Shorts export."**

A third finding, recorded rather than fixed because it is correct behaviour: a freshly
added blank pronunciation row was being dropped on the next read, so the first keystroke
would have landed on a row that no longer existed — the same trap ADR 0024's fixed option
ids avoid. Blank *term* rows are now kept (the writer pressed "Add"), while blank *shot*
rows are still dropped (every section has one whether anyone wanted it or not). The
difference is who created the row, and it is commented where it is decided.

## Consequences

- `Cut` and `KtbCut` gained a `deliverables` slice, so removing a section takes its shot
  row, short plan and screen notes with it and restoring brings them back — the rule every
  sibling record already follows. Restore refuses all-or-nothing on an identity clash and
  never overwrites a row the writer has since typed into.
- `.ktb` validates screen-note anchors as strictly as comment anchors (the section must
  exist; an `attached` anchor must really match its text), while a section-keyed row whose
  section is gone is KEPT, because an orphan row is inert and dropping it would destroy
  words the writer typed.
- Screen-note identity is claimed with the same tolerance a comment's has: the same note
  may appear live, in every History snapshot and in a Cut, but always as the same note in
  the same document over the same anchor.
- Ordinary content exports are unchanged, and no deliverable serializer joins the Export
  menu — the manuscript exports and the handoff exports stay distinct promises.

## Addendum — the shot list is anchored passages, not sections (2026-08-20)

Item #4 of the owner-directed de-personalization pass (`roadmap.md`, "The
de-personalization pass"). The audit `research/shot-lists-av-scripts-and-paper-edits.md`
checked this ADR's own granularity claim against this ADR's own cited sources and
**refuted it**: none of the three trade forms keys a row to a whole outline section. A
classic camera shot list is one row per SHOT; a two-column AV script is one row per
SYNCHRONISED MOMENT (Celtx's own words: "every row should represent one synchronized
moment"); a documentary paper edit is one row per QUOTE. The load-bearing finding: **who
decides where a row exists is a more important question than how many rows there are.**
This ADR let the STUDIO decide (one row per section, whether anyone wanted it or not); the
writer should decide, by marking the passage a shot covers. The boundary this ADR drew
against inventing camera information (shot size, angle, lens) is correct and untouched.

**The decision.** A shot row is now an ANCHORED record on the same durable-range substrate
comments, exact links and on-screen text already ride — the ordered, zero-to-many
`ScreenNote[]` shape, applied to `ShotRow`. `Deliverables.shots` moves from
`Record<sectionId, ShotRow>` to `ShotRow[]`, and `ShotRow` gains `id`, `anchor:
RangeAnchor` and `createdAt`. The passage is `anchor.quote` — never a field, so it cannot
drift from the script and it detaches visibly when the line is rewritten (ADR 0019), the
same rule a quote card follows. The hand-typed fields (visual · footage type · source ·
notes) stay. Rows read back in **script order** — section by section, then by where the
mark falls within a section — with orphan rows (a section since removed) kept, inert, and
listed last, because dropping them would destroy words the writer typed. There is no more
"a row per section": a section can carry as many marked passages as it has beats, or none.
Everything the substrate already gives a screen note is now a shot row's too — re-anchoring
in `updateSection`'s one funnel, the Cut slice/restore all-or-nothing rule, `.ktb`
validation and identity claiming across live/History/Cut, and remint on Duplicate/import.

**Delivery (`FR-U264`) moved OUT of the row and stays per-SECTION**, in its own
`deliveries?: Record<sectionId, string>` map. How a part is performed ("To camera",
"Voice-over") is a property of the presenter's mode over a whole section, and this studio's
canvas gutter marker is per-section by construction; the reason ADR 0036 §2 gave for
putting delivery on the row — "the row already IS this studio's video column, keyed by
section" — was exactly the per-section grain this addendum removes, so its home follows the
grain, not the row. Both FR-U264 surfaces are preserved: the canvas gutter marker is
UNCHANGED (it now reads `sectionDelivery`), and the shot list still states delivery — once
per section, in each section's group banner. The `deliveries` map inherits the section-keyed
plumbing `shots` vacated (slice/restore/remove/remint), so the change is a clean swap of
which record uses which lifecycle, not a new one.

**No migration machinery, because there is no legacy shot data.** The first cut of this
addendum carried a `foldLegacyShotMap` primitive that folded a pre-addendum per-section
`shots` map into anchored rows, run in both the document loader and the `.ktb` importer.
The owner pointed out the plain truth on the day it shipped: this is a local-first studio
with a single writer who had never filled the old per-section shot list, so there is no
old-shape data anywhere to fold, and building the fold — in two places, with a synthetic
timestamp and deterministic ids — was complexity for a case that cannot occur. It was
**removed** (a follow-up commit the same day). What remains is the ordinary tolerance every
reader here already has: `deliverablesOf` reads a `shots` value that is not an array as no
shots rather than throwing (the "reads as far as it can" contract), so a stray old-shape
field can never crash a document; and the `.ktb` importer rejects a non-array `shots` as a
malformed field, the same strictness it applies to every other record shape. If a real
pre-addendum archive is ever discovered, a fold is a small, testable thing to add back —
but it is not carried on spec.

**The view is the standard grouped-by-scene shot list.** One group per SECTION in script
order — each group states the section (a locator into the manuscript) and its one Delivery
control, then its marked beats as rows (Passage · Visual · Footage type · Source · Notes ·
Remove). Delivery is per-section and therefore always settable, not only where a passage is
marked. A section with no marks shows its banner and "No shots marked in this section yet".
When the production declares no delivery vocabulary, only sections that actually carry a
mark appear. **The entry point is the selection bar** — "Shot list" joins "Add comment",
"On-screen text" and "Quote card" beside it, because the selection bar is the primary
discoverable route (the comment-discoverability lesson) — plus `Insert ▸ Add to shot list`
and right-click, all one registry command (`edit.addShotRow`). Marking a passage leaves the
writer in the script with a sticky "Open it" notice (F6, C-046). A detached shot row
surfaces in Findings under a "Shot list" chip and posts the shared aggregate detach notice,
exactly as a detached screen note does.

**Named as NOT built, so it cannot be lost by omission (ADR 0008).** A canvas marks-ladder
voice for shot passages — a shot anchor has no in-canvas decoration yet, unlike a comment,
a source link or a screen note; the passage is still visible and jumpable from the shot
list, and its detachment still surfaces (Findings, the notice, the row's own marker), so
this is a visual enhancement, deliberately deferred. And per-PASSAGE delivery — delivery
stays per-section, which is a real production pattern (a section is often one delivery mode
over many visual beats) and preserves the shipped canvas marker; a finer grain is a
separate later decision. The shot-list CSV keeps its Passage column; a detached passage is
noted in the readable HTML page but the flat CSV stays clean.

**Acceptance.** Core `documentDeliverables`, `document`, `deliverableExports` and `ktb`
tests rewritten for the anchored model, plus new tests for the ordering, the per-section
delivery split, the legacy fold (loader and `.ktb`), and orphan handling; studio
`DeliverablesView`, `SelectionCommentBar`, `contextMenus`, `accessibleNames` and the
FR-U264 integration tests updated. Gate green: **880 core + 1,322 Studio** tests, typecheck,
ESLint + Stylelint, build, Feature Register (no row moved — re-shaping a shipped feature is
not a recovered capability), `studio:a11y`, `git diff --check`. Fresh-browser verified: the
shot list drew every section as a group with its per-section Delivery and the Passage-led
columns; selecting "reactor" in the script raised the selection bar with the "Shot list"
action; taking it created a row anchored to "reactor", left the writer in the script with
the "Open it" notice, and revealed the row with its Visual field focused; zero console
errors.

## Addendum (2026-08-28) — the "it's a drawing" caption is CUT, studio-wide (register row 45, direction 16)

**Owner report (register row 45):** "Premiere time: not set · set on the Packaging page /
A drawing, not the real thing — and never a file. find those fucking labels and remove
them and don't write to me any of this disclaimer or explanatory shit anywhere on the
studio."

**This overrules the decision text's own "plainly-labelled" half** ("The preview frames
are plainly-labelled drawings that never become a file, exactly as the packaging previews
are (ADR 0024).") The owner's live decision outranks the written record (CLAUDE.md, "the
owner's live decisions outrank the written record"), so the record moves here, not the
app back to the old text. Every on-page instance is cut:
`LowerThirdFrame`/`QuoteCardFrame`'s own `<figcaption>` in `ScreenNotesView.tsx` (two
sites — the standing-prose census could never see them; a `<figcaption>`, not a `<p>` or
`<span>`, was never in its scan), the Preview lens's own compact overlay captions
(`pv-camera__note`, `pv-overlay__note` in `PreviewLens.tsx` — a real, styled note class
under a different name than the census scans for), and the Shorts/Teaser preview asides in
`DeliverablesView.tsx` (`dl-preview__note` — guarded by `{current && …}` /
`{profile.teaserFrame && …}`, so the census never required a row for either; both cut for
the identical reason and text, though only the Shorts instance was named in the grounding
spec's own list — the Teaser instance is the SAME sentence in the SAME role, found and cut
alongside it rather than left as an inconsistent survivor). Full sweep and reasoning:
`docs/studio/reference/second-batch-grounding-2026-08-27.md` §P4;
`docs/studio/reference/owner-feedback-2026-08-27.md` row 45.

**What the decision still means, unreversed:** "the studio makes WORDS, DATA and SPECS —
never a visual design," "the preview frames are… drawings that never become a file," and
"derived, not duplicated" all stand exactly as written — the RULE is unchanged and still
enforced in code (no image asset anywhere in a frame; exports never read a frame). Only
the PRINTED sentence announcing the rule on the page is cut; each frame's own crude,
obviously-mocked look (a dashed placeholder box, grey chrome bars, no photograph) is
judged sufficient to say what it is, the same way a wireframe or a template thumbnail
needs no caption to be read as one. The Preview lens's own overlay fact keeps a quieter
home: `helpContent.ts`'s `preview` Help page already carries the equivalent "It is a
drawing, never footage" fact. The two `ScreenNotesView.tsx` figcaptions are a plain CUT
with no Help redirect — that view (`deliverable.on-screen-text` / `deliverable.quote-
cards`) has never carried a `Head`/`HelpLink` at all, and the grounding spec names both as
CUT rather than MOVE; the frame's own crude look is judged to carry the fact alone.
