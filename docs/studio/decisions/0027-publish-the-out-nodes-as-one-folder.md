# ADR 0027 — File ▸ Hand off: the project's OUT nodes as one folder to hand over

- **Status:** Accepted. Amended by ADR 0259 point 9 (2026-12-29): the first page is `start.html`, `pages.html` stands beside it, and a Campaign's folder has no numbered folders. `00-START-HERE.html` below is that page's old name.
- **Date:** 2026-08-16
- **Phase:** Phase 5 of the long-video build-plan ledger (`docs/_archive/2026-09-11/long-video-project-buildplan-WORKING-2026-08-16.md`, archived 2026-09-11, §1.7, §4f, §7)
- **Builds on:** ADR 0021 (the recipient-neutral Production Packet foundation — this is its first real recipient), ADR 0023 (the project environment and its tree), ADR 0024 (Packaging), ADR 0025 (Deliverables and its CSV rules), ADR 0026 (the Brief and a source's rights), ADR 0002 (packs are data)
- **Supersedes:** nothing. ADR 0011's explicit save, ADR 0012/0016's lifecycle and `.ktb`, ADR 0013's containers and ADR 0021's engine are all untouched.

## The decision

**File ▸ Hand off writes one ZIP holding the project's finished material, in a readable
folder, with the writer's own working material held back.**

```
Long video.zip
└─ long-video/
   ├─ start.html              whom it is for, what changed since they last had it, and what each file is; the SHA-256s are at its foot
   ├─ pages.html              every page to read, two languages beside each other
   ├─ 01-script/              teleprompter.txt · master.md · script-with-sources.md
   ├─ 02-packaging/           title-options · thumbnail-text · description · chapters · tags · pinned-comment
   ├─ 03-deliverables/        editor-handoff.html · shot-list · on-screen-text · quote-cards · captions · pronunciation · shorts
   └─ 04-working-notes/       brief · research · comments — ONLY if the writer ticked them
```

**OUT by default:** the script, the packaging text, the deliverables.
**INTERNAL by default:** the brief, the research, the comments — present in the list,
named, and unticked.
**Never included at all:** cuts and versions, and the view says so in words.

Every one of those is declared by pack DATA (`publishRecipes.ts`), not by code.

## The four promises, and why this one needed a fourth name

The studio can now write four different things, and the standing rule is that none of
them stands in for another:

| | what it is | for whom |
|---|---|---|
| **Save a Project Copy (`.ktb`)** | one project, everything, re-importable | you, later or elsewhere |
| **Export** | ONE document as ONE file | you, in another tool |
| **Hand off** (this) | the finished material as a readable folder | somebody who is not you and has no studio |
| **a full archive** | everything, human-readable, long-term | **not built** |

The research pass found this split is real and that the industry names it a fourth way.
Apple's HIG defines Export narrowly — "save a copy of the document in a format your
application doesn't handle" — which means a re-importable `.ktb` is *not* an Export, and
the tools agree: Scrivener has **Back Up To…**, Pro Tools **Save Copy In…**, Ableton
**Collect All and Save**. For the handoff itself, Scrivener is the only tool that writes
down its reasoning, and it separates **Compile** ("much more than exporting" — assemble
the pieces into the finished thing for a reader) from **Export** ("export a file or files
from the Binder"). Final Cut splits **Share** from **Export XML** from **Back Up**;
Resolve splits **Deliver** from **Export Project** from **Export Project Archive**;
Premiere splits **Project Manager** from **Export ▸ Media**.

### The name: not "Publish", not "Package", not "Compile" — **Hand off**

The ledger called this `File ▸ Publish`. The research ruled that word out and the owner
renamed it the same day (2026-08-16). Three candidates, and each was refused for a
stated reason:

- **"Publish"** — in Obsidian, Notion, Google Docs and Ulysses it means *a hosted URL*.
  Ours writes a ZIP to disk and uploads nothing. The word promises the wrong thing.
- **"Package"** — InDesign's word, and the correct one in general: a folder holding
  everything the recipient needs. Refused **here** because this studio already has a
  **Packaging** node meaning the title, description and tags (ADR 0024). One word with
  two meanings in one File menu is a worse problem than the one it solves.
- **"Compile"** — Scrivener's, and the only tool that writes down its reasoning
  ("compiling is much more than exporting"). Refused because Compile assembles the
  pieces into ONE finished file for a reader, and this makes a folder of many.

**"Hand off" is this product's own word for the act,** already on the Deliverables node's
"Hand to my editor" row and its `editor-handoff.html` page. It is plain English, it
collides with nothing, and it names who the folder is for.

**The rename is LABEL-ONLY,** exactly as ADR 0023's Format rename was: the command id
stays `file.publish`, the recipe id stays `publish.long-video`, and every module,
type and test file still says `publish`. Nothing stored anywhere changes, and a reader
of the code can still follow one word from the menu row to the ZIP.

## What this reuses, and what it is careful not to rebuild

ADR 0021's engine does all of the assembly: registry validation, input projection,
preflight, the source stamp, safe leaf filenames, fail-closed assembly, and the output
manifest. Publish hands it a registry and folds the packet it returns into folders.
`FR-U059`'s writer-facing **preflight report** is still not built and stays sequenced —
what shipped is the refusal itself, in the engine's own words, when a packet cannot be
made.

(Throughout this ADR and throughout the code, "publish" is the internal name for the
feature the writer sees as **Hand off**. See the naming section above.)

Three things had to be added, and each is a seam the engine already implied:

**1. A `document` input family.** The five existing families are narrow projections.
Publish's builders are the document's OWN serializers (`export.ts`,
`deliverableExports.ts`, `packaging.ts`), which take a `StudioDocument`. There were two
ways to run them and only one is honest: declare a narrow family and let the builder
close over the live document — in which case the source stamp records digests of things
the builder does not read and misses the packaging, deliverables and brief records that
it does, so `productionFreshness` would call a stale packet current — or declare that the
artifact reads the whole document, and stamp the whole document. This is the second.
It is wide **on purpose and it is not the default**: an artifact needing only the
manuscript still declares `manuscript` and still cannot see the writer's research.
`preflightProductionInputs` treats the wide declaration as implying every narrow check,
so reading more cannot mean being checked for less.

**2. Folders, outside the engine.** The engine refuses any filename with a separator in
it, which is exactly the right guard. The folder is the recipe's business and is joined
on afterwards, once every leaf name it will be joined to has been approved.

**3. A ZIP writer** (`zip.ts`), by hand, with no dependency — core has none by design.
Entries are **stored, not deflated**: the archive holds a handful of small text files, so
deflate would buy kilobytes and cost either a dependency or a compressor. The UTF-8
filename flag (APPNOTE general purpose bit 11) is set because it is correct and free.

## The names: ASCII inside, the writer's own words outside

Entry names inside the archive are ASCII-slugged; the ZIP's own filename keeps the
writer's words, Arabic and all.

The reason is that the three readers that matter disagree with each other regardless of
what a writer emits: 7-Zip honours bit 11; macOS's own `zip` writes UTF-8 names *without*
setting it (yauzl #84, ZIPFoundation #63), which is why macOS-made archives show
corruption on Windows; Windows Explorer only began writing UTF-8 names in Windows 11
24H2. macOS also normalises to NFD where everyone else uses NFC, so an Arabic name can
round-trip byte-for-byte and still compare unequal. A download filename, by contrast,
goes to the operating system, which takes UTF-8 without argument — so an Arabic project
arrives as `لماذا انفجرت تشيرنوبل.zip` rather than as `untitled.zip`, and only the
characters a filesystem genuinely refuses are stripped. A root folder whose slug is empty
becomes `project`, not "untitled", because that is at least true. The writer's real
project name is printed at the top of the index page.

## `00-START-HERE.html` is the index AND the manifest, deliberately in one file

The `00_` prefix is a documented convention — research-data guidance (KU Leuven RDM)
recommends it precisely so the readme sorts to the top of the folder listing — and a
human-readable entry file at the root is what RO-Crate (`ro-crate-preview.html`, "a
human-readable HTML rendering of the same information"), Frictionless Data (`README.md`
beside `datapackage.json`), BIDS and OAI-ORE's "splash page" all provide. InDesign's
**Package** puts `Instructions.txt` at the root for the same reason.

BagIt (RFC 8493) splits the two: `manifest-sha256.txt` for integrity, `bag-info.txt` for
the prose. **That split was considered and rejected here as ceremony beyond the scope:**
a second file that the person opening the folder cannot read and will not check is worse
than one file that does both. The digests are printed in the same table as the prose.

The page also says what is **not** in the folder. A recipient who cannot see the writer's
comments should be told they exist and were held back, rather than left to wonder whether
the writer never made any.

## Three defects the walkthrough found, and what each one changed

**1. The script file was carrying the writer's research notes.** `toScriptWithSources`
appends each material's title, source **and body** — and the body is the writer's own
working notes about a source. In File ▸ Export that is fine; here it would have put those
notes into a folder going to somebody else while the Research item sat unticked two rows
below, which would have made the whole promise a lie. The publish variant credits the
sources and stops, through the same `sourceLines` the description's sources block uses.
**The existing export is untouched.** A test asserts the notes are absent.

**2. The SHA-256 on the index page was not the one a recipient can check.** Verified
against `shasum -a 256` during the walkthrough: it did not match. The engine's output
manifest hashes each artifact's *record* (id, filename, mime and content, canonicalised
as JSON) — right for the engine, wrong to print on a page telling a recipient they can
check a file, because a checksum nobody can reproduce is decoration. The page now shows
the digest of the **file's own bytes**, and it now matches `shasum` exactly.

**3. The handoff page was losing text off its own edge.** Eight of nine script blocks
overflowed their box and were clipped. The cause is worth recording because it is not a
CSS bug: **real writing arrives carrying NO-BREAK SPACES.** The Arabic script used for
the walkthrough holds **1,296 U+00A0 and 20 ordinary spaces**, so an entire paragraph is
one unbreakable run — 691 characters in the worst case — and a browser will not break a
line at a no-break space. `overflow-wrap: break-word` on the published pages makes such a
run wrap. Breaking mid-word is ugly; losing the words is worse, and ordinary text with
ordinary spaces never reaches the rule at all. (The studio does **not** create these: a
space typed into the canvas is verified to come out as U+0020. The same NBSPs are what
make Arabic words appear to split across lines in the manuscript — that is a separate
finding, **deferred by the owner on 2026-08-16**, recorded in NOW, and it is a content
question rather than a handoff one: normalising U+00A0 to U+0020 would change the
writer's stored characters and needs its own decision.)

## Emptiness is decided on the data, file by file

The engine fails a whole packet on one empty artifact, and that refusal is right: a
zero-byte `quote-cards.txt` in somebody else's folder is worse than no file. Two rules
follow:

- an item with nothing in it is **shown, greyed, and cannot be ticked** — hiding it would
  make the folder's shape differ between projects for no visible reason;
- emptiness is judged **file by file and on the DATA**, not on the serialized bytes, so a
  half-full item costs the writer only its empty half, and a CSV holding nothing but its
  column names is not written at all. The shot list is the deliberate exception: it has
  one row per section, so a script with sections always has a real shot list.

## The include/exclude choice is a checkbox, with its cost beside it

Premiere's Project Manager (**"Exclude Unused Clips"**, with a live **Calculate** of the
resulting disk space), Resolve's Media Management (three radio options, "only used media
files"), and Scrivener's Compile filter all present this the same way: **checkboxes
inside the one packaging surface, never a mode and never a hidden policy**, with the
consequence shown alongside. So does this: the size is stated beside the list, and the
Publish view fills the middle like any other project view — the manuscript is hidden, not
unmounted (ADR 0022's surviving rule, carried by ADR 0023).

Publish is a File-menu **action** with no tree row (ledger §1.7): it is something you do
to the project, not a place in it that holds something. `ProjectViewId` carries `publish`
anyway, because "what is in the middle" must stay one piece of state.

## Two corrections carried in from the research

- **CSV formula-injection guarding now covers the full-width operators** `＝ ＋ － ＠`,
  which OWASP added to its list in January 2026. The tab-prefix technique is unchanged and
  is still the current recommendation — it is the one that survives Excel saving and
  re-opening the file, where quoting and the apostrophe do not (USENIX WOOT 2025 found
  the apostrophe mangled differently by each of eight spreadsheet applications).
- **`escapeHtml` now escapes the apostrophe**, completing OWASP's five-character set for
  HTML element content. That set is sufficient for attribute values on the cheat sheet's
  own condition — that every attribute is quoted — and every attribute this codebase
  writes is.

## Not included

Deliberately out of this phase, logged rather than built: **DOCX and PDF**; the **full
human-readable archive** (promise four); **recipient-specific packet recipes** (one
recipe per production kind is what shipped); publishing to any destination over a
network; a writer-facing **preflight report** (`FR-U059`, still sequenced); remembering a
writer's tick choices between publishes; and publishing a project that holds **several
documents** — Publish acts on the open document and names it, which is the same open
owner question as project-level packaging (ADR 0024) and a project-level brief (ADR 0026).

## Acceptance

51 new tests (42 core + 9 Studio): the ZIP writer read back through an independent
central-directory parser, CRC-32 against the published check value, byte-exact Arabic and
BOM round-trips, determinism, traversal segments dropped, duplicate paths refused; the
archive's paths and its **bytes** asserted to hold no brief, research or comment by
default and to hold them once ticked; the half-empty item; the engine's refusals
(undeclared set, empty manuscript); every artifact declaring `document`; a selection
changing the set digest; the index page's content digests, its held-back list, and its
escaping; ASCII folders with the writer's own words in the ZIP's name; and the Publish
view's default ticks, greyed rows, "never in the folder" list and disabled state.
**678 core + 551 Studio tests**, all workspace typechecks, Studio ESLint and Stylelint,
the production build and `git diff --check` are green.

**Fresh browser, English and Arabic.** A 1,318-word Arabic script published to a valid
archive (`unzip -t` clean) with the correct hierarchy, no `04-working-notes/`, BOM-led
CSVs, Arabic chapters and an Arabic teleprompter; ticking Brief and Comments put them in
and nothing else moved; the index page rendered and its digests matched `shasum -a 256`;
an English project published five items and left the five empty packaging files out; the
handoff and shot-list pages rendered RTL per cell with LTR ordinals; zero horizontal
overflow in the Publish view and in every published page at 1440px and 700px; no console
errors.

## Addendum (2026-08-31) — the packet reads plainly, and the section numbers clear AA

The owner read the sample packet's HTML and ordered it fixed at the root: the hand-off
document carried signs of AI writing, and the studio's own rule is that every public
string is measured against `docs/studio/reference/ai-writing-signs.md`. This pass read
every recipient-facing string the packet generator writes — the chrome catalogs
(`packages/core/src/publishChrome.ts`, `packages/packs/src/publishChrome.ts`), the
recipe's labels and notes (`publishRecipes.ts`, `publishRecipeVocab.ts`) and the caption
draft's two standing sentences (`deliverableSpecs.ts`, `deliverablesVocab.ts`) — against
the catalog's tone gate, and rewrote the failures. What failed, concretely: clause-joining
em dashes in running prose (the read-only notice, the footer, the chapters trailer, both
quote-card notes, the naming rule's double-dash aside); the negative parallelisms
"Attribution, never a claim that anything was checked" and "not so they can be handed on";
the read-only notice saying "read-only" and "nothing here can be edited" in one breath;
the blurb telling the reader of 00-START-HERE.html to open 00-START-HERE.html; and the
caption note's unasked-for defence of why no WebVTT/SRT file exists. The Arabic catalog
carried the same diseases as calques and got the same fixes. Dashes that work as labels
("shot list — one row per…", the folder labels, the title suffixes) stayed: the tic is
the dash splicing clauses in prose, not the separator. Two stale facts were corrected in
the same motion: the shot-list note said "one row per section" where rows have been
per-marked-passage since the ADR 0025 addendum (B11, ADR 0105), in English and Arabic.

Same commit, same generator: the editor-handoff page's `span.num` section numbers failed
WCAG AA on all three sample documents (axe; launcher 2026-08-31 §3.5). The embedded style
moved `#888` (3.54:1 on the page's `#fff`) to `#555` (7.46:1) — the muted value
`p.note`/`td.num` in the same stylesheet already use. `PUBLISH_BUILDER_REVISION` moved to
`2026-08-31`: the bytes change for every packet, in both catalogued languages (ADR 0021
§5). The tutorial project's own seeded content was not touched. The browsable sample under
`apps/web/public/sample/` is rebuilt separately by `pnpm run sample`.

### Round two (2026-08-31) — the owner's second read

The owner read the rebuilt sample and ruled the packet still reads as AI writing. The
first pass had kept two exemptions: dashes used as labels, and explainer prose. Both are
revoked. The operative signs this time are the catalog's explanations nobody asked for,
poetic flourishes, and parallelisms in labels and headings.

What went, English and Arabic alike:

- The index page's whole naming rationale ("A note on names: every file in this folder
  starts with…"). The packet was explaining its own naming scheme to a reader who only
  needs to use it; the listing shows the names. The paragraph now carries only the
  folder order, in the folders' own plain words.
- The 01 folder label "The script — to read, and to read from" → "The script"; the 02
  label "The words the video is met by" → "The packaging" — the studio's own word (ADR
  0039), also used in the folder-order sentence; the 04 label's spliced-on "— only here
  if they chose to send it" clause.
- The one item note that described both script files identically on the index page.
  `teleprompter.txt` and `script.md` now each carry their own one-line note ("The
  script as teleprompter text." / "The script as a document."), the shape every other
  multi-file item already uses (ADR 0099), and the Arabic overlay gains the matching
  `fileNotes` entries.
- The leftover explainers and flourishes the first pass had spared: "a proxy for a
  recording that does not exist yet" in the chapters trailer and the shorts note (the
  trailer now says "There is no recording yet"; the shorts note ends at the basis
  sentence, since "estimated" already carries the caution); the pronunciation note's
  second sentence restating what the table's own columns say; "The page to send if you
  send only one"; "Written to yourself, not to a reader" (a negative parallelism); "The
  file says so in its own first lines"; and the caption draft's "those would have to
  come from the recorded audio" clause.
- The label dashes themselves: the shot-list note's "Shot list — …" prefix became "The
  shot list: …", `detachedCheckLine` became "detached; check the line" (mirrored by
  hand in `HandoffView.tsx`, which repeats the words on the in-app preview), and the
  "Not in this folder" list's `<strong>label</strong> — reason` separator became a
  colon (the catalog's inline-header-list sign).

Title suffixes (" — editor handoff", " — start here") stayed: there the dash separates
a name from a page's role, which is how titles are written, not decoration. The index
footer stayed: it tells the recipient how to check a file against its checksum, which
is instruction, not explanation. Three tests were updated only where they quoted the
changed strings (`publish.test.ts`'s chapters pin, `deliverableExports.test.ts`'s
English-note pin, `PublishView.test.tsx`'s naming-rule and folder-label pins).
`PUBLISH_BUILDER_REVISION` already carries today's date from round one and did not move
again. In-app-only text (`shotListNote`, `automationCaution`, the Help window, node
blurbs) is outside the packet and was left for its own pass — the "met by" flourish
also lives in `ProjectNodeView.tsx`, `helpContent.ts`, `packaging.ts` and
`document.ts`, named here so the class is on record.
