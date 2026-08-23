# ADR 0088 — Pre-hand-off readiness checklist ("What's ready")

- Status: accepted
- Date: 2026-08-23
- Phase: P8 hand-off completeness, item 1 (CRAFT-014). A standalone unit, built to the
  committed grounding spec, not a full P8 pass.
- Grounding: `reference/p8-grounding-2026-08-23.md`, item 1 ("CRAFT-014 — Hand-off
  readiness checklist"). Re-verified against HEAD before coding — see "What changed
  since the grounding was written" below.
- Relates: ADR 0002 (formats/packs are DATA), ADR 0004 (no fake scores/verdicts), ADR
  0021 (the packet engine, unchanged), ADR 0027 (File ▸ Hand off), ADR 0036 §5 (the
  preflight report, `FR-U059`), ADR 0046 (one pattern, one implementation).

## Context

Before a writer hands the packet off, nothing on the page answered "is everything here,
or am I about to send a folder with gaps?" in one place. `PublishView.tsx` already had
two related but different things: the tick-list ("What goes in"), which shows and greys
each item one at a time as the writer scrolls past it, and "Before you hand off"
(`FR-U059`'s preflight report, ADR 0036 §5), which reports what is *ticked but empty*
and what is being *held back* — but says nothing about an item the writer never ticked
because it never occurred to them to.

## Decision

Add a small, plainly-labelled checklist, "What's ready", between "Before you hand off"
and the item lists — one row per deliverable that is **the work** (`PublishItem.nature
=== 'out'`), each stating **Ready** or **Nothing written yet**.

### The precedent

Adobe InDesign's **Preflight** panel: a live list of conditions, each with a plain
ready/not-ready state, never a score. App Store Connect's pre-submit summary and a
publish tool's checklist follow the same shape — restate the whole list, plainly, before
the irreversible action. The `Precedent:` line now cites this grounding file directly in
`PublishView.tsx`'s own head comment (see Guard-table outcomes).

### Why it needed no core change

The fact this checklist reports — "does this document actually have something written
for this deliverable" — was already computed, once, in `PublishView.tsx`'s own
`availability` map:

```ts
const availability = useMemo(
  () => new Map(recipe.items.map((item) => [item.id, publishItemHasContent(item, context)] as const)),
  [recipe, context],
)
```

`publishItemHasContent` (`packages/core/src/publish.ts`) is the same function the
tick-list already calls to decide whether to grey a checkbox. The checklist is a second
RENDERING of that same map — a `<ul>` over `recipe.items.filter((item) => item.nature
=== 'out')`, each row reading `availability.get(item.id)` — not a new derivation, a new
`PublishFindingKind`, or a new core export. `publish.ts` is untouched.

### Why it is a genuinely new block, not an extension of "Before you hand off"

The grounding weighed folding this into the existing `.pb-preflight` findings list
against giving it its own labelled section, and named both as defensible. Built as its
own section (`<section className="pb-list pb-checklist">`, heading "What's ready",
reusing the ALREADY-STYLED `.pb-list`/`.pb-list__title` rules the "Which documents" and
"What goes in" sections already use) because the InDesign Preflight shape the grounding
names is specifically "a labelled list, each row a condition plus a plain state" — a
shape the findings list does not have (it lists only what is WRONG or WORTH KNOWING, not
every condition regardless of outcome). Reusing the SAME heading level and CSS as the
page's other two sections keeps it from reading as a new kind of UI, only a new list.

### What is on the list, and why — per-project-type DATA, not a hardcoded set

Only `nature: 'out'` items appear. The writer's own working material (Brief, Research,
Comments — `nature: 'internal'`) is a CHOICE the writer makes, already reported by
"Before you hand off"'s "held back" findings; it is not a readiness GAP, so listing it
here would misname a deliberate default as a missing thing.

The row set itself is never hardcoded: it is `recipe.items`, the SAME `PublishRecipe`
pack data (`packages/packs/src/publishRecipes.ts`) every other part of this page already
reads. A project type whose recipe declares no shot list has no "Shot list" row, exactly
as it already has no shot-list checkbox in "What goes in" — the checklist cannot drift
from the tick-list because both read the identical `recipe.items` and the identical
`availability` map. (Today there is one recipe, `publish.long-video`; C-082/ADR 0081
already gates the teleprompter/chapter-clock/shot-list artifacts on
`Format.editorSurface === 'teleprompter'`, so a Newsletter/Thread/Article document's
`availability` for those items is `false` — the SAME already-shipped, per-Format
mechanism, not something this ADR adds.)

### The words, and why no icon

Each row: the item's own `label` (already-shipped pack copy — "Script", "Packaging
text", "Shot list", …) and a plain state word, **"Ready"** or **"Nothing written yet"**.
No percentage, no count-out-of-N, no colour-only verdict, no check/cross glyph (ADR
0004). The "missing" state is told apart from "ready" by the SAME mechanism
`.pb-finding[data-kind='refusal']` already uses two sections up — a heavier
`border-inline-start` width, never a hue (`--w-status-*` tokens are not used anywhere on
this page, on purpose). The brief that specified this feature allowed a check/cross
glyph from `shared/icons.tsx` if one were used; none was, because the page's own
established convention for "tell two states apart" is already border-width, and a second
mechanism (an icon) beside it would be two idioms answering the same question — the
project's own "one pattern, one implementation" rule (ADR 0046) argues against adding
one here just because the brief permitted it.

### What changed since the grounding was written

The grounding (checked at HEAD `9aa1c0b`) cited `publish.ts:999-1078` for
`publishPreflight` and `publish.ts:216-220` for `availability`. Three commits landed
after the grounding and before this build (`2ed76bd` hand-off packet naming, `50161a3`
shot-type frames, `189caad` highlight palette) grew `publish.ts` to 1166 lines by this
build's own HEAD, and `PublishView.tsx` was 682 lines pre-edit, 726 after this change
(+7 from the head comment's `Precedent:` paragraph, +37 from the new checklist section).
Every citation in this ADR was re-read from the actual file at HEAD `189caad` before
coding, not carried over from the old spec: `publishItemHasContent` is now
`publish.ts:409`, `publishPreflight` is now `publish.ts:1087`,
`PUBLISH_BUILDER_REVISION` is now `'2026-08-23c'` (`publish.ts:481`,
bumped once already by ADR 0086, a full day after this grounding file's own citation of
`'2026-08-23b'`). None of this changed the shape the grounding described — only line
numbers moved.

## `PUBLISH_BUILDER_REVISION`

**Not bumped.** This is UI-only: `packages/core/src/publish.ts` is not in this change's
diff at all (confirmed — only `PublishView.tsx`, its CSS, its test file, and three guard
tables were touched). Nothing about what a serializer writes, what a packet contains, or
what byte lands in any exported file changed. The checklist reads facts the exported
packet already exposed through `availability`; it does not add, remove, or reshape any
of them.

## Guard-table outcomes

- **`vocabulary.test.ts`: no change needed.** The three reserved words (`reel`,
  `thread`, `youtube`) do not appear in the new text. "What's ready", "Ready", "Nothing
  written yet" are plain descriptive prose, not claimed as a new reserved noun — the
  grounding's own recommendation ("this doesn't need to be named 'Readiness checklist'
  as a reserved noun") is followed; the heading matches the page's own existing informal
  style ("What goes in", "Which documents").
- **`patterns.test.ts`: no change needed.** The checklist is a plain `<ul>/<li>` static
  list — no checkbox, radio, tab strip, or splitter, and no new `<svg>`.
- **`precedents.test.ts`: `PublishView.tsx` moved from EXCEPTIONS to CENSUS.** This is a
  genuinely new, cited-precedent surface on the page (the grounding's own guard
  obligation for item 1, confirmed once the block became a visible new section rather
  than more rows in the existing findings list). The file's head comment gained a
  `Precedent:` paragraph citing `reference/p8-grounding-2026-08-23.md` (P8 item 1,
  CRAFT-014) — the same file this ADR itself cites — and its existing precedent
  citations (Premiere's Project Manager / Resolve's Media Management / Scrivener's
  Compile, for the page's original checkbox-and-size shape) are untouched.
- **`standingProse.test.ts`: one new row, four existing rows re-pointed.** The new
  method line under the checklist's heading ("One row for each thing the folder can
  hold, and whether {document} has it yet.", `w-note pb-folder__label`) is a class-(a)
  qualifier — the same field-caption shape the scope note and per-folder labels beside
  it already use — and got its own `TABLE` row (line 498). Inserting the new section
  shifted every subsequent `.w-note` in the file down by 44 lines (7 from the head
  comment's `Precedent:` addition, 37 from the new section itself); the four existing
  `PublishView.tsx` rows were corrected: 430→437, 512→556, 531→575, 544→588, 567→611.
  Text and reasons unchanged — only line numbers moved, proved by re-running the guard
  (it fails loudly on a stale line, so a wrong number could not have passed).
- **`studio:a11y`: green, no rule disabled.**

## Feature Register

Checked; `node tools/check-studio-feature-register.mjs` passes with an **unchanged
reviewed-identity digest**. No `FR-U###` row moves — `CRAFT-014` is a
`STUDIO-IDEA-ATLAS.md`/P8 fix-phase id, not a Feature Register id, and this is not a
recovered capability.

## Tests

`apps/studio/src/pages/editor/publish/PublishView.test.tsx` gains one `describe` block,
three tests: the checklist marks present work "ready" and absent work "not yet" —
matching, item for item, what the tick-list ticks and greys (`checkbox(id).disabled`);
Brief/Research/Comments (the writer's own material) never appear as checklist rows; and
the checklist's own text carries no `%` or "N of M" count. All pre-existing
`PublishView.test.tsx` assertions against `.pb-list .pb-folder__label` were re-checked
by hand against the new section (which also matches that selector) and found to still
pass — both use `.some()`/substring matching, not an exact count, so the new section's
own note does not disturb them.

Full gate, this worktree: `pnpm -r typecheck` (green) · `pnpm --filter @katib/core test`
(1014 tests, unchanged — `publish.ts` untouched) · `pnpm --filter @katib/studio test --
--maxWorkers=3` (1504 tests: the pre-existing 1501 plus 3 new) · `pnpm --filter
@katib/studio lint` (ESLint + Stylelint, clean) · `pnpm --filter @katib/studio build`
(succeeds) · `node tools/check-studio-feature-register.mjs` (verified, digest unchanged)
· `pnpm run studio:a11y` (clean) · `git diff --check` (clean).

Browser-verified in this worktree's own dev server (a fresh new project, one section
written): the checklist rendered exactly as designed — "Script" and "Packaging text"
"Ready", "Quote cards"/"Shorts to cut"/etc. "Nothing written yet", Brief/Research/
Comments absent from the list — beside the existing "Before you hand off" findings and
the tick-list, all three visibly agreeing with each other.

## Consequences

- A writer opening Hand off now sees, in one place and before scrolling the full item
  list, exactly which deliverables the open document already has something written for
  and which it does not — the InDesign-Preflight "is this ready to output" question,
  answered plainly.
- The checklist can never disagree with the tick-list or the preflight findings: all
  three read the identical `availability`/`publishItemHasContent` fact.
- A future second project type's own `PublishRecipe` automatically gets the right
  checklist rows for free — nothing here names an item, a Format, or a project type.
- `PublishView.tsx` now carries a real, cited precedent for two of its sections (the
  original checkbox shape and this checklist); `HandoffView.tsx` is untouched and stays
  in `precedents.test.ts`'s exceptions.
