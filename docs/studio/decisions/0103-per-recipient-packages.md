# ADR 0103 — Per-recipient hand-off packages

- Status: accepted
- Date: 2026-08-23
- Phase: P8 hand-off completeness, item 4 (FILM-009).
- Grounding: `reference/p8-grounding-2026-08-23.md`, item 4 — re-verified against
  current HEAD before building (the spec's own file:line citations were from an older
  HEAD; every seam below was re-read, not carried over on trust).
- Relates: ADR 0002 (formats/packs are DATA), ADR 0021 (the packet engine's revision
  contract), ADR 0027 (File ▸ Hand off), ADR 0046/its addendum (one pattern/one
  precedent, per surface), ADR 0088 (the readiness checklist, the last surface added to
  `PublishView.tsx`), ADR 0099 (per-file notes — the same recipe file this ADR also
  edits).

## Context

`PublishView.tsx`'s tick-list lets a writer choose which deliverable items go in the
hand-off folder, one checkbox at a time. Before this ADR there was no way to say "give
me the set an editor needs" or "give me the set a translator needs" in one action — a
writer who wanted a narrower package for one recipient had to know, and manually tick,
every relevant checkbox by hand each time.

## What the real precedent does

Film/TV post-production **turnover**: when editorial reaches picture lock, it does not
build a bespoke deliverable per downstream department. It hands each one a **named,
narrower SLICE of the same cut** — VFX gets a per-shot pull (format, colour space,
handles, LUT/CDL), colour gets the same LUT/CDL metadata for its own pipeline, sound
gets the timeline (AAF/EDL) plus a reference movie. Checked against two named, dated
sources (not carried over on trust) — new corpus entry
[`research/film-post-production-turnover-packages.md`](../research/film-post-production-turnover-packages.md),
checked 2026-08-23:

- **Evercast's post-production checklist** — turnovers at picture lock name the VFX,
  colour and sound slices explicitly, each a subset of the same edit's material.
- **Forte AI's audio post-production workflow** — the editorial→audio handoff is an
  AAF + reference movie + optional EDL. This *corrects* the grounding prose's own
  shorthand ("sound gets stems"): stems are audio's own **later, downstream** output,
  not something editorial turns over. The core claim — a different named subset per
  recipient, never a new file type — survives; the entry records the correction so it
  is not repeated.

The transferable shape for this studio is not the file *formats* (none of AAF/EDL/LUT
apply to a folder of plain-text/HTML/CSV deliverables) but the **idea**: a preset is a
named SUBSET of the one item list every checkbox already ticks from, never a new
artifact, serializer or file.

## Decision

### 1. Presets are pack DATA

`PublishRecipe` (`packages/core/src/publish.ts`) gains an optional field:

```ts
turnoverPresets?: readonly { id: string; label: string; itemIds: readonly string[] }[]
```

Absent means exactly what shipped before this field existed — a recipe with no presets
renders no preset row at all. Populated in `LONG_VIDEO_PUBLISH_RECIPE`
(`packages/packs/src/publishRecipes.ts`), never hardcoded in core (ADR 0002).

### 2. Three named presets, and the exact mapping

**FLAGGED AS A DEFAULT, OPEN TO OWNER OVERRIDE.** The grounding presented this as a
fork ("three named presets" vs. "fully generic, writer-saved presets") and recommended
the named-preset reading as cheapest and consistent with the recipe's own existing item
language. This build took that recommendation, per the "recommend-and-do with the
default, flag for override" autonomous-mode rule. The owner may want different preset
names, a different item split, or a fourth preset (a sponsor pack, a captioner-only
pack for a different platform) — none of that is closed by this ADR, only chosen as a
starting point.

