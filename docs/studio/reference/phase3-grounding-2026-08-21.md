# Phase 3 — Arabic & translation wave 1: the grounded build spec (2026-08-21)

**What this is.** The durable, on-disk build spec for the ten Arabic/translation features
the owner adopted (Atlas Theme 1). Each feature's REAL implementation was pulled from
open-source code and the actual standards (five research passes, 2026-08-21) and mapped to a
control the studio **already ships** — so no session or subagent needs to re-research or
invent anything. Implement to this spec exactly. If it isn't here, ask; don't imagine.

**Why it exists.** The owner's hard rule (2026-08-21): *"they are already implemented in
GitHub / real products — get the implementation of each one, then code, and see how it sits
here. Do not invent. If I see any element or form or button that is not standard and visually
familiar I'm going to be extremely devastated."* So every feature below names the real source
AND the shipped studio control it reuses. **Zero new visual controls across all ten.**

## Standing rules (apply to every feature)

- **No invented UI.** Reuse only a control the studio already ships (named per feature). The
  four guard tables fail the build on invention: `vocabulary.test.ts` (one word one meaning),
  `patterns.test.ts` (one pattern one implementation — single-choice = real `<input
  type="radio">`, etc.), `precedents.test.ts` (every surface file's head comment cites a real
  corpus entry that exists on disk), `standingProse.test.ts` (no undeclared unconditional
  `.w-note`). A `PostToolUse` a11y hook runs after every write under `apps/studio`/`packages/ui`.
- **No machine translation, no AI, no scores/verdicts/colour grades** (ADR 0004 — a coverage or
  staleness readout is a plain labelled fact, never a grade).
- **Content is EN + Arabic with real bidi.** Use `dir="auto"` on inputs; wrap displayed strings
  in `<Bidi>` (`@katib/ui`).
- **Each feature = its own ADR + gate-green commit.** Full gate IN ORDER: `pnpm -r typecheck` ·
  `pnpm --filter @katib/core test` · `pnpm --filter @katib/studio test -- --maxWorkers=3` ·
  `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` · `node
  tools/check-studio-feature-register.mjs` · `pnpm run studio:a11y` · `git diff --check`.
- **Records in the same commit:** the ADR, the corpus entry (findings written back), and the
  one-liners in `roadmap.md` (Phase 3 shipping log), `NOW.md`, `HANDOFF.md`,
  `STUDIO-IDEA-ATLAS.md` (exceptions registry: the feature's id → ADOPTED · SHIPPED), and this
  file's build-order table (`phase-launchers-2026-08-21.md`). **No `FR-U###` row moves** — these
  are Atlas ids, not recovered capabilities.
- **Fresh-tab verify EN + AR** when observable (dev server `pnpm --filter @katib/studio dev` →
  5175). Take a screenshot FIRST (the pane reads viewport 0 until then); keep a positive control
  beside every negative reading (HANDOFF constraint 7 — ~22 harness blindnesses).
- **A landmine learned on LANG-009:** editing `DeliverablesView.tsx` shifts line numbers, which
  breaks `standingProse.test.ts` rows that pin `.w-note` lines by number (currently DeliverablesView
  rows at TABLE lines ~106/112/119/126 → source lines 205/483/549/1029) and the `designTokens.test.ts`
  guard rejects any `var(--w-*)` token that doesn't exist (there is NO `--w-space-5`; steps are
  1/2/3/4/6/8). Re-grep the actual `.w-note` lines and update those rows in the same commit.

## The grain decision (owner, 2026-08-21)

Three features point AT the text. **Do-not-translate = EXACT PHRASE** (a brand name is a phrase;
that's what the web's `translate="no"` marks — reuse the studio's `RangeAnchor` passage-mark
machinery). **Translator's note and the stale flag = WHOLE SECTION** (stable `sectionId`,
matching ADR 0053; simplest and drift-free).

## Owner decisions mid-phase (2026-08-21) — READ THESE, they change several features

The owner questioned the Pronunciation surface and steered the translation set. Binding:

