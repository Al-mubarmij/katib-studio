# Phase 8 — Hand off completeness — the RE-GROUNDED spec (2026-08-23)

**What this is.** A re-verification of `reference/p8-grounding-2026-08-22.md` against
HEAD `9aa1c0b` (2026-08-23), after last session's drive shipped ADR 0076–0083 and moved
almost every file:line in the old spec. **Method:** every citation below was re-read
from the actual file at HEAD, not carried over from the old spec on trust. Where a line
moved, the new line is given and the old one is not repeated. Where the finding itself
is unchanged, that is stated plainly rather than re-derived from scratch — this is a
re-grounding, not a re-investigation; the old spec's real-world citations (BagIt/
RO-Crate, W3C `lang`/`dir`, YouTube's chapter mechanism, BBC/Netflix caption rules,
InDesign Preflight, film turnover practice, broadcast front-time columns) were already
correct and are reused, cited again below with their corpus entry.

**Already shipped, not re-ground here:**
- **Item 7 (C-082) — format-true deliverable sets.** Shipped 2026-08-23, ADR 0081,
  `isSpokenSurface(format)` in `packages/core/src/publish.ts:196-198`. Verified present
  at HEAD (read in full below).
- **Item 5 (C-066 residual) — CLOSED as a side effect of item 7,** per `NOW.md` and
  `roadmap.md`'s own words: a derived Thread can no longer receive a shot list or
  chapters file at all, so its "Untitled section" shot-list/chapter residual cannot
  recur. **No further action.** (The literal string `'Untitled section'` still ships as
  the studio-wide placeholder fallback everywhere else — `documentDeliverables.ts:1431,
  1462`, `packaging.ts:567`, `deliverableExports.ts:598` — unchanged, and item 5's own
  fork (a) "keep it, it's honest and consistent with ADR 0039" vs (b) "use an ordinal in
  recipient-facing files" is **still presented, not decided**, for the narrower residual
  case of a real Video-script/Short with a writer-left-unnamed section. Recommend (a),
  unchanged from the old spec — costs nothing, stays consistent.)

**Remaining, this document grounds all of them:** items 1, 2, 3, 4, 6, 8, 9, 10, 11, 12,
13, 14, 15, 16, 17, 18, 19 — 17 items, matching `roadmap.md`'s own count ("items 1–4, 6,
8–19 stays sequenced, unbuilt").

**Current state at HEAD**, confirmed by reading the file: `PUBLISH_BUILDER_REVISION =
'2026-08-23b'` (`publish.ts:462`). `publish.ts` is now 1078 lines (was ~1032 when the
old spec cited it); `deliverableExports.ts` is 810 lines; `HandoffView.tsx` 246 lines;
`PublishView.tsx` 674 lines (rebuilt substantially since ADR 0047 §2/§9 — sticky
run-bar, per-document scope, preflight-as-section — the shape every item below extends
is the CURRENT shape, read in full above).

**Guard tables, current state at HEAD (all four read in full):**
- `apps/studio/src/app/vocabulary.test.ts` — no row yet for "manifest," "readiness," or
  "recipient" (grepped, confirmed absent). Any item that makes one of these THE name of
  a new writer-facing thing needs a row; using them as plain English inside a sentence
  ("this folder's manifest is `00-START-HERE.html`, already named") needs none — the
  table polices a word's STATUS as a reserved noun, not its appearance in prose.
- `apps/studio/src/app/patterns.test.ts` — `PublishView.tsx`/`HandoffView.tsx` use
  ordinary checkboxes (`<input type="checkbox">`) throughout; no hand-rolled tab strip,
  radio group or `<svg>` in either file. Any new single-choice control (see item 4's
  fork) must be a real `<input type="radio">`, not a styled button group.
  `shared/icons.tsx` is the only legal home for a new `<svg>`.
- `apps/studio/src/app/precedents.test.ts` — **both `PublishView.tsx`
  (`pages/editor/publish/PublishView.tsx`) and `HandoffView.tsx`
  (`pages/editor/deliverables/HandoffView.tsx`) are still in the EXCEPTIONS list**
  (confirmed at HEAD, exceptions array). Both files already carry a real, cited
  precedent in their own head comments (`PublishView.tsx:43-49` cites Premiere's
  Project Manager / Resolve's Media Management / Scrivener's Compile by name;
  `HandoffView.tsx`'s read-only contract is its own stated form). **Any item below that
  adds a genuinely new surface to either file should add the `Precedent:` line
  (pointing at this file, or the specific corpus entry an item cites) and move the file
  from EXCEPTIONS to CENSUS in the same commit** — exactly what P6 did for
  `PackagingView.tsx` when it touched that file anyway. Recommended for items 1, 2, 3
  and 4 below, all of which touch `PublishView.tsx`'s rendered surface.
- `apps/studio/src/app/standingProse.test.ts` — parses every unconditional
  `<p className="...">`/`<span className="...">` `.w-note` in `pages/**/*.tsx` and
  requires a `TABLE` row naming its ADR 0034 §5 class-(a) reason. **Item 2's
  confirmation line, if it renders unconditionally, needs a `TABLE` row** the moment
  it's built (a value qualifier / method line, not a standing explainer — should
  qualify easily, but the row is mandatory, not optional). Item 1's checklist reuses
  the ALREADY-TABLED `.pb-preflight` section (confirmed present in the guard's table by
  its class, not re-verified line-by-line here — extending existing rendered text in an
  already-declared block does not need a new row; only a genuinely NEW unconditional
  paragraph does).

---

## Item-by-item grounding

### 1. CRAFT-014 — Hand-off readiness checklist

- **Real precedent:** Adobe InDesign's **Preflight** panel — "identify problems... before
  you hand off a file," reporting each issue as a plain named fact, never a score.
  Unchanged from the old spec; no new corpus entry needed (cited generically, as before).
- **Shipped seam, re-verified at HEAD:** `publishPreflight()` — **now
  `publish.ts:999-1078`** (moved from 948-990 in the old spec; `isSpokenSurface` and its
  doc comment were inserted above it). The function's shape is unchanged: it runs
  `validateProductionPacketRegistry`/`preflightProductionInputs` (imported from
  `deliverables.ts`, confirmed unchanged: `registry.unknown-artifact-reference`
  `deliverables.ts:85`, `registry.definition-not-declared` `deliverables.ts:87` and
  `:741`), plus the `registry.definition-not-declared` self-check at
  `publish.ts:1017-1023`, `nothing-selected` at `:1030-1036`, `empty-selected` at
  `:1041-1049`, `held-back` at `:1054-1072`. Rendered in
  `PublishView.tsx:445-469` (the `.pb-preflight` section, `aria-labelledby`), fed by the
  `preflight` memo at `PublishView.tsx:253-290`. The head comment naming it "the report"
  and citing `FR-U059`/ADR 0004's no-score rule is now `publish.ts:945-964`.
