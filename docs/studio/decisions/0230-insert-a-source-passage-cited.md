# ADR 0230 — A source passage goes into the writing, cited

- **Status:** Accepted
- **Date:** 2026-09-11
- **Numbering:** 0230, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0228 (a passage carries a keyword, whose §5 named this piece),
  ADR 0020 (the exact Material passage link), ADR 0223 §1 item 2 (C0 instrument 2),
  ADR 0011 (the save model), ADR 0046, ADR 0013, ADR 0222 §2, §3, §7, §8.
- **Answers:** roadmap C0 instrument 2, piece three of three.

## Context

A copywriter reads the interviews, marks the phrases that keep coming back, and then
writes. The studio could hold the mark (ADR 0228) and could link words already written
to a source (ADR 0020), but there was no way to get a source's own words INTO the
writing. The writer selected them, copied them, pasted them, and then started the link
by hand from the other end.

The form the corpus records is Airstory's, and only half of it is still alive.
`research/copywriting-discovery-tools-of-the-trade.md` F7 records both halves and its own
correction: the Airstory writing application, whose Cards were dragged into a draft, "was
sunsetted in February 2019" (SourceForge's listing, checked 2026-09-06), while the
Airstory Researcher clipper is still active and clips text "WITH its citation
automatically attached". The studio already ships the second half from the other
direction: `capturePaste` records the attribution when pasted text matches a source.

## Decision

### 1. A button on the passage, not a drag and not a menu row

The act lives where the passage is, in `MaterialReader.tsx`, on both of its mounts: a
third control on every row of the marked-passage list, and one beside `+ keyword` for the
words selected in the source right now. Both call one prop, `onInsertPassage`.

A drag was refused because there is nothing left to transcribe: F7's drag describes a
retired application, and the studio has no shared drag-and-drop pattern to borrow either
— its two drags (`Binder.tsx`, `ProjectTree.tsx`) each reorder rows inside one list, and
a third, cross-surface one would be the second-copy defect ADR 0046 exists for.

A menu row was refused for a plainer reason: the command registry cannot see the
selection in a Material's body. Every command reads the manuscript's own selection
through the command bridge; the reader's `<textarea>` selection is not in that channel,
so a row would either be permanently greyed or would need a second selection channel
built for it. ADR 0228 §5 said "a command rather than a drag"; the code says the command
registry is the wrong home for it, and the code wins (ADR 0222 §2). The row stays a
stated limit below.

### 2. The words are verbatim, and the citation is the link

`material.body.slice(start, end)`, trimmed of its surrounding whitespace, and nothing
else. No quotation marks are added, no "— source" is appended. Adding punctuation was
weighed and refused: a copywriter uses a customer's phrase as a headline as often as a
quotation, and marks the writer did not ask for are marks they then delete. The citation
is the link record — ADR 0020's quiet canvas decoration, the Inspector's source-links
row, and "Linked to the script" on the passage's own row in the reader, which the reader
already derives from the link's offsets (ADR 0228 §4).

The link is pinned to the TRIMMED range, so the source end and the manuscript end quote
the same words.

### 3. Where they go

Resolved in `EditorPage`, in this order:

1. A non-empty selection in the canvas is REPLACED by the words while the writing is on
   screen (the Read-beside pane, a phone's sheet beside the writing). That is what
   inserting at a selection means everywhere, and it is asked FIRST because `readCaret`
   answers with the END of a live selection — asking it first would drop the words after
   the ones the writer had picked out and leave those standing. From a view that hides the
   writing (a Material's own page, at a desk or on a phone) the words go after that
   selection instead: nothing the writer cannot see is written over (ADR 0247 P2G).
2. Otherwise the caret, in the section it sits in.
3. Otherwise the end of the selected section's body — the section the writer last worked
   in. No blank line is added.
4. Otherwise there is nowhere, and both buttons grey with "Put the cursor in the section
   that should receive the words." The page exposes that as one prop; the reader owns no
   opinion about where the writing is.

A space is added before or after the words only where the character beside them is not
already whitespace and there is a character there at all, so words never fuse with their
neighbours and an insertion at either end of a body gains no stray space. Arabic and
English take the same character.

After the press the writer stays where they are, and the manuscript's caret goes after the
inserted words in every case, so the next passage lands after them. From the Read-beside
pane the manuscript is on screen and the caret is put there in the open, the way
`jumpToLinkedPassage` reveals a link, so the writer can keep typing. From the Material's own
page the caret advances quietly, with no scroll and no focus — a writer inserting several
passages in a row should not be thrown out of the source between each one. Either way the
passing notice says where the words went and what they are linked to. The caret is placed
by a pending state consumed once the section's body holds the words (the shape
`revealSection` uses), and a collapsed range is a caret to the canvas.

### 4. One commit, one undo

Core writes the body and the link into ONE document (`insertPassageIntoSection`), the
provider hands that one document to `commitEdit`, and ⌘Z takes the words and the citation
back together. Two commits would let a writer undo the words and keep a citation pointing
at nothing. The body is spliced through `updateSection`, the one funnel that re-anchors
comments, source links, screen notes, shot rows, do-not-translate marks and pronunciation
terms and remaps formatting and breath marks; the link is captured after the splice, so
its manuscript anchor reads the new body. Core refuses rather than guesses — no words
after trimming, a range neither text carries, a missing Material or Section, a stamp id
already owned — and a refusal leaves the document exactly as it was.

A commit is not a checkpoint. Nothing reaches disk until the writer saves (ADR 0011).

### 5. Availability

Universal on the real condition, declared nowhere (ADR 0222 §7, the posture ADR 0228 §4
took): a project that declares `'materials'` has sources to read, and every project has
sections to write in. A video project's writer inserts an interview phrase the same way.

## Consequences

- The two controls carry one label, "Insert into the writing" — "the writing" is the
  studio's own generic word for the writer's text, shipped in fifty-one strings; "the
  script" is the video type's word and is not used here (ADR 0039).
- A greyed button says why through the shared `Tooltip`, never a native `title`
  (ADR 0142): the words are not in the source any more, or there is nowhere to put them,
  or nothing is selected.
- The marked-passage row grew a third button, so its actions row now wraps on a narrow
  pane. The selection bar became one wrapping row rather than a column, so the keyword
  chips and the insert sit on one line.

## Stated limits

- **No menu row and no command-palette row.** Reaching this from `Edit ▸` would need the
  reader's own selection in the command bridge, a channel that does not exist today.
  Building it is its own unit, not a line of this one.
- **Walked on 2026-09-12** in a fresh tab against the built bundle;
  `reference/insert-source-passage-walkthrough-2026-09-11.md` says what was seen, step by
  step, including the two things no test here can prove: the greyed button's hover
  sentence on a real pointer, and where the caret lands after an insert.
- **An edit beside a linked passage can unsettle that link**, and this is ADR 0020's
  re-anchor, not this act. The walk inserted words right after a linked phrase and later
  replaced a linked phrase: the first link then read Manuscript detached while its words
  still stood, and the replaced one re-anchored onto the wrong span with a one-character
  decoration. Every body edit through `updateSection` runs the same re-anchor, Replace
  all included, so the fix belongs to `reanchorPassageLinksForSection` and its
  after-edit mapping, in a unit of its own. Left open here on purpose; the open-questions
  register B is at its byte budget on 2026-09-12, so this bullet is the row until a
  records pass makes room.
- **The caret from the Read-beside pane** is placed by a pending state consumed once the
  section's body holds the words, the shape `revealSection` uses. Proved in the browser on
  2026-09-12 (see History) and by the integration test's second insert.
- **A detached mark cannot be inserted.** Its words are not in the source any more, so
  there is nothing to take; the row says so rather than guessing at replacement words.
- **A selection spanning two sections is not replaced.** It is not one body range, so the
  canvas refuses to report it — the same refusal `Link source passage` and `Add comment`
  already make — and the words land at the end of it instead.

## History

- 2026-09-12, at merge, from the walkthrough. Two passages inserted one after the other landed in reverse order, from the pane and from the page alike. Three causes. The caret was placed one animation frame after the commit, and the canvas takes a new body in its own effect, after paint, so the frame fired on the old body; it is now a pending state consumed once the section's body holds the words, the shape `revealSection` already uses. The canvas's `focus(id, end, end)` matched nothing for a collapsed range and did nothing; a collapsed range now places a caret. And from the Material's own page the design moved nothing at all, so the caret never advanced; it now advances quietly, with no scroll and no focus. §3 is rewritten to the current state; the integration test's first case inserts twice and reads the order.
