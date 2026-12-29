# ADR 0212 — The product-copy grid, as keyed strings in a campaign

- **Status:** Accepted. The strings' files are `strings.csv` and `strings.json`, every language under one key, since ADR 0259 point 9 (2026-12-29). Superseded in part by ADR 0250 (2026-09-27): the Skim lens this reads as the grid is now the Outline, and `preview.skim` is `preview.outline`.
- **Date:** 2026-09-05
- **Numbering:** 0212, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it. 0210 and 0211 were not free to
  take: the ledger holds them for branches that had not pushed when this one claimed.
- **Builds on:** ADR 0207 (a campaign's from-scratch documents, and `standaloneFormatIds`),
  ADR 0158 (the Campaign and its copy deck), ADR 0195 (the deck's notes and its ONE
  keyed-strings exporter, which this unit feeds rather than duplicates),
  ADR 0014 (one continuous canvas), ADR 0002 (a Format is pack data), ADR 0004 (nothing
  invented and nothing scored), ADR 0208 (a slot and its published cap).
- **Answers:** roadmap C4 and the archive's Microcopy Grid pack.
- **Heeds:** ADR 0201, which backed out a copywriting surface for leaving the canvas.

## The three questions

**Does it augment the writer?** Yes. A campaign that launches a product writes the
product's own text as well as the campaign's — the button, the label, the hint under the
field, the sentence a screen shows when it is empty — and hands it to a developer rather
than to a reader. The studio had the FILE and not the WRITING: ADR 0195 gave the copy deck
`copy-strings.csv` and `copy-strings.json`, and a campaign could hand over keyed strings
derived from whatever prose it happened to hold — but a writer had nowhere to write forty
product strings on purpose, and no key of their own on any of them. Now they do, on the
page they already write on, so Findings, the craft instruments, Names and terms, the copy
checks and the Arabic checks reach every string.

**Does it follow the studio's soul?** Yes, and the shape is the argument. It adds ONE
record to a pack, one optional word to the `Format` type, and NO new exporter — the deck's
existing one reads that word and takes the writer's key instead of deriving one. The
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

**No new exporter.** The one that makes `strings.csv` and `strings.json` (`keysOf` in
`packages/core/src/outPages.ts` since ADR 0259; ADR 0195's `copyStringRows` before it) reads the
document's Format. Where that Format declares `keyedStrings`, the key is the
section title VERBATIM, not slugified and not prefixed with the document; and the column
that carries a section's title for every other document carries the slot's label instead,
because repeating the key there would say nothing. Every other Format's bytes are
unchanged. ADR 0195's own clash rule still applies: a second section given the same key
takes the `-2` suffix, so the flat JSON map cannot swallow one of two written strings and
the CSV shows the writer the pair.

**The campaign offers it from scratch** — `format.microcopy` joins `format.naming` in
`CAMPAIGN_PROJECT_TYPE.standaloneFormatIds` (ADR 0207), so it cannot appear in a video's
File menu.

**It declares its own checks** (`checkIds`, ADR 0191, which landed on the same base branch
while this unit was being built), and two are deliberately omitted, each answering a
published source rather than taste. **Coverage** is out for the naming sheet's reason in
the opposite shape: it calls a section a stub when it runs under a quarter of the average
section length, and this sheet's sections are INCOMPARABLE by kind — a button is a verb, an
error message is a sentence naming the failure and the way out (GOV.UK's own error
templates) — so the average is an average of a word and a paragraph and every button reads
as a stub. **Echo** is out because repetition here is the standard: IBM Carbon ships one
approved verb per action, each carrying the one meaning it may hold, so the same "Cancel"
on every button that cancels is what a product's strings are supposed to do. Both sources
are in `research/ui-text-kinds-and-published-guidance.md` (§2 and §3b).

**Translations.** A document translated into other languages hands over each of them under the
same keys: a column for each in `strings.csv`, and a language of its own in `strings.json`. A string
with no translation yet is left out of that language, so the page falls back to the copy. With no translation, nothing changes.

## 1. Why the key is the section title, and not a field

The archive's row is a spreadsheet of key → string, and every real tool in this corpus
agrees the key is the unit: Ditto's shipped product model is a reusable text component
carrying a stable "Dev ID" (`research/copywriting-deliverables-and-tools.md` §2.3). What
the archive did not settle is WHERE the key lives in a writing tool.

ADR 0195 answered it for prose, honestly, by DERIVING one: the document title and the
section title, slugified, with a numeral on a clash, and its own note saying the key is
stable exactly as long as those titles are. That is the right answer where the writer has
minted nothing. It is the wrong one here — `cart.checkout` would reach the developer as
`cart-and-upload.cart-checkout`, a name nobody typed and nobody is using.

Putting the key in a field beside the string would mean a second store the writer keeps in
step by hand, and a surface with a field in it, which is a form. A section already has a title,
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
2. **Hand off pre-ticks every `out` item whether or not this document could fill it**, so
   a campaign whose Message is still blank reports items "ticked but with nothing written
   in it". Not introduced here — a video job handing off a Newsletter reports the same
   about its shot list — and found again in this unit's walkthrough. Two seams:
   `PublishView.tsx`'s default `selection` ticks every `out` item without consulting
   `availability`, though `applyPreset` two functions below already filters by exactly that
   map; and `publishPreflight`'s `empty-selected` finding does not distinguish "not written
   yet", which the writer can act on, from "this document can never fill it", which they
   cannot.
3. **The Section column's values stay English in an Arabic delivery.** The column HEADERS
   are translated (ADR 0101's catalog), but for a strings sheet that column carries the
   Format's own slot labels, and every role label in the studio is English (FR-U216).
   Translating them needs a per-Format term catalog nobody has written, and inventing
   Arabic UI terms is what `publishChrome.ts`'s own header refuses to do.

None of the three is recorded as an OPEN-QUESTIONS §B row: that file is 151 bytes under its
budget and this unit found nothing it could honestly archive to make room (ADR 0109's rule
is to answer a budget by archiving, never by raising it). They are here instead, in the
ADR that owns the unit, which is where per-unit state belongs.

## 6. Guards

- `apps/studio/src/app/theStringsSheet.test.ts` — the unit's own file: the Format is data,
  it stays on the prose canvas, it declares `keyedStrings` and is the only Format that
  does, no slot carries a cap, the checks read Arabic, nothing is dropped and no key is
  invented, and availability is per project type.
- The same file pins the two checks the Format does NOT declare, so a later pass that adds
  Echo or Coverage back has to argue with the source rather than with a blank.
- `formatDeliverableSets.test.ts` gained the new Format's row, and it is empty: the
  keyed-strings files are ADR 0195's and are produced for every document in a campaign, so
  declaring `keyedStrings` changes what the KEYS are and never whether a file exists.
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
