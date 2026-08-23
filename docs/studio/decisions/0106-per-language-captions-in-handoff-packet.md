# ADR 0106 — per-language caption files ride the Hand-off packet's captions item

- Status: accepted
- Date: 2026-08-23
- Builds on: ADR 0021 (packet engine), ADR 0027 (Hand off), ADR 0053 (per-language
  translation, superseding ADR 0036 §3 — de-personalization #6), ADR 0086 (packet
  naming/subfolders). Closes `OPEN-QUESTIONS.md` §B10.

## Context

A translation's caption draft (`translationCaptionsText`, `deliverableExports.ts:572`,
shipped with ADR 0053) reaches a recipient today only through the in-app per-language
download on the Captions deliverable. The **Hand-off packet** (`publish.ts`) never
carried it: the packet's recipe is a **static** registry — `PUBLISH_SERIALIZERS` keyed by
a fixed `artifactId`, and `publishArchive`'s folder mapping walks each recipe item's fixed
`files` list to place a built artifact, refusing the whole packet
(`Artifact "X" is in the packet but no recipe item claims it`) for anything no item
claims. A project's translation count is **runtime-variable** — as many languages as the
writer added — so it cannot be pack data the way the base `captions` item is. §B10 named
this gap and deferred it as its own small pass.

## Decision

### 1. A per-translation artifact id scheme

`publish.deliverables.captions#<translation.id>` — built and parsed by two small private
helpers in `publish.ts` (`translationCaptionArtifactId` / `translationIdFromCaptionArtifactId`).
A translation id never contains `#` (ids are minted by the provider, never writer-typed),
so a straight prefix split is unambiguous.

### 2. `publishItemsForArchive` — the ONE caller that expands the recipe

