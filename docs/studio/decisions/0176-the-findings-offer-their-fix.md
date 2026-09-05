# ADR 0176 — The findings offer their fix

- **Status:** Accepted
- **Date:** 2026-09-04
- **Authority:** owner, 2026-09-04: *"shouldn't arabic tools (at least some of them) be
  applicable to be on the toolbar!? or are they all just findings?"* ADR 0174 answered the
  commands and ADR 0175 the toolbar; this is the third thing that question named, and the
  one ADR 0174 recorded as still open.
- **Grounding:** [`research/fix-from-a-findings-list.md`](../research/fix-from-a-findings-list.md),
  a discovery pass landed with this unit, on top of the Arabic corpus.
- **Numbering:** 0176. Every remote ref was scanned with `git ls-tree` immediately before
  the commit and again before the push. 0176–0178 were free and 0179 was already claimed by
  a sibling branch, so this takes the lowest free number rather than max+1.

## The three questions this unit was decided against

The owner set the rule on 2026-09-04: *"does this augment the user? does it follow the
studio's soul and purpose? is it verified and grounded?"*

**Does it augment the writer?** Yes, and the gap is measurable. The Findings panel told a
writer *"A tatweel (ـ U+0640) stretches a word"* and then left them to find that one
character among a paragraph of Arabic and delete it — for every occurrence, every time.
ADR 0174 closed the bulk case with six sweeping commands, and left the single case open:
a writer who wants THIS one fixed, not all of them, still did it by hand.

**Does it follow the studio's soul?** Yes, and the shape of the answer is what proves it.
Nothing is corrected on its own; the panel still reports and changes nothing until a
person presses. Only findings whose correction is a FACT get a button — a filler word's
row has none, because deciding whether "just" should go is the writer's work and a button
there would be the studio inventing an opinion (ADR 0004). Six of the seven Arabic classes
qualify; the seventh, and every English check, honestly does not.

**Is it verified and grounded?** The form is transcribed, not composed: a discovery pass
over how shipping products let a writer apply a correction from a LIST found nine distinct
shapes, and the plain accept-the-result control this unit ships is the one every product
uses where exactly one fix is obviously correct. The behaviour after a press — the row
leaves, the document scrolls to the place, ⌘Z takes it back — is each what that pass found
the field already does. And it was checked in a real browser, which is where the one real
defect in it turned up (below).

## Decision

**1. A finding carries WHERE it is.** `CheckFinding` gains `at`, a UTF-16 span in the same
coordinates as everything else in the studio. The snippet was never enough for this: it is
context-padded and trimmed for reading, so it cannot be searched back to an exact place,
and two identical snippets in one paragraph are indistinguishable. Absent where a check has
no one place to point at — Coverage speaks about the whole piece.

**2. A finding carries its correction only where there is exactly one.** `CheckFindingFix`
holds three strings: `was` (the span as the check saw it), `replacement`, and `preview`.
The rule for what may carry one is ADR 0174's rule for what may be an operation, applied a
level down: **exactly one correct result, decidable from the characters, without a
dictionary of meaning and without knowing what the sentence is trying to say.**

| Finding | Fix | Why |
|---|---|---|
| Shaped presentation forms | the unshaped letters | ADR 0174's `unshape-letters`, over the span |
| A tatweel | delete it | ADR 0174's `remove-tatweel`, over the span |
| A Latin `,` `;` `?` | the Arabic mark | ADR 0174's `arabic-punctuation`, over the span |
| A space before a closing mark | the mark alone | no operation deletes a space; the rule is written once, beside its detector |
| A detached conjunction و | the waw, joined | the same |
| Two digit families | **none** | which family wins is the writer's decision |
| A ة/ه or ى/ي spelling | the dictionary form | `arabicSpellingSuggestion` already refuses every ambiguous case (ADR 0173) |
| Every English check, and Bidi | **none** | removing a filler word is a judgement; a bidi control in prose is not this unit's question |

The three that an operation already transforms take their correction FROM that operation
rather than writing the rule a second time. Running `arabicOperationEdits` over just the
span is what makes the per-place fix and the whole-script sweep incapable of disagreeing.

**3. The control shows the RESULT, and its accessible name adds the verb.** Word's Editor
pane ("choose a suggestion to incorporate it into your document"), Google Docs' and
Grammarly's **Accept** button, and ProWritingAid's click-the-words are the whole convention
where a correction is not in doubt, and no proofing tool surveyed shows a
strikethrough-and-underline diff inside a list row. The grounding pass also found WHY they
agree: a tool ships a plain accept where one fix is obviously correct and a menu only where
several are plausible. This studio only ever puts a fix on a finding of the first kind.

**4. A fix that only DELETES characters says "Remove", and the rule is derived, not
tagged.** Showing the result is useless where the result is nothing at all, and actively
misleading where it is the input minus a space: a button reading "،" beside a message about
a SPACE reads as if pressing it would change nothing. No surveyed product meets this case —
a spelling suggestion is always a word — so the word is the studio's own, from the six
operations' labels ("Remove tatweel"). `findingFixLabel` decides it by asking whether the
replacement is the original with characters taken out, so a seventh class added later
cannot be labelled inconsistently.

