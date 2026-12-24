# ADR 0161 — the pronouncer stands where the word is

- Status: accepted. **ADR 0257 VD-11** (2026-12-24) adds one case: with Reading aids on, a word drawn in its vocalised form has no pronouncer beside it, because the two would be the same word twice.
- Date: 2026-09-04
- Closes: the owner's report, 2026-09-03 — "the pronunciation in the teleprompter appears
  at the end of the paragraph and not after the pronounced word."
- Refines: ADR 0073 (the inline first-mention pronunciation guide, in the script and the
  prompter) — its Decision is unchanged; this ADR fixes the prompter's DISPLAY of it,
  which shipped in a place the ADR never asked for. Neighbours: ADR 0091 piece 2 (the
  breath mark, the other point-shaped record on a prompter line), ADR 0083/0036 §1 (the
  prompter lens and its measured estimate), ADR 0094 (the studio's one bidi isolation).
- Corpus: `research/pronunciation-guides.md` §A2 — reused, not re-bought. No web research
  was needed: the form this unit ships is the one that entry already checked.

## Context

The trade's own form is a parenthetical standing directly after the word, at first
mention, in the copy the presenter reads: `PRIME MINISTER IZATOOTE (ee-za-TOO-tee) IS AT
THE WHITE HOUSE` (`research/pronunciation-guides.md` §A2, Texas A&M–Commerce broadcast
writing guidelines). The corpus is explicit about WHY the placement is the feature: the
reader's eye hits the pronunciation at the moment they need it, instead of a separate
list they would have to cross-reference mid-read.

The canvas draws it that way — `buildPronunciationMarker` puts the respelling right after
the anchored word (`canvas/sectionTools.ts`, `.ed-pronunciation-marker`). The prompter did
not. `LineGuides` rendered the line's guides as their own `<p class="tp-guides">` AFTER
the reading line, a row of chips at the end of the paragraph, which is exactly the
cross-reference the convention exists to avoid — and on a scrolling prompter it is worse
than a list, because the pronouncer arrives after the word has already been said.

The studio's own help had already promised the correct behaviour — "The respelling then
stands in small print right after the word, and shows in the teleprompter too"
(`helpContent.ts`, the Pronunciation page) — so the prompter was contradicting the page
that explains it, and the notice the writer sees when they add one ("It stands after the
word in the script", `EditorPage.tsx`).

The cause is named in that component's own comment: the guides sat outside `.tp-line`
"so that `measure()` and the word count — both of which read only `.tp-line` — never pick
it up". `measure()` counted words by reading `el.textContent` out of the DOM, so anything
drawn inside a line became a word the presenter was told they had to say. Rather than fix
the counter, the display was moved out of the reader's way. The exclusion is real and must
hold — a pronouncer is never spoken — but it was being bought with the placement.

## Decision

**1. The line's word count comes off the record, not out of the DOM.** Each `.tp-line`
carries `data-tp-words`, `countWords(line.text)` — the line's own spoken text, which never
contained the pronouncer (`AutocueLine.text`, ADR 0073) — and `measure()` adds those up
instead of reading `textContent`. The exclusion is now structural: no piece of furniture
rendered inside a reading line, present or future, can reach the presenter's count. A line
without the attribute could only be one this file did not render, so the fallback stays.

**2. A guide carries the gap it stands in.** `AutocueGuide` gains `at`, the offset inside
the line's own `text` right after the anchored word's last character — the same convention
`AutocueBreath.at` already used. One resolver, `localOffset` in `export.ts`, maps an
original body offset onto a collapsed prompter line, and both records read it, so a breath
and a pronouncer on one line are placed by the same arithmetic. The guide is still not in
`text`: the `.txt` prompter export and every count are untouched.

**3. One cut, both families.** `breathLineSegments` becomes `lineSegments(runs, breaths,
guides)`: it sorts every point-shaped record on the line into one pass and cuts the runs
once. Where a guide and a breath share a gap the guide comes first — it belongs to the
word that just ended; the breath is the pause taken after reading it.

**4. The form is the canvas's, not a chip.** The prompter draws `(respelling)` in quiet
secondary ink at `0.6em` — the size its own inline neighbour the breath mark already uses
— with the variety and the term riding the `title`, and no border, fill or pill: it stands
among the words, so it is typography, not a badge. It is not a button, for the reason
`BreathGlyph` states: the prompter reads, and opening the term is an editing action that
belongs to the canvas. `<Bidi>` isolates it (ADR 0094's one primitive), so a Latin
respelling inside an Arabic line cannot reorder the words around it. The `.tp-guide` span
around it keeps the line's direction, so the gap stands on the word's side, and is not
isolated a second time: that made WebKit draw an Arabic line's guide as two boxes (PX-1).

**5. A pronouncer is never broken in half.** `white-space: nowrap`, on the prompter's
`.tp-guide` and on the canvas's `.ed-pronunciation-marker` alike. A respelling hyphenates
its syllables (`chur-NOH-bil`) and every hyphen is a line-break opportunity, so a
pronouncer near the edge of the column really does split mid-syllable across two lines —
seen at 48pt in Chromium on an Arabic line, `(chur-` on one reading line and `NOH-bil)` on
the next (2026-09-04). It moves whole to the next line instead.

**Every other surface that carries a pronunciation, checked at HEAD, and what it does.**
The canvas (`buildPronunciationMarker`) was already correct and is the form this unit
transcribes. The hand-off page, the pronunciation HTML and the CSV
(`deliverableExports.ts`) publish the STANDING LIST — the trade's other, complementary
form (§A2: a reference list compiled once, BBC/AP), keyed by term, not a placement inside
the script — so they are right as they stand and do not change. `toAutocue()`'s `.txt`
prompter file carries no pronouncer at all, by ADR 0073. The Preview lens
(`PreviewLens.tsx`) renders the same `autocueBlocks` lines but draws NEITHER guides nor
breath marks: it is the audience-facing frame simulation with the script text as an
optional layer (ADR 0076), not the presenter's reading copy, and this unit does not add a
record to a surface that shows none. There is no other reading surface: no print view and
no rehearsal view exist.

## Consequences

- The estimate moves slightly on a line carrying a pronouncer: the guide occupies width,
  so a line can wrap where it did not before, and words-per-line falls a little. That is
  honest — the figure is measured from the lens as it stands (ADR 0083) — and it is the
  wrapping that changed, never the word count.
- `TeleprompterLens.breathMarks.test.ts` is renamed `TeleprompterLens.lineSegments.test.ts`:
  the seam it covers now serves both records.
- The real-browser half is `e2e/pronouncer.spec.ts` (ADR 0126's harness): that "after the
  word" resolves to the RIGHT of an English word and the LEFT of an Arabic one, and that
  the pronouncer occupies exactly one box. jsdom has no layout engine, so neither claim
  can be made anywhere else (HANDOFF constraint 7).
- Stated limit: nothing mechanical stops a future surface from drawing a record beside the
  reading line instead of in it. What is executable is the count: it no longer reads the
  DOM, so the reason this display was moved out of the line in the first place is gone.