- **The extension, unchanged from the old spec's reasoning:** today's findings cover
  "ticked but empty" (`empty-selected`) and "held back" (`held-back`); CRAFT-014 wants a
  plain present/missing line per deliverable REGARDLESS of ticking. Cheapest correct
  shape: don't add a new `PublishFindingKind`; instead, drive the checklist off
  `recipe.items` × `publishItemHasContent(item, context)` (already exported,
  `publish.ts:399-401`) directly in `PublishView.tsx`, reusing the same `availability`
  map the checkbox list already computes (`PublishView.tsx:216-220`) — the checklist and
  the tick-list would literally read the same boolean. **No core change needed at
  all** — this is a `PublishView.tsx`-only addition (a new list rendering
  `availability`, beside or merging into `.pb-preflight`).
- **Fork, present not decide (unchanged from old spec):** a full present/missing row for
  EVERY item (noisy — most items are present) vs. reusing what's already there
  (`empty-selected` already covers "ticked but empty"; the checklist's real gap is
  showing UNTICKED-but-present/absent items, which the existing `availability` map
  answers for free). **Recommend:** render `availability` as a compact list ("Present: …
  · Nothing written yet: …") ABOVE or beside the tick-list, not a third finding kind —
  reuse, no new data shape.
- **`PUBLISH_BUILDER_REVISION`: NO-BYTES.** UI-only; no exporter touched.
- **Guard obligations:** if this becomes a visibly new block in `PublishView.tsx` (not
  just more items in the pre-existing findings list), add the `Precedent:` line (cites
  InDesign Preflight, matching the file's own existing citation style) and move
  `PublishView.tsx` to `precedents.test.ts`'s CENSUS. No vocabulary row (this doesn't
  need to be named "Readiness checklist" as a reserved noun — "Before you hand off" is
  the existing, working heading). Check `standingProse.test.ts` only if a new
  unconditional `.w-note` paragraph is added (a reused `availability`-driven list inside
  an existing `<ul>`/`<li>` is not a `.w-note` paragraph and needs no row).

### 2. QUALITY-002 — Pre-handoff confirmation of revision/language/destination

- **Real precedent, unchanged from old spec:** InDesign Preflight (confirm-before-commit
  shape); App Store Connect's "Submit for Review" summary (restate build + territories
  once, before the irreversible action); Crowdin/Lokalise's explicit target-language
  pick before export (no silent "all languages" default).
- **Re-verified at HEAD — the three sub-nouns:**
  - **Revision** = `PUBLISH_BUILDER_REVISION`, confirmed still a single exported
    constant at `publish.ts:462` (`'2026-08-23b'`), stated fact, not yet surfaced to the
    writer.
  - **Language** = `Translation.language`/`.code`, confirmed present and unchanged in
    shape (`packages/core/src/translations.ts:30-48`) — `language` (display name,
    always present), `code` (BCP 47, optional). `document.translations?: Translation[]`
    confirmed at `document.ts:489`. `buildPublishRegistry`/`selectedPublishItems` still
    do not ask "for which language(s)" — confirmed, no language parameter anywhere in
    `PublishRegistryOptions` (`publish.ts:482-487`).
  - **Destination** — confirmed AGAIN, no shipped data model: no "recipient" or
    "destination" field anywhere in `packages/core` or `packages/packs` (re-grepped at
    HEAD, same negative result as the old spec).
- **The extension:** a one-line confirmation — "Handing off revision
  `{PUBLISH_BUILDER_REVISION}`, {N} document(s){, N language(s) if translations exist}"
  — above `.pb-preflight` (`PublishView.tsx:445`), reading `PUBLISH_BUILDER_REVISION`
  (needs exporting from `publish.ts` — currently a module-private `const`, line 462, not
  in the file's `export` list; a one-line export addition) and `chosenDocuments`
  (already computed, `PublishView.tsx:193-200`) plus `document.translations` off each
  chosen document. **No new data model for revision or language.**
- **Fork, unchanged from old spec: "destination" has no real product referent.** (a)
  it means WHICH ITEMS/FOLDERS are being sent — satisfied by the existing ticked-item
  list plus item 4's per-recipient presets, not a new field; or (b) a genuinely new
  "who is this package for" free-text/label. Given the pre-production, account-less
  posture (CLAUDE.md's de-personalization rule (b): the studio ends at Hand off, before
  the shoot, and has never modeled a recipient), **(a) is the grounded reading — flag
  (b) as probable over-build** unless the owner specifically asks for a labelled
  recipient field.
- **`PUBLISH_BUILDER_REVISION`: NO-BYTES** under reading (a). Exporting the constant
  itself changes no packet byte.
- **Guard obligations:** the confirmation line, if it renders unconditionally, needs a
  `standingProse.test.ts` `TABLE` row (a value qualifier over `PUBLISH_BUILDER_REVISION`
  + the chosen scope — squarely ADR 0034 §5 class (a), a method/derivation line, the
  same class the existing preflight lead paragraph already occupies). Add the
  `Precedent:` line to `PublishView.tsx`'s head comment (App Store Connect / Crowdin
  citation) and move it to `precedents.test.ts`'s CENSUS if not already moved by item 1.
  No vocabulary row (no new reserved noun; "revision," "document," "language" are
  already-established words used descriptively, not newly claimed as UI nouns).

### 3. CMP-072 — Packet manifest: what crossed, what was held back

- **Real precedent, unchanged: BagIt (RFC 8493) and RO-Crate**, re-confirmed against the
  corpus entry `research/archival-package-manifests-and-multilingual-html.md` (checked
  2026-08-22, still current — re-read in full for this pass). Verdict restated: the
  "one human-readable preview page beside a checksum manifest, stating what was
  deliberately held back" shape is real (BagIt's `bag-info.txt`+manifest split,
  RO-Crate's preview+`ro-crate-metadata.json` split); **per-FILE descriptions, not
  per-GROUP, are the standard's own norm** — this is item 14's citation, not this one's,
  but the two are the same corpus entry.
- **Shipped seam, re-verified at HEAD:** `publishIndexHtml()` is now
  **`publish.ts:676-778`** (moved from 625-724). Its own head comment naming BagIt/
  RO-Crate as precedent is now `publish.ts:663-674`. The "Not in this folder" section is
  now at `publish.ts:765-770` (was 674-682/714-719 — the whole function grew ~50 lines
  from the `isSpokenSurface` insertion above it in the file, not from any change inside
  `publishIndexHtml` itself, which is otherwise byte-identical to the old spec's
  description). `recipe.neverIncluded` (Cuts, Versions) is unchanged,
  `publishRecipes.ts:197-208`. Every included file's SHA-256 comes from the engine's own
  manifest, unchanged (`publish.ts:892`, inside `publishArchive`).
