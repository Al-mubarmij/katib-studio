# ADR 0212 — The product-copy grid, as keyed strings in a campaign

- **Status:** Accepted
- **Date:** 2026-09-05
- **Numbering:** 0212, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it. 0210 and 0211 were not free to
  take: the ledger holds them for branches that had not pushed when this one claimed.
- **Builds on:** ADR 0207 (a campaign's from-scratch documents, and `standaloneFormatIds`),
  ADR 0158 (the Campaign and its copy deck), ADR 0195 (the deck's per-asset notes),
  ADR 0014 (one continuous canvas), ADR 0002 (a Format is pack data), ADR 0004 (nothing
  invented and nothing scored), ADR 0208 (a slot and its published cap).
- **Answers:** roadmap C4, the archive's Microcopy Grid pack, and the second of the two
  artifacts `publishRecipes.ts` has named as missing since ADR 0158.
- **Heeds:** ADR 0201, which backed out a copywriting surface for leaving the canvas.

## The three questions

**Does it augment the writer?** Yes. A campaign that launches a product writes the
product's own text as well as the campaign's — the button, the label, the hint under the
field, the sentence a screen shows when it is empty — and hands it to a developer rather
than to a reader. The studio held none of it. A writer had a Message, assets cut from it,
and nowhere to put forty strings; and the campaign's hand off had no file for the person
who has to build the thing. Both halves are now there, and the strings are written where
every other line in the studio is written, so Findings, the craft instruments, Names and
terms, the copy checks and the Arabic checks reach them.

**Does it follow the studio's soul?** Yes, and the shape is the argument. It adds ONE
record to a pack, one optional word to the `Format` type, and two pure serializers. The
archive called this surface a spreadsheet; building a spreadsheet is what ADR 0201 backed
out three weeks' work for, because a surface that leaves the ADR 0014 canvas leaves the
studio's whole craft behind with it. What a writer sees instead is the page they already
write on, and the grid is the Skim lens that already ships. Nothing is scored, nothing is
generated, and no cap is stated that a source does not publish.

**Is it verified and grounded?** Yes. The role list is transcribed from published,
first-party design-system guidance read first-hand this week, and the decision NOT to ship
caps rests on two of those sources refusing, in writing, to publish a number
(`research/ui-text-kinds-and-published-guidance.md`). The shipped behaviour was walked in a
real browser in English and Arabic, and the two exported files were opened and read
(`reference/strings-sheet-walkthrough-2026-09-05.md`). Three things this unit does not fix
are named in §5 rather than left for somebody to find.

## What ships

**One Format, `format.microcopy`, labelled "Strings sheet"**
(`packages/packs/src/formats.ts`). A section of it is a PAIR: the section title is the key
a developer looks the string up by, the section body is the string, the section role is the
kind of control the string lives in. Seven roles, all repeatable, none capped: Heading,
Label, Button, Hint, Error message, Empty state, Alternative text. Its length unit is
`'lines'` — a strings sheet has no clock, and its length is how many strings are on it,
which is the reading the naming sheet beside it already gives that unit.

**One optional word on the `Format` type, `keyedStrings`** (`packages/core/src/types.ts`),
with the predicate `hasKeyedStrings` beside `isSpokenSurface`. It declares that this
Format's section titles are keys. It is what the serializers read, so core still holds no
list of Format ids and a second product-copy Format — a mobile app's strings, a device's
on-screen text — gets the same hand off by declaring the same word.

**The developer's two files** (`packages/core/src/deliverableExports.ts`,
`keyedStringsCsv` and `keyedStringsJson`), registered as
`publish.deliverables.strings-csv` / `-json` and named by one new item in the campaign
recipe's copy deck. This closes the second half of what that recipe's own header has said
since ADR 0158: the developer's turnover pack could not be offered because "two of those
packs are made of artifacts that do not exist yet (the notes, the keyed strings)". ADR
0195 built the notes.

**The campaign offers it from scratch** — `format.microcopy` joins `format.naming` in
`CAMPAIGN_PROJECT_TYPE.standaloneFormatIds` (ADR 0207), so it cannot appear in a video's
File menu.

## 1. Why the key is the section title, and not a field

The archive's row is a spreadsheet of key → string, and every real tool in this corpus
agrees the key is the unit: Ditto's shipped product model is a reusable text component
carrying a stable "Dev ID" (`research/copywriting-deliverables-and-tools.md` §2.3). What
the archive did not settle is WHERE the key lives in a writing tool.

Putting it in a field beside the string would mean a second store the writer keeps in step
by hand, and a surface with a field in it, which is a form. A section already has a title,
the writer already types in it, it already survives save, export, version restore and
undo, and it is already what the Navigator and the Skim lens show. So the key is the
title, and the Format says so once, in data. Nothing was built to hold it.

The cost is stated: in a strings sheet a section title is not a heading, and the studio's
own generic label for an untitled one still reads "Untitled section" in about twenty
places. Changing that word per Format is a cross-cutting rename this unit did not take;
the slot hints say what the heading is for instead, which is where every other Format
tells a writer what a slot means.

## 2. Why the roles are kinds of control

A pass on 2026-09-05 read four published design systems first-hand and found four
taxonomies that do not agree (`research/ui-text-kinds-and-published-guidance.md`):

| Source | Top-level division | Basis |
|---|---|---|
| Mailchimp | button / checkbox / menu / form field | control type |
| Shopify Polaris | Fundamentals / Grammar and mechanics / Naming / Error messages / Alternative text / Inclusive language | writing concern |
| GOV.UK Design System | Error message / Error summary / Character count / Text input / Textarea / Hint / Label / Legend, then per-data-type patterns | component, then data format |
| IBM Carbon | Overview / Writing style / Action labels | voice first, with buttons carved out |

Polaris's is a shape for a rulebook, not a label a single string can wear: no string is
"grammar and mechanics". The other three divide by the control the text lives in, which is
what a writer is choosing when they add a line. So a role here is a control, and each
label is transcribed from one of those sources and cited on its own slot. Two roles come
from outside the control-type carving on purpose — **Alternative text**, which Polaris
makes a kind of writing in its own right, and **Empty state**, which is Podmajersky's
pattern list in the archive's craft pass and which none of the two design systems read
first-hand this week names as a component.

## 3. Why there are no caps, and what the archive's "per-key char limit" really was

`SectionSlot.cap` (ADR 0208) states a destination's PUBLISHED maximum with the sentence
the destination itself writes. The same pass looked for one and the answer is a finding,
not an omission:

- **Shopify Polaris publishes no character or word limit for any kind of UI string**, and
  the two places a number would be most expected — truncation and alternative text — both
  decline to give one and call the decision contextual.
- **GOV.UK argues against inventing one.** Its character-count component says "Always test
  your service without a character count first," and where a limit is warranted, "Find out
  what this is by doing user research and data analysis."
- The only numbers either publishes are for real-world DATA FORMATS — an email address at
  254 characters citing RFC 3696, a National Insurance number at 13 — and a password gets
  an explicit "do not set a maximum". None of those is copy.

So the archive's "per-key char limit" is not a destination's cap at all. It is a limit the
WRITER'S OWN TEAM sets for a particular control, which is a different field with a
different meaning, and the studio has never had one. It is not built here and not
pretended at. The honest version, if it is ever wanted, is a per-section number the writer
enters with their own reason beside it — not a `LengthCap`, whose whole point is that
somebody else published it.

## 4. What the archive asked for that is deliberately not built

- **A state column (default / empty / error / loading).** Reading the real sources shows
  the state IS the kind: an empty state and an error message are two of the seven roles,
  not two values of a field on one section.
- **An aria-label column.** Polaris makes alternative text its own kind of writing, so it
  is a role, where the checks reach it, rather than a second box beside another string.
- **A short-variant column.** Keeping an alternate wording is what a Take already is
  (ADR 0194). A second mechanism for the same thing is the duplication the pattern table
  exists to stop.
- **A spreadsheet surface.** ADR 0201.

## 5. What this unit leaves open, and where

1. **The status bar prints "Reading ≈ 0 min" on a strings sheet.** Nobody reads a sheet of
   product strings end to end. The readout is unconditional in `EditorPage.tsx` and
   `InspectorTab.tsx`; PR #78 is landing the same fix for a Format measured in characters,
   and the condition that covers both is "a Format whose length unit is not a clock"
   (`'lines'` and `'chars'`). It is not fixed here because it is the same lines #78 is
   changing and because the naming sheet already ships with it.
2. **Hand off pre-ticks "Strings" for every document in a campaign**, so a Message reports
   "'Strings' is ticked but has nothing written in it". This is not new — a video job
   handing off a Newsletter reports the same about its shot list — but this unit is the
   first to make a campaign show it. Two seams: `PublishView.tsx`'s default `selection`
   ticks every `out` item without consulting `availability`, though `applyPreset` two
   functions below already filters by exactly that map; and `publishPreflight`'s
   `empty-selected` finding does not distinguish "not written yet", which the writer can
   act on, from "this Format can never fill it", which they cannot.
3. **The Kind column's values stay English in an Arabic delivery.** The column HEADERS are
   translated (ADR 0101's catalog), but the values are the Format's own slot labels and
   every role label in the studio is English (FR-U216). Translating them needs a per-Format
   term catalog nobody has written, and inventing Arabic UI terms is what
   `publishChrome.ts`'s own header refuses to do.

None of the three is recorded as an OPEN-QUESTIONS §B row: that file is 151 bytes under its
budget and this unit found nothing it could honestly archive to make room (ADR 0109's rule
is to answer a budget by archiving, never by raising it). They are here instead, in the
ADR that owns the unit, which is where per-unit state belongs.

## 6. Guards

- `apps/studio/src/app/theStringsSheet.test.ts` — the unit's own file: the Format is data,
  it stays on the prose canvas, it declares `keyedStrings` and is the only Format that
  does, no slot carries a cap, the checks read Arabic, nothing is dropped and no key is
  invented, and availability is per project type.
- `formatDeliverableSets.test.ts` gained its second Format-level gate. Its twin document
  now flips `keyedStrings` as well as `editorSurface`, so a file withheld because of what a
  Format IS lands in `WITHHELD_BY_FORMAT` — renamed from `WITHHELD_BY_SURFACE`, because
  the surface is no longer the only thing that withholds — rather than reading as
  "producible by nothing". A third gate must be added there on the day it is written.
- `formatScope.test.ts`, `productionPacketFoundation.test.ts`, `oneScript.test.ts` and
  `theNamingSheet.test.ts` each gained the row or the id the new Format owes them.
- `tools/check-adr-numbers.mjs` learned the difference between INHERITING an ADR and
  taking its number. This unit is built on ADR 0207's branch, because it needs
  `standaloneFormatIds`, which is not on `main` yet; the check saw 0207 in this diff, read
  the ledger, found another branch's name on it and failed the gate for a number nobody was
  fighting over — which it would do to every stacked branch this repository ever builds.
  The narrow question it now asks first is whether the ledger holder's own ref carries that
  exact path at that exact blob. If it does, both branches hold ONE file, the ledger is
  right about whose it is, and the file leaves this diff the moment the holder merges and
  this branch takes `main`: a notice, not a failure. If the blob differs, or the holder does
  not carry the path, the branch really is holding the number and still fails.
- `vocabulary.test.ts` was checked and takes no new row. Bare "strings" cannot be reserved
  — it is TypeScript's own word, in every file — and the two-word label collides with
  nothing, which is the same reading ADR 0207 took for "Naming sheet".

## 7. The walkthrough

`reference/strings-sheet-walkthrough-2026-09-05.md`: a real Chromium pass through
File ▸ Add document ▸ Add a Strings sheet, seven strings written in English and again in
Arabic, the Skim lens read as the grid, the copy deck showing the two files, and both
files opened and printed.
