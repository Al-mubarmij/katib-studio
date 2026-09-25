# Split and join

_A pattern record (ADR 0237), written from `TEMPLATE.md` on 2026-09-25 for dividing one section at the caret and joining it with the next (`commands.ts:1670-1748`, `EditorPage.tsx:3867-3886`, `StudioProvider.tsx:4649-4686`, `packages/core/src/sectionSplit.ts`; ADR 0166). Draft for the main session._

- **Pattern:** One unit becomes two at the place the writer chose, and two become one. Each is one command with a chord; what each keeps and drops is a published rule; a join is the split undone.
- **Sources:**
  - Literature & Latte, Scrivener keyboard shortcuts (macOS), read 2026-09-25: https://scrivener.tenderapp.com/help/kb/macos/keyboard-shortcuts (Documents ▸ Split ▸ at Selection ⌥⌘K; Documents ▸ Merge ⇧⌘M).
  - Literature & Latte, "Merge and split files in the Scrivener binder", https://www.literatureandlatte.com/blog/merge-and-split-files-in-the-scrivener-binder, as `research/splitting-and-joining-text-units.md` §2 transcribed it on 2026-09-03 ("Any synopsis or notes will remain with the first text, snapshots will remain, and all other metadata will be duplicated in the second text."; "the next text uses the data of the topmost item"; "you can simply select the two texts and merge them").
  - Ulysses Help, "Sheets & Groups", read 2026-09-25: https://help.ulysses.app/567894-sheets-groups ("select the sheets in question, right-click them, and choose Merge Sheets or Glue Sheets from the context menu. To unglue sheets, right-click one of the glued sheets and select the option."; "right-click the sheet right where you want to split it and select Split Here…", as the corpus and the tree record carry it).
  - Descript, "Splitting vs creating a new scene", https://help.descript.com/hc/en-us/articles/10248940561037-Splitting-vs-creating-a-new-scene, as the corpus entry's §8 (typing "/" mid-script divides; on an empty line it opens an empty scene; "Right-click the scene thumbnail and select Delete boundary.").
  - Apple Support, "Cut clips in two in Final Cut Pro for Mac", read 2026-09-25: https://support.apple.com/guide/final-cut-pro/cut-clips-in-two-ver4e30479/mac (Blade: B, click at the point; ⌘B at the playhead or skimmer, during playback too; "An edit point appears as a dotted line where you clicked, and the clip is divided into two clips."; to rejoin: select one or both sides of the through edit, Trim ▸ Join Clips, or press Delete).
  - memoQ, as the corpus entry's §4 ("if you do not select the segments, memoQ will join the current segment with the next"; a split translation: "The target text will remain in the first segment. The newly created segment will be empty").
  - Adobe Premiere Pro "Split clips" (403) and the DaVinci Resolve manual (404): not read. A search summary gives Resolve ⌘\ and ⌥\; not a source.
  - **Where they differ:** the chord for the join: ⇧⌘M (Scrivener), a right-click (Ulysses, Descript), Delete on the through edit (Final Cut); the corpus §11 finds no shared chord. The record keeps the studio's inverse rule (⌥⇧⌘K). The collision rule: only Scrivener states one ("the topmost item"); the record follows it for every field. Where the caret lands after a split or a join: no source says; the record takes the studio's own reason for the split (the new part's heading) and Final Cut's place for the join (where the two met). Enter and Backspace: no source binds them to the split or the join (corpus §11; `keymap.ts:29-43`).
- **Date:** 2026-09-25

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | menu item | Split at Selection | Divides the unit at the caret: the words before stay, the words after become the next unit (Scrivener ⌥⌘K; Ulysses "Split Here…"; Descript "/"; Final Cut B or ⌘B). |
| 2 | text | Any synopsis or notes will remain with the first text, snapshots will remain, and all other metadata will be duplicated in the second text. | The published rule for what stays, what is copied (Scrivener). |
| 3 | other control | — | The cut is shown where it was made ("a dotted line where you clicked", Final Cut). |
| 4 | menu item | Merge | Joins the selected units into one; "the next text uses the data of the topmost item" (Scrivener ⇧⌘M; Ulysses "Merge Sheets"; Final Cut "Join Clips"; Descript "Delete boundary"). With nothing selected, joins with the next (memoQ). |
| 5 | menu item | Glue Sheets | Keeps two units separate but reads them as one (Ulysses). |
| 6 | other control | — | Undo: the join is the split undone (Final Cut: the through edit removed restores the clip). |

## Steps

1. The person puts the caret where the new unit should start and chooses 1, or presses its chord. Two units; the cut is visible at the place (3).
2. What the first keeps and what the second gets is the rule (2).
3. Later, on a unit, they choose 4 or press its chord. The unit and the next are one; the first's data stands.
4. Undo puts either back.

## The studio's rows against the pattern

| Studio row today (`commands.ts`) | Chord | Greyed with | Element | The record |
|---|---|---|---|---|
| Split "[title]" here · Split section here | ⌥⌘K | "Put the cursor where the new section should start." | 1 | kept; the help states the rule (2) |
| Insert a section here | none | the same | 1 (Descript's empty line) | kept |
| Join with "[next]" · Join with the next section | ⌥⇧⌘K | "Put the cursor in a section first." · "This is the last section — there is nothing after it to join." | 4 | kept; the help states what the join keeps and drops |
| — | — | — | 5 | not shown: the studio has no glue; open point |

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Split "[title]" here | "here" is Ulysses' word for the act at the caret; the row names the section | ADR 0166; ADR 0039 |
| 1 | Insert a section here | Descript's second gesture, given a row because the studio's structural acts are named commands | ADR 0166 |
| 2 | stated once in each row's help, in the studio's shape: the first part keeps its Held Beats, promise marks, Short mark, takes and translation; the new part gets a copy of the role, lanes and Material links; a comment, link or mark goes with its words | Scrivener publishes the rule; the studio transcribed it with one departure (the Short mark stays with the first part, as authored content) | ADR 0166; the departure's reason in `sectionSplit.ts:81-85`; open point to print it |
| 3 | the new part's heading, holding the caret, with the fallback word as its placeholder; no scroll when it is in view | Today the blank heading shows the role's English word as if it were the title and the page scrolls it to the top (S4) | ADR 0166 (the caret); open points (the placeholder, the scroll) |
| 4 | Join with "[next]" | Names what the join absorbs (Microsoft's object-name exception, in the menu record) | ADR 0166; ADR 0039 |
| 4 | one rule for the title and the role: the first section's stand | Today the role follows the first and the title whichever is written (S5: Context's title, Hook's role, Context's role dropped unsaid) | Scrivener's rule, cited at `sectionSplit.ts:370-374`; open point |
| 4 | the second section's takes re-filed under the joined section | Today they are filed under an id that no longer exists (`takes.ts:143`); nothing is lost | ADR 0008; the Charter; open point to verify |
| 4 | the caret where the two met; no scroll | Final Cut joins at the through edit; the split leaves the caret at the cut | open point |
| 4 | joins with the next only | memoQ's default; one page has no multi-select of sections | ADR 0166; open point (J9) |
| 4 | ⌥⇧⌘K | No shared chord (corpus §11); the studio writes an inverse with Shift | ADR 0166 |
| 5 | not shown | No glue in the studio; a lane (ADR 0017's threads) reads sections together another way | open point |
| — | Enter never splits; Backspace never joins | No tool binds them; Backspace at a start is ambiguous (join or delete) | ADR 0166 §8; `keymap.ts:29-43` |
