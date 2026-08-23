# ADR 0097 — A neutral "Section" role for the video script

- Status: accepted
- Date: 2026-08-23
- Phase: Phase 9, Half 1 (the role addition only — see "What was deferred" below).
- Grounding: `reference/p9-grounding-2026-08-23.md` §"Half 1 — seed structure (roadmap
  #7) + the neutral 'Chapter'/'Section' role (C-072)", re-verified against HEAD before
  this build. Owner decision it builds: `docs/studio/OPEN-QUESTIONS.md` §A6, **C-072 —
  ADD a neutral "Chapter"/"Section" role → Phase 9** (ruled 2026-08-21).
- Relates: ADR 0026 (the outline as a settable section role, and the Sponsor-read slot
  this role reuses the exact same mechanism as), ADR 0039 (the reserved-word table this
  ADR's word choice is judged against), ADR 0002 (formats are data), ADR 0021 §5 (the
  hand-off packet's own revision-bump rule, addressed below).

## In plain terms

A video script's structure has five roles today: Hook, Context, Payoff beat, Sponsor
read, CTA. A long script's middle stretches — the parts that are not one of those five
special beats — had nowhere to go but "No role". The owner decided (C-072) that the
Video-script format should get one more role for exactly that: an ordinary, unmarked
section of the script. This ADR adds it.

**The word is "Section," not "Chapter."** The owner's own OPEN-QUESTIONS note named both
candidates. "Chapter" already means something else in this studio: Packaging
automatically turns every section into a YouTube description chapter-timestamp entry
(`derivedChapters()`, `packages/core/src/packaging.ts`) — that is a computed, per-section
fact covering the WHOLE document, with no writer choice involved. A role called
"Chapter" that the writer assigns to ONE section would be a second, different meaning
riding the same word, which is exactly the shape ADR 0039 exists to catch. "Section" has
no such collision, and it is not new vocabulary: Newsletter and Article already declare
`{ role: 'section', label: 'Section' }` for the identical "this is an ordinary content
chunk" meaning (`packages/packs/src/formats.ts`, `NEWSLETTER_FORMAT` and
`ARTICLE_FORMAT`). This is the same meaning extended to a third Format, not a new one.

## What was built

One new slot in `LONG_VIDEO_FORMAT.structureTemplate`
(`packages/packs/src/formats.ts`), placed between `payoff` and `sponsor`:

```
{ role: 'section', label: 'Section', seed: false, hint: 'An ordinary part of the script — not a special beat like Hook or CTA.' }
```

**`seed: false`, for the same reason `sponsor` already has it.** This is a role the
writer can GIVE a section from the Inspector's Role dropdown; it is not a role every new
script starts with. A new video script's default seeded sections are unchanged — still
Hook, Context, Payoff beat, CTA.

**No other file changed.** The grounding pass verified, and this build confirmed by
running the app and the guard tables, that every consuming surface already reads
`structureTemplate` generically:

- `createDocument()` (`packages/core/src/document.ts:570`) filters on `seed !== false`
  and maps whatever remains — no branch keys off the role id.
- The Inspector's Role dropdown (`SectionRoleRow`, `apps/studio/src/pages/editor/
  InspectorTab.tsx:1318-1349`) renders `format.structureTemplate.map(...)` — the new
  option ("Section") now appears with zero code change, verified in the test suite (see
  below).
- `roleLabel()` (`InspectorTab.tsx:137-138`), which the manuscript's own section marker
  also calls, resolves the new role's human label the same generic way.

## `PUBLISH_BUILDER_REVISION` — NOT bumped

A new selectable role that no existing document uses cannot change any existing
document's exported bytes: nothing on disk gains this role until a writer picks it from
the dropdown, and the hand-off packet is built from the DOCUMENT's own sections, never
from the Format's structure template. Confirmed by tracing every real reader:

- `deliverableExports.ts`, `export.ts`, and `publish.ts` — the actual hand-off packet
  builders — were grepped for `structureTemplate` and have no reference to it at all.
  They read a document's `sections` (each section's own stored `role`), never the
  Format's template.
- `helpContent.ts`'s "Its structure starts from N sections" sentence
  (`format.structureTemplate.length`) only renders for formats with no `tempoWpm`
  (Newsletter/Article/Thread's branch); the Video script declares `tempoWpm: 150` and
  takes the other branch, so this new slot does not change any help-page sentence for
  this Format.

**One caveat found and worth recording, not currently live.** `packages/core/src/
deliverables.ts`'s `structureProjection()` does embed the FULL `structureTemplate`
(role/label/min/max/hint) inside a `'structure'` production-input projection — if a
built artifact ever declared `'structure'` as an input, that artifact's digest would
change for every Video-script document the moment this slot was added, whether or not
any section uses the new role. Traced this build: `projectProductionInputs`,
`productionFreshness` and `DeliverableSetDefinition` are exercised only by
`apps/studio/src/shared/productionPacketFoundation.test.ts` — nothing in `apps/studio/
src` calls them. This machinery is not wired into the shipping Hand-off packet today, so
it has no bearing on this decision, but a future phase that wires it up should re-check
this projection's digest behaviour before assuming an additive role slot stays free.

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** Ran after the change: green, with no
  new row. "Section" is not in `RESERVED` and does not need to be — it already carries
  one consistent meaning across Newsletter, Article, and now the Video script, and is
  part of the studio's own foundational vocabulary (the `Section` data type, the
  Navigator tree, the Skim lens), not an ownable term like `reel`/`thread`/`youtube`.
- **`patterns.test.ts` (one pattern, one implementation).** Unaffected — no new control;
  the existing `<select>` gained one more data-driven `<option>`.
- **`precedents.test.ts` (one surface, one named precedent).** Unaffected —
  `InspectorTab.tsx` is already in the exceptions list; a data-only change to the Role
  dropdown's options needs no new `Precedent:` citation.
- **`studio:a11y`.** Green, no new exception — no new interactive element.
- **`standingProse.test.ts`.** Unaffected — `formats.ts` is not one of its tracked files.

## Test updated

`apps/studio/src/pages/editor/TargetsAndOutline.test.tsx` — "offers the Format's own
roles, and a new script starts with no sponsor read" asserted the Role dropdown's exact
option list. Updated to insert `'Section'` between `'Payoff beat'` and `'Sponsor read'`,
matching the new slot's position in `structureTemplate`. This is the one test that
exercises the surface the grounding predicted would need no code change — it now also
proves that prediction, rather than merely asserting it.

## Feature Register

No `FR-U###` row moves. C-072 is an `OPEN-QUESTIONS.md` §A6 owner-decision id, not a
recovered-capability Feature Register row.

## What was deferred, not built

**The two seed-structure forks the grounding presented are UNRESOLVED and stay that
way.** This ADR is the role addition only (C-072); it deliberately does not touch:

- **Fork 1 — zero sections, or one blank section, for a "start blank" video script.**
  Whether a new script should seed zero sections (already possible, with no code change,
  if every slot became `seed: false`) or one untitled blank section (closer to
  Scrivener's own precedent) is an owner call this ADR does not make. The existing seeded
  set — Hook, Context, Payoff beat, CTA — is completely unchanged here.
- **Fork 2 — offering a starting skeleton at project creation, versus a later, separate
  "insert structure" action.** Not addressed. No new File-menu command or picker was
  added.

Both remain open in `docs/studio/OPEN-QUESTIONS.md` and `reference/
p9-grounding-2026-08-23.md`, to be picked up only when the owner rules on them.
