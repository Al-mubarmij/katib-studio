# Splitting and joining sections

_A journey record (ADR 0237), written 2026-09-25 for the sections grounding pass; it deepens J9's `scratchpad/own-journeys/journeys/sections.md` with what the screen showed (S4, S5) and what the code does (`../sections-journey-2026-09-25.md` §2.6–2.7, every file:line there). Provenance: Fable 5.1 · subagent · 2026-09-25. Draft for the main session._

- **Journey:** a writer decides a section should end here: divides it at the caret, names the new part, and later puts two sections back together.
- **Who walks it:** every writer, once a section grows past one idea.
- **Primary product:** Scrivener (Documents ▸ Split ▸ at Selection, Documents ▸ Merge, and the one published rule for what a split keeps), because the studio transcribed its rule (`sectionSplit.ts`, ADR 0166).
- **Cross-checks:** Ulysses (Split Here…, Merge Sheets, Glue Sheets) [U1]; Descript ("/" mid-script, "Delete boundary", corpus §8); Final Cut Pro (Blade, ⌘B, Join Clips) [V1]; memoQ (join with the next when nothing is selected, corpus §4).
- **Sources:** [S1] https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts · Literature & Latte, "Merge and split files in the Scrivener binder", as `research/splitting-and-joining-text-units.md` §2 transcribed it (2026-09-03) · [U1] https://help.ulysses.app/567894-sheets-groups · Descript, "Splitting vs creating a new scene", as the same entry's §8 · [V1] https://support.apple.com/guide/final-cut-pro/cut-clips-in-two-ver4e30479/mac · Premiere's and Resolve's pages: not read (403, 404).
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | app | puts the caret where the new section should start and presses the chord, or Insert ▸ Split "[title]" here, or "/" then the row | two sections; the caret at the start of the new one's heading; the page does not scroll | `../patterns/split-and-join.md` | Scrivener: "Documents ▸ Split ▸ at Selection ⌥⌘K"; Ulysses: "right-click the sheet right where you want to split it and select Split Here…"; Final Cut: "An edit point appears as a dotted line where you clicked, and the clip is divided into two clips." |
| 2 | app | reads what stayed where, in the row's help | the first part keeps its records; the new part carries the words' own records and a copy of the role | same | Scrivener: "Any synopsis or notes will remain with the first text, snapshots will remain, and all other metadata will be duplicated in the second text." |
| 3 | app | names the new part, typing over its placeholder | the heading; the row in the tree | `../patterns/a-section-heading-on-the-page.md` | — (no source names the new part; Scrivener's and Ulysses' pages do not say) |
| 4 | app | joins a section with the next: the chord, Insert ▸ Join with "[next]", the row's menu, or "/" | one section; the caret where the two met; no scroll | `../patterns/split-and-join.md` | Scrivener: "Documents ▸ Merge ⇧⌘M"; "the next text uses the data of the topmost item"; Final Cut: Trim ▸ Join Clips, or Delete on the through edit |
| 5 | app | on the last section, opens the menu | Join greyed with its reason | same | — (the studio's greyed-not-hidden rule) |

**Counts:** split 1 (the chord) or 2 (a menu, or "/" and the row) · name 1 typed field · join 1 or 2 · 0 emails.

## Variants

- **Insert a section here:** the same cut with an empty section between the halves; the caret in the empty one. Descript's "/" on an empty line (corpus §8). 2 steps (a menu row; the studio's structural acts are named commands, `EditorPage.tsx:3874-3883`).
- **A section with Held Beats, comments, takes, keywords, Shorts marks or source links, split:** the first part keeps the Held Beats, the promise marks, the Short mark and plan, the takes, the intention and obstacle, the translation (stale on purpose); the new part gets a copy of the role, the lanes and the Material links; a comment, a passage link, a shot row, on-screen text or a do-not-translate mark goes with its words, and one straddling the cut stays on the first part, detached; a breath mark on the cut stays at the end of the first part (`sectionSplit.ts:1-96`). Stated once in the row's help (Difference 2).
- **A split of a `max: 1` role** (the Hook): the copy makes two; the Inspector's cap row is the home for the fact. Open point: copy the role, or leave the new part with none, as Add does.
- **A join of two sections written separately:** the bodies meet with nothing between them (`sectionSplit.ts` header), so the last paragraph of the first and the first of the second may become one. From the code, not seen. Open point against the byte-identity of `join(split(…))`.
- **A join where the second section has takes:** its takes are filed under an id that no longer exists (`takes.ts:143`), so they are not shown and not in Cuts. From the code, not seen; verify. The record: re-filed under the joined section, as Held Beats are.
- **A join after a split, nothing typed between:** exact; the document is byte-identical.
- **An Arabic section:** same as the path; the new part's heading follows its title's direction once it has one, and the project's before that.
- **The last section:** step 5.
- **On a phone:** the wall (ADR 0150).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the caret lands in the new part's heading, and the page does not scroll when that heading is already in view | the next thing after a cut is to name it (`EditorPage.tsx:3863-3866`); a scroll the writer did not ask for is a finding (the brief); Final Cut leaves the view where the cut was made | ADR 0166 for the caret (kept); the no-scroll is an open point for the main session |
| 2 | the rule is printed once, in the row's help | Scrivener publishes it; the studio's records make the question real (J9) | ADR 0047 (a row says what it does); ADR 0166 |
| 3 | the new part's heading carries the fallback word as a placeholder | today the blank heading shows the English role in small capitals as if it were the title (S4) | the canvas's C-015 idiom; open point |
| 4 | one rule for the title and the role together: the first section's stand, the second's are dropped, said in the row's help | today the role follows the first and the title follows whichever is written, so a join can carry one section's title and the other's role (S5) | Scrivener's rule, which `sectionSplit.ts:370-374` already cites; open point for the main session |
| 4 | the second section's takes go with the join | nothing is lost (the Charter); the code strands them today | ADR 0008 (a pair ships whole); open point |
| 4 | the chord is ⌥⇧⌘K, the split's chord with Shift | no shared chord exists (corpus §11); the studio writes an inverse that way (⌘Z / ⇧⌘Z) | ADR 0166 (`commands.ts:1727-1734`) |
| 4 | joins with the next only; no multi-select | one continuous page has no selection of sections; memoQ's own default | ADR 0166; open point (J9) |

_Main session, 2026-09-26: the placeholder rows above were not built. No source shows a placeholder in an empty heading or paragraph, so SX-1 removed both and an empty line stays empty (ADR 0242 §2)._
