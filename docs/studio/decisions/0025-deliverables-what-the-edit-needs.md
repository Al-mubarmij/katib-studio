# ADR 0025 — Deliverables: what the edit needs, derived from the script

- **Status:** Accepted
- **Date:** 2026-08-16
- **Phase:** Phase 3 of the long-video build-plan ledger (`reference/long-video-project-buildplan-WORKING-2026-08-16.md`, §4b, §5.6)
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