1. **Language is CHOSEN from a list, not handwritten** (settles ADR 0053's named-open question).
   The Translations "Add a language" step becomes a real language PICKER over comprehensive
   language DATA (the way YouTube/Amara/subtitle tools pick a language) — a stored language CODE
   + display name, not the free-text `language: string` ADR 0053 shipped. This is the ONLY way to
   reliably know a translation is Arabic. Pack DATA (ADR 0002); tolerant read of an old free-text
   value. This is now part of **LANG-011**.
2. **Register (LANG-011) shows ONLY when the chosen language is Arabic.** It gates on the chosen
   language's code (Arabic macrolanguage/variants), the "gate on the real condition" rule — never
   for a non-Arabic language, never on typed text.
3. **Numerals (LEX-015) gate the SAME way** — Arabic-Indic digits are Arabic-only, so the numeral
   profile appears only when the chosen language is Arabic. Fold it in with the register/language
   work rather than as a standalone always-present control.
4. **Pronunciation is reshaped, its own pass (NOT the field additions):** the guide moves to live
   INLINE in the script, anchored to the word (like a comment/shot-mark, the trade's
   at-first-mention convention — `research/pronunciation-guides.md`'s open decision, now DECIDED),
   AND is surfaced in the TELEPROMPTER (the owner accepted the teleprompter crossing toward the
   read). It travels in the Hand off. LEX-027 (stress hint + variant) folds into that reshaping —
   do NOT bolt more fields onto the detached list. LEX-016 (transliteration) already shipped as a
   valid field in any shape (ADR 0065).
5. **The immediate build set the owner named, in build order:** COMIC-010 (bidi hygiene — fully
   independent) → LANG-011 (language picker + register, Arabic-gated) → LEX-035 (source-change
   staleness) → LEX-038 (marks survive). LEX-015 folds into LANG-011's Arabic-gate. The
   translator's note (LEX-036) and do-not-translate (LEX-037) are queued after, pending the owner.

## Reference implementation already shipped: LANG-009 (ADR 0064)

The untranslated-sections readout is the pattern to copy for shape/records: a pure core reader
`translationCoverage(sections, translations)` in `translations.ts` (tested in
`readAndRecord.test.ts`), rendered in the `Translations` component of `DeliverablesView.tsx`
reusing `.dl-table` + the source-lineage Coverage lens honesty (`CoverageView.tsx` — tick for
present, muted dash for absent, "presence, not a verdict"). Corpus findings written into
`research/transcripts-captions-and-translation.md` ("Translation coverage / progress views").

---

## Recommended order (cheapest-first, corrected by grounding)

Grounding showed do-not-translate at exact-phrase grain is the HEAVIEST (a new anchored passage
family), so it moved LAST — the phase's own "cheapest first" principle, applied to what grounding
revealed. Order: **LEX-016 → LEX-027 → LEX-015 → LANG-011 → LEX-036 → LEX-035 → LEX-038 →
COMIC-010 → LEX-037.**

---

## LEX-016 — Transliteration field (Pronunciation)

- **What:** each pronunciation entry gains an optional transliteration — the Latin-letter written
  form of an Arabic name (or vice-versa), distinct from the "say it like" respelling and the IPA.
- **Real source:** Library of Congress **ALA-LC romanization tables**
  (https://www.loc.gov/catdir/cpso/roman.html, Arabic:
  https://www.loc.gov/catdir/cpso/roman_arabic.html), **MARC 21 field 880** "Alternate Graphic
  Representation" (https://www.loc.gov/marc/bibliographic/bd880.html — a name held in two scripts,
  linked by $6), **BGN/PCGN** (transliteration is a WRITTEN-FORM mapping, explicitly *not* a
  pronunciation guide). Transliteration ≠ transcription/respelling — confirmed by all three.
- **Reuses (shipped):** one more `<input className="ed-input ed-input--well dl-input" dir="auto">`
  in the Pronunciation row, identical to "Say it like" (`DeliverablesView.tsx` Pronunciation()
  ~802-878; the three existing inputs ~825-863). CSS `.dl-term` grid (`deliverables.css` ~298-308)
  goes 3→4 flexible columns + auto; the existing `@container (max-width: 40rem)` single-column
  collapse already covers narrow. **No new control.**
- **Model:** add `transliteration?: string` to `PronunciationTerm` (`documentDeliverables.ts`
  ~176-183), residue-free exactly like `ipa?` — extend `setPronunciationField`'s field union with
  the same delete-when-blank branch (~544-568). Read tolerantly in `readTerms` (~386-411).
- **Exports:** add a "Transliteration" column to `pronunciationTable` (`deliverableExports.ts`
  ~433-440) — feeds both `pronunciationCsv` and `pronunciationHtml` from the one function.
- **Guards/corpus:** write a NEW corpus entry `research/transliteration-and-romanization.md`
  (ALA-LC / MARC 880 / BGN-PCGN / transliteration≠pronunciation, dated, sources), and add a
  `Precedent:` line to the Pronunciation surface in `DeliverablesView.tsx`'s head citing it (the
  head comment currently says pronunciation precedent is "not reached yet" — fix that). No
  vocabulary collision ("transliteration").
- **New-control risk:** none.

## LEX-027 — Richer pronunciation entries (stress hint + variant)

- **What:** teach the broadcaster CAPS-for-stress convention in place (a HINT, never enforced),
  and add an optional "variant/dialect" field (which reading this is for).
- **Real source:** already in the corpus — `research/pronunciation-guides.md` (BBC Pronunciation
  Unit + AP: hyphenated syllables, CAPS for stress; read it, cite it, don't re-buy). Variant is
  dictionary-grounded (Oxford/OED per-entry variety labels; the BBC Unit also records a person's
  own preferred pronunciation) — **open-ended, so a free-text `<input>`, NOT a hardcoded enum**.
- **Reuses (shipped):** the existing respelling `<input>` (change placeholder toward a hyphenated
  CAPS example like `chur-NOH-bil`; add the CAPS-for-stress line to the `deliverable.pronunciation`
  help topic in `helpContent.ts`), plus one more free-text `<input>` for the variant. **No new
  control; do NOT add a `<select>` enum of dialects** (would invent a closed list the studio can't own).
- **Model:** add `variant?: string` to `PronunciationTerm`, residue-free like `ipa`/`transliteration`.
  CAPS-for-stress is UI copy only — never parse/validate/auto-capitalize (the model comment already
  forbids guessing pronunciation, `documentDeliverables.ts` ~171-173).
- **Exports:** add a "Variant" column to `pronunciationTable`.
- **Guards/corpus:** cite `research/pronunciation-guides.md`; note the variant field is
  dictionary-grounded/optional/open-text in the ADR. With LEX-016 the row reaches ~5 fields —
  consider raising the 40rem collapse threshold (a CSS value, not a new control).
- **New-control risk:** none, provided variant is a plain `<input>`.

## LEX-015 — Numeral display profile (per language)

- **What:** per language, choose the numeral family to DISPLAY — Western (`latn`), Arabic-Indic
  (`arab`), Extended/Eastern (`arabext`). Display only; the stored value never changes. **Three
  options, not two.**
- **Real source:** Unicode CLDR numbering systems / UTS #35 LDML Part 3
  (https://unicode.org/reports/tr35/tr35-numbers.html); MDN `Intl.NumberFormat` `numberingSystem`
  (https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat).
  Ranges: `latn` U+0030-0039, `arab` U+0660-0669, `arabext` U+06F0-06F9 — contiguous, so a constant
  codepoint offset. Use the DIGIT-MAP (not `Intl.NumberFormat`) because captions/prose are strings
  with digits embedded among words:
  `text.replace(/[0-9]/g, d => String.fromCodePoint(base + d.charCodeAt(0) - 0x30))`, base
  `{latn:0x30, arab:0x660, arabext:0x6f0}`. Apply at DISPLAY only (caption cue lines, previews) —
  never mutate `Section.body` or a stored translation string.
- **Reuses (shipped):** a native `<select>` mirroring the Captions language switcher
  (`DeliverablesView.tsx` ~492-508, `.dl-lang` + `.dl-lang__select`). (`ChipRadioGroup` is the
  alternative for always-visible chips; the `<select>` matches the adjacent language pickers and is
  lowest-risk.) Put a small live preview beside it. **No new control.** Note `patterns.test.ts` only
  forbids hand-rolled radios; a native `<select>` is fine.
- **Model:** a new core primitive `toNumerals(text, system)` in core (its own file or `runtime.ts`),
  tested. The profile is `numerals?: 'latn'|'arab'|'arabext'` on the `Translation` (per language),
  residue-free; the script's own default can be `latn`. Existing readouts pinned to
  `toLocaleString('en-US')` confirm a render-time map is the clean override.
- **Guards/corpus:** new corpus entry section in `research/rtl-and-localization.md` (CLDR numbering
  systems + the digit map), cite it. Vocabulary: "numerals"/"Arabic-Indic" fine.
- **New-control risk:** none. Avoid a CSS-only digit swap (CSS can't remap digit codepoints).

## LANG-011 — Register tag (per language)

- **What:** tag a language with its register — Modern Standard Arabic (Fusha), or a named dialect.
  A declared, authored choice; never machine-detected, never scored.
- **Real source (web-checked):** BCP 47 / IANA subtag registry — Arabic varieties each have a
  subtag: `ar` (MSA), `arz` (Egyptian), `apc` (Levantine — **`ajp` is DEPRECATED → use `apc`**),
  `afb` (Gulf), `ary` (Maghrebi/Moroccan) (https://www.iana.org/assignments/language-subtag-registry;
  W3C https://www.w3.org/International/questions/qa-choosing-language-tags). Subtitle practice: MSA
  for pan-Arab reach, dialect for conversational content.
- **Reuses (shipped):** a native `<select>` exactly like the Captions language switcher / shot-list
  delivery+footage selects, placed on the Translations language row (`.dl-tr-lang-row`,
  `DeliverablesView.tsx` ~724-768). Options are pack DATA, same shape as `footageTypes`/`deliveryMarks`
  in `packages/packs/src/deliverableSpecs.ts` (~296-315), with a `registerLabel(profile, id)` helper
  copying `footageTypeLabel`/`deliveryMarkLabel` (~456-462); stored id = the BCP 47 subtag, label
  writer-friendly. **No new control.**
- **Model:** `register?: string` on `Translation`, residue-free, read tolerantly; core never
  interprets it (same posture as `footageType`/`delivery`).
- **Guards/corpus:** new corpus entry `research/register-and-language-variety.md` (BCP 47 Arabic
  subtags + MSA-vs-dialect subtitle practice, dated), cite it on the surface. `formal`/`conversational`
  is a register AXIS orthogonal to variety — model as the same small vocab, don't add a 2nd control.
- **New-control risk:** none (the datalist combobox `InspectorTab.tsx` ~224-239 is the fallback only
  if free-text registers are required).

## LEX-036 — Translator's note (whole section)

- **What:** a short note the writer leaves for the translator on a section; rides beside the pair;
  travels into the hand-off packet.
- **Real source:** XLIFF 2.0 `<note>` element (OASIS
  https://docs.oasis-open.org/xliff/xliff-core/v2.0/os/xliff-core-v2.0-os.html — a per-unit note,
  optional `appliesTo` source/target); gettext PO `#.` translator comments
  (https://www.gnu.org/software/gettext/manual/html_node/PO-Files.html); Crowdin "context", memoQ/
  Trados segment comments (corpus). The note sits above/beside the segment pair, never a separate screen.
- **Grain:** WHOLE SECTION (owner decision). A note per section, source-side, shown for that section
  regardless of which language is selected (it's guidance about the source, relevant to all languages).
- **Reuses (shipped):** the same `<textarea className="ed-input …">` translations use, revealed by an
  "Add a note" button in the exact shape of Pronunciation's "Add a term" / Translations' "Add a
  language" (`ed-control dl-btn`). Show it at the section group row in the grid. **No new control; do
  NOT build a comment-thread/popover.**
- **Model:** a per-section note store. Simplest: `translatorNotes?: Record<sectionId, string>` on the
  document (parallel to how other per-section records key off `sectionId`), residue-free (blank
  deletes the key). New core file `translatorNotes.ts` (or fold into `translations.ts`) with
  add/set/remove + a tolerant reader, tested.
- **Hand-off:** attach in `editorHandoffHtml`/`handoffSectionHtml` (`deliverableExports.ts` ~546-620)
  — the per-section walk that already carries lower-thirds/quote-cards/pronunciation
  (`publish.deliverables.handoff` serializer, `publish.ts` ~269). Bump `PUBLISH_BUILDER_REVISION` per
  ADR 0021 if the packet bytes change.
- **Guards/corpus:** new corpus entry `research/translator-notes-and-non-translatables.md` (XLIFF
  `<note>`, gettext comments; shared with LEX-037), cite it. **Vocabulary: "note" is overloaded**
  (`ScreenNote`, the shot "Notes" column, `dl-note`) — label it **"Note for the translator"**, and
  check `vocabulary.test.ts`.
- **New-control risk:** none.

## LEX-035 — Source-change staleness flag (whole section)

- **What:** edit the English of a section → that section's translations flag "source changed —
  re-check". Never overwrites or re-translates; cleared only by a human ("Mark reviewed").
- **Real source:** gettext PO **"fuzzy"** flag — the canonical decades-old implementation: set by
  `msgmerge` when the source changed, stored as metadata (`#, fuzzy`) that leaves the translation
  text intact, cleared only by a human, treated as untranslated by `msgfmt`
  (https://www.gnu.org/software/gettext/manual/html_node/Fuzzy-Entries.html). Weblate "Needs editing",
  Poedit "Needs Work" are the same flag. NOT the TM "fuzzy match %" (that's a score — out).
- **Grain:** WHOLE SECTION (owner decision; the model stores no per-paragraph identity).
- **Mechanism (mirrors gettext):** per translated section per language, store a fingerprint of the
  source `section.body` captured when that section's translation was last confirmed (store the exact
  reviewed source string — the studio's own anchor precedent stores raw `quote` for exactly this
  compare; a hash is the lighter alt). At READ time, if current `section.body` ≠ stored fingerprint →
  "Source changed — re-check". "Mark reviewed" re-captures. **Honest limit (state plainly):**
  section-grain flags the whole section, not the exact paragraph.
- **Reuses (shipped):** the shot list's DETACHED warning — `<span className="w-note w-note--loud
  dl-warn dl-warn--inline">…</span>` (`DeliverablesView.tsx` ~347-351, CSS `.dl-warn` ~68-77): a plain
  sentence in reading ink, NO colour verdict, NO badge. Swap wording to "Source changed — re-check."
  "Mark reviewed" is a plain `.dl-btn`/`.dl-btn--quiet`. **No new control. Do NOT surface the jargon
  "fuzzy"/"Needs editing", and never a colour/dot.**
- **Model:** one optional parallel map per `Translation`, e.g. `reviewedSource?: Record<sectionId,
  string>`, residue-free. New core reader `translationStaleness(section, translation)` (or a
  per-section helper), tested in both directions.
- **Guards/corpus:** add the fuzzy-flag findings to `research/transcripts-captions-and-translation.md`
  (a "Source-change staleness" section, dated), cite it.
- **New-control risk:** none.

## LEX-038 — Marks survive translation (read-only display)

- **What:** when a source paragraph carries a comment or a shot-list mark, show that in the
  Translations grid so translating a line doesn't hide the notes on it. **No new data — it reads
  existing anchors.**
- **Real source:** XLIFF 2.0 inline elements (`<pc>`/`<ph>`/`<mrk>`) — the target MUST reuse the
  source inline elements' ids ("a mark is an identity that survives translation"), enforced by tag
  verification (Trados/memoQ)
  (https://docs.oasis-open.org/xliff/xliff-core/v2.0/os/xliff-core-v2.0-os.html). The annotation is a
  persistent, clickable indicator on the source segment — NOT hover icons (corpus
  `annotated-text-interaction.md` refuted hover), NOT N tints (the record side disambiguates).
- **Reuses (shipped):** the `.dl-locator` button (`DeliverablesView.tsx` ~327/340/1007) as the
  per-paragraph mark handle on `.dl-tr-source`, and a `w-stamp` count badge (~473/1018). Both already
  in this file. **No new control.**
- **Data/logic:** the `Translations` component already receives `document` (→ `doc.comments`,
  `doc.passageLinks`) and `deliverables` (→ `.screenNotes`, `.shots`). Per section, the queries exist:
  `rangeCommentsForSection(doc, sectionId)` (`document.ts` ~832), `screenNotesForSection` /
  `shotRowsForSection` (`documentDeliverables.ts` ~753/630), and `passageLinks` filtered by section.
  Map a paragraph → its records by UTF-16 offset: paragraph `i`'s range in `section.body` from
  `splitBody` accumulation (`sync.ts` ~160: `offset += chunk.text.length + chunk.sep.length`), a
  record belongs when `overlaps({start,end},{start_i,end_i})` (`overlaps` exists,
  `documentDeliverables.ts` ~883 — export it or inline). Marks anchor SOURCE-side; the target string
  has none. "Survive" = surface the source paragraph's marks beside the target field.
- **Guards/corpus:** cite `annotated-text-interaction.md` + the XLIFF inline finding (add to the
  translations corpus entry). No new writer-facing noun.
- **New-control risk:** none (avoid hover icons and text tints — use the shipped count badge + click).

## COMIC-010 — RTL / bidi hygiene check (new Findings check)

- **What:** a pull-only check over the script's own text listing bidi hazards, each with a jump link.
  A plain findings list, no score, fixes nothing.
- **Real source (web-checked):** Unicode UAX #9 (https://www.unicode.org/reports/tr9/); W3C i18n bidi
  guidance (https://www.w3.org/International/questions/qa-bidi-unicode-controls.en.html — mixed
  direction "spillover" without isolation; isolates RLI U+2067 / LRI U+2066 / FSI U+2068 / PDI U+2069
  are correct, legacy embeddings/overrides RLE/LRE/RLO/LRO/PDF should be flagged); "Trojan Source"
  detectors + GitHub/GCC bidi warnings flag the `Bidi_Control` set. Two hazard classes: (i) invisible
  bidi control/format chars present (U+061C, 200E, 200F, 202A-202E, 2066-2069 — the `Bidi_Control`
  property); (ii) an un-isolated Latin/digit run inside an Arabic-dominant paragraph.
- **Reuses (shipped):** the studio ALREADY ships the detector primitives — `BIDI_CONTROL =
  /\p{Bidi_Control}/u` and `arabicScriptShare(text)` / `ARABIC_SCRIPT` in
  `searchNormalization.ts` (~47-80) — and the whole Findings pipeline: add `'bidi'` to the closed
  `CheckId` (`checks.ts` ~20-27), write a pure `findBidiHazards(sectionId, sectionTitle, text):
  CheckFinding[]` beside `findFiller` (~244), add it to the `runChecks` per-section loop (~516-526),
  add a `bidi` label to `CHECK_LABELS` (`FindingsPanel.tsx` ~46-54). It then flows through the filter
  chip / jump-to-section / snippet for free. **No new control.** `<Bidi>` (`packages/ui/src/bidi.tsx`)
  is a render-time isolator (additive, not a duplicate); findings rows already wrap snippets in it.
- **Logic:** read `Section.body` READ-ONLY; report each control char's codepoint+name+offset, and each
  un-isolated Latin/digit run in an Arabic-dominant line. Since `Section.body` never contains isolates
  by construction, any Latin/digit run in an Arabic-dominant paragraph is un-isolated = the hazard.
- **Guards/corpus:** add a "bidi hygiene" section to `research/rtl-and-localization.md` (UAX#9 / W3C /
  trojan-source, dated), cite it. Add "bidi" to the `CheckId` guard tests if any.
- **New-control risk:** none.

## LEX-037 — Do-not-translate (EXACT PHRASE — the heaviest; build last, with care)

- **What:** mark a passage (a brand, a legal name, a quotation) "keep as-is / do not translate", so
  it is kept verbatim rather than translated.
- **Real source:** HTML `translate="no"` (W3C/WHATWG https://www.w3.org/International/questions/qa-translate-flag);
  XLIFF `translate="no"` per unit/segment/`<mrk>`; Weblate `read-only` segment (target present but
  non-editable, source shown). The standard marks a SPAN and keeps it verbatim.
- **Grain:** EXACT PHRASE (owner decision) — reuse the studio's `RangeAnchor` passage-mark machinery,
  the SAME lifecycle comments / screen-notes / shot-rows use (`documentDeliverables.ts` — capture via
  `document.ts`, re-anchor in `updateSection`'s funnel, Cut slice/restore, `.ktb` validation, duplicate/
  import remint). This is why it's the heaviest: a new anchored record family. Mark words → "Keep as-is
  (do not translate)" → an anchored DNT record that detaches visibly if the line is rewritten (ADR 0019).
- **Reuses (shipped):** the marks/annotation surfaces already shipped — the selection route (Insert /
  right-click, like "Shot list"/"Add comment"); a canvas voice via the marks ladder (ADR 0054 — a
  distinct dashed underline, clickable, NOT a new colour verdict); the "Mark as a Short" aria-pressed
  toggle idiom (`InspectorTab.tsx` ~788-796) is the precedent for a binary state (checkbox is reserved
  for multi-select lists here). In the Translations grid, a paragraph containing DNT passages LISTS them
  as "keep verbatim: …" beside the pair (a reference — a plain textarea can't protect an inline span;
  do NOT invent a rich protected-span editor). **No new control type; all surfaces are shipped.**
- **Model:** a new anchored record (e.g. `doNotTranslate?: RangeAnchor[]` on the document, or a
  `DoNotTranslate` record family) mirroring `ScreenNote`/`ShotRow` exactly — reuse `isAnchor`,
  `reanchor…`, slice/restore, remap. Tested like the screen-note lifecycle.
- **Hand-off:** annotate DNT passages "[kept as-is]" in `editorHandoffHtml`/`handoffSectionHtml`, and
  in `translationCaptionsText` emit the source verbatim for a DNT span. Bump `PUBLISH_BUILDER_REVISION`.
- **Guards/corpus:** shares `research/translator-notes-and-non-translatables.md` (translate="no" /
  XLIFF / Weblate read-only). Vocabulary: pick a non-colliding label ("Keep as-is" / "Do not
  translate"); check the table. Precedent line on the new surface.
- **New-control risk:** the "locked" look must be a labelled value + greyed/read-only reference, never a
  padlock-colour badge (ADR 0004). Build this one only after the cheap eight are in, and verify its
  canvas voice + grid display carefully in a fresh tab EN+AR.

---

## How this gets built (execution)

Each remaining feature is handed to a subagent with this spec section, the standing rules, and the
LANG-009 reference commit (`45264fe`). The subagent implements code + tests + CSS + help + the corpus
entry + the record one-liners, runs the FULL gate, fresh-tab-verifies when observable, and reports
back. The coordinator writes or reviews the ADR wording and commits (or verifies the subagent's commit
landed green). The guard tables enforce "no invented UI" mechanically regardless of who types. Nothing
here authorizes changing a decision above — those are the owner's (grain, no-invent, no-MT, no-score).
