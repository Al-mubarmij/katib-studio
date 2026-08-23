# ADR 0102 — Hand-off packet localization: pack vocabulary + a real picker

- Status: accepted
- Date: 2026-08-23
- Builds on: ADR 0101 (the foundation — `PublishLanguage`/`PublishChrome`, `dir="rtl"`,
  reversed table columns, Arabic-Indic digits, the content-based no-picker default).
  This ADR closes ADR 0101's own "what remains" §1 (pack vocabulary) and §2 (a picker).
- Relates: ADR 0002 (formats/packs are DATA), ADR 0021 (the packet engine's revision
  contract), ADR 0027 (File ▸ Hand off), ADR 0046 addendum (one surface, one named
  precedent), ADR 0099 (per-file notes).
- Grounding: `docs/studio/reference/handoff-packet-localization-assessment-2026-08-23.md`
  (the same assessment ADR 0101 built to — its §1a inventory and §4 point 1 design are
  what this ADR implements).

## Context

The owner's own test for this feature, restated from ADR 0101: *"if my project is
fully arabic and in handoff make folder i choose arabic language then i don't see a
single english word in all of the files delivered and tables have to be right to
left."* ADR 0101 closed the packet's own generic CHROME — column markers like
`#`/"Anchor", the index page's prose, `dir="rtl"`, reversed table columns — but named
two things explicitly as remaining: the **destination-specific vocabulary** already
living in pack data (shot-list/shorts column names, footage types, delivery marks,
screen-note labels — `DeliverablesProfile`), the **`PublishRecipe`'s own words** (folder
labels, item labels/notes, per-file notes, the index page's `blurb`,
`neverIncluded`) — both still English-only even with ADR 0101's chrome in place — and a
**language picker** on the Hand-off surface, since ADR 0101 shipped only a content-based
default with no override.

This ADR closes both. Verified: `LONG_VIDEO_DELIVERABLES_PROFILE.shotColumns` (e.g.
Section/Passage/Start/End/Visual/Footage type/Source/Notes/Delivery) — the exact
example ADR 0101's "what remains" §1 named — and `LONG_VIDEO_PUBLISH_RECIPE`'s folder
labels/item notes, which reach `00-START-HERE.html`'s manifest table verbatim, are now
both translated, and the writer has a real control to choose the delivery language.

## Decision

### 1. Pack vocabulary — two new overlay catalogs in `@katib/packs`, the same posture as `publishChrome.ts`

**`packages/packs/src/deliverablesVocab.ts`** (new) — `DeliverablesVocabOverlay`, one
per (profile id, language code), covering exactly the fields
`DeliverableExportLabels` reads from a `DeliverablesProfile`: `shotColumns`,
`shortColumns`, `footageTypes` (id → label), `deliveryMarks` (id → label),
`screenNotes` (per kind: label/primaryLabel/secondaryLabel/scriptCue), and the two
caption sentences that reach a delivered file (`captions.untimedNote`/`.handoffNote`).
`LONG_VIDEO_VOCAB_AR` is the Arabic entry. `deliverablesVocabOverlayFor(profileId,
code)` resolves it, `null` for English/uncatalogued/unknown-profile — the same
"absent means use the English default" contract `publishChromeFor` already has.

**`packages/packs/src/publishRecipeVocab.ts`** (new) — `PublishRecipeVocabOverlay`,
covering `PublishRecipe.blurb`, `PublishFolder.label` (keyed by folder `name`),
`PublishItem.label`/`.note` (keyed by item `id`), `PublishFile.note` (keyed by
`artifactId`, applied only where the recipe already declares one — ADR 0099's own
`file.note ?? item.note` precedence, kept in step), and `neverIncluded` (positional).
`publishRecipeFor(recipe, languageCode)` returns the recipe **unchanged, by
reference**, when no overlay applies, or a new `PublishRecipe` with only the
writer-facing strings replaced — every id, `artifactId`, `filename`, `folder`,
`nature` and `scope` untouched, because `selectedPublishItems`,
`buildPublishRegistry` and the archive's own path-building key off exactly those.

**Scope decision, stated plainly.** `DeliverablesProfile.shotListNote` and
`CaptionNorms.automationCaution` are **not** translated — `grep -rn
"shotListNote\|automationCaution" apps/studio` shows both are read only by
`helpContent.ts`, the in-app Help window, never by a serializer. Per the build
brief's own instruction ("verify which labels actually reach a delivered file;
localize those; leave purely in-app labels for a later pass"), these stay
English-only. Named here rather than silently dropped.

