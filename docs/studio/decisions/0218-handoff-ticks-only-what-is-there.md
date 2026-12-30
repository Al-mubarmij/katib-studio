# ADR 0218 — Hand off ticks only what is there

- **Status:** Accepted
- **Date:** 2026-09-05
- **Extends:** ADR 0027 (Hand off: the project's OUT nodes as one folder), ADR 0088 (the
  readiness checklist), ADR 0036 §5 / `FR-U059` (the report you read before you hand off),
  ADR 0103 (per-recipient packages). It changes no data and no serializer.
- **Authority:** the owner's decision rule, 2026-09-04: "does this augment the user? does
  it follow the studio's soul and purpose? is it verified and grounded?"
- **Numbering:** 0218, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it. The numbers below it that look free are
  other threads' claims, taken the same way on the same day.

## The three questions

**Does it augment the user?** Yes, and it removes a wall the writer met at the worst
moment. A new project with one line typed into it, opened at File ▸ Hand off in Chromium
on 2026-09-05, met SEVEN complaints at the head of the page before it said anything else:

> "Script with its sources" is ticked but has nothing written in it, so no file will be
> made for it. · "Teaser post" is ticked but… · "Shot list" · "On-screen text" ·
> "Quote cards" · "Pronunciation" · "Shorts to cut"

Every one of them named a checkbox the SAME page drew unticked and greyed, with "Nothing
in this yet." beside it. So the writer's first read of the hand-off surface was seven
sentences accusing them of ticking seven things they had not ticked, each of which the
page then contradicted lower down. The writer's only honest response is to distrust the
report — which is the one surface `FR-U059` exists to make trustworthy.

**Does it follow the studio's soul and purpose?** Yes. One fact has one home (ADR 0013),
and what is ticked is one fact. It was being kept twice: a `selection` state seeded once at
mount, and a `checked=` expression that drew something else. Two copies of one answer is
how a surface comes to disagree with itself. It also keeps the DEFAULT the pack data
already states in its own words rather than inventing a new rule — see below.

**Is it verified and grounded?** Yes, and the ground is inside the repository.

- The defect: `apps/studio/src/pages/editor/publish/PublishView.tsx:378-380` on
  `24a8148` seeded `selection` with `recipe.items.filter((item) => item.nature === 'out')`
  and never consulted `availability` — while the checkbox at `:890` drew
  `checked={available && selection.has(item.id)}` and `applyPreset` at `:401` filtered
  its own pre-fill through the same `availability` map. The state and the drawing were
  two different answers.
- Who reads the state: `publishPreflight` in `packages/core/src/publish.ts:2266-2274`
  loops the recipe's items, skips the ones `options.selection` does not hold, and reports
  every remaining one with nothing in it. It reads the STATE, not the drawing, so it
  reported the seven boxes above.
- The rule the fix restores is the recipe data's own, quoted from the head of
  `packages/packs/src/publishRecipes.ts:11-13`: "**out** this is the work. It goes in the
  folder unless the writer says no. **internal** this is the writer's own working
  material. It stays behind unless the writer says yes." Narrowed by the one fact the
  engine has always enforced — it refuses to write an empty file
  (`publishItemHasContent`, `packages/core/src/publish.ts:836`). An item with nothing in
  it cannot be in the folder, so it is not ticked.
