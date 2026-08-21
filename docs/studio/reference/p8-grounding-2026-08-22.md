# Phase 8 — Hand off completeness — the grounded spec (2026-08-22)

**What this is.** The durable, on-disk grounding for Phase 8 (`phase-launchers-2026-08-21.md`
§8, `roadmap.md` "Order at a glance" row 8): the consolidated Hand-off pass that folds together
**Theme 6** (`atlas-sweep-youtube-2026-08-21.md`, "Hand off completeness"), the **F9 remaining
package defects** (`FIX-PHASES.md`'s "genuine remaining list" — 8 items plus the owner-decided
C-083 runtime line), and the **Batch B packet-revision** carry-forwards (`OPEN-QUESTIONS.md`
§B10/§B11, ADR 0051's deferred shorts-position column). One `PUBLISH_BUILDER_REVISION` bump
covers the whole pass, per ADR 0021's contract — "do the packet once."

**Why it exists.** The owner's standing rule: zero invention. Every item below is mapped to a
real convention (a published spec, a real tool's own behaviour, or — for several items — an
**already-shipped control inside this same codebase** that the defect simply forgot to reuse)
and to the exact shipped file:line the phase's build should extend. Where a fork exists, it is
presented, not decided.

**Research base.** No new corpus entry was needed for most items — the mechanisms are already
cited inside the studio's own source comments (`captions.ts`'s BBC/Netflix citations,
`publish.ts`'s BagIt/RO-Crate citation, `packagingProfiles.ts`'s YouTube chapter rule). Two real
conventions are cited here for the first time and are recorded in a **new corpus entry**,
[`research/archival-package-manifests-and-multilingual-html.md`](../research/archival-package-manifests-and-multilingual-html.md):
BagIt/RO-Crate's per-file (not per-group) description convention, and W3C's `lang`/`dir`
guidance for a multi-language file. Reused without change: the existing `captions.ts` header
comment (BBC Subtitle Guidelines, Netflix Timed Text Style Guide), `publish.ts`'s own BagIt/
RO-Crate citation, and ADR 0021/0027's own precedent list (Obsidian/Notion/Docs/Ulysses/
InDesign/Scrivener — already the research base for the Hand-off feature itself).

**Standing rules that bind every element below**

- **Pre-production only; no fake scores or verdicts (ADR 0004).** The packet states facts
  (present/missing, held-back/included), never a score, percentage or traffic light. This is
  why `publishPreflight` (already shipped) is built the way it is and why the readiness
  checklist below reuses it rather than inventing a second, competing shape.
- **Feature availability is DATA per format (CLAUDE.md).** The biggest item here, C-082, is
  exactly this rule's failure case: a Format-specific artifact (the teleprompter script, the
  spoken-pace chapter clock, the shot list) is wired to ship for every Format because the
  studio only ever tested one job shape. The fix is a pack-data seam, not a code branch.
  `Format.editorSurface` (`packages/packs/src/formats.ts`) is the discriminator every neighbour
  already uses — see item 7 below.
- **One recipe per job (ADR 0037 §3), unchanged.** Every Format in a job must declare the SAME
  `deliverableSetIds` (checked by `publishPreflight`'s `registry.definition-not-declared`
  refusal, `packages/core/src/publish.ts:966`). Nothing in this phase proposes a second recipe
  — every format-true fix below filters ITEMS inside the one recipe, never forks the recipe
  itself. This constraint rules out the two-recipe alternative considered for C-082 (noted in
  its own row).
- **`PUBLISH_BUILDER_REVISION` (`packages/core/src/publish.ts:411`, currently `'2026-08-22b'`)
  bumps once for the whole phase**, per ADR 0021 §5 (a revision must change whenever behaviour
  changes; same-day multiple changes take a letter suffix). Every item below is flagged
  **[BYTES]** when it changes packet output, or **[NO-BYTES]** when it does not (a UI-only
  change, or a decision to keep current behaviour).

---

## Item-by-item grounding

### 1. CRAFT-014 — Hand-off readiness checklist (Theme 6)

- **Real source:** Adobe InDesign's **Preflight** panel — the industry's own name and shape for
  "check a document for output-readiness issues before it ships," reporting each issue as a
  plain named fact, never a score. (Cited generically; InDesign's own Preflight documentation
  uses exactly this framing — "identify problems... before you hand off a file.")
- **Mechanism → shipped control:** **this is already built.** `publishPreflight()`
  (`packages/core/src/publish.ts:948-990`) runs the packet engine's own refusal checks
  (`validateProductionPacketRegistry`, `preflightProductionInputs`) plus three writer-facing
  finding kinds — `refusal`, `empty-selected` ("ticked but has nothing written in it"),
  `held-back` — and is rendered today in `PublishView.tsx:253-263` (the `preflight` memo) and
  painted at `PublishView.tsx:445-465` (`.pb-preflight` section, `aria-labelledby`). It is named
  "the report" in the file's own head comment (`publish.ts:896-912`), which already states the
  no-score, no-badge rule and cites `FR-U059`.
- **NEW surface?** **No.** The surface exists. What Phase 8 adds is coverage: today's findings
  cover "ticked but empty" and "held back"; CRAFT-014 additionally wants a plain **present/
  missing** line per deliverable regardless of ticking (so a writer sees "captions: present,"
  "pronunciation: nothing written" before they even open the checkbox list). That is a small
  extension to the same `PublishPreflightReport.findings` array — a new `PublishFindingKind`
  (`'present'` / omit and let empty-selected cover the negative case) or simply always
  iterating `recipe.items` and reporting `publishItemHasContent` regardless of `selection`.
