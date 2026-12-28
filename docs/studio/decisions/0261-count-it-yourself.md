# ADR 0261 — Count it yourself: a question asked of every example in a list

- **Status:** Accepted (2026-12-27). The owner gave the go on the two approved pages that day; this record is for the first of them.
- **Date:** 2026-12-27
- **Numbering:** 0261, claimed on the `adr-numbers` ledger before this ADR was written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0002 and ADR 0222 §7 (a Format and its instruments are data), ADR 0014 and ADR 0003 (one page, nothing over it), ADR 0011 (nothing saves itself in a writer's own project), ADR 0004 (no scores), ADR 0236 (shared projects), ADR 0237 (every surface copies a pattern record), ADR 0238 (a type whose records arrive late).
- **Amends:** ADR 0243 (New project has a second group, Start from material) · ADR 0129 (what a count weighs) · ADR 0011 (how long a crash backup may wait).
- **Evidence:** `reference/two-instruments-design-2026-12-27.md`, Part one and "Both", with its drawings and its trial on three real lists; the pattern records `one-example-at-a-time.md`, `a-list-brought-in.md` and `a-number-and-its-pile.md`.

## Context

A writer who wants to say how often something happens has two choices: look for somebody else's number, or say "many". They often have the material in front of them, a page of adverts, a menu, a group's messages. Going through a hundred of them with one question takes a few minutes by thumb, and gives a number nobody else has.

## Decision

1. **A count is a document,** in a project of its own from New project, or beside the writing in any project through Add document. Saving, versions, Trash, the account, the project file and the phone are the ones every document has. Its question is its title.
2. **Its page is its own.** A Format may say so (`Format.ownPage`), and the page it names stands where the writing stands. Where it opens is read from the work and never chosen: the next example with no answer, a list not started yet, or what it came to. What reads writing has nothing to read there: the tree, the Inspector and the status bar show no sections, words or length of it. Every command that acts on a page of writing is greyed on it, with that as the reason, and a version of it in Version history is drawn by its own page: the question, the number, the pile and the Yes ones as they were, on the desk and the phone, saved here or on the server.
3. **A list comes in by paste or from a file,** never fetched. It is read as words: a list, a copied page, a table, a feed or the results of a search, in either language (`core/broughtList.ts`). Lines that belong to the page copied are left out, one press away. Nothing pasted is ever read as markup, and an address opens only as http or https. A pile holds 300 examples and a count three piles.
4. **One example at a time: No, Yes, Out, Back.** No Maybe, no percentage, no score, no time taken. A number always has the number it is out of, its pile's name and its day.
5. **What it came to:** each pile's name, its number with the number it is out of, its day, its marks and the examples answered Yes. Two of those that look alike are put together, and the writer says Same one or Not the same. Nothing is joined by itself, before the end, or among the others. What is joined shows once with ×2, the number stays, and how many it is without the repeats stands under it. ×2 brings the two back together, to be parted.
6. **More piles, side by side.** The + brings another list and asks it the same question. Two people who each bring a list at one moment have both: a count shows every list and every pile it holds, and each can be gone on with.
7. **The sentence is the writer's.** The studio writes none for them. It is the document's one section, so it is kept, shared and searched like any writing. Copy takes it with one plain line under it for each pile: its name, its number and its day.
8. **Find in project** finds the question, the sentence and the piles' names, and can change them. It lists the examples and cannot change them, because they are other people's words.
9. **The page's words and its side follow the question's language:** نعم and لا for a question in Arabic. The studio's menus keep theirs.
10. **Each answer is one value of its own.** `piles` and `counted` are lists of the document, and in a shared project each example is a record whose answer the last to reach the server keeps. Two people answering different examples keep both, online or not. Back takes back the last answer of the one who presses it, and leaves an answer somebody else has given since; so does Undo, by the rule every shared project has.
11. **A press is never waited for.** The answer is written at once and the page drawn behind it. In a writer's own project the presses wait for Save like any other work; the crash backup holds them no later than three seconds after a press, even while they keep pressing.
12. **A viewer and a commenter read it.** They see what it has come to and the examples, and can copy the sentence; their answers are greyed.
13. **No line of the Promise stands above a count.** In a project that pins one it is the piece's, and a count opens with its question.

## Not built, and why

- Fetching a list, photographs, a margin of error, warnings about loose questions, a public address for a pile: the design's "What I dropped".
- Count again, which keeps the question and asks for a new list: later, as CY-4. A pile already has the field that says which one it follows.

## Known limit

A copy of the studio from before counts, in a tab left open, keeps a count whole in the project, but the .ktb file it downloads and the duplicate it makes hold the question without its lists.

## Consequences

- One more thing in New project. A Format with a page of its own is a new kind of thing for the page to hold, and every surface that reads sections has to ask; the ones that did are listed in this unit's log line.
- The records of a count arrive with a count (ADR 0129).