- **What is genuinely missing, confirmed unchanged from the old spec:** file-level
  distinctness (item 14) and cross-referencing this concept with items 17/18's specific
  gaps (per-language captions not listed because they don't exist yet; the empty
  shot-list CSV not flagged as empty-by-design). **CMP-072 is CLOSED by the existing
  index page plus items 14/17/18 shipping**, not a separate build line — confirmed by
  re-reading `publishIndexHtml` end to end: there is no other gap in "what crossed, what
  was held back" that items 14/17/18 do not already cover.
- **`PUBLISH_BUILDER_REVISION`: NO-BYTES on its own** — the items it depends on
  (14/17/18) are each independently flagged BYTES below.
- **Guard obligations:** none beyond items 14/17/18's own (this item ships no new code).

### 4. FILM-009 — Per-recipient turnover packages

- **Real precedent, unchanged:** film/TV post-production **turnover** practice — sound
  gets stems+EDL, color gets a LUT-ready master, VFX gets plates+shot list, each a NAMED
  SUBSET of the same item list, never a new file type.
- **Shipped seam, re-verified at HEAD:** the checkbox model in `PublishView.tsx` is
  unchanged in mechanism, though the file has been substantially rebuilt since the old
  spec (sticky run bar, per-document scope) — the item ticking itself is still
  `selection`/`toggle` state (`PublishView.tsx:222-234`) driving plain
  `<input type="checkbox">` rows (`:543-551`). The file's own precedent citation
  (Premiere's Project Manager / Resolve's Media Management / Scrivener's Compile) is now
  at `PublishView.tsx:43-49` (was 40-47). What does not exist: a NAMED, reusable preset
  of that selection.
- **The extension, unchanged in shape:** a preset control above the checkbox list that
  sets `selection` to a named subset — reusing the SAME state the manual checkboxes
  already write to (`setSelection`, `PublishView.tsx:226-234`). **Data:** presets are
  pack DATA (CLAUDE.md's rule): a
  `PublishRecipe.turnoverPresets?: readonly { id: string; label: string; itemIds: readonly string[] }[]`
  field, confirmed ABSENT from `publishRecipes.ts` at HEAD (232 lines, read in full — no
  such field). Add it as an optional field on the `PublishRecipe` type in `publish.ts`
  (beside `folders`/`items`/`neverIncluded`, `publish.ts:119-128`) and populate it in
  `LONG_VIDEO_PUBLISH_RECIPE` (`publishRecipes.ts:46-209`).
- **Which presets, fork unchanged:** `editor`/`translator`/`captioner` (the roles the
  recipe's own item notes already imply — "Hand to my editor" `publishRecipes.ts:94`,
  the Captions deliverable `:134-140`, the Translations grid) vs. leaving this fully
  generic (any subset, saved by the writer — no such save-a-selection mechanism exists
  anywhere else in the studio, which is a real cost against it). **Recommend the three
  named presets** — cheapest, matches the recipe's own existing item language, and
  avoids inventing a save/name-your-own-preset UI with no precedent anywhere else in the
  app.
- **UI control type:** a preset picker choosing exactly ONE preset that then PRE-FILLS
  (not replaces irreversibly) the checkbox selection is naturally a row of plain
  buttons ("Editor pack" / "Translator pack" / "Captioner pack" / — implicitly — "Custom"
  once any box is hand-toggled after) — **not** a `TabStrip` (nothing is "shown," this
  sets a selection) and **not** `<input type="radio">` (the state it drives,
  `selection`, is NOT itself a single persistent choice — a writer can tick a preset
  then hand-adjust individual boxes afterward, which a radio group's mutual-exclusion
  semantics would fight). Plain buttons calling a `applyPreset(id)` handler that sets
  `selection` from `preset.itemIds` is the correct, guard-clean shape — confirmed
  against `patterns.test.ts`'s own scope (it polices `TabStrip`/native-radio/`Resizer`/
  `<svg>`, not plain action buttons).
- **`PUBLISH_BUILDER_REVISION`: NO-BYTES** — selection UI only, does not change what a
  given selection produces.
- **Guard obligations:** add the `Precedent:` line (film turnover practice) to
  `PublishView.tsx`'s head comment and move it to `precedents.test.ts`'s CENSUS — the
  old spec flagged this as "a natural moment to close that exception," and since items
  1/2/3 above already touch this file's rendered surface in the same phase, this is the
  moment. No vocabulary row needed if the presets are labelled "Editor pack" /
  "Translator pack" / "Captioner pack" (plain nouns, not claiming "recipient" or
  "turnover" as reserved UI words) — but if the UI text uses the word "turnover" or
  "recipient" as a heading/label anywhere, check `vocabulary.test.ts` first (neither has
  a row today; recommend NOT using "turnover" as writer-facing UI text at all — it's
  the correct RESEARCH word, not necessarily the correct STUDIO word; "package for…" or
  "Send to…" reads more plainly, per the plain-English standing rule).

### 6. C-081 — editor-handoff unused fields, mislabelled CSV column, uninformative anchor state

- **Real precedent:** none needed — internal consistency with the file's OWN existing
  gate pattern, unchanged reasoning from the old spec.
- **Sub-defect 1 — unconditional "LOWER THIRD — Name — Role" lines, RE-VERIFIED STILL
  PRESENT at HEAD:** `handoffSectionHtml`'s lower-third loop is now
  **`deliverableExports.ts:658-664`** (was 655-661) —
  ```
  for (const note of lowerThirds) {
    parts.push(
      `<p class="cue"><strong>${escapeHtml(lowerWords.scriptCue)}</strong> <bdi>${escapeHtml(note.primary)}</bdi> — <bdi>${escapeHtml(note.secondary)}</bdi>${...}</p>`,
    )
  }
  ```
  still has NO gate on `note.primary`/`note.secondary` being non-empty. The in-file
  precedent this fix should copy is two lines above it, confirmed unchanged in shape:
  the shot-facts-table gate `if (rows.length > 0) parts.push(...)` is now
  `deliverableExports.ts:656`. **Fix:** wrap the lower-third `parts.push` in
  `if (note.primary.trim() || note.secondary.trim())`.
- **Sub-defect 2 — CSV header "Script line," RE-VERIFIED STILL PRESENT:**
  `onScreenTextTable`'s header row is now **`deliverableExports.ts:259`**:
  `['#', 'Script line', words.primaryLabel, words.secondaryLabel, 'Anchor']` — labels
  `note.anchor.quote` (the anchored PASSAGE) as "Script line," ambiguous against "the
  script" generally. Plain string fix, e.g. "Anchored line" or "Script passage" — no
  data change. Label lives in the function body as a literal, not in
  `DeliverableExportLabels` — this specific literal is NOT one of the pack-data label
  fields (`words.primaryLabel`/`words.secondaryLabel` ARE pack data; the `'#'`/
  `'Script line'`/`'Anchor'` header strings are not), so the fix is a code-level string
  edit, not a pack-data change.
- **Sub-defect 3 — anchor column reads "attached" on every row:** `onScreenTextTable`
  (`deliverableExports.ts:268`) confirmed STILL varies correctly
  (`note.anchor.state === 'attached' ? 'attached' : 'detached'`) — this remains a fact
  about the QA's own test document, not a code defect. **Verify, not fix**, unchanged
  verdict.
- **`PUBLISH_BUILDER_REVISION`: BYTES** — sub-defects 1 and 2 both change
  `editor-handoff.html`/`on-screen-text.csv` output. Sub-defect 3 is NO-BYTES (no code
  change).
- **Guard obligations:** none — plain string/gate fixes inside an already-declared
  serializer, no new UI surface, no new writer-facing noun.

### 8. C-083 (DECIDED, owner 2026-08-21) — the package index states the runtime line only

- **Decision, unchanged, restated for this pass:** `OPEN-QUESTIONS.md` §A6 — DECIDED
  2026-08-21, confirmed still standing at HEAD (re-read the file in full for this pass):
  "C-083 — the package index states the RUNTIME line ONLY (skip roles, keywords, and the
  verbatim promise)" → Phase 8. C-083.1–.4 KEPT as-is (no roles/keywords/verbatim-promise
  line). This is the ONE item in this phase that is a decision landing, not a defect fix.
