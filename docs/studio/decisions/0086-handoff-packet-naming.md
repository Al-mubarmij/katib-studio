# ADR 0086 — Hand-off packet naming & structure: dated folders, plain names, grouped deliverables

- Status: accepted. Amended by ADR 0259 point 9 (2026-12-29): `00-START-HERE.html` is `start.html`, `pages.html` stands beside it, a Campaign's folder has plain names and no numbers, and a second folder of one day has the hour in its name. ADR 0243 §5 (2026-12-30) stops a name at 120 bytes and a path at 200 characters.
- Date: 2026-08-23
- Phase: P8 hand-off completeness, packet STRUCTURE unit only. Not a full P8 pass —
  the owner reported the packet's folder/file naming "can easily confuse" and asked for
  the industry standard; this ADR is the resulting, standalone fix.
- Grounding: `reference/handoff-packet-naming-assessment-2026-08-23.md` (the committed
  assessment this ADR implements exactly), carried into the permanent corpus at
  `research/handoff-packet-naming-conventions.md`.
- Relates: ADR 0002 (formats/packs are DATA), ADR 0021 (the packet engine's revision
  contract — filename is a digest input), ADR 0027 (File ▸ Hand off), ADR 0030 (the
  project-slug filename prefix, kept), ADR 0037 §3 (one job, one recipe).
- Explicitly NOT this ADR: the derived-document title/filename naming (`"Script —"`
  prefixes, the `project-` empty-slug fallback) — a different, already-decided-keep
  question (`OPEN-QUESTIONS.md` §A6, C-069/C-088). This ADR is the hand-off **packet's**
  folder/file structure only.

## Context