| Preset | Label | `itemIds` | Rationale |
| --- | --- | --- | --- |
| `editor` | Editor pack | `script`, `editor-handoff`, `shot-list`, `on-screen-text`, `quote-cards`, `pronunciation`, `packaging` | What an editor cutting the video needs: the script to read from, the one-page derived handoff, the shot list, the on-screen text, the quote cards, the pronunciation guide, and the packaging item — the only place the chapter timestamps live. |
| `translator` | Translator pack | `script`, `on-screen-text`, `captions` | Everything that has to become another language: the script (the narration), the on-screen text (graphics/overlays), and the caption draft. Not the shot list or packaging, which are the editor's own planning tools, not words a viewer reads or hears. |
| `captioner` | Captioner pack | `captions`, `script` | What a captioner needs to time and word the captions: the caption draft itself, and the script it is built from for the exact wording. |

Every id above is a real, existing `PublishItem.id` in `LONG_VIDEO_PUBLISH_RECIPE` —
no new item was added to build this feature. There is currently no dedicated
"Translations" item (per-language caption files, P8 item 17/B10, is not yet built), so
`translator` and `captioner` both draw on `captions` today; once item 17 ships, the
translator preset is the natural place to add the new per-language item id(s), noted
here so the overlap is not mistaken for an oversight.

Plain, writer-facing labels — "Editor pack" / "Translator pack" / "Captioner pack" —
were chosen deliberately over the research words "turnover" and "recipient" (the
plain-English standing rule; CLAUDE.md). Those words live in this ADR and the corpus
entry, not in the UI.

### 3. Control type: plain buttons, not a tab strip or radio group

A row of `<button type="button" className="ed-control pb-presets__button">` above the
tick-list (`apps/studio/src/pages/editor/publish/PublishView.tsx`), each calling
`applyPreset(preset.itemIds)`, which sets `selection` — the EXISTING state a
hand-toggled checkbox already writes to via `toggle` — to a new `Set`.

**Why not `<input type="radio">`** (`patterns.test.ts`'s single-choice-control row,
`ChipRadioGroup`): a radio group's whole point is mutual exclusion over a PERSISTENT
choice — pick one, and it stays picked. A preset here is a one-shot starting point: the
writer can press "Editor pack" and then hand-tick or hand-untick any box afterward, and
there is no "which preset is currently selected" state to represent. Modelling that as
a radio group would fight the real behaviour the moment a single box is touched.

**Why not `TabStrip`**: nothing is being SHOWN or switched between — a preset button
sets a value once and the tick-list underneath is unchanged in shape.

Plain `.ed-control` buttons (the studio's own shared control class,
`apps/studio/src/pages/editor/editor.css`) already used for this exact "sets a value,
does not persist a mode" shape elsewhere in the same file (the "Make the folder"
button). Confirmed against `patterns.test.ts`'s own stated scope: it polices
`TabStrip`/native radio/`Resizer`/hand-drawn `<svg>`, not plain action buttons — a
plain button row needed no guard-table row to stay compliant.

### 4. Availability is respected

`applyPreset` filters `preset.itemIds` through the SAME `availability` map
(`publishItemHasContent`) the checkbox list and the readiness checklist already read,
so a preset never ticks an item that has nothing written into it yet — consistent with
what the checkbox itself already enforces visually (`disabled` + unticked for an empty
item), made explicit in the selection state too rather than left to rely on the
checkbox's own render-time gate.

## What was considered and set aside

**A fully generic, writer-named/saved preset mechanism.** Rejected for this pass: no
save-a-selection mechanism exists anywhere else in the studio, and building one is a
materially larger feature (naming, persistence, a management UI) than "three fixed,
useful defaults." Nothing here forecloses adding it later; `turnoverPresets` as data
composes cleanly with a future "custom preset" UI if the owner wants one.

**Locking the tick-list once a preset is pressed.** Rejected: the whole point, per the
real precedent, is a STARTING POINT a professional then adjusts — turnover departments
routinely request one extra file the standard package omits. Locking would contradict
both the precedent and this studio's own non-modal, direct-manipulation posture (ADR
0003).

## `PUBLISH_BUILDER_REVISION`: unchanged (NO-BYTES)

This is selection UI only. A preset changes which boxes START ticked; it changes
nothing about what a given, already-ticked selection produces — `selectedPublishItems`
and every serializer are untouched. No exporter was touched, so no revision bump is
needed under ADR 0021 §5's own rule ("a revision must track behaviour").