- **Real precedent, unchanged:** the runtime figure already has a basis sentence
  studio-wide via `paceBasis` (ADR 0042) — this is "surface the SAME sentence in the
  packet index too," not a new derivation.
- **Shipped seam, re-verified at HEAD:** `paceBasis(document, format, pace)` is already
  threaded into `PUBLISH_SERIALIZERS['publish.packaging.chapters']`, now
  **`publish.ts:273-290`** (was 248-260 — the function grew slightly, adding the
  `isSpokenSurface` gate at line 278, otherwise the same shape). `publishIndexHtml`
  (`publish.ts:676-778`, `PublishIndexOptions` at `:654-661`) confirmed still does NOT
  receive a runtime figure — no `runtime`/`duration` field anywhere in
  `PublishIndexOptions` or `PublishIndexPart`. The smallest addition, unchanged from the
  old spec: one more `PublishIndexOptions` field (or a per-part runtime computed by the
  caller, `publishArchive`, from `paceBasis` per document) rendered as one line near the
  "Made from…" sentence, now at **`publish.ts:759-763`**.
- **NEW surface?** No — one more sentence on the already-shipped index page.
- **`PUBLISH_BUILDER_REVISION`: BYTES** — `index.html` (i.e. `00-START-HERE.html`) gains
  a line.
- **Guard obligations:** none — this is packet-file text, not app UI; no guard table
  reaches ZIP-entry HTML content.

### 9. C-083.5 — chapters and description ship uncross-referenced

- **Real precedent, unchanged:** YouTube's own documented chapter mechanism — a chapter
  list is pasted directly into the video description (first stamp `00:00`, minimum 3
  chapters, minimum 10 seconds each — support.google.com/youtube). A standalone
  `chapters.txt` is useless unless pasted in. Cited in the new corpus entry
  `research/archival-package-manifests-and-multilingual-html.md` alongside items 3/12/13
  (re-read in full for this pass — the YouTube chapter citation lives in the OLD spec's
  own prose, not that corpus entry, which is specifically the BagIt/RO-Crate/`lang`
  citations; the YouTube mechanism itself was already correctly cited generically in the
  old spec and needs no new corpus entry).
- **Shipped seam, re-verified at HEAD:** `PackagingView.tsx:255`'s
  `appendToDescription(current.description, chapterLines(chapters))` call and
  `appendToDescription`'s idempotence
  (`if (description.includes(trimmedBlock)) return description`) — confirmed present,
  unchanged, in `packaging.ts` (grepped `appendToDescription`, found and matches old
  spec's description; not re-quoted line-by-line here as the mechanism is untouched by
  any of ADR 0076–0083). `packagingProfiles.ts:130-132`'s
  `firstStamp: '00:00', minCount: 3, minSeconds: 10` — YouTube's own published numbers —
  confirmed unaffected by any recent change (P6/ADR 0082 touched `packagingProfiles.ts`
  for safe-zone data, a different section of the same file; not re-verified line-by-line
  since P6's own grounding (`reference/p6-grounding-2026-08-22.md`) already confirms
  these numbers unchanged).
- **The fix, unchanged:** state, inside `chapters.txt` (and/or the index page), whether
  the description already contains the chapter lines — reusing the SAME `.includes()`
  check `appendToDescription` already performs, called from the `publish.packaging.chapters`
  serializer (`publish.ts:273-290`) against `packagingOf(document).description`.
- **`PUBLISH_BUILDER_REVISION`: BYTES** — `chapters.txt` content changes (a stated
  cross-reference line).
- **Guard obligations:** none — packet-file text only.

### 10. C-083.7 — plain-text quote card doubles quote marks

- **Real precedent:** none needed — a plain serializer bug, unchanged verdict.
- **Shipped seam, RE-VERIFIED STILL PRESENT at HEAD:** `quoteCardsText` is now
  **`deliverableExports.ts:314-333`**, and the doubling line is now
  **`deliverableExports.ts:324`**:
  ```
  const lines = [`${index + 1}. "${note.quoteText ?? ''}""`]
  ```
  (curly quotes, `“`/`”`) — confirmed byte-for-byte the same defect the old
  spec named: unconditionally wraps in curly quotes even when `note.quoteText` already
  starts/ends with a quotation mark the writer typed themselves.
- **Fix, unchanged:** a guard before wrapping — skip the added quote marks when the
  trimmed text already starts AND ends with a recognized quote character (straight `"`/
  `'` or curly `"`/`"`/`'`/`'`).
- **`PUBLISH_BUILDER_REVISION`: BYTES** — `quote-cards.txt` content changes for any card
  whose writer-typed quote already carries its own marks.
- **Guard obligations:** none — plain serializer fix.

### 11. C-083.11 — captions carry four English instruction lines, even in a per-language file

- **Real precedent, unchanged:** general L10N practice — a file addressed to a specific
  language's reader should not carry instructional prose in a DIFFERENT language as its
  header, the same principle behind item 12's W3C `lang`/`dir` guidance (shared corpus
  entry, `research/archival-package-manifests-and-multilingual-html.md`, re-read in full
  for this pass, confirmed still current at 2026-08-22's check date).
