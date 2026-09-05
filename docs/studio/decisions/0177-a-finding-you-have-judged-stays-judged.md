# ADR 0177 — A finding you have judged stays judged

- **Status:** Accepted
- **Date:** 2026-09-04
- **Authority:** the gap ADR 0176 named and deliberately did not close — *"a dismissal has
  to be REMEMBERED, and findings here are recomputed from nothing every time Run is
  pressed. Storing them is a unit of its own."* This is that unit.
- **Grounding:** [`research/fix-from-a-findings-list.md`](../research/fix-from-a-findings-list.md)
  (the act of ignoring: its verbs and its two scopes) and
  [`research/dismissed-findings-after-the-dismissal.md`](../research/dismissed-findings-after-the-dismissal.md),
  a discovery pass landed with this unit on what happens to a set-aside finding
  afterwards — where it is kept, whether it stays kept, and how a person gets it back.
- **Numbering:** 0177. Every remote ref was scanned with `git ls-tree` immediately before
  the commit and again before the push. 0176 was taken by the unit this one continues and
  0178 and 0179 by sibling branches, so 0177 is the lowest free number — a gap, not max+1.

## The three questions this unit was decided against

The owner set the rule on 2026-09-04: *"does this augment the user? does it follow the
studio's soul and purpose? is it verified and grounded?"*

**Does it augment the writer?** Yes, and the gap is exact. A writer reads a row, decides
*"this 'just' is the rhythm of the sentence, it stays"*, and presses Run again — and the
row is back. And again the run after that, for the life of the piece, because `runChecks`
is a pure function of the document and the document held no record that anybody had ever
looked. Every subsequent pass over the list costs the writer the same judgements a second
time, which is the tax that makes a findings panel something people stop opening.

**Does it follow the studio's soul?** Yes, and the shape is the proof. Ignoring changes no
words: the text is untouched, the check is untouched, and the panel goes on reporting
exactly what it found. What is stored is not an opinion about writing but the fact that a
person looked — and it is stored ON the document, so it belongs to this piece and travels
with it, never to a setting that quietly reaches across everything the writer owns. Nothing
is hidden without a way to see it: the set-aside findings get a chip, a list and a Restore,
because a panel that silently drops rows would be the same lie in the other direction
(ADR 0004).

**Is it verified and grounded?** The two scopes, their labels and the visitable list are
each transcribed from a named shipping product, and the key a judgement hangs on was chosen
against a failure that is demonstrable rather than argued — see decision 1, and the browser
run in Consequences that reproduced it end to end.

## Decision

**1. A dismissal is keyed on CONTENT, never on an offset.** A finding names its place with
a `sectionId` and a UTF-16 `at` span, and storing that span is the obvious move and the
wrong one. Offsets are positions, not identities: type one sentence at the top of a section
and every offset below it shifts by that sentence's length, so a judgement stored as
`{ section, 412, 416 }` now names four characters nobody was ever shown. The row the writer
judged comes back AND some other row silently disappears — the second half being far worse
than the first, because a forgetful panel annoys while a panel hiding a finding nobody
judged is lying.

So a dismissal stores: the **check**, the **exact words it matched**, and — at the narrow
grain — the **section** plus the **text either side of those words**, bounded at
`TEXT_RANGE_CONTEXT` (32) and whitespace-folded. That is the studio's own existing number
for "the words around a place", already carried by every durable comment, source link,
screen note and shot row. The key is re-derived from the document at the same moment the
findings are, so the two share one lifecycle and there is nothing to keep in step between
runs.

**2. And it is deliberately NOT a `DurableTextRange` either**, though the studio already
has that machinery and it survives edits better. Two reasons, both facts about this code
rather than preferences. A durable range buys a `'detached'` state, and a detached comment
is something a writer can see and act on while a "detached dismissal" is a ghost nobody can
do anything about. And the checks also run over Packaging's pseudo-sections
(`packaging:title:<id>`), which are not sections, so `updateSection` — the funnel that
re-anchors everything — never touches them; an anchor-based dismissal would have left every
title, description and tag finding permanently un-ignorable. A content key works
identically in both places.