Nobody had re-examined the hand-off packet's folder and file naming for clarity since it
shipped (ADR 0027, with ADR 0030's project-slug prefix). The owner's own complaint —
the packet naming "can easily confuse" — was checked against real industry standards
before any change was made (`reference/handoff-packet-naming-assessment-2026-08-23.md`),
which found the packet's **engine and top-level shape were already right** — numbered
folders, a combined index+manifest, the project-slug prefix on every leaf file — and
narrowed the actual problem to five things:

1. **No date or version anywhere in a name.** Hand off the same project twice and the
   ZIP filename, the root folder, and every file inside are identical, character for
   character, both times.
2. **`master.md`** is real post-production jargon (a "master" is the finished, canonical
   cut) — but a translator or a sponsor has no reason to know that; the file is, plainly,
   the script as a document to read.
3. **`03-deliverables/` was one flat bucket of 12 files spanning 6 unrelated kinds** —
   finding "the shot list" meant reading 12 filenames, and the folder's own name
   distinguished none of them.
4. **The naming rule itself was never stated anywhere a recipient could read it** —
   `00-START-HERE.html` lists every file and says what each one IS, but never states the
   pattern (every file starts with the project's name; folders are numbered in the order
   you would use them).
5. (Named but explicitly NOT fixed) the project-slug prefix becomes visual noise once
   several files share one folder — the assessment's own judgement was that subfolders
   (point 3 above) fix this without removing the prefix, which stays correct and cited
   practice (Netflix, Frame.io, MASV all require it).

## What the industry actually does

Full sourcing lives in `research/handoff-packet-naming-conventions.md` (carried from the
assessment's own §2, checked 2026-08-23). In short:

- **Broadcast delivery specs (AMWA AS-11/UK DPP) are the WRONG precedent** — a single
  embedded-metadata media file for automated ingestion, not a folder of human-readable
  files for a person. No naming lesson transfers except the general "checksums matter"
  idea, already followed.
- **Netflix's own IMF folder-naming guidance** puts `[Version]_[Date]` directly in the
  folder name a human browses — the single strongest source for fixing gap 1.
- **Frame.io's own published file-naming guide** is the closest real match for this
  studio's actual situation (small crew, human recipients, no ingestion pipeline) — date
  first, short project code, content-describing fields, lowercase, hyphen-joined.
- **Post-production folder templates (The Post Flow)** confirm the numbered top-level
  folder convention this studio already used, and that "finals get their own clearly
  separated place" — the precedent for subdividing `03-deliverables/`.
- **Harvard HMS / SciLifeLab README guidance** says a top-level index should state its
  OWN naming convention, not just list files — the source for gap 4's fix.

## Decision

Implement the assessment's recommended scheme exactly, changing only what the five
findings above name:

```
{Project Title} — 2026-08-23.zip
└─ {project-slug}-2026-08-23/
   ├─ start.html                   (+ one added paragraph stating the naming rule)
   ├─ pages.html
   ├─ 01-script/
   │  ├─ {slug}-script.md          (renamed from master.md)
   │  ├─ {slug}-teleprompter.txt
   │  └─ {slug}-script-with-sources.md
   ├─ 02-packaging/                (unchanged)
   ├─ 03-deliverables/
   │  ├─ {slug}-editor-handoff.html   (stays loose — the folder's own front door)
   │  ├─ shot-list/
   │  ├─ on-screen-text/
   │  ├─ quote-cards/
   │  ├─ captions/
   │  ├─ pronunciation/
   │  └─ shorts/
   └─ 04-working-notes/            (unchanged; present only when ticked)
```

### 1. A date on the ZIP's own name and the root folder — never on individual leaf names

`generatedAt` (an ISO timestamp the packet already computes) now also produces a
`YYYY-MM-DD` stamp, appended:

- to the archive's ROOT folder name — `publishFolderName` (`packages/core/src/
  publish.ts`) gains an optional third parameter, `generatedAt?: string`, after the
  existing `fallback` parameter (kept in its original second position so
  `publishDocumentFolderNames`'s existing call, which relies on it, is untouched).
- to the ZIP's own display filename — `publishArchiveFilename` gains an optional second
  parameter, `generatedAt?: string`, joined with an em dash (Frame.io's own
  field-separator convention): `Why Chernobyl Exploded — 2026-08-23.zip`.

**The date is deliberately NOT threaded into `publishEntryFilename`** (the function that
joins the project's slug onto a leaf filename). `publishArchive` now computes TWO
separate names where it used to compute one:

- `slug` — the project's ASCII words alone, undated, exactly as `publishFolderName`
  always returned it. This leads every LEAF filename inside the archive, unchanged.
- `root` — the archive's own top folder, `publishFolderName(title, 'project',
  generatedAt)`, which alone carries the date.

Repeating a date on every one of a dozen files inside `03-deliverables/` would have been
noise past the project's own slug, which already leads every name; putting it once, on
the folder a human actually browses, is exactly Netflix's own pattern. Two hand-offs of
the same project now produce two folders (and two ZIPs) a recipient can tell apart by
name alone; two hand-offs on the same day still share a name — the studio has no
per-hand-off revision counter to add, and this is the assessment's own named honest
limit, not a defect.

Per-document subfolders (ADR 0037 §3, when a job hands off more than one document) stay
UNDATED — only the archive's single root gets the date, matching the recommended tree.

### 2. `master.md` → `script.md`

A pure pack-data rename in `packages/packs/src/publishRecipes.ts`'s `script` item — the
`01-script/` folder itself is unchanged; only the leaf filename moves.

### 3. `03-deliverables/` gains six one-word subfolders — DATA, not a hardcoded list

Per CLAUDE.md's "feature availability is DATA per project type" rule, WHICH artifact
lands in WHICH subfolder is declared in the recipe, never hardcoded in `publish.ts`:
`PublishFile` (`packages/core/src/publish.ts`) gains an optional `subfolder?: string`
field, set per file in `publishRecipes.ts` for the six deliverable items (`shot-list`,
`on-screen-text`, `quote-cards`, `captions`, `pronunciation`, `shorts` — one word each,
matching the item's own id). `editor-handoff.html` declares no subfolder and stays loose
at the top of `03-deliverables/`, exactly as the recipe's own note already calls it "the
page to send if you send only one" — the same reason `00-START-HERE.html` sits outside
every numbered folder.

`publishArchive` reads `file.subfolder` (via a new `subfolderOf` map built alongside the
existing `folderOf`/`scopeOf` maps) and joins it one level inside the item's own folder:
`03-deliverables/shot-list/{slug}-shot-list.csv`. A file with no declared subfolder sits
exactly where it always did — the change is purely additive per artifact.

`publishIndexHtml`'s manifest table now shows the subfolder-relative path beside each
file's checksum (`shot-list/{slug}-shot-list.csv`, not just the leaf name) — otherwise
the page's own "run `shasum` on this name" instruction would point at a file that is not
actually where the row's own folder heading says it is.

A different project type's own recipe can group its own deliverables differently, or not
at all — the mechanism is generic; today's six-subfolder grouping is `publishRecipes.ts`
data, not a `publish.ts` branch. A dedicated core test (`publish.test.ts`, "a file's own
subfolder, when the recipe declares one") proves the mechanism against a synthetic
recipe, independent of the pack's own six subfolders.

### 4. `00-START-HERE.html` states its own naming rule

One paragraph added to `publishIndexHtml`, reusing facts already passed in
(`projectTitle`, `generatedAt`) — no new data, no new computation:

> A note on names: every file in this folder starts with this project's own name, so
> one forwarded on its own still says where it came from. This folder's own name ends
> in today's date, so handing this project off again later makes a folder you can tell
> apart from this one. The numbered folders are ordered the way you would use them: the
> script first, then the words the video is met by, then what the edit needs, then —
> only if you chose to send it — your own working notes.

Direct application of the Harvard HMS / SciLifeLab guidance: state the naming convention
itself, not just list the files.

### What stayed exactly as shipped

- **`02-packaging`, `04-working-notes`** keep their current names. The assessment judged
  the vocabulary gap closed once the naming-rule paragraph exists and the OUT/INTERNAL
  distinction is already stated in existing prose (ADR 0027) — renaming these would cost
  a revision bump for a small, debatable gain, left to a future owner call.
- **The project-slug prefix on every leaf filename** — correct, cited practice (Netflix,
  Frame.io, MASV all require it); removing it would trade "scannable inside the folder"
  for "anonymous once forwarded," the worse failure. The new subfolders fix the "noise
  past the prefix" complaint without removing the prefix itself.
- **Numbered top-level folders, the combined index+manifest, the "Not in this folder"
  honesty section** — all confirmed as real, cited convention (BagIt/RO-Crate,
  post-production folder templates), not touched.
- **Zero-padded version counters (`v01`/`v02`)** — not adopted; the studio has no
  server-side counter to increment, and a date is the honest substitute already visible
  to the writer as `generatedAt`.

## `PUBLISH_BUILDER_REVISION`

**Bumped `2026-08-23b` → `2026-08-23c`** (`packages/core/src/publish.ts`) — a third
same-day behaviour change, per ADR 0021 §5's letter-suffix convention (the day's prior
changes were A4/ADR 0077 and C-082/ADR 0081). Every renamed or relocated leaf changes its
own digest, because ADR 0021 point 4 digests the filename as well as the exact bytes —
`master.md` → `script.md` and the six deliverables' new subfolder paths both change
digests even though none of those files' own text content changed. The root folder name
and the ZIP's own display name are not digested (they are not packet artifacts), but
`PublishedArchive.paths` — what `PublishView.tsx` reports back to the writer, and what
`productionFreshness`'s stale-output comparison is keyed off — changes for every entry.

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no change.** No new reserved writer-facing noun —
  the naming-rule paragraph is prose, not a new UI label; folder/file names are not
  writer-facing controls.
- **Patterns (`patterns.test.ts`): unaffected.** No new interactive control.
- **Precedents (`precedents.test.ts`): unaffected.** `publish.ts`/`publishRecipes.ts`
  are core/pack data files, not `.tsx` UI surfaces; `PublishView.tsx`'s own existing
  precedent citation is untouched (only a local variable split, no new surface).
- **Standing prose (`standingProse.test.ts`): five existing `PublishView.tsx` rows'
  LINE NUMBERS updated** — the preview-date computation added at the top of the
  component shifted every subsequent `.w-note` down; no new standing-prose row, no
  reworded prose.
- **`studio:a11y`: green**, no rule disabled.

## Feature Register

Checked; `node tools/check-studio-feature-register.mjs` passes. **No `FR-U###` row
moves** (grepped for `master.md`/`03-deliverables`/old filenames — the only hit is an
unrelated historical prose mention of the `publish.long-video` id in ADR 0081's own
register entry). This is a naming/structure fix inside an already-`shipped` capability
(Hand off, ADR 0027), not a recovery or a disposition change.

## Tests

- `packages/core/src/publish.test.ts` — every path assertion using the local `RECIPE`
  fixture's undated root (`why-chernobyl-exploded/...`) updated to the dated root
  (`why-chernobyl-exploded-2026-08-16/...`, from the file's own `NOW` constant); the
  Arabic-fallback-root case updated to `project-2026-08-16/...`; the Arabic ZIP-filename
  assertion updated to include the appended date. A new describe block, "a file's own
  subfolder, when the recipe declares one," proves the `subfolder` mechanism end to end
  against a synthetic recipe (nests a file inside its own folder in the archive; leaves
  a file with no declared subfolder exactly where it was; the index page states the
  subfolder-relative path beside the checksum).
- `apps/studio/src/pages/editor/publish/PublishView.test.tsx` — the one exact-match ZIP
  filename assertion updated to the dated form. All other path assertions in this file
  used `.toContain()` on an inner substring (`01-script/{slug}-teleprompter.txt`), which
  the dated root does not disturb, and needed no change.
- `apps/studio/src/app/standingProse.test.ts` — five `PublishView.tsx` line numbers
  corrected (see Guard-table outcomes above).
- `packages/core/src/deliverableExports.test.ts`, `packages/core/src/ktb.test.ts` —
  grepped; neither references packet paths or the renamed filename. No change needed.
- `packages/core/src/readAndRecord.test.ts` — has its OWN local recipe fixture (using
  `master.md`) for `publishPreflight` tests, which never touches `publishArchive`/
  folder-naming logic. No change needed.

## Consequences

- Two hand-offs of the same project, made on different days, are now distinguishable by
  the ZIP filename and the archive's own root folder alone.
- A recipient reads `01-script/{slug}-script.md`, not `master.md` — a document to read,
  not post-production jargon.
- `03-deliverables/` reads as six clearly separated kinds of work instead of one
  12-file bucket, and P8's own planned per-language caption files (item 17, not built
  here) now have an obvious home (`captions/`) rather than growing the flat bucket
  further.
- `00-START-HERE.html` states its own naming rule, so a file forwarded on its own — the
  exact case the slug-prefix rule exists for — carries a decodable rule with it even out
  of context.
- The subfolder mechanism (`PublishFile.subfolder`, data-driven) is the seam a future
  project type's own recipe extends or ignores; nothing in `publish.ts` assumes six
  subfolders or these particular names.