- Nothing here is transcribed from another product, so no new `Precedent:` line is
  claimed: the surface's form, its checkboxes, its greying and its "Nothing in this yet."
  row are all already shipped and already cited in `PublishView.tsx`'s head comment
  (Premiere's Project Manager, Resolve's Media Management, Scrivener's Compile for the
  view; InDesign's Preflight panel for the checklist). This unit changes which boxes
  START ticked and writes no new writer-facing string.

## The change

**One value, derived, instead of two copies.** `selection` is no longer state. The state
is `answers` — a map holding the writer's OWN answers and nothing else, an entry per box a
hand has moved. `selection` is computed from the recipe, `availability` and `answers`:

```
for each item in the recipe:
  if it has nothing written in it, it is not ticked
  otherwise: the writer's answer if they gave one, else `item.nature === 'out'`
```

The boxes, the report and the bytes now read that one value. `checked=` is
`selection.has(item.id)` — `availability` is already folded in.

**A preset is a set of answers.** `applyPreset` (ADR 0103) writes `true` for the items its
package names and `false` for the rest, less any `internal` one with
nothing in it at that moment (ADR 0259 point 9), and the derivation applies the same availability
filter every other answer gets. Its shipped behaviour is unchanged, including "never ticks
an item the preset names but that has nothing written into it yet".

**And the default is recomputed, not frozen at mount.** This is what seeding the set more
carefully could never have done: an item the writer fills AFTER opening Hand off — a
pronunciation term, a quote card — ticks itself, because the default is asked again rather
than answered once. A hand on a box still outranks it, and goes on outranking it.

**"Ticked but has nothing written in it" is not deleted, and now means something.** It
fires where the writer really did tick an empty item, and where a job hands off several
documents and an item that holds something in the open one holds nothing in another (the
report runs per document, `PublishView.tsx`'s preflight loop). What the seven sentences
above were saying is still said, in the place built for it: the "What's ready" checklist
(ADR 0088) lists every `out` item as Ready or "Nothing written yet", and each row of the
tick-list says "Nothing in this yet." beside its own greyed box.

## What this does NOT do, and what it leaves open

- **It does not teach the report the difference between "not written yet" and "this kind
  of document can never have one".** `publishItemHasContent` answers one question — is
  there anything in this — so a Short handed off inside a video job, or a Newsletter cut
  from a script, reads "Nothing in this yet." where the truth is that a Short has no
  packaging at all. That distinction needs DATA saying what a kind does not have, and the
  seam for it is open but not merged: ADR 0213 (PR #86) §"Four: what absence looks like
  has one home" puts `NO_SHOT_COLUMNS`, `NO_SHORT_COLUMNS` and `NO_CAPTION_NORMS` in the
  packs for exactly this reason. Nothing is invented here to anticipate it, and this unit
  builds on `main` rather than on that branch. It is its own unit, named here rather than
  in a §B row because §B is at its budget (`records.test.ts`).
- **It moves no Feature Register row.** Hand off is shipped capability; this is a defect in
  it, not a recovered feature.
- **It changes no recipe, no serializer and no byte of any archive.** A writer who ticks
  the same boxes gets the same folder: `selectedPublishItems` already filtered by content
  (`packages/core/src/publish.ts:1151-1154`), which is why the empty items were never in
  the archive to begin with — only in the accusation.

## Evidence

- `apps/studio/e2e/handoffTicks.spec.ts`, passing in Chromium against a real `vite build`
  on 2026-09-05: the report at the head of Hand off carries no "ticked but has nothing
  written in it" line, Script is ticked and pressable, Quote cards is off, greyed and says
  "Nothing in this yet." on its own row, and a real click that unticks Script keeps it
  unticked. The same spec, run against `24a8148` with only `PublishView.tsx` reverted,
  printed the seven findings quoted above.
  Recorded in `reference/handoff-ticks-walkthrough-2026-09-05.md`.
- `apps/studio/src/pages/editor/publish/PublishView.test.tsx` — four new cases under
  "what starts ticked": no `empty-selected` finding on open, an empty item off with its
  row's own reason, an item ticking itself the moment it is filled, and a hand outranking
  the default across a document change.
- `apps/studio/src/pages/editor/ReadAndRecord.integration.test.tsx` — the case that pinned
  the old behaviour ("A written script with nothing else in it has one finding") now pins
  the new one, and its comment records what it used to say.
- The full gate green at the commit this ADR lands in: `pnpm -r typecheck`,
  `pnpm --filter @katib/core test`, `pnpm --filter @katib/studio test`, lint, build, size,
  feature-register, adr-numbers, `git diff --check`.