- **Open questions:** whether "present" gets its own finding row (noisy — most items are
  present) or the checklist is just the existing empty/held-back findings read as a checklist.
  Recommend the latter (reuse, no new finding kind) unless the owner wants an explicit
  positive confirmation line.
- **[NO-BYTES]** — UI/report-only, does not touch packet output.

### 2. QUALITY-002 — Pre-handoff confirmation of revision/language/destination (Theme 6)

- **Real source:** Adobe InDesign Preflight again for the "confirm before you commit" shape;
  App Store Connect's "Submit for Review" summary (build version + territories, shown once
  before the irreversible action) for the specific "restate revision + language(s) before
  sending" pattern; Crowdin/Lokalise export flows require an explicit target-language pick
  before an export (no "all languages" silent default) — the same "never invisible auto-fix"
  principle QUALITY-002 states.
- **Mechanism → shipped control:** **two of the three nouns already have real data; the third
  does not.**
  - **Revision** = `PUBLISH_BUILDER_REVISION` (`publish.ts:411`) — already a stated fact, just
    not restated to the writer before the button.
  - **Language** = `Translation.language` (post-LANG-011, ADR 0067) — the studio already knows
    which languages exist on a document; `selectedPublishItems`/`buildPublishRegistry` do not
    currently ask "for which language(s)."
  - **Destination** has **no shipped data model at all** — this studio is local-first and
    account-less; nothing sends anywhere. There is no "recipient" or "destination" field
    anywhere in `packages/core` or `packages/packs` (confirmed by search).
- **NEW surface?** A small one: a one-line confirmation restating "Handing off revision
  `{PUBLISH_BUILDER_REVISION}`, {N} document(s), {language list if translations exist}" above
  the existing `.pb-preflight` block, reusing data already in `PublishContext` — **no new data
  model needed** for revision or language.
