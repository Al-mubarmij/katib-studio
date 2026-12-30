# ADR 0164 — The hand-off page says what language each passage is in

- **Status:** Accepted; a passage in a dialect the writer said has that dialect's tag, not `ar`, by ADR 0257 VD-18 (2026-12-24)
- **Date:** 2026-09-04
- **Extends:** ADR 0101 (the packet chrome catalog and its RTL tables) and ADR 0094's
  bidi isolation. Supersedes nothing.
- **Authority:** WCAG 2.2 Success Criterion 3.1.2, *Language of Parts*, level A. Raised
  by the cloud hand-off thread (PR #10) against `deliverableExports.ts`, and routed here
  as a batch fix.
- **Number:** a scan over every remote ref on 2026-09-04 shows 0155–0163 and 0166–0172
  claimed by units in flight. This takes 0164; 0171 is still free.

## The defect

Every packet page sets `lang` exactly once, on `<html>`, from the delivery language, and
never again. Direction was handled long ago and handled well — `dir="auto"` sits on every
cell, quote, heading and script block, so an Arabic row reads right-to-left inside a
left-to-right table without dragging the table with it (ADR 0101).

But direction is what a reader SEES. A screen reader picks its pronunciation rules from
`lang`. So an Arabic quote inside an English packet is sounded out with English phonetics
and is not language at all to the listener, and an English line inside an Arabic packet
is the same failure in the other direction. Every bilingual hand-off the studio has ever
produced fails SC 3.1.2, which is a level-A criterion.

## What could not be used, and what could

Nothing in a `.ktb` records a language. `document.ts` says so in as many words — "No
language is stored anywhere; this is recomputed from the writer's own words every time it
is asked" — and that is a deliberate decision, not a gap to fill. Adding a language field,
or a language-detection library, would both be new mechanisms for a fact the studio
already computes.

What it already computes is SCRIPT. `arabicLetterCounts` (`searchNormalization.ts`) is the
same mechanical codepoint fact the pace basis, the writing checks and the search
normaliser all read, cached by content, and `PREDOMINANTLY_ARABIC_SHARE` (0.5) is the one
threshold that says how much of it counts — named there on purpose so no number hides
inside a condition. So this reuses both rather than introducing a second notion of "what
language is this".

## The decision

One function, `autoDirAttrs(text, language)` in `deliverableExports.ts`, returns
`dir="auto"` and, when the run's own script disagrees with the page, `lang` as well. Every
place that wrote a bare `dir="auto"` over writer-authored content now calls it: the table
cells, the page and section headings, the script blocks, the caption block, the translator
note, the kept-as-is quote, the facts rows, the lower-third cues, the quote-card
blockquotes and their speaker and source lines. One place decides, and every surface that
already got direction right now gets language right with it.

Chrome strings pass through the same function and need no exception: a properly
translated chrome word is in the page's own script, so it is never marked. The one place
the test suite shows a mark on a chrome word is a fixture that spreads the English default
into an Arabic page — which is exactly what the rule should say about it.

## The asymmetry is deliberate, and it is where the honesty sits

Arabic script settles the language inside this studio, whose content languages are Arabic
and English (Charter principle 7; `packages/ui`'s own `ContentDirection` already types a
content run's language as exactly `'ar' | 'en'`). So an Arabic-script run on any page that
is not Arabic is marked `lang="ar"`.

Latin script settles nothing on its own — it writes English, French, transliterations,
product names. So a Latin run is called English ONLY when the page itself is Arabic, where
the studio's other content language is the only thing it can be. `PublishLanguage.code` is
a plain string ("anything else falls back to English"), so on a page in some third
language a Latin run is left unmarked and correctly inherits the page.

## Stated limits

- **The mark is per element, from the majority of its words** (letters until 2026-12-30, ADR
  0243 point 6). A cell genuinely mixing the two scripts is called by its majority. Marking each run INSIDE a cell would need
  tokenisation this file does not have, and the studio's `<bdi>` isolation already
  handles the direction half of that case.
- **A Latin proper name inside an Arabic page is marked `lang="en"`** where SC 3.1.2 would
  have exempted it (the criterion excuses proper names, technical terms and words that
  have entered the vernacular). That is over-marking, which the criterion permits, and it
  still beats a screen reader sounding out Latin letters in Arabic.
- **Script is not language.** Arabic script also writes Persian and Urdu. The mapping holds
  because the studio's content languages are the two the Charter names; if a third ever
  arrives, this function is the one place that has to learn about it.

## How this is verified

`packages/core/src/deliverableExports.test.ts`, a new block: an Arabic passage inside an
English packet carries `lang="ar"` on both its script block and its heading; an English
passage inside an Arabic packet carries `lang="en"`; a run that agrees with its page
carries no mark at all (both directions, so a redundant mark fails); a run with no letters
— digits, a timecode — is left alone; a mixed run is called by its majority, asserted in
both directions so the threshold is real rather than assumed; and an Arabic shot-list cell
in an English table page carries the mark, which is the path the owner's own bilingual
projects take.

What is NOT covered: no test opens the page in a real screen reader. The evidence here is
that the attribute is in the bytes, which is what the criterion asks for; whether a given
reader honours it is that reader's business.