**3. Two grains, two separately-labelled controls: "Ignore" and "Ignore all".** The fork is
transcribed. Word's spelling dialog has shipped **Ignore Once** beside **Ignore All** —
"this word everywhere in this document" — for decades; its Editor pane ships the same fork
as "Ignore once" / "Stop checking for this"; Google Docs pairs Ignore with Ignore all. That
is the one structurally interesting fork the first pass found: at least one shipping family
treats "leave this one alone" and "stop finding this thing" as two commands, not one button
with a submenu. The second pass found the reason to keep the scope on the LABEL rather than
in the behaviour — where a product leaves it implicit, its own support forum fills with
people unable to say which scope they got.

The class grain is the check plus **those words**, not the whole check. Every list-driven
check here fires on a word or a phrase, so "stop telling me about this" means *this word* —
ignoring "just" must not also silence "basically". A writer who wants a whole check off is
asking for a different thing, and this unit does not build it.

**4. The word is "Ignore", and it could not have been "Dismiss".** "Ignore" is Google Docs'
and ProWritingAid's own word and half of Word's pair; Grammarly's "Dismiss" is the other
real candidate. This studio cannot use it: `NoticeToast` already labels its close control
"Dismiss", and one word means one thing (ADR 0039). The precedent and the studio's own rule
pointed the same way.

**5. "Ignore all" is drawn only where the finding names words.** Coverage speaks about a
whole section and matched no span, so it has no class to speak of — offering "all" of it
would offer something that does not exist. Its narrow grain is keyed on the section alone,
with no surrounding text, so editing the section's first words does not un-judge an
observation about the whole of it. This is the same rule the Fix control follows one cell
over: a control appears where the thing behind it is real.

**6. Every span-bearing check now reports its span.** ADR 0176 added `at` and set it only
where a fix also existed, since applying a correction was the only thing that needed it.
Telling one finding from an identical-looking one needs it too — and the two English checks
this unit first reached for, Filler and Echoes, had spans they simply were not reporting,
which would have collapsed "this 'just'" and "that other 'just'" into one judgement. So
Filler, Echoes, Weak openings, Numbers, Clichés and Filter words now carry `at`, whether or
not they know a fix. Coverage remains the one check that knows no place, because its subject
is a whole section rather than any words in it.

**7. The judgements live ON the document, and are residue-free.** `StudioDocument` gains
`dismissedFindings?`, the same optional shape as `promises`, `comments` and `beatSheet`: a
document nobody has ignored anything in carries no key, taking the last judgement back
DELETES the key rather than storing `[]`, and an older file loads unchanged — that is the
whole migration. They travel with save, duplication, `.ktb` export/import and version
restore, because a judgement is about THESE words in THIS piece.