**Wiring.** `exportLabelsFor` (`apps/studio/src/pages/editor/deliverables/
exportLabels.ts`) gained an optional `language?: PublishLanguage` parameter — absent
(every caller before this commit, and the Deliverables node's own download buttons
today) reads the profile's own English fields unchanged. `PublishView.tsx` is the
only caller that now passes one, from the language the picker (below) resolves.

### 2. A real picker on the Hand-off surface

`PublishView.tsx` gains a native `<select>`, `id="pb-language"`, beside the existing
header — transcribed from THIS SAME view's own Register/Numerals `<select>` shape
(`DeliverablesView.tsx`'s Translations node: a `w-label` beside a native `<select>`,
persistent value, no reset-to-placeholder), per ADR 0046's addendum. Its options are
`DeliverablesProfile.languages` **filtered to `isPublishLanguageCatalogued`** — today
exactly English and Arabic — never an option that would silently hand back English
chrome/vocabulary while claiming to be a translation nobody wrote. It is hidden
entirely when fewer than two options would show.

**The starting value is the exact default ADR 0101 shipped with no picker at all**:
Arabic when the open document's own script is predominantly Arabic
(`documentIsPredominantlyArabic`), English otherwise. It is plain `useState`, not
re-derived from the document on every render, so a writer's own choice cannot snap
back if the open document's script share changes under an open Hand-off view. The
writer is free to change it in either direction — this is the actual gap ADR 0101
named and left open (assessment §5.2's "owner decision to make"): the answer landed
on is a **display-language choice the writer controls**, defaulted by content but
never locked to it.

**This control's own words stay English**, regardless of the language chosen —
consistent with ADR 0101's own precedent decision that `PublishView.tsx` carries no
new chrome catalog of its own. This is the same convention an export dialog's own
controls follow in every tool surveyed: the dialog's language matches the app, the
EXPORTED material carries whichever language was chosen. Stated for override if the
owner reads it differently.

**Two recipe objects, on purpose.** `PublishView.tsx` keeps `recipe` (the original
English prop) for the on-screen checklist — unchanged, per the paragraph above — and
computes `deliveryRecipe = publishRecipeFor(recipe, languageCode)` for everything
that actually builds or describes the ASSEMBLED packet
(`publishPreflight`/`buildPublishRegistry`/`assembleProductionPacket`/
`publishArchive`/`selectedPublishItems`). Item ids are identical between the two, so
the writer's tick selections (`Set<string>`) work unchanged against either.

## `PUBLISH_BUILDER_REVISION`

**Bumped `2026-08-23i` → `2026-08-23j`** (`packages/core/src/publish.ts`), a tenth
same-day behaviour change (ADR 0021 §5's letter-suffix convention). **English packets
are unchanged, byte for byte** — the full pre-existing `publish.test.ts`/
`deliverableExports.test.ts` suites pass with zero modified assertions, and both new
overlay functions return the profile's/recipe's own fields (or the SAME recipe
object, by reference) whenever no language is given or the language resolves to
English/uncatalogued. The revision still bumps per ADR 0021 §5: it changes the bytes
for a writer who picks Arabic, a behaviour change even though the current English
default's bytes do not move.

## Arabic quality — read before relying on this

Both new catalogs (`deliverablesVocab.ts`'s `LONG_VIDEO_VOCAB_AR`,
`publishRecipeVocab.ts`'s `LONG_VIDEO_PUBLISH_RECIPE_VOCAB_AR`) are a careful FIRST
PASS at professional Modern Standard Arabic — the trade's own established vocabulary
where one exists (the AV-script "الصورة"/"الصوت" picture/audio-column pairing,
established terms for lower third / quote card / voice-over), matching the register
`PUBLISH_CHROME_AR` already committed to. **Neither has been checked by a native
Arabic speaker.** This is stated in each file's own header comment,
`docs/studio/HANDOFF.md`, and here: every string in both catalogs needs owner
verification before a real delivery goes out in Arabic.

Two footage-type ids have no natural one-word Arabic gloss and were translated as
short descriptive phrases rather than forced into a single borrowed word: "Graphic /
motion graphic" → "رسومات ثابتة أو متحركة" (literally "static or moving graphics"),
and "Screen recording" → "تسجيل شاشة" (a two-word compound, not a single loanword) —
both flagged here for the same owner review the rest of the catalog needs, not because
either is uncertain about meaning.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): unaffected.** No new reserved writer-facing
  noun — `language`/`languageCode`/`deliveryRecipe` are internal plumbing, and the
  picker's own option text (`LanguageOption.label`, "Arabic"/"English") is the same
  already-shipped list the Translations node's own picker reads.
- **Patterns (`patterns.test.ts`): unaffected.** The delivery-language `<select>` is a
  real native `<select>`, the same pattern this view's own Register/Numerals pickers
  already use — no hand-rolled dropdown.
- **Precedents (`precedents.test.ts`): green, extended in place.** `PublishView.tsx`
  is already in the census; its head comment gained a second `Precedent:` sentence for
  the new control, citing `reference/handoff-packet-localization-assessment-
  2026-08-23.md` §4 item 6 (the existing, on-disk citation this file already used for
  P8's checklist). No new `.tsx` surface — the guard's own suffix net does not apply.
- **Standing prose (`standingProse.test.ts`): line numbers updated.** Adding the
  picker's own memo block and JSX shifted six already-declared `.w-note` rows in
  `PublishView.tsx`; the table's `line:` values were corrected to match — no new
  standing prose, no reworded reason.
- **`studio:a11y`: green**, no rule disabled.

## Feature Register

Checked; `node tools/check-studio-feature-register.mjs` passes. No `FR-U###` row
moves — this closes remaining work inside an already-`shipped` capability (Hand off,
ADR 0027; the localization foundation, ADR 0101), not a recovery or a disposition
change.

## Tests

- `apps/studio/src/pages/editor/deliverables/exportLabels.test.ts` (new) — end to end
  through the REAL `@katib/packs` catalog: the no-language and explicit-English paths
  read the profile's own fields unchanged; the Arabic path overlays every
  footage-type/delivery-mark id the profile declares, both screen-note kinds, both
  shot/shorts column sets and the two caption sentences; an unknown id still falls
  back through both layers to itself; an uncatalogued language (French) falls back to
  English.
- `apps/studio/src/pages/editor/publish/PublishView.test.tsx` — the ADR 0101 describe
  block is renamed and extended (not left stale): the "no picker" assertion is
  replaced with a real picker existing and defaulting correctly in both directions;
  new tests drive the `<select>` to prove the writer can OVERRIDE the default each
  way, that overriding to Arabic on an English document translates the RECIPE's own
  blurb/folder label and the caption file's own sentences (not just the chrome), and
  that the picker offers exactly the two catalogued languages. A separate new describe
  block unit-tests `publishRecipeFor`/`publishRecipeVocabFor` directly: English/absent
  returns the SAME object by reference; the Arabic overlay names every item id and
  folder the recipe actually has and nothing it does not (a parity guard against
  future drift); every id/folder/file field stays structurally identical while every
  word translates; per-file notes translate only where the recipe already declares
  one, falling back to the translated item note otherwise.

## Consequences

- A predominantly-Arabic project's Hand off now produces a packet whose shot-list and
  shorts column headers, footage types, delivery marks, screen-note labels, caption
  notes, and the index page's folder/item descriptions are ALL Arabic — closing
  essentially all of the owner's own test (chrome: ADR 0101; vocabulary: this ADR).
  What remains untranslated is named, narrowly: `DeliverablesProfile.shotListNote`/
  `CaptionNorms.automationCaution` (in-app Help only, never delivered), chapter times/
  `paceBasis` (shared with in-app surfaces, ADR 0101's own named cross-surface
  decision), and month names inside the index page's date sentence (ADR 0101).
- The writer now has a real, working override for the packet's delivery language,
  closing ADR 0101's own "no picker yet" gap — defaulted by the open document's
  script, changeable in either direction, offering only languages with a real
  translation behind them.
- English packets — every packet made before this commit, and every packet made after
  it by a writer who leaves the picker on English — are byte-for-byte unchanged.
- The mechanism is generic in the same way ADR 0101's was: a third language is a pack-
  data addition (a chrome catalog entry, a `DeliverablesVocabOverlay`, a
  `PublishRecipeVocabOverlay`, and a `LanguageOption` already catalogued in
  `isPublishLanguageCatalogued`'s own resolvers) — no new mechanism.
