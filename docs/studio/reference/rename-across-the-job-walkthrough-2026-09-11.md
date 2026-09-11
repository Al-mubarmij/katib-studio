# Rename a term across the job, walked — 2026-09-11

**Walked 2026-09-11 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane.** What
the screen showed is under each step it reached. Two harness blind spots applied (HANDOFF
constraint 8): the pane's Tab key does not move focus, so the field was blurred by clicking
the next field; and the walk itself found the defect ADR 0225's History records, a word added
and corrected in one visit could never be renamed, fixed and re-gated before this commit.

## Before you start

Any project type that carries Names and terms will do, which today is every one of them.
A Campaign is the plainest: its Message plus one asset gives two documents in the job,
which is what the act is for.

## 1. Give the job two documents that carry the same name

`New project ▸ Campaign` lands on the Message. Write a product name into it twice, once
in a section heading and once in a sentence, and put a bold run over part of the sentence
so there is formatting to watch. `File ▸ Add document ▸` a second asset and write the same
name into it once, spelled the same way.

Save both.

**Seen:** the Campaign from instrument 6's walk: the Message's Pillar line and the Newsletter
cut from it both read `Two-day delivery on every order.` No bold run was added, so marks were
not exercised in the browser; `renameTerm.test.ts` covers the remap.

## 2. Put the name in the list

In the project tree, **Names and terms**. **Add a word**, then type the name into **Word or
name** exactly as the documents spell it. Leave **What it is** blank or fill it in; the
rename does not touch it.

The row now shows four controls: the two fields, **Rename in every document**, and
**Remove**. The rename control is greyed, because there is nothing yet to rename.

**Seen:** `Add a word`, `delivery` typed; the row's four controls as described; the rename
control named `Rename in every document: delivery` and greyed.

## 3. Change the word and press

Edit the word in the field. The rename control turns on the moment the word differs from
the one the documents still carry.

Press **Rename in every document**. What should appear under the row:

- One line: `Changed in 2 documents. Every one but the document you have open is saved, so
  Undo takes back the open one only.`
- Two rows beneath it, one per document, each stamped with its own count (`2 places`,
  `one place`) and carrying the document's title.

Check the manuscript: the name has changed in both places in the open document, and the
bold run is still over the same words.

**Seen:** with `shipping` in the field the control turned on; pressed, the line read
`Changed in 2 documents. Every one but the document you have open is saved, so Undo takes
back the open one only.` and two rows followed, `ONE PLACE Message` and `ONE PLACE Newsletter`.
Holds. (The open document during the press was the Message, opened from the tree before the
list; both places were one per document in this job.)

## 4. Walk to the other document

Press the second row. The studio leaves the Names and terms page and opens that document,
where the name has changed too, and where the document is already saved (no unsaved
badge). `Properties ▸ History` has a version from this act.

**Watch for:** the list of places is gone once you leave the page, so this is one jump per
press. ADR 0225 records that as a stated limit. Judge whether it is too thin.

**Seen:** pressing the Newsletter row opened it, `Two-day shipping on every order.`, status
bar `Saved 3:19 PM`, and History held a version from 3:19:22 PM. The list of places was gone,
as ADR 0225's limit says. Judged: acceptable for one row; with ten rows it will want to stay,
which is a later unit, not a defect.

## 5. Undo

Go back to the document that was open when you pressed. ⌘Z takes the whole sweep back in
one press, and the manuscript is dirty until you save. ⌘Z does nothing for the other
document, which was saved. That is what the line under the list said would happen; check
that the sentence and the behaviour agree.

**Not walked** (⌘Z through the pane is a harness blind spot); `TermsView.test.tsx` and the
provider's edit ledger cover the open-document half, and the closed document was saved.

## 6. Exact match

Add a second word to the list, spelled the same as one in the prose but with a different
case (`nimbus` where the prose says `Nimbus`). Change it and press. The result should be
`“nimbus” is not in any document.`, and nothing in the prose should move. Near-match is
refused on purpose (ADR 0173, ADR 0186's Limits).

**Not walked.** `renameTerm.test.ts` covers case.

## 7. The empty case

Change a word that is in the list and in no document, then press. One line, no rows:
`“<the word>” is not in any document.`

**Seen:** with the list's word set to a spelling no document carried, the press answered
`“shipping” is not in any document.` and nothing moved. Holds.

## What to look at with the owner's eye

1. Is **Rename in every document** the right words on the row, beside **Remove**? It is
   the longest control on the page.
2. Does the row wrap well at a narrow stage? The rename control shares a flex row with two
   fields and Remove.
3. Does the list of places read as places, the way Findings rows do, or as a report?
4. Arabic: put an Arabic name through the same walk and check the rows read right to left
   and the counts read left to right.
