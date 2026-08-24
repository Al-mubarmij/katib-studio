# ADR 0039 — One word, one thing: the lane becomes Keywords, and the guard becomes a table

- **Status:** Accepted
- **Date:** 2026-08-18
- **Phase:** N10, adopted by the owner after N9 from an owner-led look at the running studio
- **Builds on:** ADR 0002 (formats are DATA), ADR 0004 (a plainly labelled value), ADR 0013 (one fact, one home), ADR 0030 (the Reel→Short rename, label-only, and its guard), ADR 0038 (the Thread Format)
- **Supersedes:** nothing. It **generalises** ADR 0030's guard and renames one writer-facing word.
- **Answers:** decision **D8**'s standing bar — a rename needs broader-than-one-user evidence, not one person's reaction.

## The problem, and it was mine

N9 (ADR 0038) added a document Format called **Thread** — the X/Twitter series of connected
posts. The Inspector already had a per-section feature called **Threads**: free-text lanes a
writer tags a section with, then picks one to dim everything else and read just that strand.

So one word meant two unrelated things. Worse, it **rendered on one screen**: the Thread
Format declares `timelineLanes: ['threads', 'takes']`, so a Thread document showed a
Timeline lane headed "Threads" that meant the other thing entirely.

This is the exact failure ADR 0030 spent a whole phase closing for Reel/Short, and the
guard it built could not see it.

## Why the guard could not see it

`shortsLanguage.test.ts` parses the sources with the TypeScript compiler and examines only
the nodes a writer can read — string literals, template chunks, JSX text — then fails on
`reel` as a word outside an allowlist of ids and class names. It is a good guard and it did
its job perfectly.

**And it could never have caught this, because the word was a constant in it.** The guard
was `const BANNED = /\breels?\b/i`. It was written for one word, so it protected one word.

That is the root, and it is the more important half of this ADR.

## The decision

### 1. The reserved words become DATA

`vocabulary.test.ts` (renamed from `shortsLanguage.test.ts`, because it is no longer about
Shorts) holds a table. Each row names the word, the **one meaning** it may carry, the ids
and class names that legitimately hold it, and **where that meaning lives**. Reserving
another word is adding a row. A second meaning for a word already in the table fails the
build, with the first meaning quoted back at whoever wrote it.

Two shapes, and the difference is the point:

- **`reel` has no writer-facing meaning at all.** The writer's word is "Short"; `reel`
  survives only as a stored id. Its row has no homes, so any appearance is a defect.
- **`thread` has one, and it is the Format.** Banning the word outright would be wrong —
  the studio genuinely ships a Format called Thread. So the row says WHERE that meaning may
  be written: the pack that declares the Format, and the Help pages that describe formats.
  Everywhere else — above all the editor's own chrome, where both meanings would otherwise
  meet on one screen — it is refused.

The honest limit: the second shape trusts the packs and Help not to reintroduce the other
meaning. That is a far smaller surface than the whole studio, and it is the surface where
the Format's real name has to be writable.

### 2. The lane is renamed to **Keywords**

**Label-only**, exactly as ADR 0023 renamed the Format, ADR 0027 renamed Hand off and ADR
0030 renamed the Short. `Section.threads`, the `threads` TimelineLane, `setSectionThreads`,
`documentThreads` and every `ed-thread-*` class are untouched; every document on disk keeps
its field.

**The Format's name does not move, and that was checked rather than assumed.** "Thread" is
the trade's own word from the platform down: X's help centre defines it as a series of
connected posts, Bluesky bakes it into its protocol record types, and Buffer, Typefully,
Hypefury and Hootsuite all ship it as a UI label. There is no competing term to move to.

**The evidence for "Keywords", which is what D8's bar demands:**

| Tool | Term | Granularity |
| --- | --- | --- |
| Scrivener | **Keywords** — its manual says outright they are "what you might be more familiar with as 'tags'" | per document |
| Ulysses | **Keywords**, with a Keyword Manager | per sheet |
| Final Cut Pro | **keyword** → **Keyword Collection** | **a clip OR a range within a clip** |
| DaVinci Resolve | **Keywords** (Metadata Editor), driving Smart Bins | per clip |

Four independent tools, two of them the writing tools this studio is measured against and
two the video editors it borrows from. Final Cut is the decisive one: it keywords **a range
within a clip**, which is the same operation as tagging one section.

The candidates that lost, and why: **Tag** is broader but shallower (Obsidian and Notion;
and Final Cut already uses "tags" as an umbrella for keywords *plus* markers, so it is a
collective noun, not this one). **Plotline** reads best for the action but rests on two
tools and fails on the Formats — a newsletter, an article and a thread have no plot.
**Storyline** is disqualified outright: Final Cut's primary and connected *storylines* are
its timeline's spine. **Strand** reads best of all and collides with nothing, and it is the
candidate D8 exists to refuse — no software anywhere ships it as a label.

**"Lane" was not available**, which is worth recording because the studio was already using
it: `TimelineLane`, `timelineLanes`, and the masthead's own solo control said "Lanes" while
the Inspector card said "Threads" — two words for one feature, before this. Both now read
**Keywords**. Beyond the studio, "lane" is Final Cut vocabulary specifically, where it means
the band a *role* is grouped into; Premiere and Resolve both say "Track" and have no lanes.

### 3. A third meaning was found, and removed rather than excused