- **Open questions / fork:** **"destination" is the one sub-noun with no real referent in this
  product.** Two readings: (a) it means WHICH ITEMS/FOLDERS are being sent — i.e. it is
  satisfied by the existing ticked-item list plus FILM-009's per-recipient framing (item 4
  below), not a new field; or (b) it is a genuinely new "who is this package for" free-text or
  label the writer sets once per hand-off. Given the pre-production, no-account posture
  (CLAUDE.md's de-personalization rule (b)), (a) is the grounded reading — **flag (b) as
  probable over-build** unless the owner specifically wants a labelled recipient field.
- **[NO-BYTES]** if reading (a); **[NO-BYTES]** even under (b) unless the destination label is
  also written into the packet (which would make it **[BYTES]**).

### 3. CMP-072 — Packet manifest: what crossed, what was held back (Theme 6)

- **Real source:** **BagIt** (IETF RFC 8493, "BagIt File Packaging Format") and **RO-Crate**
  (researchobject.org) — both ship a human-readable entry page (BagIt's `bag-info.txt` /
  RO-Crate's `ro-crate-metadata.json` preview) alongside a checksum manifest
  (`manifest-sha256.txt`), and both require the package to state what it deliberately does
  **not** carry rather than leaving a recipient to infer it from absence.
- **Mechanism → shipped control:** **this is already substantially built.**
  `publishIndexHtml()` (`packages/core/src/publish.ts:625-724`) is `00-START-HERE.html` — the
  file's own head comment (`publish.ts:612-623`) names BagIt's preview + BitIt's checksum
  manifest as its own precedent, verbatim. It already renders a **"Not in this folder"**
  section (`publish.ts:674-682, 714-719`) listing every recipe item that was NOT included
  (with its `note` as the reason) plus `recipe.neverIncluded` (Cuts, Versions — the two things
  the recipe structurally cannot carry, `publishRecipes.ts:197-208`). Every included file
  already carries its SHA-256 (`publish.ts:643-647`, straight from the packet engine's own
  manifest, ADR 0021).
- **NEW surface?** **No new surface** — the existing "Not in this folder" section already IS
  the honest-loss note the roadmap's "Notes for deciding" section names it as. What is missing
  is **file-level distinctness** (see item 10, C-083.14) and **cross-referencing the
  packet-manifest concept with B10/B11's specific gaps** (per-language captions not listed at
  all yet since they don't exist; the empty shot-list CSV not flagged as "empty by design").
- **Open questions:** whether CMP-072 needs anything beyond items 10/17/18 below, once those
  ship — recommend treating CMP-072 as **closed by the existing index page plus those two
  fixes**, not as a separate build line.
- **[NO-BYTES]** on its own; the items it depends on are bytes-changing (flagged there).

### 4. FILM-009 — Per-recipient turnover packages (Theme 6)

- **Real source:** film/TV post-production **turnover** practice — sound gets stems and an
  EDL, color gets a LUT-ready master, VFX gets plates and a shot list, each a distinct package
  from the same source cut. The generalizable form: a NAMED SUBSET of the same item list, not a
  new file type.
- **Mechanism → shipped control:** the existing checkbox model in `PublishView.tsx` (cited in
  its own head comment as following Premiere's Project Manager / Resolve's Media Management /
  Scrivener's Compile — "plain checkboxes inside the one packaging surface," `PublishView.tsx:
  40-47`) already IS "pick exactly what this person gets." What does not exist is a **named,
  reusable preset** of that same selection (e.g. "Translator pack" = script + captions +
  pronunciation + translator's notes, nothing else).
- **NEW surface?** A small one: a preset picker above the existing checkbox list that sets
  `options.selection` to a named subset, reusing the SAME `PublishRegistryOptions.selection`
  state (`publish.ts:434-436`) the manual checkboxes already write to — no new selection
  mechanism, just a shortcut into the existing one.
- **Data:** the presets themselves are **pack DATA** (CLAUDE.md's rule) — a
  `PublishRecipe.turnoverPresets?: readonly { id: string; label: string; itemIds: readonly
  string[] }[]` field in `publishRecipes.ts`, not hardcoded in the view.
- **Open questions / fork:** which presets to name for THIS studio's one recipe (`editor`,
  `translator`, `captioner` are the roles the recipe's own item notes already imply — "Hand to
  my editor," the Captions deliverable, the Translations grid) versus leaving this generic
  (any subset, saved by the writer) — present both, decide with the owner. Note
  `PublishView.tsx`/`HandoffView.tsx` are both still in `precedents.test.ts`'s exceptions list
  (lines 90, 93) — a NEW preset-picker surface inside them should carry a `Precedent:` citation
  to the Premiere/Resolve/Scrivener checkbox precedent already in the file's own head comment,
  which would be a natural moment to close that exception (Phase 11's job, but cheap to do here
  if the builder touches that file anyway).
- **[NO-BYTES]** — selection UI only, does not change what a given selection produces.

### 5. C-066 residual — literal "Untitled section" ships into `shot-list.html` and chapter labels

- **Real source:** none needed — this is an internal consistency question, not an external
  convention. The relevant precedent is the studio's OWN rule (ADR 0039, "one word one thing"):
  "Untitled section" is the studio's in-app PLACEHOLDER label for an unnamed section, used
  consistently in 25+ UI sites (confirmed by search: `CraftTab.tsx`, `InspectorTab.tsx`,
  `DeliverablesView.tsx`, `SkimView.tsx`, etc. all fall back to the literal string
  `'Untitled section'`).
- **Mechanism → shipped control:** the SAME fallback is reused, unchanged, in three
  hand-off-reachable places: `documentDeliverables.ts:1254` (`shotListRows`'s
  `sectionTitle: section.title || 'Untitled section'`, feeding `shotTable()` in
  `deliverableExports.ts:131`, which is `shot-list.csv`/`shot-list.html`),
  `packaging.ts:523` (`derivedChapters`'s chapter `label`, feeding `chapters.txt` via
  `publish.ts:250`), and `deliverableExports.ts:595` (`handoffSectionHtml`'s section
  `<h2>`, feeding `editor-handoff.html`).
- **NEW surface?** No.
- **Largely closes as a consequence of item 7 (C-082).** The QA evidence
  (`production-run-2026-08-18-package-qa.md`, "the thread's chapter list and shot list both
  begin with a row called 'Untitled section'") is from a **derived Thread document**'s
  seeded-but-unrenamed first section — exactly the case item 7 removes (a Thread should not
  receive a shot list or chapters file at all). Once format-true sets ship, this specific
  sighting disappears.
- **Open question / fork:** does a genuine residual remain for a real Video-script/Short with
  a writer-left-unrenamed section? Two readings: (a) the fallback is honest and consistent —
  keep it, since it matches what the writer would see in-app if they opened the section; or
  (b) a recipient-facing file should never print a studio-internal PLACEHOLDER string verbatim
  — use an ordinal instead ("Section 3") the way a numbered list would. **Present, do not
  decide** — (a) is consistent with "one word one thing" and costs nothing; (b) is a genuinely
  different, larger sweep (touches every fallback site, not just the three above) and is
  arguably a Phase-10 chrome/string-honesty item, not a Phase-8 packet item.
- **[NO-BYTES]** if closed by item 7 alone; **[BYTES]** only if fork (b) is chosen.

### 6. C-081 — editor-handoff unused fields, mislabelled CSV column, uninformative anchor state

- **Real source:** none needed — internal consistency with the studio's own "an item with
  nothing written into it is not an error to decode" rule, already stated and applied
  elsewhere in the SAME file (`publish.ts:356-366`, `publishItemHasContent`'s doc comment).
- **Mechanism → shipped control, three distinct sub-defects, same file:**
  1. **Unconditional "LOWER THIRD — Name — Role" lines.** `handoffSectionHtml`
     (`deliverableExports.ts:655-661`) prints a `<p class="cue">` for every lower-third note
     with NO gate on whether `note.primary`/`note.secondary` (labelled "Name"/"Role" —
     `deliverableSpecs.ts:505-507`) are non-empty. The shot facts table two blocks above
     already gates correctly (`if (rows.length > 0) parts.push(...)`,
     `deliverableExports.ts:653`) — **the fix is to apply the SAME non-empty gate here**, an
     in-file precedent, not an invented rule.
  2. **CSV header "Script line."** `onScreenTextTable` (`deliverableExports.ts:259`) labels its
     first column `'Script line'` for `note.anchor.quote` — the anchored PASSAGE the note sits
     on, not "the script" in general. A more accurate header (e.g. "Anchored line" or "Script
     passage") is a plain string fix, no data change.
  3. **Anchor column reads "attached" on every row in the QA sample.** `onScreenTextTable`
     (`deliverableExports.ts:268`) already DOES vary (`'attached' : 'detached'`) based on
     `note.anchor.state` — this is likely a fact about the QA'S test document (nothing had
     detached during that run), not a code defect. **Flag for verification, not a blind fix.**
- **NEW surface?** No — three string/gate fixes inside an existing serializer.
- **[BYTES]** — all three change `editor-handoff.html`/`on-screen-text.csv` output.

### 7. C-082 — format-true deliverable sets (text formats stop receiving video paperwork)

- **Real source:** none external — this is CLAUDE.md's own "feature availability is data per
  project type" rule, and the defect is precisely its violation case.
- **Mechanism → shipped control:** confirmed by reading every relevant Format record
  (`packages/packs/src/formats.ts`): all five Formats — `format.long-video` (:104),
  `format.short-video` (:138), `format.newsletter` (:176), `format.thread` (:240),
  `format.article` (:290) — declare the identical `deliverableSetIds: ['publish.long-video']`,
  and the four spoken/visual artifacts are NOT gated on format at all, only on document
  content:
  - `publish.script.teleprompter` → `toAutocue(document)` (`publish.ts:211`) — runs over ANY
    document's sections; `toAutocue` (`export.ts:161`) produces `[Section]` header blocks
    intended to be READ ALOUD (one-thought-per-line cueing), which is meaningless for a
    Newsletter/Article that is never read aloud.
  - `publish.packaging.chapters` (`publish.ts:248-260`) → `derivedChapters` counts at
    `clock.speakingWpm` — a SPOKEN-pace derivation, nonsensical for a silently-read format
    (confirmed: Newsletter/Article/Thread all set `tempoSource: READING_PACE_SOURCE`, not a
    speaking rate — `formats.ts:150,209,268`).
  - `publish.deliverables.shot-list-csv`/`-html` (`publish.ts:275-278`) ship "whenever
    `document.sections.length > 0`" — true of every document, video or not.
  - By contrast, `on-screen-text`, `quote-cards`, `pronunciation`, `shorts` are ALREADY
    correctly empty-gated in practice: a Newsletter/Thread/Article document has no
    `ScreenNote`/`ShortRow`/`Term` records to begin with (those are captured through
    video-format-specific canvas controls), so `hasScreenNotes`/`hasTerms`/`hasShorts`
    (`publish.ts:171-183`) already return false for them — **no fix needed there.**
  - `publish.script.master` (`toMarkdown`) is format-neutral and correctly universal — not a
    defect.
- **The real, already-shipped discriminator:** `Format.editorSurface` — `'teleprompter'` for
  `long-video`/`short-video` (`formats.ts:33,118`), `'prose'` for `newsletter`/`article`
  (`formats.ts:151,269`), `'post-composer'` for `thread` (`formats.ts:210`). This is exactly
  "spoken, teleprompter-read content" vs. not, which is precisely why teleprompter.txt/
  chapters.txt/shot-list make sense for one and not the other.
- **NEW surface?** No UI surface — a filter added to `publishItemHasContent`/
  `publishableItems`/`buildPublishRegistry` (`publish.ts:364-373, 454-503`).
- **Two forks, present not decide:**
  - **(a) Gate directly on `context.format.editorSurface === 'teleprompter'`** for the four
    named artifacts (`publish.script.teleprompter`, `publish.packaging.chapters`,
    `publish.deliverables.shot-list-csv`, `-html`). Zero new pack fields — reuses data that
    already exists on every Format. Con: couples the packet recipe to a specific
    `editorSurface` value by name, inside `packages/core` (which the file's own head comment
    says should stay pack-agnostic — "core never imports a pack" — though `editorSurface` is
    already a `Format` field core reads elsewhere, e.g. `EditorPage.tsx`, so this is not a new
    core→pack dependency).
  - **(b) Add an explicit `PublishItem.formats?: readonly string[]`** (or `methodTags`) field
    naming which Format families/ids an item applies to, declared per-item in
    `publishRecipes.ts` (pack DATA, the more literal reading of "declared in pack/format data,"
    CLAUDE.md). Con: a new field to keep in sync per item; pro: does not hardcode an
    `editorSurface` string comparison inside core, and generalizes better to a future Format
    whose paperwork needs differ for reasons other than spoken-vs-read.
  - **A third option, explicitly REJECTED and why:** splitting `publish.long-video` into two
    recipes (a full one, a light "text-derivative" one) — this breaks ADR 0037 §3's "one job,
    one recipe id" invariant, since every Format in a job (a video PLUS its Newsletter/Thread/
    Article siblings) must declare the identical `deliverableSetIds`, checked by
    `publishPreflight`'s `registry.definition-not-declared` refusal (`publish.ts:966-972`).
- **[BYTES]** — removes files from Newsletter/Thread/Article packets; a behaviour change per
  ADR 0021 §5, regardless of which fork is chosen.

### 8. C-083 (DECIDED, owner 2026-08-21) — the package index states the runtime line only

- **Decision, not a defect** (`OPEN-QUESTIONS.md` §A6, "DECIDED by the owner 2026-08-21"): the
  package index states the RUNTIME line only; roles, keywords and the verbatim promise stay
  silent (C-083.1–.4 KEPT as-is).
- **Real source:** the runtime figure is already derived and already carries its basis sentence
  studio-wide (ADR 0042, `paceBasis`) — this decision is "surface the SAME sentence in the
  packet index too," not a new derivation.
- **Mechanism → shipped control:** `paceBasis(document, format, pace)` — already threaded into
  `PUBLISH_SERIALIZERS['publish.packaging.chapters']` (`publish.ts:256`) for the chapters file.
  `publishIndexHtml` (`publish.ts:625`) does not currently receive a runtime figure at all —
  the smallest addition is one more `PublishIndexOptions` field (or a per-part runtime derived
  from `paceBasis` inside the caller) rendered as one line near the "Made from..." sentence
  (`publish.ts:706-712`).
- **NEW surface?** No — one more sentence on the already-shipped index page, reusing the
  already-shipped basis sentence.
- **[BYTES]** — index.html gains a line.

### 9. C-083.5 — chapters and description ship uncross-referenced

- **Real source:** **YouTube's own documented chapter mechanism** — chapters do not exist as a
  separate file the platform reads; a chapter list is created by pasting timestamp lines
  DIRECTLY INTO THE VIDEO DESCRIPTION (first stamp `00:00`, minimum 3 chapters, minimum 10
  seconds each — support.google.com/youtube "Add chapters to videos"). A standalone
  `chapters.txt` handed to a recipient is USELESS on its own unless it is pasted into the
  description — which is exactly the cross-reference this item is missing.
- **Mechanism → shipped control:** the studio ALREADY has the exact mechanism for this, in-app:
  `PackagingView.tsx:255` calls `appendToDescription(current.description,
  chapterLines(chapters))` (`packaging.ts:630-636`) — an "Add chapters to description" action
  that folds the chapter lines directly into the `description` field, with built-in
  idempotence (`if (description.includes(trimmedBlock)) return description`). The pack-level
  chapter validity rule this all serves is also already data:
  `packagingProfiles.ts:130-132` (`firstStamp: '00:00', minCount: 3, minSeconds: 10`) —
  YouTube's own published numbers, confirmed already correct.
- **NEW surface?** No new mechanism — the fix is to STATE, at hand-off time, whether the
  description already contains the chapter lines (reusing the exact same `.includes()` check
  `appendToDescription` already performs) inside `chapters.txt`'s own text and/or the index
  page: "These lines are/are not already in description.txt — a destination that shows
  chapters needs them pasted into the description."
- **[BYTES]** — `chapters.txt` content changes (a stated cross-reference line).

### 10. C-083.7 — plain-text quote card doubles quote marks

- **Real source:** none needed — a plain serializer bug, not a convention question.
- **Mechanism → shipped control:** `quoteCardsText` (`deliverableExports.ts:324`) —
  `` `${index + 1}. "${note.quoteText ?? ''}"` `` — unconditionally wraps in curly quotes
  (`“…”`) even when `note.quoteText` already starts/ends with a quotation mark (straight or
  curly) that the writer typed themselves.
- **NEW surface?** No — a guard before wrapping (skip the added quote marks when the trimmed
  text already starts AND ends with a recognized quote character), a plain-text serializer fix.
- **[BYTES]** — `quote-cards.txt` content changes for any card whose writer-typed quote already
  carries its own marks.

### 11. C-083.11 — captions carry four English instruction lines, even in a per-language file

- **Real source:** general L10N practice — a file addressed to a specific language's reader
  (here, a translator/captioner working from an Arabic caption draft) should not carry
  instructional prose in a DIFFERENT language as its header; this is the same principle behind
  W3C's `lang`/`dir` guidance for per-language files (see item 12/13's shared corpus entry).
- **Mechanism → shipped control:** `captionFile` (`deliverableExports.ts:388-409`) builds its
  four-line header — `${doc.title}${suffix} — UNTIMED CAPTION DRAFT`,
  `labels.captions.untimedNote`, `labels.captions.handoffNote`, `'Delete these first lines
  before uploading.'` — from `labels: DeliverableExportLabels`, ALWAYS in English, regardless
  of the `language` parameter `translationCaptionsText` (`:423-431`) passes through.
  `DeliverableExportLabels` (`deliverableExports.ts:49`) is supplied ONCE, English-only, by
  `exportLabelsFor` (`apps/studio/src/pages/editor/deliverables/exportLabels.ts` — the studio's
  UI is English-only today, so this was never wrong until a per-language file needed different
  header words).
- **NEW surface?** No UI surface. **Data need:** the four header strings need a per-language
  variant, OR (the smaller fix) the header stays English but states plainly, in the header
  itself, that these first lines are instructions-only and not part of the caption content —
  which the fourth line already half-does ("Delete these first lines before uploading").
- **Open question / fork:** translate the four header strings into the SAME set of languages
  the studio's pack already lists (post-LANG-011, a `pack language list`), OR keep the header
  English everywhere but make the "this is an instruction, not a caption" framing unmistakable
  even to a non-English reader (e.g., a bracketed `[INSTRUCTIONS]` marker plus a shorter
  English line) — the second is far cheaper and avoids maintaining N header translations for
  N languages. **Present both; recommend the second** given the studio's current English-only
  UI (OPEN-QUESTIONS §B8 already flags that an Arabic UI locale is a bigger, separate,
  unresolved question).
- **[BYTES]** — `*-captions-<lang>-untimed.txt` header text changes.

### 12. C-083.12 — index page is hard-coded `lang="en"`

- **Real source:** **W3C Internationalization**, "Declaring language in HTML"
  (w3.org/International/questions/qa-html-language-declarations) — the `lang` attribute should
  reflect the actual primary language of the page's content, and a page whose content is
  predominantly a DIFFERENT language than its markup boilerplate should declare that language
  (with `dir="rtl"` alongside `lang="ar"` for Arabic, per the same guidance the studio's own
  `dir="auto"`/`<bdi>` usage elsewhere already follows).
- **Mechanism → shipped control:** `publishIndexHtml` (`publish.ts:686`) hard-codes
  `'<html lang="en">'`. The studio already computes per-document Arabic-content facts
  elsewhere (`arabicScriptShare`, `PREDOMINANTLY_ARABIC_SHARE` — reused by COMIC-010's bidi
  check, ADR 0066) — the SAME predicate could decide whether the index page (whose content is
  now mostly the PROJECT'S OWN TITLE and per-item notes, mixed-language) should declare
  `lang="ar" dir="rtl"` instead, or stay `lang="en"` when the recipe's own English notes
  dominate the page regardless of the project's language.
- **NEW surface?** No.
- **Open question / fork:** the index page is inherently BILINGUAL in practice (the recipe's
  own item notes/labels are English; the project title and per-document titles may be Arabic,
  already individually marked `dir="auto"`/`<bdi>` at `publish.ts:706,711` — correct per-element
  bidi isolation already). Two readings: (a) leave the page-level `lang="en"` alone (the
  STRUCTURAL/instructional prose — folder labels, "Not in this folder," the SHA-256 footer — is
  genuinely English, and per-element `dir="auto"` already handles the Arabic parts correctly,
  which is the W3C-endorsed mixed-content pattern); or (b) compute the page's dominant language
  and switch the top-level `lang` attribute using the existing `arabicScriptShare` predicate.
  **Present both — (a) may already be correct as shipped**, given the existing per-element
  isolation; this item may be closer to "verify, not build" than C-083.13/.14 are.
- **[NO-BYTES]** if (a) is confirmed correct as-is; **[BYTES]** if (b) is chosen.

### 13. C-083.13 — index page prints a raw, undated ISO timestamp

- **Real source:** the studio's OWN shipped pattern for exactly this problem, used in at least
  four other places in the SAME app: `InspectorTab.tsx:578-587` (`formatDate`, `d.toLocaleString
  ([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })`),
  `LineageLine.tsx:47` (`date.toLocaleString()`), `VersionComparisonLens.tsx:14` and
  `VersionsTab.tsx:117` (both `new Date(v.createdAt).toLocaleString()`). C-067
  (`FIX-PHASES.md`) is the SAME defect class already named elsewhere in the app ("the same
  saved version shows a raw ISO timestamp... and a localized one two lines below").
- **Mechanism → shipped control:** `publishIndexHtml` (`publish.ts:712`) prints
  `escapeHtml(options.generatedAt)` directly — `generatedAt` arrives as `new
  Date().toISOString()` from `PublishView.tsx:369`. That raw ISO string is ALSO used as the
  ZIP's own timestamp input (`publish.ts:889`, `zipArchive(entries, options.generatedAt)`) —
  so the fix is at the DISPLAY point only (`publish.ts:712`), not the generation point: format
  for the sentence with the same `toLocaleString()` call the rest of the app already uses,
  while `publishArchive`/`zipArchive` keep receiving the raw ISO string unchanged.
- **NEW surface?** No — reuses an existing in-house pattern already applied four times over.
- **[BYTES]** — index.html's one sentence changes.

### 14. C-083.14 — 42 files share 10 descriptions (multi-file items repeat one note)

- **Real source:** **RO-Crate**/**BagIt** conventions again — both formats attach a description
  to each individual FILE entity in the manifest, never one description shared across a group
  of files. (New corpus entry, `archival-package-manifests-and-multilingual-html.md`, records
  this alongside item 12/13's `lang` finding.)
- **Mechanism → shipped control:** the root cause is the TYPE shape, not the rendering:
  `PublishItem.note: string` (`publish.ts:100`) is ONE note per ITEM, and several items carry
  MULTIPLE `PublishFile`s that share it verbatim — e.g. the `shot-list` item
  (`publishRecipes.ts:100-110`) has one `note` for both `shot-list.csv` AND `shot-list.html`;
  the `packaging` item (`:77-91`) has ONE note ("Title options, thumbnail words, the
  description, the chapters, the tags and the pinned comment") shared across SIX distinct
  files. `publishIndexHtml` (`publish.ts:645`) renders `item.note` per row — it has no
  per-file note to fall back to even if one existed.
- **NEW surface?** No UI surface — a small type extension: `PublishFile.note?: string`
  (`publish.ts:77-82`), read by `publishIndexHtml` as `file.note ?? item.note` (falls back to
  today's behaviour when absent, so this is backward-compatible pack data, not a breaking
  change), and populated per-file in `publishRecipes.ts` for the six-way `packaging` item and
  the two-way list items (shot-list, on-screen-text, quote-cards, pronunciation, shorts).
- **[BYTES]** — index.html's per-row descriptions change (more of them, more specific); the
  handed-off content files themselves are untouched.

### 15. C-085 — caption 42-char / dangling-word splitter rules: verify, plus two by-design gaps

- **Real source:** **BBC Subtitle Guidelines** §3.2/§3.4/§3.9 and the **Netflix Timed Text Style
  Guide** — both already cited verbatim in `captions.ts`'s own header comment (`captions.ts:
  1-45`), which is the file's existing, correct research base. No new source needed.
- **Mechanism → shipped control:** `wrapWords` (`captions.ts:94-122`) and `balancePair`
  (`captions.ts:129-140`), consumed by `captionsFromSections` (`:152-170`). FIX-PHASES already
  names the two BY-DESIGN gaps precisely, and reading the code confirms both:
  1. **A single word longer than the limit over-runs the line** (`captions.ts:111`, `if
     (line.length > 0 && ...)` — a lone long word is never split, by design, per the file's own
     comment: "an over-long line is a caption a human will fix, while a word sliced in half is
     damage").
  2. **A leftover single-line cue is never balanced** — `balancePair` (`:130`) only acts when
     `lines.length === 2`; a cue left with exactly one line after grouping is untouched (this
     is structurally correct — there is nothing to "balance" a single line against — but it
     means a genuinely short trailing cue can look sparse next to its neighbours).
- **NEW surface?** No.
- **This item is VERIFY, not build.** Both gaps are already correctly documented as deliberate
  in the code's own comments and match FIX-PHASES's description exactly. The Phase-8 obligation
  is a real-output check (representative Arabic + English scripts, confirm actual caption files
  read acceptably) rather than a code change — unless the verification pass finds the gaps
  worse in practice than the by-design reasoning assumed.
- **[NO-BYTES]** unless verification finds a real defect requiring a code change.

### 16. C-083.6/.8/.9/.10 — data-origin items: optional UX warnings only, not serializer fixes

- Per FIX-PHASES's own classification: local machine path in two files, empty pronunciation
  IPA, Arabic-only respelling, one pronunciation row that is actually a source note — **all
  four reproduce the writer's OWN input faithfully.** The serializers are not wrong; the
  DATA the writer entered is incomplete or mismatched for its declared field. Any fix here is
  an in-app UX warning (a Findings-style check, or an inline field hint) at the point of ENTRY,
  not a change to any hand-off serializer.
- **Recommendation: out of Phase 8's packet work**, flagged for whoever next touches the
  Pronunciation deliverable UI (already the subject of the separate, in-progress "pronunciation
  reshaping" pass per `roadmap.md`/`efficient-build-mode-2026-08-21.md` — the natural home for
  an entry-time warning, not the packet builder).
- **[NO-BYTES]** — no packet change proposed here.

### 17. B10 — per-language caption files in the Hand-off packet (Batch B)

- **Real source:** none new — the studio's own already-shipped per-language caption generation
  (`translationCaptionsText`, `deliverableExports.ts:423-431`) is the mechanism; this item is
  purely about REACHING the packet, not deriving anything new.
- **Mechanism → shipped control:** `translationCaptionsText(doc, translation, labels)` already
  exists and already handles do-not-translate verbatim phrases (LEX-037, `:433-457`). The
  packet's registry is currently a STATIC list (`PUBLISH_SERIALIZERS`, `publish.ts:209`, one
  entry per artifact id) — it cannot represent "one file per translation" because the number of
  translations is a runtime fact about the document, not a fixed id. `buildPublishRegistry`
  (`publish.ts:454-503`) is the natural place to loop `document.translations ?? []` and push
  one dynamically-named artifact per language, alongside the existing static loop.
- **NEW surface?** No UI surface for the base case (per-language files just appear in the
  folder once any translation exists) — a small `PublishView.tsx` question of whether to also
  show them as individually tickable rows (Premiere/Resolve precedent again: every deliverable
  is a checkbox) or as one bundled "Captions (per language)" item covering all languages at
  once (closer to how `shorts`/`pronunciation` currently bundle CSV+HTML as one item).
  **Present both; recommend bundling as one item** (consistent with how every other multi-file
  item in the recipe already behaves) unless the owner wants per-language opt-out.
- **[BYTES]** — new files appear in `03-deliverables/` for any project with translations; this
  is the largest packet-shape change in Phase 8.

### 18. B11 — the packet ships a headed, row-less shot-list CSV for an unmarked script

- **Real source:** none new — the same BagIt/RO-Crate "an empty file is worse than no file"
  principle already governing every other item's empty-gate (`publish.ts:356-366`'s own stated
  reasoning).
- **Mechanism → shipped control:** `publish.ts:270-274`'s own comment states the gate is KEPT
  AS SHIPPED on purpose pending this exact decision: `shot-list.csv`/`-html` ship whenever
  `document.sections.length > 0` (`:275-278`), which is now near-always true, unlike the
  "one row per section" reasoning the gate was originally written under (superseded by the
  ADR 0025 addendum's per-marked-passage grain).
- **NEW surface?** No — a one-line change to the two `PUBLISH_SERIALIZERS` entries, switching
  the gate from `document.sections.length > 0` to "at least one shot row exists"
  (`shotListRows(document, deliverablesOf(document)).length > 0`), consistent with how
  `hasScreenNotes`/`hasShorts`/`hasTerms` already gate their siblings on ROW presence, not
  section presence.
- **Fork, present not decide:** (a) omit the file entirely when no rows exist (matches every
  other list deliverable's behaviour, and closes B11 exactly as its own text proposes); or
  (b) keep shipping the headed-empty file but state PLAINLY inside it (and/or in the
  readiness checklist, item 1) that it is empty by design — "no passages are marked yet." **(a)
  is the grounded, consistent choice** (matches the pattern every sibling list already
  follows) unless the owner specifically wants an always-present placeholder file.
- **This is the SAME item C-082 (item 7) reasons about for Newsletter/Thread/Article** — once
  format-true sets remove the shot-list item from non-teleprompter formats, B11 only remains
  live for a genuine Video-script/Short with literally zero marked passages, a narrower case.
- **[BYTES]** if (a) is chosen (fewer files in some packets); **[BYTES]** if (b) is chosen too
  (new stated text).

### 19. Shorts CSV position/front-time column (ADR 0051's deferred column, folded into Batch B)

- **Real source:** broadcast **rundown front-time/back-time** columns — the same convention
  already cited and used for `derivedChapters` (packaging.ts's own docs, and the corpus entry
  `research/timing-runtime-and-position.md`, "the studio ALREADY derives exactly this for
  chapters... but confines it to Packaging").
- **Mechanism → shipped control:** `sectionFrontTimeSeconds` (`packages/core/src/document.ts:
  2222`) and `frontTimes` (`packages/core/src/runtime.ts:113`) are ALREADY the exact arithmetic
  `derivedChapters` (`packaging.ts:504`) uses for its own `startSeconds` per section — a
  Short's position along the script is the SAME number, just read for a `reel === true`
  section instead of every section. `shortsTable`/`shortsCsv`
  (`deliverableExports.ts:516-562`) currently has NO position column — only `ordinal` (list
  position among shorts, not script position) and `duration`.
- **NEW surface?** No new arithmetic — a new CSV column, `columns.position` (or similar, named
  in `DeliverableExportLabels.shortColumns`), populated from `sectionFrontTimeSeconds(doc,
  section, ...)`, formatted with the SAME `~` estimate-honesty convention `formatFrontTime`
  already carries (ADR 0051) — never presented as a measured time.
- **[BYTES]** — `shorts.csv`/`shorts.html` gain a column.

---

## Forks summary (present, do not decide — the owner/builder chooses)

| # | Fork | Option A | Option B |
|---|---|---|---|
| 2 | QUALITY-002 "destination" | Satisfied by existing selection + FILM-009 presets (recommended) | New "who is this for" field/label |
| 5 | C-066 residual for real unnamed sections | Keep "Untitled section" (consistent, ADR 0039) — recommended | Use an ordinal in handed-off files only |
| 7 | C-082 discriminator | Gate on `Format.editorSurface === 'teleprompter'` (zero new fields) | New `PublishItem.formats?` pack field (more explicit) |
| 11 | C-083.11 header language | Translate the 4 header lines per language | Keep English, sharpen the "[INSTRUCTIONS]" framing (recommended, cheaper) |
| 12 | C-083.12 index `lang` | Leave `lang="en"` — per-element `dir="auto"`/`<bdi>` already correct (recommend verify-first) | Compute dominant language, switch top-level `lang` |
| 17 | B10 per-language captions in UI | Bundle as one bundled item (recommended, matches every sibling) | Per-language tickable rows |
| 18 | B11 empty shot-list | Omit file when no rows exist (recommended, matches every sibling) | Keep headed-empty file, state "empty by design" |

## ADR 0013 placement (workspace law)

Every item above lands inside the **Deliverables** slice of ADR 0013 (Navigator ·
Canvas/Lenses · Inspector · Shelf · **Deliverables**) — specifically the existing
`publish`/Hand-off surface already inside it (`PublishView.tsx`, `HandoffView.tsx`). **Nothing
in this phase proposes a new top-level container.** The one genuinely new interactive element
(item 4's turnover-preset picker) is a control INSIDE the existing Publish view, not a new
Shelf tab or Inspector panel — consistent with the container-budget rule.

## `PUBLISH_BUILDER_REVISION` bump — what changes packet bytes

Current value: `'2026-08-22b'` (`publish.ts:411`). Items flagged **[BYTES]** above — 6 (editor
handoff), 7 (format-true sets), 8 (runtime line), 9 (chapters cross-ref), 10 (quote marks), 11
(caption header), 13 (index date), 14 (per-file descriptions), 17 (per-language captions), 18
(shot-list gate), 19 (shorts position column) — all change what a recipient's folder contains
or reads, so ADR 0021 §5 requires ONE new revision string covering the whole phase (not one per
item — "do the packet once"). Recommend `'2026-08-23'` (next calendar day) unless the phase
ships same-day as this grounding, in which case a same-day letter suffix on `'2026-08-22b'`
(→ `'2026-08-22c'`) per the existing convention. The comment block above the constant
(`publish.ts:385-410`) should gain one dated paragraph summarizing the whole phase's byte
changes, matching its own existing style — not one paragraph per item.

## File footprint P8's build will touch

- `packages/core/src/publish.ts` — `PublishItem`/`PublishFile` types (item 14), `PUBLISH_
  SERIALIZERS` (items 7, 18), `publishIndexHtml` (items 3, 8, 12, 13, 14), `publishPreflight`
  (item 1), `PUBLISH_BUILDER_REVISION` (all bytes items), `buildPublishRegistry` (items 7, 17).
- `packages/core/src/deliverableExports.ts` — `handoffSectionHtml` (item 6), `onScreenTextTable`
  (item 6), `quoteCardsText` (item 10), `captionFile` (item 11), `shortsTable`/`shortsCsv`
  (item 19).
- `packages/packs/src/publishRecipes.ts` — per-file `note`s (item 14), `turnoverPresets` data
  (item 4), any format-scoping data if fork (b) is chosen for item 7.
- `packages/packs/src/formats.ts` — read-only reference for item 7's `editorSurface` fork (a).
- `packages/packs/src/deliverableSpecs.ts` — `shortColumns`/caption header labels (items 6, 11,
  19).
- `apps/studio/src/pages/editor/publish/PublishView.tsx` — preflight extension (item 1),
  confirmation line (item 2), turnover-preset picker (item 4).
- **New test coverage**, per the existing pattern: `packages/core/src/publish.test.ts` and
  `packages/core/src/deliverables.test.ts` already assert builder-revision independence
  (`deliverables.test.ts:192`) — extend both, not a new test file.
- **Records:** an ADR (or a small set — the phase may split into "format-true sets" + "packet
  honesty/readiness" + "Batch B revision" as separate ADRs sharing one commit, or one combined
  ADR; builder's call at implementation time), `roadmap.md`, `NOW.md`, `HANDOFF.md`,
  `OPEN-QUESTIONS.md` (close B10/B11, remove the C-083 DECIDED-pending-build line once shipped).

## Elements with no real precedent found

None. Every item above maps to either a real external convention (BagIt/RO-Crate, YouTube's
chapter mechanism, BBC/Netflix caption rules, W3C `lang`/`dir` guidance, InDesign Preflight,
film turnover practice) or an already-shipped in-house pattern doing the identical job
elsewhere in this same codebase.

## What fights the studio's pre-production identity

None, as specified. QUALITY-002's "destination" sub-noun is the one place a naive build could
drift toward inventing a recipient/sending concept this local-first, account-less, pre-shoot
tool has no real place for — flagged explicitly in item 2 rather than built.
