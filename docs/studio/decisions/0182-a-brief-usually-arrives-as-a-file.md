# ADR 0182 — A brief usually arrives as a file

- **Status:** Accepted; §3's "no file is stored" superseded by ADR 0244 point 1 (2026-09-26): a material keeps the file it was made from
- **Date:** 2026-09-04
- **Numbering:** 0176, 0178 and 0179 are claimed on sibling branches and 0177 reads as a
  gap another thread is holding unpushed, so this unit takes **0182** and leaves 0180 and
  0181 for the two units scanning alongside it. Deliberately not `max + 1`, which is the
  one number two parallel threads are guaranteed to pick at the same moment. Verified by
  `git ls-tree` over every remote ref immediately before committing and again before
  pushing.
- **Authority:** the owner, 2026-09-04: "why the briefs don't support import as well!
  for all projects i mean" — read as the whole class it names, so every project type
  that has a brief gets this, not the video one.
- **Grounding:** [`research/brief-fields-and-document-to-form-import.md`](../research/brief-fields-and-document-to-form-import.md)
  (2026-09-04), and ADR 0179's own corpus entry for the file reading it reuses.
- **Builds on:** ADR 0179 (the Word reader and the shared section splitter this is built
  on), ADR 0026 (the brief's fields), ADR 0037 §1 (the brief belongs to the project),
  ADR 0002 (packs are data), ADR 0004 (nothing scored, nothing invented), ADR 0003 (never
  a gate). Reverses nothing.

## The three questions this was decided against

**Does it augment the writer?** A brief mostly does not start in this studio. It arrives
— from a client, a producer, an editor — as a Word file with its sections headed in the
trade's own words, and until today the writer retyped it, field by field, or worked
without it. The gain is that the thing they were sent stops being something to copy out.

**Does it follow the studio's soul and purpose?** The brief's own three rules decide
everything below (`brief.ts`): it is never a gate, the writer writes all of it, and the
fields are data. So this fills only fields that are EMPTY, places nothing it cannot name,
and knows no field names at all — which is also the whole answer to "for all projects".

**Is it verified and grounded?** Every heading the matcher answers to is a term the packs
already cite a source for, and the Arabic ones come from real Arabic marketing sources or
are absent. What real importers do with content that does not map was checked rather than
assumed, and they turned out to disagree — §3 says which of their answers this takes and
why.

## 1. Why there was no brief import until now

The answer is in the code rather than in anyone's judgement: the studio's one file route
(`backCatalogueImport.ts`) was written for a **back catalogue of old scripts**. It knows
how to turn a file into a whole `StudioDocument` and nothing else, so there was no shape
in it for "fill these named fields". The brief was never refused; it was never asked.

So the file reading is now a shared piece rather than a second one. `sectionsFromTextFile`
was lifted out of the document import in ADR 0179's own commit, and `readBriefFile` reads
a `.docx` through the very same Word reader. A client's brief and an old script are the
same bytes read for two purposes, and there is one answer to "what are this file's
sections".

## 2. Every project type that has a brief, in its own words

Nothing about a video or a campaign appears in any code that does this work. The matcher
in core takes FIELDS; `BriefView` reads them off the profile the project type declares
(`briefProfileFor`), which is the seam ADR 0026 already built and ADR 0002 requires. A
project type with no brief profile has no Brief node and therefore no import, and a third
type gets this the moment it declares a profile — no line changes.

**What a sender might call a field is DATA too.** `BriefField` gains `aliases`: the
trade's own names for that field, which each field's `help` already cites a source for.
The video's `key-message` answers to "key message" and "single-minded proposition"; the
campaign's `objective` answers to "objective"; `call-to-action` also answers to the IPA's
"behavioural objective". A heading is folded through the studio's OWN normaliser (ADR
0163's search folding — case, Arabic diacritics, alef variants, digits) plus tatweel, so
`TONE OF VOICE:` and a vocalised Arabic heading both land.

**Arabic headings, sourced or absent.** The confirmed terms ship: `الهدف` (objective),
`الجمهور المستهدف` with the real alternates `الشريحة المستهدفة` and `الفئة المستهدفة`,
`الدعوة لاتخاذ إجراء` (call to action, written that way by three independent first-party
sources), `نبرة الصوت` (tone of voice), and both attested forms of the key message,
`الرسالة الرئيسية` and `الرسالة الأساسية`. **No Arabic term could be sourced for the
single-minded proposition or for the mandatories, so none is shipped** — an invented
Arabic word would be a word no practitioner uses, in a product for Arabic writers. Stated
confidence: the research pass reached these through search results rather than full
first-party page reads (its proxy blocked direct fetches), and it says so. The exposure is
small by construction — an alias is never displayed, so a wrong one fails to match and
shows nothing, while a missing one costs one unplaced passage the writer can see.

## 3. What happens to the parts that do not map — the real decision

The research found no convergence here, which is itself the finding: HubSpot's import
silently DROPS an unmapped column; Dynamics 365 and Zoho Recruit hold it in a review
screen until a person maps or dismisses it; Rossum and Nanonets route it to a
confidence-scored human-review queue. Three real products, three different answers.

**This takes the review answer, in the smallest form that is honest, and refuses the
silent one.** Concretely:

- A passage is placed **only when its heading matches a name the field declares**. Never
  by position, never by length, never because it was the only field left. A client's
  Background section is not the writer's angle, and a studio that guessed there would be
  putting words in a brief nobody wrote.
- **A field the writer has already written is never overwritten.** The incoming passage is
  reported instead. An import adds; it does not replace.
- **Everything unplaced is SHOWN** — its heading and its words, under the import row, with
  the reason (no field here, or you have already written this one). The writer places it
  or ignores it.
- The whole fill is **one `editProjectBrief` call**, so ⌘Z takes the import back in a
  single step, exactly as it takes back a typed line.

The fourth real mechanism the research found — an ATS keeping the original file
permanently attached beside the parsed record — is **not** taken, and the reason is this
studio's own posture rather than an oversight: nothing in this document model stores a
file (ADR 0179 §1), the writer's original is on their own disk where they put it, and
the studio's promise is that the work stays on their machine.

## 5. The budget, measured — and one row amended rather than raised

This unit turned the size gate red, and the numbers are worth stating because they are
about the studio rather than about this feature. On `main`: entry **192.82** kB of 195,
`all JS a writer loads` **382.56** of 385 — 2.44 kB of headroom for every future unit. ADR
0179 and this one together needed 4.97.

**Nothing was raised.** The two import chunks were excluded from that row and given one of
their own — `File import chunk (gzip, on demand)`, 10 kB against a measured **3.42** — which
is ADR 0143's own amendment applied a third time, after the Word encoder and the Arabic
stem list. The row is named "all JS a writer loads", and a chunk fetched only when the
writer picks a file is not loaded by USING the studio; it is loaded by an explicit act,
exactly like exporting one. Excluded is not unwatched: the chunk has a budget, and
`scriptExportRoutes.test.ts` now checks that EVERY glob of every on-demand row is
excluded from the total and that each names a module that really exists, so a renamed
chunk fails the build rather than measuring nothing.

ADR 0179 said the opposite about this chunk — "small enough that the general row is the
honest place to watch it" — and that judgement was made before the number existed. It is
corrected in an addendum there rather than left standing.

**What this does NOT fix, and nobody should read it as fixing:** entry **193.82** kB of
195, and `all JS` **384.11** of 385. The next unit of any size meets the wall. The first
move then is to look at what is in a 194 kB entry bundle, not to move the number.

## What changed in the code

- `packages/core/src/briefImport.ts` — the matcher. `labelledPassages` (a file's headed
  sections, plus the `Label: value` lines a plain-text brief is written with) and
  `briefFromPassages`. It holds no field names.
- `packages/core/src/backCatalogueImport.ts` — `sectionsFromTextFile` exported as the
  shared piece; the document import now uses it too, unchanged in behaviour.
- `packages/packs/src/briefProfiles.ts` — `BriefField.aliases`, populated for all ten
  fields of the two profiles from the sources those fields already cite.
- `apps/studio/src/shared/fileImports.ts` — BOTH file acts in one lazily-reached module:
  an old draft becoming a document (moved here from the provider) and a brief file
  becoming the brief's fields. One module, so the whole file-reading path is one chunk
  and none of it — the ZIP reader, the OOXML walker, core's section builders, the
  matcher — sits in the entry bundle.
- `apps/studio/src/features/session/StudioProvider.tsx` — `importProjectBrief`, one
  undoable step.
- `apps/studio/src/pages/editor/brief/BriefView.tsx` + `brief.css` — "A brief you were
  sent": a file, a button, and a factual result. The form is this studio's own shipped
  Library import panel, which is where a writer has already met this act.
- `apps/studio/src/testBrowserGaps.ts` — jsdom has neither `Blob.text()` nor
  `Blob.arrayBuffer()`, so any code that reads a picked file worked in a browser and
  threw here. Filled in beside the three gaps already recorded there.

## Guards

- **Core**, `briefImport.test.ts` (13): sections and `Label:` lines, matching through
  case and punctuation and an Arabic heading carrying diacritics and tatweel, the refusal
  to overwrite, the refusal to place by elimination, two passages joined rather than one
  dropped, and the profile's order winning over the file's.
- **Studio**, `readBriefFile.test.ts` (9): a real `.docx` brief filling a VIDEO brief and
  the same reader filling a CAMPAIGN brief's own three extra fields — with the same
  passages placing nothing against the video profile, which is the proof that
  availability is data; an Arabic Word brief; Markdown and plain text; what a Word file
  left behind; and two refusals.

## Honest limits

- **A line is split off as a label only when its name is one a field answers to.** So a
  sender's `Deliverables: three films`, written inline under `Objective:`, is carried into
  the objective rather than shown separately. The alternative is recognising labels in
  general, and every such heuristic reads "The rule is this: say it once" as a label —
  splitting a writer's prose is the worse failure. Pinned by test and recorded in
  `open-questions/B-left-open-on-purpose.md` §B10.
- **No Arabic term ships for the mandatories or the single-minded proposition**, and the
  Arabic terms that do ship rest on search results rather than full first-party reads.
- **Tatweel is folded by one line in this module.** The general Arabic hygiene module
  (ADR 0163) lands on a sibling branch; when it merges, that line should read from it
  rather than repeat it. Recorded in §B10.
- **The budget is all but spent, and §5 says so with the numbers.** `all JS a writer
  loads` sits at 384.11 kB against 385 and the entry at 193.82 against 195. The next unit
  of any size meets that wall, and the honest answer will be to look at what is in the
  entry — 193.82 kB before a writer has done anything — rather than at the number.

## Addendum, 2026-09-04 — §5's numbers, and the shape of the row, after the startup cut

Everything §5 says about the DECISION stands; its NUMBERS were true for about two hours and
are recorded here rather than left standing. Two things changed under this branch:

- **ADR 0188 cut the startup bundle**, and with it the shape of `.size-limit.json`. The
  `all JS a writer loads` row is no longer `dist/assets/*.js` minus a list of exclusions;
  it is an ALLOW list of the three chunks a writer really loads before choosing anything
  (the entry, the editor, the service-worker helper), measured against 340 kB. So the
  exclusions §5 describes no longer exist as a mechanism — an on-demand chunk is out of
  that row by not being named in it. The row this unit added survives the change unaltered
  in purpose: `File import chunk (gzip, on demand)`, 10 kB, now measuring **3.89**.
- **ADR 0179's own follow-up folded the Word conversion into its own core module**
  (`backCatalogueWordImport.ts`) so the bundler stops parking it in the entry, and this
  branch then folds the reader itself into `fileImports.ts` — the one lazy module both file
  acts go through. One chunk now, not two, so the row names one glob.

Measured on this branch with both units in: entry **181.5** kB of 195, all JS a writer
loads **311.93** of 340, every JS chunk **548.01** of 580. §5's closing sentence — that the
next unit of any size meets the wall — is no longer true, and the reason is ADR 0188's
work rather than anything here.