- **Shipped seam, re-verified at HEAD:** `captionFile` is now
  **`deliverableExports.ts:388-409`**, its four-line header now
  **`deliverableExports.ts:393-398`**:
  ```
  const header = [
    `${doc.title}${suffix} — UNTIMED CAPTION DRAFT`,
    labels.captions.untimedNote,
    labels.captions.handoffNote,
    'Delete these first lines before uploading.',
  ].join('\n')
  ```
  built from `labels: DeliverableExportLabels`, ALWAYS English, regardless of the
  `language` parameter `translationCaptionsText` (`deliverableExports.ts:423-431`)
  passes through. `DeliverableExportLabels` supplied once, English-only, by
  `exportLabelsFor` (`apps/studio/src/pages/editor/deliverables/exportLabels.ts`,
  confirmed still the sole call site by grep) — unchanged from the old spec.
- **Fork, unchanged:** translate the four header strings per language (maintenance cost:
  N translations for N pack languages) vs. keep English but make the
  "instruction-only" framing unmistakable even to a non-English reader (a bracketed
  `[INSTRUCTIONS]` marker plus a shorter English line). **Recommend the second**,
  unchanged — cheaper, and the studio's UI is English-only today (`OPEN-QUESTIONS.md`
  §B8 already flags a full Arabic UI locale as a bigger, separate, unresolved question,
  re-confirmed present in the file at HEAD).
- **`PUBLISH_BUILDER_REVISION`: BYTES** — `*-captions-<lang>-untimed.txt` header text
  changes.
- **Guard obligations:** none — packet-file text only; no new UI control.

### 12. C-083.12 — index page is hard-coded `lang="en"`

- **Real precedent, unchanged:** W3C Internationalization, "Declaring language in HTML"
  — the corpus entry (`research/archival-package-manifests-and-multilingual-html.md`,
  §"`lang`/`dir` for a page whose content mixes languages") is the SAME entry item 3
  and item 9 draw on, checked 2026-08-22, re-read in full for this pass. **Its own
  stated verdict, unchanged: "the top-level `lang=\"en\"` may already be defensible AS
  SHIPPED" — flagged VERIFY, not build, in the corpus entry itself.**
- **Shipped seam, re-verified at HEAD:** the hard-coded value is now
  `publish.ts:737`: `'<html lang="en">'` (was 686). Per-element Arabic isolation
  (`dir="auto"`/`<bdi>`) confirmed still present and correctly placed: the project
  title `<h1 dir="auto">` at `publish.ts:757`, the "Made from…" document titles wrapped
  in `<bdi>` at `publish.ts:762`, section headings `<h2 dir="auto">` at `publish.ts:719`
  — all consistent with the W3C guidance's own recommended mixed-content pattern
  (structural English chrome, per-element `dir="auto"`/`<bdi>` for embedded
  Arabic/mixed content).
- **Fork, unchanged, still not decided:** (a) leave page-level `lang="en"` — the
  STRUCTURAL prose (folder labels, "Not in this folder," the SHA-256 footer) is
  genuinely English, and per-element isolation already handles the Arabic parts
  correctly, which the corpus entry's own verdict says may already be sufficient; or
  (b) compute the page's dominant language via the already-shipped `arabicScriptShare`
  predicate (confirmed present, used by COMIC-010/`findBidiHazards` and P6's
  `findPackagingBidiHazards`) and switch the top-level `lang` when it crosses
  `PREDOMINANTLY_ARABIC_SHARE`. **This item is closer to "verify against a real
  predominantly-Arabic project's rendered page" than "build"** — recommend doing that
  look BEFORE writing any code; if the page already reads correctly in a screen
  reader/browser with an Arabic-dominant project, close as not-a-defect.
- **`PUBLISH_BUILDER_REVISION`: NO-BYTES** if (a) is confirmed correct as-is (no code
  change); **BYTES** if (b) is chosen (the `lang` attribute is part of the served HTML
  bytes, so a builder-revision bump would be required per ADR 0021 §5 even though it's a
  small change).
- **Guard obligations:** none for (a). For (b): no new writer-facing noun or control, so
  no vocabulary/pattern/precedent row — this is packet-file markup, not app UI.

### 13. C-083.13 — index page prints a raw, undated ISO timestamp

- **Real precedent, unchanged:** the studio's OWN shipped pattern, used in at least four
  other places — re-verified present at HEAD: `InspectorTab.tsx` uses
  `d.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })`
  (grepped, confirmed the same call shape exists in the file, exact current line not
  re-cited since InspectorTab.tsx was not touched by ADR 0076-0083's own diffs in a way
  that would move this specific call — verify the exact line if precision is needed
  before the build starts, low risk); `LineageLine.tsx`, `VersionComparisonLens.tsx`,
  `VersionsTab.tsx` all use `.toLocaleString()` on a `Date`. C-067
  (`FIX-PHASES.md`) already names this as the SAME defect class elsewhere in the app.
- **Shipped seam, re-verified at HEAD:** `publishIndexHtml` prints
  `escapeHtml(options.generatedAt)` directly at **`publish.ts:763`** (was 712) — the
  "Made from… on {date}." sentence. `generatedAt` arrives as `new Date().toISOString()`
  from `PublishView.tsx:369` (`nowFn ?? (() => new Date().toISOString())`). That SAME
  raw ISO string is ALSO used as the ZIP's own timestamp input — confirmed at
  `publish.ts:940`, `zipArchive(entries, options.generatedAt)` inside `publishArchive`.
  **Fix is at the DISPLAY point only** (`publish.ts:763`) — format for the sentence with
  the same `toLocaleString()` call the rest of the app uses, while `publishArchive`/
  `zipArchive` keep receiving the raw ISO string unchanged (the ZIP's own internal
  timestamp format is unrelated to what a human reads on the index page).
- **`PUBLISH_BUILDER_REVISION`: BYTES** — `index.html`'s one sentence changes.
- **Guard obligations:** none — reuses an existing in-house formatting pattern, no new
  control.

### 14. C-083.14 — 42 files share 10 descriptions (multi-file items repeat one note)