Running the new guard surfaced a use nobody knew about: a craft beat sheet entry named
**"The second thread"** (`craft.ts`), the storytelling sense of a plot line. Its own note
already said *"The other line — usually the one carrying the feeling"*, so the beat is now
**"The second line"** — the word goes rather than becoming an exception. The stored id
`second-thread` is untouched, because `doc.beatSheet` holds these and a beat a writer has
already ticked must keep its identity.

## Consequences

- The masthead chip, the Inspector card, the Timeline lane and the Help glossary all say
  **Keywords**. Nothing on disk changed and no document was rewritten.
- Adding a Format, a lens or any writer-facing noun now has a place to declare it, and the
  build fails on the second meaning rather than a walkthrough finding it a phase later.
- `shortsLanguage.test.ts` is gone by rename; its Short-specific assertions all survive
  inside the general guard, so ADR 0030 loses no enforcement.

## Not included, deliberately

- **The missing half of the feature, which is named here so it cannot be lost by omission
  (ADR 0008).** Every tool surveyed gives an open, free-form tag a **place to go** — Final
  Cut's Keyword Collection, Scrivener's Collection read as one text in Scrivenings, Ulysses'
  Filter group. Katib gives it a **toggle** instead: soloing dims the other sections at 20%
  opacity, in place. That is one half of each pattern, and it is very likely why the feature
  reads as thin. There is also **no way to rename, merge or delete a keyword across a
  document** — a typo must be fixed section by section. **Neither is built here**, because
  the written plan does not schedule it and a keyword manager for a feature with one real
  tag in use would be inventing demand. It needs the owner to adopt it.
- **Renaming "solo".** Apple deliberately did not reuse "Solo" for isolating a role — they
  coined **Focus**, because "solo" was too spoken-for by audio, and Premiere and Resolve both
  use it for audio tracks only. Katib's "solo" is the mixing-desk metaphor applied to text
  and inherits that problem. Recorded, not acted on: it belongs with the item above, because
  the right word depends on what the action becomes.
- **Cutting the feature.** It was weighed. Three serious tools ship the concept, and the
  owner had reached for it unprompted; dropping a validated capability because it is
  currently half-built is what ADR 0008 exists to prevent. If it still goes unused, it leaves
  through its own ADR stating the reason — never by being quietly deleted.
- **Reserving any other word.** The table has two rows. Filling it in speculatively would
  make it a list of guesses rather than a record of decisions.

## Addendum (2026-08-24) — the rest of N10 written in, and two owner decisions given their live home

A ten-way boundary audit (the ADR 0109 records pass) line-diffed the old NOW.md stop-boundary prose against the ADRs and found that THIS file — which CLAUDE.md and the Feature Register both cite for the whole of N10 — actually recorded only the vocabulary/Keywords rename. The other root fixes N10's commit shipped, and two 2026-08-17 owner decisions, had no authoritative home anywhere: they lived in the commit message, in `reference/root-fixes-2026-08-18.md` (self-labelled evidence, not authority), and in the since-archived NOW prose. Written in here so the citation is true and a future session cannot re-break them for want of a rule to read:

1. **The spacing scale is STEPPED, and stays stepped.** `--w-space-0/1/2/3/4/6/8/12/16` (4·8·12·16·24·32·48·64) is the whole scale; the skipped rungs (`--w-space-5/7/9/10/…`) are absent BY DESIGN, and no rung is added to make one awkward gap comfortable. A `var(--w-*)` reference that resolves to nothing is a build failure, and **giving such a reference a literal fallback just to silence that guard is the same defect wearing a disguise**. Enforcement: `apps/studio/src/shared/designTokens.test.ts` (both the resolve-check and the pinned scale).
2. **The section heading's leading rule is UNCONDITIONAL — it belongs to the heading, not to the role marker.** The rule existed only when a section happened to carry a role, which is a style by accident of naming. No heading styling may hang off `.pc-marker`'s presence, and **no heading is coloured by a role it does not have**.
3. **A named-but-empty project SHOWS.** Only the unnamed default fallback shelf hides when it is empty (ADR 0023's "never a container with nothing behind it"); a project the writer named is theirs and appears regardless of content. Enforcement: `projectIsWorthShowing` (`packages/core/src/project.ts`) and its tests.
4. **A Cut's restore position is honest about its own history.** `Cut.atIndex` records where a section was cut from; a pre-N10 Cut with no recorded index is NEVER backfilled or guessed — absent reads as "restore at the end", which is what actually happens (`cut.atIndex ?? doc.sections.length`).
5. **D7 (owner decision, 2026-08-17): the trade terms STAY.** Cuts, Takes, Coverage and Held Beats keep their names; a rename happens only for a REAL collision recorded in this ADR's table, never as taste — and **the owner may veto any individual rename**. This is the decision the vocabulary table §above enforces the collision half of; the veto half is written here because no guard can hold it.
6. **D8's one concrete instance, so it cannot be re-litigated blind: "Materials" is NOT renamed to "Research".** Declined 2026-08-17 on this ADR's own standing bar — one user's reaction is not evidence; a rename needs broader-than-one-user evidence — and independently REAFFIRMED by the ADR 0040 addendum's 2026-08-21 audit, which kept the pane's "Materials" heading with the convention evidence (VS Code's view-container title, Docs' "Comments" pane) beside it.

Nothing in the original decision changes; this addendum only gives rules that were already enforced or already decided the written home their citations claimed.