**8. What was ignored is a list you can visit, and every row has a way back.** The strongest
finding of the second research pass: every product where a dismissal can be trusted also
ships a place to go and look at it — GitHub's closed-alerts list with its Reopen, Snyk's
`.snyk` file readable in `git blame`, Google's personal dictionary with a Delete beside each
word — and the one surveyed product with no such list (Word's session-scoped Ignore) is the
one whose own support forum carries users unable to say what they had ignored. So the panel
gains an **Ignored** chip listing the stored judgements THEMSELVES, each stating its scope
in words, the words it covers, and a **Restore**. It is the one category not folded into
"All", because a finding a writer has set aside is by definition not one of the things
asking to be looked at.

Listing the judgements rather than the matching findings is what makes a judgement whose
words have since been rewritten still visible and still removable, instead of a record
nobody can see or reach. Those rows do not jump: the words they name may no longer be
anywhere in the piece.

**9. Pressing Ignore: record, re-run, stay put.** One `applyDocumentOperation`, so ⌘Z takes
the judgement back the way it takes back any edit; the checks re-run over the result so the
row leaves the list at once rather than at the next Run; and a press that records nothing —
the words moved under the finding since the checks ran — says so with the same sentence the
fix control uses, because a control that silently does nothing is the one thing a control
must never be. It does NOT scroll the manuscript, and that is the one place this deviates
from the fix beside it: a fix changed words and the writer has to see where, while ignoring
changed none, and moving the page under someone who just said "leave this alone" would be
answering a decision with a jump.

**10. The judgements are applied where the checks are run, not in a memo over the live
document.** Findings are a snapshot: their offsets describe the text as it was at run time.
Re-deriving a judgement's key from the CURRENT text after the writer has typed would slice
the wrong words out and match — or fail to match — for reasons nobody could see. So
`runChecksOver(doc)` partitions against the very document it just read. It also costs
nothing per keystroke, which the memo would.

**11. What a dismissal never does.** It never edits a word. It never turns a check off. It
never crosses to another document. And it never outlives the words it was about: rewrite
the text either side of an ignored finding and the judgement lapses, because the sentence
the writer approved is not the sentence standing there now.

## Consequences

**The browser run proved the load-bearing claim rather than asserting it.** In a real tab:
two "just"s in one paragraph, Ignore pressed on the second, a whole new sentence typed at
the head of the paragraph — moving every offset in it — then Run again. Filler went from 3
to 2 and stayed there, with the surviving row showing its new surrounding text; the Ignored
chip read 1; Restore brought it back and the count went to 3. That is precisely the case an
offset key gets wrong, and the same walkthrough exercised Ignore all (Filler 3 → 1, one
stored judgement reading "Ignored everywhere in this document") and the Restore path.

**Stated limit — an edit INSIDE the 32-character window lapses the judgement.** Rewriting
the words immediately before or after an ignored finding changes its key, so the finding
returns and asks again. This is the honest outcome rather than a defect, but it is a real
behaviour a writer can meet: a heavily-revised sentence will surface judgements that felt
settled.

**Stated limit — a lapsed judgement is not swept up.** A stored dismissal whose words are
long gone stays stored, matching nothing. That is deliberate — it is visible in the Ignored
list with its own Restore, so the writer can clear it — but nothing detects it and says
"this no longer covers anything". ESLint's `reportUnusedDisableDirectives` is the shipping
precedent for reporting exactly that, and this unit does not build it.

**Stated limit — Packaging's own surface has the store but not the control.** `PackagingView`
runs the same checks over titles, thumbnail texts, description and tags and renders them as
plain notes, with neither a Fix nor an Ignore. Core resolves both kinds of place, so the
judgement machinery is ready for that surface the day it grows controls; the gap is in the
view, and it is named below rather than half-closed here.

**Open, and recorded rather than half-built.** Recorded HERE, the way ADR 0174 and ADR 0176
recorded their own: this branch was cut before PR #15's `docs/studio/open-questions/` split
reached it, so these rows go into that file when the record is reconciled rather than into a
copy of `OPEN-QUESTIONS.md` that no longer exists on `main`.

- **§B — Packaging's findings have no row controls.** The Fix (ADR 0176) and the Ignore
  pair (this ADR) are both supported in core for `packaging:*` places and neither is drawn
  in `PackagingView`, whose findings are still read-only notes. One unit, both controls.
- **§B — turning a whole check off is not this.** "Stop checking for this kind of thing at
  all" is Word's second scope and is genuinely a different feature: a preference over the
  checks rather than a judgement about words. Whether the studio wants one, and whether it
  would be per document or per writer, is undecided.
- **§B — nothing reports a judgement that no longer covers anything.** See the stated limit
  above.

## Evidence

- `packages/core/src/findingDismissals.ts` — the record, the key, both grains, and the
  partition; the whole reasoning for the key is in the file head.
- `packages/core/src/checks.ts` — `findingPlaceText`, split out of `applyFindingFix` so one
  place knows how to turn a finding's id back into writer-typed text; and `at` on every
  span-bearing check.
- `packages/core/src/findingDismissals.test.ts` — 21 cases, including the load-bearing one:
  text inserted before a dismissed finding, and the dismissal still holding.
- `packages/core/src/document.ts`, `packages/core/src/ktb.ts` — the optional field and the
  archive's version-snapshot parser, so a judgement survives a round trip.
- `apps/studio/src/pages/editor/FindingsPanel.tsx` — the Ignore pair, the Ignored category,
  and the Restore, with the precedent for each at its site.
- `apps/studio/src/pages/editor/FindingsPanel.dismiss.test.tsx` — 9 cases against the real
  panel: which scopes each row offers, what they are named, and that the Ignored list is
  never folded into All.
- `docs/studio/reference/findings-dismissal-walkthrough-2026-09-04.md` — the browser run,
  step by step, with what each step showed.
