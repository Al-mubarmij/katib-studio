# ADR 0174 — The Arabic tools a writer runs, not only reads

- **Status:** Accepted
- **Date:** 2026-09-04
- **Authority:** owner, 2026-09-04: *"shouldn't arabic tools (at least some of them) be
  applicable to be on the toolbar!? or are they all just findings? i don't understand how you
  thought of this?"* The observation is correct and the gap is real.
- **Grounding:** [`research/arabic-invocable-operations.md`](../research/arabic-invocable-operations.md),
  a discovery pass landed with this unit, on top of the four Arabic corpus entries ADR 0163
  landed.
- **Numbering:** 0174. Every remote ref was scanned with `git ls-tree` immediately before the
  commit and again before the push: 0001–0173 are all taken, with no gap, so this is the next
  free number rather than max+1 by assumption.

## Context

Three units built the studio's Arabic work — ADR 0163 (search folding, the six-class hygiene
check, the prompter's Diacritics row, upright italic), ADR 0171 (the checks read Arabic) and
ADR 0173 (the two spelling questions a word list can answer). Read together they are entirely a
READING instrument. Every one of them either reports something or changes what is displayed.
Not one of them is a thing a writer does.

The concrete failure: the Findings panel says *"A tatweel (ـ U+0640) stretches a word"*, and
then the writer deletes tatweels by hand, one at a time, in a script that may carry dozens.
The same for shaped letters pasted out of a PDF, for Latin commas in Arabic sentences, and for
a paragraph typed half in ٠١٢ and half in 012.

Two things caused it. Each of the three units answered a narrower question and landed in a
surface that already existed, so none of them ever had a reason to create a command. And
ADR 0163 wrote a refusal that reads wider than it is: *"Nothing here is ever corrected — the
four tools this list comes from normalise FOR MACHINES and destroy the distinction on
purpose."* That is right about SILENT correction and says nothing about a writer pressing a
button. The corpus's own sentence is the one that gives it away: those libraries *"normalize
for machines, for search, MT and tokenization"*, and a writing tool *"should flag inconsistency
rather than silently rewrite it"*. Flagging and offering are different acts, and the products
an Arabic writer actually uses ship both.

## Decision

**1. Six operations become commands, and the rule for what may be one is written down.** An
operation qualifies only if it has **exactly one correct result, decidable from the characters,
without a dictionary and without knowing what the sentence means**. That is what makes it safe
to apply to a thousand places at once. The six, each with the product that already ships it:

| Operation | Row | Already shipped by |
|---|---|---|
| Strip tashkīl | Remove diacritics | Sahehly's **Remove Diacritics**, Qalam, Adawat |
| Delete U+0640 | Remove tatweel | Normaliser libraries (CAMeL, QCRI, Tashaphyne); no mainstream editor |
| Presentation forms → letters | Restore ordinary letters | Adawat's **unshape** |
| `,` `;` `?` → `،` `؛` `؟` | Use Arabic punctuation | The RULE is Aramco's, Unbabel's and Netflix's; the OPERATION only exists in small Arabic web tools |
| Digit family → `arab` | Arabic-Indic digits | InDesign ME, Find/Change ▸ **Transliteration** |
| Digit family → `latn` | Western digits | the same |

They live at `Edit ▸ Arabic`, beside Find and replace, because Replace all is the studio's own
precedent for a sweep across every section — and, per the grounding pass, the only precedent
available: **no mainstream editor ships a document-wide Arabic clean-up at all**. Grouping the
six under one named submenu rather than scattering them through Edit is InDesign's answer to
the same question; it keeps its Middle-Eastern items together in one group inside a menu they
share with everything else.

**2. The scope rule: a selection is the writer's own word.** With a selection, the operation
applies to exactly what was selected, which is how Word and InDesign treat one. With no
selection it sweeps the document, and the two operations that would be wrong in English prose —
the punctuation swap and the digit conversions — gate themselves per paragraph on the same
Arabic-dominance share `findArabicHygiene` uses, so a whole-script run never touches an English
paragraph.

**3. Three refusals a writer would otherwise have.** Each fails rule 1 and each is written into
the code beside the six:

- **Diacritization.** Needs a model and the work stays local (ADR 0163). Sahehly shipping it in
  six graded amounts — Full, Partial, Case Ending, Mandatory, Fathatan/Selected Shadda, Remove —
  is itself the evidence that there is no single correct answer to add.
- **Tafqit** (`1500` → `ألف وخمسمائة`). Qalam and Sahehly both ship it as a headline feature, so
  the demand is real; it is refused anyway, because Arabic number words agree with the counted
  noun — 3–10 take reverse-gender polarity, 11–99 take a singular accusative تمييز — and the
  digits in a sentence do not carry the noun's gender. A one-click version would confidently
  write wrong Arabic.
