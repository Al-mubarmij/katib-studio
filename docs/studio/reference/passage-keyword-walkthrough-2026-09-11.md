# Walkthrough: a passage carries a keyword (ADR 0228)

**Walked 2026-09-11 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane, on the
campaign the earlier walks made.** What the screen showed is under each step it reached; the
steps it did not reach say so. One harness blind spot applied (HANDOFF constraint 8): the pane
cannot drag-select inside a `<textarea>`, so the selection was set through the field's own
`setSelectionRange` and a `mouseup`, which is what a mouse does.

Unit: C0 instrument 2, piece one. Branch `c0-i2a-passage-keyword`.

## Setup

1. `pnpm --filter @katib/studio dev`, then open `http://localhost:5175` in a fresh tab.
2. Open a project that has Materials in its tree. Any project type does: the mark needs a
   source to mark, nothing more.
3. Open one Material on its own page (click it in the project tree), and paste or type a
   few sentences into its body if it is empty.

**Seen:** the Materials pane opened from the tree's `+`, `Add material` made an untitled
source with the body `Paste the research document here.`; three sentences typed into it.

## Marking a phrase

4. Under the source's text there is a `+ keyword` button. Before anything is selected it
   is greyed, and hovering it says "Select words in this source first."
5. Select a phrase in the body. The button becomes available, and a screen reader reads it
   as "Add a keyword to" followed by the selected words in quotes.
6. Press it. A small field opens in its place, placeholder "Keyword…", with the keywords
   this document already carries offered as browser suggestions. Those keywords are the
   same ones the Inspector's Keywords card shows on a section, plus any already on a
   marked passage.
7. Type a new word, or take a suggestion, and press Enter. The field closes. The keyword
   appears as a chip beside the button while those words are still selected.
   Escape closes the field and writes nothing.
8. Nothing has been saved to disk yet. ⌘Z takes the mark back; ⌘S is still what makes the
   checkpoint (ADR 0011).

**Seen:** before a selection, `+ keyword` under the body, named `Add a keyword to Untitled
material`. With `the reason I keep coming back` selected, its name became `Add a keyword to
“the reason I keep coming back”`. Pressed: a field named the same, placeholder `Keyword…`;
`why they return` typed and Enter; the field closed and the chip `why they return ×` sat
beside `+ keyword`. Holds. Escape and ⌘Z were not exercised (⌘Z through the pane is a blind
spot); `MaterialKeyword.test.tsx` covers both.

## Reading what the source carries

9. Below the sources list, a block headed "N keywords in this source" appears. Each
   keyword is its own small heading, with the passages marked under it: the quoted words,
   then "Attached", then two buttons.
10. Press "Go to the words". The caret returns to the body with those words selected and
    scrolled into view.
11. Mark a second phrase with the same keyword. It joins the same group. Mark a phrase
    with a second keyword and a second group appears, the groups in alphabetical order.
12. Select the first phrase again. Its keyword shows as a chip beside `+ keyword`, with an
    × that takes that keyword off. Taking the last keyword off removes the whole row from
    the list below.

**Seen:** under Sources, the heading `1 keyword in this source`, then `why they return` as its
own heading, the passage `“the reason I keep coming back”`, `Attached`, and the two buttons,
named `Go to “the reason I keep coming back” in Untitled material, why they return 1` and
`Remove keyword why they return from “the reason I keep coming back” in Untitled material`.
Holds. Steps 10 to 12 (the jump, a second phrase, the × on the chip) were not walked; the
tests cover them.

## The two places it works

13. Open View ▸ Read beside so the source shows in the pane beside the script. The same
    `+ keyword` control and the same list are in the pane's own section for that source.
14. With the pane open and the full page showing the same source, check that typing in one
    field does not affect the other, and that neither datalist id is duplicated in the DOM
    (the two mounts use different ones on purpose).

**Not walked.** `MaterialReader.test.tsx` covers the two mounts and their distinct datalist ids.

## Against the rest of the studio

15. Mark a phrase, then use Edit ▸ Link source passage to link the same phrase into a
    section of the script. The mark's row now reads "Attached · Linked to the script".
16. Retype the words a mark points at. The row reads "Detached" and "Go to the words" is
    greyed. The keyword stays.
17. Try File ▸ Remove this material on a source that has marked passages. It is refused,
    with "Remove the keywords on this Material's passages before removing it."
18. Save, export the project to `.ktb`, import it back, and check the marks are still
    there under the same keywords.

**Not walked**; `MaterialLinking.test.tsx`, `ktb.test.ts` and `ktbArchive.ts` cover the link,
the detach, the refusal and the round trip.

## What this piece does not do

A board that gathers one keyword across every source, merging two keywords into one, and
inserting a marked passage into the draft with its citation. Those are pieces two and
three of the same instrument (ADR 0228 §5).