**5. A row with no fix still holds the column.** Word's Accessibility Checker draws its
action control only where an action exists, which is what makes a fixable row visibly
different from a read-this-and-go-do-it row. VS Code's Problems panel is the negative
precedent, on record as showing nothing anywhere about which rows have a Quick Fix.

**6. Pressing it: rewrite, re-run, scroll.** One `applyDocumentOperation`, so ⌘Z takes it
back the way ⌘Z takes back anything else — every product surveyed treats an applied fix as
an ordinary undoable edit rather than shipping a bespoke undo. The checks then re-run so
the fixed row leaves the list, which is what Word's Editor pane and Docs' sidebar do. And
the manuscript scrolls to the place, the behaviour confirmed in every product where it
could be checked.

**7. The applier refuses more often than it acts, and says so.** Findings are a snapshot;
the writer keeps typing after Run. `applyFindingFix` compares the span's CURRENT text
against `fix.was` and declines rather than rewriting words the check never saw — then the
page tells the writer why, because a button that silently does nothing is the one thing a
control must never be. `was` is carried on the fix rather than passed in by the caller, so
a caller cannot supply the wrong thing.

**8. A Packaging finding is fixable too, and the resolution lives beside the ids.** The
same checks run over Packaging's titles, thumbnail texts, description and tags under
pseudo-section ids (`packaging:title:<id>`), and leaving them unfixable would have been the
exact gap ROOM-007 found the first time these checks were pointed there. `applyFindingFix`
resolves both, in the file that mints the ids — a caller parsing that id format for itself
would be a second place it is known, and the next field added to Packaging would silently
become unfixable in one of them.

**9. No "Ignore" beside it, deliberately.** Every product in the pass pairs accept with a
dismiss and none of them agrees on the word — "Ignore" (Docs), "Ignore once" AND "Stop
checking for this" as two separate scopes (Word), "Dismiss" or a trash icon (Grammarly, in
its own two guides). More to the point, a dismissal must be REMEMBERED, and findings here
are recomputed from nothing every time Run is pressed. Storing them is a unit of its own.

**10. `applyProseOperation` is renamed `applyDocumentOperation`.** Its second caller proved
the name too narrow: a finding's fix can land in a Packaging title, which is writer-typed
text these checks judge but is not prose in the manuscript. The door was always about the
whole document.

## Consequences

**The browser pass caught the one real defect, and it is worth recording.** Re-running the
checks after a fix first read `activeDocumentRef.current`, which still held the document
from before React had committed the edit — so the row the writer had just fixed went
straight back into the list. Then the fix for THAT introduced a worse one: giving
`runChecksNow` an optional document parameter, while the same function is handed straight
to the Run button's `onClick`, so the checks ran over a MouseEvent and the panel silently
stayed on "Not run yet". Neither was visible to any test in this repository, because jsdom
never wires the click and the ref timing does not arise. They are now two functions,
`runChecksOver(doc)` and `runChecksNow()`, and the reason is written at the site.

**Stated limit — decision 2's rule is written, not executable.** Nothing mechanically stops
a later check attaching a fix whose result is a judgement. The guard is this ADR, the table
in it, and the fact that the panel shows nothing where a check offers nothing.

**Stated limit — a one-character correction is a small mark on a button.** Where the fix
changes a character rather than deleting one, the control shows that character, which for
an Arabic comma is a dot. The row's own message names it in words on the same line, so the
row reads even where the button alone is terse; a better form was not found in any shipping
product and is not invented here.

**Open, and recorded rather than half-built.** Recorded HERE, the way ADR 0174 recorded
its own: this branch was cut before PR #15's `docs/studio/open-questions/` split reached
it, so the rows go into that file when the record is reconciled rather than into a copy of
`OPEN-QUESTIONS.md` that no longer exists on `main`. **§B — dismissing a finding** ("leave
this one alone", and Word's separate "stop checking for this kind of thing") needs
somewhere to remember the dismissal, which this panel has nowhere to put while findings are
recomputed from nothing on every Run. **§B — a hidden bidi control character in stored
prose** has a decidable deletion and no fix button, because it is not one of the classes
the owner's question named and because whether such a character is ever the writer's own
deliberate mark is a real question this unit did not answer.

## Evidence

- `packages/core/src/checks.ts` — `at`, `CheckFindingFix`, the per-class corrections, and
  `applyFindingFix` with its two resolutions.
- `packages/core/src/findingFix.test.ts` — 13 cases: which classes carry a fix and which
  refuse, the anchored comment that survives, and every way the applier declines.
- `apps/studio/src/shared/commandFacts.ts` — `findingFixLabel` and the sentence said when a
  fix is refused.
- `apps/studio/src/pages/editor/FindingsPanel.fix.test.tsx` — 9 cases against the real
  panel: which rows draw the control, what it says, and that it does not also jump.