- **Hamza seats, and the ة/ه and ى/ي spellings.** Word-level and lexical. ADR 0173 measured
  hamza at one wrong flag per hundred words. They stay observations with a named alternative,
  never a sweep.

**4. Two corrections the operations forced, both in the detectors.** A comma with a digit on
either side is a group separator inside a number, not a comma, so `arabicOperationEdits` skips
it — and this is a defect in the CHECK too, which today tells a writer their `1,500` is wrong
punctuation. A tatweel carrying a diacritic is the teaching form `ـَ` that the standards pass
recorded as the legitimate use of U+0640, so the operation keeps one carrier and removes the
decoration around it. Digit conversion also skips a run touching a Latin letter (`H2O`, `MP4`)
and carries `U+066B`/`U+066C` with the digits, closing the incomplete-map hazard the standards
pass flagged.

**5. Every edit goes through `updateSection`, one at a time, from the end backwards.** This is
the load-bearing implementation decision. `updateSection` is the one funnel that re-anchors
comments, source links, on-screen text, quote cards, shot rows, do-not-translate marks and
pronunciation terms, and remaps formatting and breath marks (ADR 0139). Rewriting a whole body
in one go would hand it a single "everything between the first and last change" edit and detach
half the writer's annotations. Feeding it one small contiguous edit at a time is exactly the
shape it was built for, and working backwards means no edit disturbs the offsets of the ones
before it. Measured: a 400-sentence fully vocalised body, 4,000+ places, completes in 40 ms.

**6. One new door on the provider, `applyProseOperation`.** The whole next document is computed
in core (ADR 0002), so it needs a way in that records ONE undo step, marks the document dirty
and reports a detach — the same three things `editSection` does for a single patch. Replaying
the result section by section through `editSection` would have undone decision 5.

**7. The writer is told the count.** "Removed the tatweel in 11 places." An operation that swept
a script silently would be the machine normaliser this studio refuses to be; a number the writer
can check against the Findings panel is what makes it an offer.

**8. No keyboard chords, and not on the right-click menu.** Of every product in the grounding
pass, only paragraph direction carries a chord for anything Arabic. A chord invented here would
have nothing to point at and one more thing to collide with. The selection menu already carries
fifteen rows and these six grey out for every writer working in English; the command palette
lists all six, because every row has a menu path.

## Consequences

**The toolbar question is answered, and the answer is a separate unit.** Looking for what real
products put on a TOOLBAR for Arabic found exactly one thing: per-paragraph direction. Word has
right-to-left and left-to-right buttons in the Home ribbon with **Ctrl+Right Shift** and
**Ctrl+Left Shift**; Google Docs has a **Paragraph direction** toolbar button; Pages, LibreOffice
(**Ctrl+Shift+D** / **Ctrl+Shift+A**) and InDesign all ship their own, InDesign across four
scopes. The studio ships none: every paragraph renders `dir="auto"` (`canvas/schema.ts:138`), so
an Arabic paragraph opening with a Latin brand name or a quotation mark lays out left to right
with no way to override it. That is a real defect for a bilingual writer. It changes what a
document STORES rather than transforming text, so it is its own unit and its own ADR, next.

**Two findings still describe homework.** A space before a closing mark and a detached
conjunction و are neither commands (too small to sweep) nor purely observations. They want a Fix
on the finding itself, which needs `CheckFinding` to carry its span — a change to the checks'
data shape and to the panel, and so its own unit. Recorded here until
`docs/studio/open-questions/` exists (PR #15): **§B — the six Arabic hygiene classes and the
spelling check should offer their fix in the Findings panel; four of the six are now covered by
a command, the remaining two and the spelling suggestion are not.**

**The refusal in ADR 0163 is narrowed, not reversed.** Its sentence — *"Nothing here is ever
corrected"* — now reads: nothing is corrected WITHOUT THE WRITER ASKING. The detectors still
report and still change nothing on their own. A dated addendum in 0163 records it.

**Stated limit.** Rule 1 is written, not executable. Nothing mechanically stops a later unit
adding a seventh operation whose result is a judgement — the guard is this ADR being read, and
the table in it naming the product that already ships each one.

## Evidence

- `packages/core/src/arabicOperations.ts` — the six as pure edit lists, the paragraph gate, and
  the document applier.
- `packages/core/src/arabicOperations.test.ts` — 27 cases, most of them about what each
  operation REFUSES to touch, plus the comment that stays attached across a rewrite and the
  vocalised-script measurement.
- `apps/studio/src/app/arabicOperationCommands.test.ts` — the six rows against the real
  registry: one menu path, greyed on has-Arabic-content with the honest sentence, no chord.
- `apps/studio/src/shared/commandFacts.ts` — the labels and the sentence said afterwards, in one
  place both the registry and the page read.
