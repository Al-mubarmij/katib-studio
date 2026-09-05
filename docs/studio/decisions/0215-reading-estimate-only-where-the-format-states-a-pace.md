# ADR 0215 — The reading estimate shows only where the Format states a pace

- **Status:** Accepted
- **Date:** 2026-09-05
- **Numbering:** 0215, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Widens:** ADR 0206, which removed the same figure for a Format measured in
  characters by testing the length unit. The rule it was reaching for is here.
- **Follows:** ADR 0169 (a clock a Format does not have is not shown), ADR 0004 and
  Charter §5 (a stated number is a plainly-labelled value or it is not stated),
  ADR 0002 (a Format's behaviour comes from the Format record, not from a list in a
  component).
- **Closes:** ADR 0207's limits ("Reading ≈ 0 min in the status bar"), ADR 0212 §5.1
  and ADR 0214 §5.2 — three units that found this, recorded it, and left it, because
  each would have had to widen itself into the others' files to fix it.

## The finding, three times over

`Reading ≈ 0 min` is not a rounding error. It is arithmetic on a pace the Format
never claimed: `clockTempos` hands any Format with no `tempoWpm` the core's own
reading rate (`packages/core/src/document.ts:2261-2268`), and the two surfaces that
show a reading figure printed whatever came back. It is the same shape ADR 0169
removed one layer up, where the fallback SPEAKING rate was quoted as `Speaking ≈ …`
for a Format nobody says out loud.

Three separate browser passes wrote it down within a day of each other:

- **The naming sheet** (ADR 0207's limits): "ADR 0015's two clocks print a reading
  figure for every Format, including one nobody reads end to end… recorded rather
  than fixed here because a guess at that seam changes every Format."
- **The strings sheet** (ADR 0212 §5.1): "Nobody reads a sheet of product strings end
  to end. The readout is unconditional in `EditorPage.tsx` and `InspectorTab.tsx`."
- **The line sheet** (ADR 0214 §5.2, `reference/line-sheet-walkthrough-2026-09-05.md`):
  "the status bar and the Inspector's Time row both read `Reading ≈ 0 min` with the
  method sentence 'Counted from your words: reading at 240 words a minute' — a pace
  for a delivery that never happens."

The Codex audit had already reported it on a thirty-character ad headline before any
of the three landed.

## Why the length-unit test was the wrong test

ADR 0206 hid the figure with `activeFormat?.lengthUnit === 'chars'`, in
`EditorPage.tsx` and `InspectorTab.tsx`. That is true of a search ad and false of
everything else with the same problem: the naming sheet, the strings sheet and the
line sheet are all `lines`.

Widening the list to `'lines' | 'chars'` was the obvious next move, and two of the
three units above proposed exactly that. It is still the wrong shape. A list of unit
strings inside a component is product configuration living in code, which is what
ADR 0002 exists to stop: the next Format to omit a pace while being measured in
`words` or `posts` — a slogan sheet, a set of alt-text strings — arrives showing the
figure again, and the list has to be remembered a fourth time. The three units above
are the evidence that it does not get remembered.

## The decision

**A Format that omits `tempoWpm` has said a pace is meaningless for it, and no
surface states a reading figure for it.**

The declaration is already written down, and every clockless Format already quotes
it back. `Format.tempoWpm` is optional and its own comment says why
(`packages/core/src/types.ts:178-179`):

> Overrides the core default tempo; omitted where tempo is meaningless (a tagline).

- The Naming sheet: "No `tempoWpm` and no `tempoSource`, and that is a decision rather
  than an omission… This is the first Format to be the case it was written for."
- The Strings sheet: "`tempoWpm`/`tempoSource` are omitted for the `Format` type's own
  stated reason: tempo is meaningless here."
- The three ad Formats: "No `tempoWpm` and no `tempoSource`: an ad is not read at a
  pace."

One place in the studio was already reading the omission that way: the Formats table
in Help prints "Its structure starts from N sections" instead of a pace sentence when
`tempoWpm` is undefined (`apps/studio/src/pages/help/helpContent.ts:1105`). The two
clock surfaces were the ones not reading it.

So the omission becomes one predicate, in core, beside the studio's one answer to "is
this said aloud":

```ts
export function statesAPace(format: Format | null | undefined): boolean {
  return format?.tempoWpm !== undefined
}
```

and three readers ask it: the status bar's clocks item, the Inspector's Time row, and
the Help table, which stops spelling the question a second way. An absent or
unresolved Format states no pace, the same "when in doubt, no" posture
`isSpokenSurface` takes.

## What changes, Format by Format

| Format | `tempoWpm` | `Reading ≈` before | after |
|---|---|---|---|
| Video script, Short | 150 | shown | shown |
| Newsletter, Thread, Article, Message | 240 | shown | shown |
| Naming sheet (ADR 0207) | none | `≈ 0 min` | not shown |
| Google / Microsoft / Meta ad (ADR 0206) | none | hidden, by unit | not shown, by declaration |
| Line sheet (ADR 0214), Strings sheet (ADR 0212) | none | `≈ 0 min` | not shown, on arrival |

Every Format that existed before the campaign assets declares a tempo, so no shipped
surface loses a figure it honestly had. The change is visible only where the figure
was wrong.

## The three questions

**Does it augment the writer?** Yes. It takes away a number the studio cannot stand
behind. A writer on a naming sheet reads `Reading ≈ 0 min` and a method line quoting
240 words a minute for a page of shortlisted names; both answer a question that
document does not ask, and a studio that states one figure it cannot defend teaches a
writer to discount the ones it can.

**Does it follow the studio's soul?** Yes. Charter §5 and ADR 0004: a stated number is
a plainly-labelled value or it is not stated. ADR 0169 drew this exact line for the
speaking half. ADR 0002 puts the condition in the Format record rather than in a list
inside a component.

**Is it verified and grounded?** Yes. The field's own declaration
(`types.ts:178-179`), the fallback that produced the figure
(`document.ts:2261-2268`), the surface that already read the omission correctly
(`helpContent.ts:1105`), the three Formats that each say in their own declaration why
they omit a pace, and three browser passes that saw the result.

## The look-pass

Driven in the container's own Chromium against a local production build, on this branch,
and written up at
[`reference/reading-estimate-walkthrough-2026-09-05.md`](../reference/reading-estimate-walkthrough-2026-09-05.md):
a YouTube Script, a Campaign Message and a Newsletter each keep their clocks item and
their Inspector `Time` row; a Naming sheet carries neither, and its ticker still reads
`1 word · 2 lines`. The ad Formats were read the same way in a throwaway worktree carrying
ADR 0206's branch beside this one.

## Guards

- `packages/core/src/document.test.ts` — `statesAPace` over a Format with a tempo, one
  without, and null, beside the `clockTempos` fallback case that makes it necessary.
- `apps/studio/src/pages/editor/honestClock.test.tsx` — a sweep over the whole
  registry, driving the real editor: the status bar's clocks item and the Inspector's
  Time row are present exactly when the Format states a pace. It reads `listFormats()`
  rather than a list written in the test, so a Format that lands later is covered on
  the day it lands.
- `apps/studio/src/app/formatScope.test.ts` — a Format declares `tempoWpm` and
  `tempoSource` together or declares neither. A half-made declaration is the one way
  this gate could lie: a source with no number states a pace nobody can see, and a
  number with no source is the unlabelled figure ADR 0042 §1 exists to stop.

## Left open, and stated

`clockTempos` still returns the core's reading and speaking rates for a Format that
names neither, because callers beyond these surfaces depend on getting a number rather
than a null. Changing that signature is a wider unit and buys nothing until a caller
wants it. What this ADR fixes is every surface that SHOWS the fallback to a writer.

NOW.md's first instance of this defect — the speaking clock and Runtime target on a
Format nobody speaks — is a different fact with a different predicate
(`isSpokenSurface`) and is not touched here.