## Guard-table outcomes

- **Vocabulary (`vocabulary.test.ts`): no new row.** The labels "Editor pack" /
  "Translator pack" / "Captioner pack" are plain, non-reserved nouns — confirmed by
  running the guard; "turnover" and "recipient" (the research words) do not appear in
  any writer-facing string.
- **Patterns (`patterns.test.ts`): unaffected, confirmed green.** Plain buttons carry
  none of the guarded roles/classes/elements.
- **Precedents (`precedents.test.ts`): `PublishView.tsx` was already in CENSUS** (moved
  there by ADR 0088's readiness checklist, before this build started — the grounding
  spec's instruction to move it from EXCEPTIONS was already satisfied by that earlier,
  owner-authorized work; verified by reading the guard file at current HEAD rather than
  trusting the spec). This build adds its own `Precedent:` sentence to the file's head
  comment, citing the new corpus entry
  `research/film-post-production-turnover-packages.md`.
- **Standing prose (`standingProse.test.ts`): no new row.** The preset row carries no
  `.w-note` paragraph — the button labels speak for themselves, per the brief's own
  preference to avoid adding standing prose where a control's own label is enough. (Six
  pre-existing `PublishView.tsx` rows in the guard's `TABLE` had their line numbers
  updated in this same commit — the head-comment edit and the new JSX shifted every
  line below them; no row's TEXT or REASON changed, only the `line` field.)
- **`studio:a11y`: green**, no rule disabled.

## Feature Register

Checked `docs/studio/FEATURE-REGISTER.md` for a row naming FILM-009, "turnover," or
"per-recipient": none exists. **No `FR-U###` row moved** — this capability was never a
recovered feature from the archived union; it originates in the P8 grounding pass, not
the Feature Register's audit.

## Tests

- `apps/studio/src/pages/editor/publish/PublishView.test.tsx` — new `describe('per-
  recipient packages (P8 item 4, FILM-009, ADR 0103)', ...)` block, five tests: every
  preset names only real item ids (no drift, the same shape the Arabic-overlay tests
  beside it already use); the three buttons render with the right labels; a press ticks
  exactly its available subset and unticks everything else; an item the preset names
  but that has no content stays unticked (`quote-cards`, confirmed empty by the
  existing "greys an item" test in the same file); a press pre-fills rather than locks
  — a ticked box can still be hand-toggled off.
- `packages/packs` has no test runner of its own (confirmed — no `*.test.ts` files, no
  `test` script); the pack data is exercised through the studio test above, which
  imports the real `LONG_VIDEO_PUBLISH_RECIPE`, not a synthetic double.
- Core: `packages/core/src/publish.test.ts` unaffected — its own local `RECIPE` fixture
  does not set `turnoverPresets`, so every existing assertion is untouched; the field's
  absence there proves the "no presets, no preset row" default.

## Consequences

- A writer can hand a colleague a smaller, purposeful folder in one press instead of
  seven manual ticks, without the studio inventing a new file type or a new artifact.
- `turnoverPresets` is generic pack data: a future second project type's own recipe can
  declare zero, one, or many presets of its own, or none, with no code change to
  `PublishView.tsx`.
- The named split (editor/translator/captioner) is explicitly a default, not a closed
  decision — see the flagged fork above.

## An unrelated regression fixed in a separate commit

While running this unit's gate, `node tools/check-studio-feature-register.mjs` failed
on `docs/studio/LAUNCHER-PROMPT.md` — three checks the previous commit (`38a615a`,
a launcher rewrite) broke by accident: the cold-start title no longer matched the
guard's exact string, a stale commit hash was hardcoded contrary to the file's own
stated "git truth outranks any hash in a doc" rule, and the "planning only, not
standing implementation authorization" safety sentence was dropped from the rewrite.
Per CLAUDE.md's "owner decisions outrank the record" rule, `git show` on that commit
was checked first — this reads as a plain accident (a wholesale rewrite that
incidentally broke three unrelated guard checks), not a deliberate change, so it was
fixed rather than left. Landed as its own preceding commit, not bundled into this
feature's diff.