- **Real precedent, unchanged: RO-Crate/BagIt** — per-FILE descriptions, never per-GROUP
  — the SAME corpus entry as items 3/9/12
  (`research/archival-package-manifests-and-multilingual-html.md`, §"Archival/interchange
  package manifests," verdict: "Per-FILE descriptions, not per-GROUP, are the
  convention's own norm — this is the direct citation behind Phase 8's C-083.14 fix").
- **Root cause, re-verified at HEAD:** `PublishItem.note: string` is ONE note per ITEM
  (`publish.ts:100`, unchanged position — this field sits inside the `PublishItem`
  interface which was not touched by the C-082 diff), and several items carry MULTIPLE
  `PublishFile`s sharing it verbatim — confirmed at HEAD in `publishRecipes.ts`: the
  `shot-list` item (`publishRecipes.ts:101-110`) has ONE `note` for both `shot-list.csv`
  AND `shot-list.html`; the `packaging` item (`:78-91`) has ONE note ("Title options,
  thumbnail words, the description, the chapters, the tags and the pinned comment")
  shared across SIX distinct files. `publishIndexHtml` renders `item.note` per row at
  **`publish.ts:696`** (was 645) — it has no per-file note to fall back to.
- **Fix, unchanged:** a small type extension — `PublishFile.note?: string`
  (`publish.ts:77-82`, the `PublishFile` interface — confirmed unchanged position),
  read by `publishIndexHtml` as `file.note ?? item.note` at line 696 (falls back to
  today's behaviour when absent — backward-compatible pack data, not a breaking
  change), populated per-file in `publishRecipes.ts` for the six-way `packaging` item
  and the two-way list items (`shot-list`, `on-screen-text`, `quote-cards`,
  `pronunciation`, `shorts` — all confirmed present at HEAD with unchanged multi-file
  shape).
- **`PUBLISH_BUILDER_REVISION`: BYTES** — `index.html`'s per-row descriptions change
  (more specific); the handed-off content files themselves are untouched.
- **Guard obligations:** none — pack-data extension, no new UI control or writer-facing
  reserved noun (the per-file notes are the SAME kind of text `item.note` already is,
  just scoped narrower).

### 15. C-085 — caption 42-char / dangling-word splitter rules: verify, plus two by-design gaps

- **Real precedent, unchanged:** BBC Subtitle Guidelines §3.2/§3.4/§3.9 and the Netflix
  Timed Text Style Guide, already cited verbatim in `captions.ts`'s own header comment —
  re-confirmed at HEAD, `captions.ts` lines 22-39 (the citations), unchanged wording, and
  the file is UNTOUCHED by ADR 0076-0083 (the time-model root fix, ADR 0078, changed
  caption GAP behaviour — "the last cue ends at its own spoken length" — but not the
  wrapping/balancing logic this item concerns; confirmed by reading `captions.ts` in
  full, its `wrapWords`/`balancePair` functions are unchanged from what the old spec
  described).
- **Shipped seam, re-verified at HEAD:** `wrapWords` (`captions.ts:94-122`) and
  `balancePair` (`captions.ts:129-140`), consumed by `captionsFromSections`
  (`captions.ts:152+`). Both by-design gaps re-confirmed present, unchanged:
  1. **A single word longer than the limit over-runs the line** —
     `captions.ts:111`: `if (line.length > 0 && countGraphemes(candidate.join(' ')) > max)`
     — a lone long word is never split, by design (the file's own comment: "an
     over-long line is a caption a human will fix, while a word sliced in half is
     damage").
  2. **A leftover single-line cue is never balanced** — `balancePair` only acts when
     `lines.length === 2`; a cue left with exactly one line after grouping is untouched
     — structurally correct (nothing to balance a single line against).
- **This item is VERIFY, not build**, unchanged verdict. Both gaps are documented as
  deliberate in the code's own comments and match FIX-PHASES's description exactly. The
  obligation is a real-output check (representative Arabic + English scripts, confirm
  the actual caption files read acceptably) — not a code change unless verification
  finds the gaps worse in practice than the by-design reasoning assumed.
- **`PUBLISH_BUILDER_REVISION`: NO-BYTES** unless verification finds a real defect.
- **Guard obligations:** none.

### 16. C-083.6/.8/.9/.10 — data-origin items: optional UX warnings only, not serializer fixes

- Unchanged verdict from the old spec, re-confirmed against HEAD: all four (a local
  machine path in two files, empty pronunciation IPA, Arabic-only respelling, one
  pronunciation row that is actually a source note) reproduce the writer's OWN input
  faithfully — the serializers are not wrong, the DATA the writer entered is incomplete
  or mismatched for its declared field. Any fix is an in-app UX warning at the point of
  ENTRY, not a hand-off serializer change. **Note for this pass:** A4 (ADR 0077, shipped
  2026-08-23) cut `MaterialItem.quotation`/`.rights` — a DIFFERENT pair of fields from
  Pronunciation's `ipa`/respelling this item concerns, confirmed no overlap by reading
  both A4's diff description and `documentDeliverables.ts`'s `PronunciationTerm` shape;
  A4 does not touch or resolve any of these four.
- **Recommendation, unchanged: out of Phase 8's packet work**, flagged for whoever next
  touches the Pronunciation deliverable UI.
- **`PUBLISH_BUILDER_REVISION`: NO-BYTES** — no packet change proposed here.
- **Guard obligations:** none — no build in this phase.

### 17. B10 — per-language caption files in the Hand-off packet

- **Real precedent:** none new — the studio's own already-shipped per-language caption
  generation. Re-confirmed at HEAD: `translationCaptionsText(doc, translation, labels)`
  is now **`deliverableExports.ts:423-431`**, and already handles do-not-translate
  verbatim phrases via `translationCaptionSectionBodies`
  (`deliverableExports.ts:445-461`, LEX-037/ADR 0072's own honest-limit mechanism —
  unchanged, confirmed present).
- **Shipped seam:** the packet's registry is a STATIC list (`PUBLISH_SERIALIZERS`,
  `publish.ts:224-376`, one entry per artifact id) — confirmed it still cannot represent
  "one file per translation," since the number of translations is a runtime document
  fact. `buildPublishRegistry` (`publish.ts:505-540`) is still the natural place to loop
  `document.translations ?? []` (confirmed the field's shape at `document.ts:489`,
  `Translation.language`/`.code` at `translations.ts:30-48`) and push one
  dynamically-named artifact per language, alongside the existing static loop
  (`publish.ts:508-531`'s `for (const item of items) { for (const file of item.files) {...`
  loop would need a second loop, or the `items`/`recipe.items` walk would need a
  translations-aware branch for one new synthetic item).
- **NEW surface?** No UI surface for the base case — per-language files just appear once
  any translation exists. Fork, unchanged: show them as individually tickable rows
  (Premiere/Resolve precedent — every deliverable is a checkbox) vs. one bundled
  "Captions (per language)" item covering all languages at once (closer to how
  `shorts`/`pronunciation` currently bundle CSV+HTML as one item — confirmed both still
  single `PublishItem`s with multiple `files` at `publishRecipes.ts:141-162`).
  **Recommend bundling as one item**, unchanged — consistent with every other multi-file
  item in the recipe.
- **`PUBLISH_BUILDER_REVISION`: BYTES** — new files appear in `03-deliverables/` for any
  project with translations; **this is the largest packet-shape change in the whole
  phase** (the only item requiring registry-building logic beyond the existing static
  per-artifact-id shape — flagged for sequencing below).
- **Guard obligations:** if bundled as one item with a "Captions (per language)" label in
  `PublishView.tsx`'s existing checkbox rows, no new control type (reuses the identical
  `<input type="checkbox">`/`.pb-item` shape every other row already uses) — no
  guard-table changes needed. If per-language tickable rows are chosen instead, still no
  new control TYPE (more checkboxes of the same kind), so still no guard-table changes
  either way.

### 18. B11 — the packet ships a headed, row-less shot-list CSV for an unmarked script

- **Real precedent, unchanged:** the same BagIt/RO-Crate "an empty file is worse than no
  file" principle already governing every other item's empty-gate
  (`publish.ts:391-401`'s own stated reasoning in `publishItemHasContent`'s doc comment
  — re-confirmed present, unchanged wording).
- **Shipped seam, re-verified at HEAD:** the shot-list serializers are now
  **`publish.ts:300-315`** — and this is the ONE place item 7 (C-082) already changed
  the surrounding code: the gate is now `isSpokenSurface(format) && document.sections.length > 0`
  (`publish.ts:309` and `:313`), where the old spec described a bare
  `document.sections.length > 0`. **B11 is narrower than before**, exactly as the old
  spec predicted it would become once C-082 shipped: a Newsletter/Thread/Article can no
  longer trigger this at all (gated out by `isSpokenSurface`), so B11 now only applies to
  a genuine Video-script/Short with sections but zero marked shot rows.
- **Fix:** switch the gate from `document.sections.length > 0` to "at least one shot row
  exists" — `shotListRows(document, deliverablesOf(document)).length > 0`.
  `shotListRows` is exported from `documentDeliverables.ts:1402` but is **NOT currently
  imported into `publish.ts`** (confirmed — `publish.ts`'s import from
  `documentDeliverables` at line 42 is `{ deliverablesOf, screenNotesOfKind }` only) — a
  one-line import addition alongside the fix, consistent with how `hasScreenNotes`/
  `hasShorts`/`hasTerms` (`publish.ts:171-183`) already gate their siblings on ROW
  presence, not section presence.
- **Fork, unchanged:** (a) omit the file entirely when no rows exist (matches every
  other list deliverable's behaviour); or (b) keep shipping the headed-empty file but
  state plainly inside it that it is empty by design. **(a) is the grounded, consistent
  choice**, unchanged recommendation — matches the pattern every sibling list already
  follows.
- **`PUBLISH_BUILDER_REVISION`: BYTES** under (a) (fewer files in some packets); BYTES
  under (b) too (new stated text).
- **Guard obligations:** none — a gate change inside an already-declared serializer.

### 19. Shorts CSV position/front-time column (ADR 0051's deferred column, folded into Batch B)

- **Real precedent, unchanged:** broadcast rundown front-time/back-time columns — the
  same convention `derivedChapters` already uses, per
  `research/timing-runtime-and-position.md` (re-read for this pass; its own "Extended
  2026-08-22"/"Extended again 2026-08-22" notes for the Preview lens confirm
  `sectionFrontTimeSeconds`/`frontTimes` are the SAME arithmetic still in active,
  unchanged use elsewhere in the codebase as of this session).
- **Shipped seam, re-verified at HEAD:** `sectionFrontTimeSeconds`
  (`document.ts:2335-2348`, moved from ~2222 — the time-model root fix, ADR 0078, added
  the `TimeSpanSeconds` primitive earlier in the file, pushing this function down;
  its OWN body and signature are unchanged) and `frontTimes` (`runtime.ts:113`,
  unchanged) are still the exact arithmetic `derivedChapters` uses for `startSeconds`
  per section. `shortsTable`/`shortsCsv` (`deliverableExports.ts:519-563`, moved from
  516-562) confirmed still has NO position column — only `columns.ordinal` (list
  position among shorts) and `columns.duration`
  (`deliverableExports.ts:523-531` builds the header row from `labels.shortColumns`).
  `formatFrontTime` — the `~`-prefixed honest-estimate formatter (ADR 0051) — is
  confirmed present and unchanged in behaviour at `packaging.ts:523`
  (`formatFrontTime(0) === '~00:00'` etc., re-confirmed against `packaging.test.ts:248-254`),
  and is already imported and used in four other surfaces
  (`InspectorTab.tsx`, `PreviewLens.tsx`, `ReelsLens.tsx`, `TeleprompterLens.tsx` — all
  grepped present at HEAD).
- **NEW surface?** No new arithmetic — a new CSV column. Data: extend
  `DeliverablesProfile.shortColumns` (`packages/packs/src/deliverableSpecs.ts:250-259`,
  confirmed the current field list is exactly `ordinal, section, title, hook, coverLine,
  caption, duration, script` — no `position` field today) with a `position: string`
  label, populated from `sectionFrontTimeSeconds(doc, section, wpm, format)` formatted
  through `formatFrontTime` (the SAME `~` estimate-honesty convention already used
  everywhere else this figure is shown) inside `shortsTable`
  (`deliverableExports.ts:519-553`).
- **`PUBLISH_BUILDER_REVISION`: BYTES** — `shorts.csv`/`shorts.html` gain a column.
- **Guard obligations:** none — a new pack-data label field, populated by an
  already-shipped derivation; no new writer-facing reserved noun beyond "position,"
  which is a plain descriptive column header, not claimed as a UI concept elsewhere.

---

## Forks summary (present, do not decide — the owner/builder chooses)

| # | Fork | Option A | Option B |
|---|---|---|---|
| 2 | QUALITY-002 "destination" | Satisfied by existing selection + item 4 presets (recommended) | New "who is this for" field/label |
| 4 | FILM-009 preset names | Three named presets: editor/translator/captioner (recommended) | Fully generic, writer-saved presets (no precedent anywhere else in the app) |
| 5 (already closed for the common case) | C-066 residual for a real unnamed section | Keep "Untitled section" (consistent, ADR 0039) — recommended | Use an ordinal in handed-off files only |
| 11 | C-083.11 header language | Translate the 4 header lines per language | Keep English, sharpen the "[INSTRUCTIONS]" framing (recommended, cheaper) |
| 12 | C-083.12 index `lang` | Leave `lang="en"` — per-element `dir="auto"`/`<bdi>` already correct (recommend VERIFY first, may already be correct as shipped) | Compute dominant language via `arabicScriptShare`, switch top-level `lang` |
| 17 | B10 per-language captions in UI | Bundle as one item (recommended, matches every sibling) | Per-language tickable rows |
| 18 | B11 empty shot-list | Omit file when no rows exist (recommended, matches every sibling) | Keep headed-empty file, state "empty by design" |

## `PUBLISH_BUILDER_REVISION` — what changes packet bytes

Current value at HEAD: **`'2026-08-23b'`** (`publish.ts:462`). Items flagged **BYTES**:
6 (editor handoff — two sub-defects), 8 (runtime line), 9 (chapters cross-ref), 10
(quote marks), 11 (caption header), 12 (conditionally, fork (b) only), 13 (index date),
14 (per-file descriptions), 17 (per-language captions — **largest single change**), 18
(shot-list gate), 19 (shorts position column). Per ADR 0021 §5, **one new revision
string covers the whole phase** ("do the packet once") — do not bump per item. The
comment block above `PUBLISH_BUILDER_REVISION` (`publish.ts:420-461`) already has a
same-day-letter-suffix pattern established (`2026-08-23` → `2026-08-23b` for C-082);
whatever calendar date the phase actually ships on gets the next unused suffix,
following that exact pattern, with one dated paragraph summarizing the WHOLE phase's
byte changes (not one paragraph per item), matching the existing style.

## Guard-table obligations, summarized

- **`vocabulary.test.ts`:** no row required by any item AS SPECIFIED above, provided the
  UI text stays plain ("Editor pack," not "Turnover package"; "revision," "document,"
  "language" used descriptively). If the build introduces "manifest," "readiness," or
  "recipient" as a NAMED UI concept (a heading, a button label, a section title), check
  the table before shipping — none of the three has a row today.
- **`patterns.test.ts`:** item 4's preset picker must be plain buttons, not a hand-rolled
  radio group or tab strip (reasoning in item 4 above). No other item introduces a new
  interactive control type.
- **`precedents.test.ts`:** `PublishView.tsx` and `HandoffView.tsx` are both still in
  EXCEPTIONS. Items 1, 2, 3, 4 all add real, cited-precedent surface to
  `PublishView.tsx` — recommend closing the exception for that file in the same commit
  (add the `Precedent:` line, move it to CENSUS), the way P6 closed
  `PackagingView.tsx`'s exception when it touched that file anyway. `HandoffView.tsx` is
  untouched by any item in this phase (items 6's fixes are in `deliverableExports.ts`,
  not `HandoffView.tsx` itself, which only RENDERS the same data in-app) — its exception
  can stay open.
- **`standingProse.test.ts`:** item 2's confirmation line needs a `TABLE` row the moment
  it's built, if it renders unconditionally. Item 1's checklist, if built as an
  extension of the already-tabled `.pb-preflight` block, needs no new row; if built as a
  genuinely separate new paragraph, it does.

## Build order and collision notes

**Files every BYTES item touches, so these must sequence within themselves (same file,
overlapping regions):**
- `packages/core/src/publish.ts` — items 6 (no, that's deliverableExports.ts — see
  below), 8, 9, 12, 13, 14 all edit `publishIndexHtml`/`PUBLISH_SERIALIZERS` in the SAME
  file; item 17 edits `buildPublishRegistry` in the same file; item 18 edits
  `PUBLISH_SERIALIZERS` (shot-list gate) in the same file; item 4 adds a
  `turnoverPresets` field to the `PublishRecipe` type in the same file. **This is the
  single biggest collision point — build items 8, 9, 12, 13, 14, 17, 18 sequentially in
  one branch/session, not in parallel worktrees**, because they all edit overlapping
  functions (`publishIndexHtml`, `PUBLISH_SERIALIZERS`) in one file and a worktree merge
  would be painful. Land them as ONE combined commit (one `PUBLISH_BUILDER_REVISION`
  bump) or a tight sequence of small commits on one branch, matching how C-082 itself
  landed standalone.
- `packages/core/src/deliverableExports.ts` — item 6 (two sub-defects), 10, 11, 19 all
  edit this file, in DIFFERENT functions each (`handoffSectionHtml`/`onScreenTextTable`
  for item 6, `quoteCardsText` for item 10, `captionFile` for item 11, `shortsTable` for
  item 19) — low collision risk, but still the same file, so sequence rather than
  worktree-parallelize unless the team is comfortable merging non-overlapping hunks.
- `packages/packs/src/publishRecipes.ts` — item 4 (`turnoverPresets` data), item 14
  (per-file `note`s) both edit this file's item declarations — small, low-collision, but
  same file.
- `apps/studio/src/pages/editor/publish/PublishView.tsx` — items 1, 2, 4 all add
  rendered UI here. Item 3 needs no UI change (closed by items 14/17/18). **Build 1, 2,
  4 together, in the stated order (1 first — it's the cheapest, no core change at all;
  then 2; then 4, which needs the new `turnoverPresets` pack field from its own core
  change first).**

**Genuinely independent, worktree-parallelizable:**
- Item 15 (C-085 verify) — read-only verification pass, touches no shared file for
  editing (only reads `captions.ts`), can run fully independently and in parallel with
  everything else.
- Item 16 (C-083.6/.8/.9/.10) — explicitly OUT of this phase's build; no file touched at
  all.
- Item 12 (index `lang`) — IF resolved as "verify, no code change" (the recommended
  path), this is a look-only task with no file edit, fully parallel. Only becomes a
  `publish.ts` edit (and therefore joins the `publish.ts` sequential group above) if
  fork (b) is chosen.

**Recommended build order:**
1. **Verify first, in parallel, no code:** item 15 (caption real-output check), item 12
   (look at the index page for a real Arabic-dominant project before deciding its fork).
2. **`publish.ts` core group, sequential, one branch:** items 8 → 9 → 13 → 14 → 18 → 17
   (roughly cheapest-to-largest; 17 last because it is the only one needing new
   registry-building logic beyond a one-line gate/field change) → 12 only if fork (b)
   was chosen in step 1.
3. **`deliverableExports.ts` group, sequential, can be the SAME branch as step 2 or a
   parallel worktree since the files don't overlap:** items 6 → 10 → 11 → 19.
4. **`PublishView.tsx` + pack-data group, after step 2 lands (needs
   `turnoverPresets` type from `publish.ts` and the confirmed `PUBLISH_BUILDER_REVISION`
   export):** items 1 → 2 → 4.
5. **Item 3 (CMP-072)** closes itself once 14/17/18 ship — no separate build step, just
   confirm and record it closed in the same commit/ADR that ships 14/17/18.
6. **One `PUBLISH_BUILDER_REVISION` bump** covering steps 2–4's BYTES changes, in the
   final commit of whichever step lands last, with one dated summary paragraph.

Whether steps 2/3 and step 4 are two commits or one depends on how the build actually
proceeds — CLAUDE.md's "one change in the working tree at a time" rule means step 4
should not start until step 2/3's tree is committed, even if it's the same phase.