A new exported function, beside `selectedPublishItems`. It returns exactly what
`selectedPublishItems` returns, **except**: if the result includes the `captions` item
(matched by its base file's artifact id, `publish.deliverables.captions` — not by the
item's own id, so this holds for any recipe naming the shared serializer) and the
document has translations (`translationsOf`), that item's `files` gains one extra
`PublishFile` per translation:

```
artifactId: publish.deliverables.captions#<translation.id>
filename:   captions-${slugify(translation.language || 'translation')}-untimed.txt
subfolder:  'captions'
```

The bare leaf name matches the base file's own shape (`publishRecipes.ts`);
`publishArchive`'s `publishEntryFilename` prepends the project slug to it exactly as it
does for every other recipe file.

**`selectedPublishItems` itself is UNCHANGED.** It has other callers — the preflight
report (`publishPreflight`), and `PublishView.tsx`'s own size/file-count preview
(`bytesFor`, `chosenFileCount`) — that must not gain a runtime-variable file count as a
side effect they never asked for. Only `buildPublishRegistry` (core) and the archive
`run()` callback (`PublishView.tsx`) call the expanded version, because those are the two
places a translation's file actually has to be *claimed* — resolved to bytes and placed in
a folder — for the packet to assemble instead of refuse.

### 3. Serializer resolution falls through to a dynamic resolver

`buildPublishRegistry`'s lookup becomes
`PUBLISH_SERIALIZERS[file.artifactId] ?? perTranslationCaptionSerializer(file.artifactId)`.
`perTranslationCaptionSerializer` returns `undefined` for any id outside the scheme (so
the existing lookup is unaffected for everything else); for a matching id it parses the
translation id back out, finds that translation on the context's document, and calls
`translationCaptionsText(document, translation, labels, chrome).content` — the **same,
unmodified deriver** ADR 0053 shipped, do-not-translate handling included. A translation
removed between the checklist reading it and the button running serializes to `''`, which
`buildPublishRegistry`'s existing empty-skip already drops for free — the same
"leave it out rather than error" posture every other serializer in this file takes.

### 4. `PublishView.tsx` — one import, one call swapped

The `run()` callback's `parts.push({ ..., items: selectedPublishItems(options) })` becomes
`items: publishItemsForArchive(options)`, so `publishArchive`'s folder mapping can find
each translation's file. No other line in the view changes. `bytesFor`/`chosenFileCount`
(the size/file-count preview shown before the button) **still read the plain
`selectedPublishItems`** — a stated, small gap: the preview undercounts by the translation
files' own bytes/count when translations exist. Left as-is deliberately, matching this
pass's scope (plumbing, not a UI pass) — worth a follow-up note if it proves confusing in
practice, but the actual archive is correct either way, which is the promise that matters.

### 5. `publishItemHasContent` also considers translations for the captions item

The checklist and the preflight report both read the **static** recipe item (one file:
the base `publish.deliverables.captions`), never the expanded one — expansion happens
only inside `publishItemsForArchive`/`buildPublishRegistry`, at build time. So a document
whose own script is blank but that has translated sections would, without a fix, never
offer the captions item at all: `publishItemHasContent` would see one empty file and
report nothing to tick, even though `publishItemsForArchive` would go on to fill it with
real per-translation content the moment it *was* ticked.

Fixed minimally, in `publishItemHasContent` itself: after the existing per-file check, if
the item's files include the base captions artifact id, it also asks whether **any**
translation's own caption draft (via `translationCaptionsText`) has content. This is the
smallest fix that keeps the checklist honest without expanding `selectedPublishItems` —
exactly the constraint this pass was scoped to.

### 6. The static Deliverable Set promise is untouched

`publishSetDefinition` (`:704`) still derives from `recipe.items` — the **static**
Format-promise, unchanged, because it answers "what could this recipe ever produce,"
which is pack data, not "what got produced this run." `buildPublishRegistry`'s own local
`DeliverableSetDefinition` (`:764`) already derives from the `artifacts` array it just
built, which already includes the dynamic per-translation ids by construction — no
separate edit needed there.

## Consequences

- **`PUBLISH_BUILDER_REVISION` `2026-08-23l` → `2026-08-23m`**, with one dated paragraph
  (ADR 0021 §5: a revision must track behaviour). **Byte-identical for a project with NO
  translations**: `publishItemsForArchive` returns the exact array `selectedPublishItems`
  already computed whenever `translationsOf(document)` is empty (an early return, no
  allocation). Evidence: the full pre-existing `publish.test.ts` suite (60 tests) passes
  with **zero modified assertions**, plus a new explicit before/after equality test
  (`'a document with no translations produces a byte-identical archive, either way in'`)
  that builds the same archive through the OLD call (`selectedPublishItems`) and the NEW
  one (`publishItemsForArchive`) and asserts identical `paths` and `bytes`.
- **Tests:** `publish.test.ts` 60 → 66 (+6, all in a new
  `'per-language caption files in the Hand-off packet'` block, using a locally-extended
  recipe fixture so the shared `RECIPE`/`OUT_IDS` fixture — and every test asserting its
  exact default file list — stays untouched, the same local-recipe pattern the file's own
  "a file's own subfolder" block already uses). Core 1082 → 1088; studio 1556 unaffected
  by count (the `PublishView.tsx` edit is plumbing, covered by the existing suite).
- **No vocabulary/pattern/precedent row**: packet-content plumbing (a registry/folder
  mechanism and one import + one call swap), not a new app-UI control, string, or
  interactive pattern — confirmed by all three guards passing unchanged.
- **`standingProse.test.ts` re-lined**: the `PublishView.tsx` import block and the `run()`
  callback both gained lines (an import, a doc comment), shifting every `.w-note` row
  below them down by 6. The six existing `PublishView.tsx` rows (538/625/683/702/739/762
  → 544/631/689/708/745/768) were updated to match — the same mechanical re-line the two
  prior units in this file's history also needed. No row's `reason` text changed.
- **No `FR-U###` row moved.** §B10 is not tracked as a Bucket-row feature (checked
  `FEATURE-REGISTER.md`); `node tools/check-studio-feature-register.mjs` reports the same
  60 Bucket B + 40 Bucket D rows as before this pass.
- **`OPEN-QUESTIONS.md` §B10 closed**, citing this ADR.

## Alternatives considered

- **Make the base `captions` item's own single file dynamic** (rewrite its `filename`
  post-hoc per translation) instead of adding sibling files. Not taken: an item's `files`
  is a declared list the index page and the manifest both read structurally per-file
  (`PublishFile.note`, `.subfolder`); mutating one file's identity per translation would
  make "the base file" ambiguous the moment there is more than one language, where adding
  siblings keeps the base file exactly what it always was and simply adds more.
- **Expand `selectedPublishItems` itself** rather than adding a second function. Not
  taken: the brief and the code both flag `selectedPublishItems`'s other callers (the
  preflight report) as callers that must not observe a runtime-variable file count as a
  side effect — a second, narrowly-scoped function is the smaller, more honest change.
- **A brand-new per-language checkbox row per translation.** Not taken: P8 item 4's own
  grounding recommends bundling captions as one item (turnover-package precedent,
  `research/film-post-production-turnover-packages.md`); a checkbox per language would
  also need to appear and disappear as the writer adds/removes languages, which is exactly
  the kind of runtime-variable UI surface ADR 0002/the de-personalization pass warn against
  inventing without cause. The existing single `captions` checkbox already reads as "the
  caption files," plural, once ticked.
