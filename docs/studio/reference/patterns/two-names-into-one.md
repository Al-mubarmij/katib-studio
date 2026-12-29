# Two entries that are one, and one taken back out

_A pattern record (ADR 0237), written from `TEMPLATE.md` for unit VD-3 of ADR 0257 (roadmap row P34-names): the merge on a name's page and on a row of Names and terms, and a spelling split out of a name, on the desk and on a phone (`apps/studio/src/pages/editor/terms/termActs.tsx`). Provenance: Opus 5.6 · subagent · 2026-12-23._

- **Pattern:** two entries of a list turn out to be the same person. Giving one the other's name says so, and one act makes them one entry that keeps what both held. An entry that holds more than one can have one of them taken back out as an entry of its own.
- **Sources:**
  - Logseq 0.10.9, the page title's own code, https://raw.githubusercontent.com/logseq/logseq/0.10.9/src/main/frontend/components/page.cljs (read first-hand 2026-12-23). A page renamed to the title of a page that exists is a collision, found from the two titles and nothing else, and the page says "Page “[title]” already exists, merge to it?". It corrects `../../research/names-mentions-merges-and-spelling-variants.md` §3, which had only a forum's word for it.
  - Google Photos Help, "Search by people, things & places in your photos", https://support.google.com/photos/answer/6128838 (read first-hand 2026-12-23). A second group given the first one's name is asked about, and becomes one with it. Google says that merge cannot be undone.
  - Apple, Contacts User Guide for Mac, "Merge contact cards", https://support.apple.com/guide/contacts/adrbk1456/mac (read first-hand 2026-12-23). "Merge Selected Cards"; the one card left keeps "all the unique information". "Link contacts from different accounts", https://support.apple.com/guide/contacts/adrb33f38d93/mac: a linked card's Edit has a remove beside each account, which takes that card back out.
  - Google Contacts Help, "Merge duplicate contacts", https://support.google.com/contacts/answer/7078226 (read first-hand 2026-12-23). The act is "Merge". The page says a merged contact can be separated and does not say how.
  - Zotero, "Duplicate Detection", https://www.zotero.org/support/duplicate_detection (read first-hand 2026-12-23). "Merge [number] Items": one is the master, whose fields stay, and the merged item keeps every collection and tag of both.
  - Dovetail, "Project tags", https://docs.dovetail.com/help/projects/project-tags.md (read first-hand 2026-12-23). A tag's toolbar has "Merge into", and every highlight of both is then under the one.
  - Obsidian Help, "Note composer", https://obsidian.md/help/plugins/note-composer (read first-hand 2026-12-23). A merged note's text goes at the end of the other's.
  - MusicBrainz, "How to Split Artists", https://musicbrainz.org/doc/How_to_Split_Artists (read first-hand 2026-12-23). An artist who is more than one has "Split into separate artists".
  - The studio's own: the merge on the Keywords page, a rename onto a keyword already there, with its sentence and no second question (ADR 0229 §2); the menu a chip's name opens in Properties ▸ Keywords (`InspectorTab.tsx`).
  - **Where they differ:** Contacts, Zotero and Dovetail merge what is ticked in a list; Logseq and Google Photos merge on the name typed, and so does the studio's Keywords page. The record follows those three: nothing is ticked and nothing is guessed. Logseq and Google Photos ask in a window after the name is given; the studio says the same thing on the page before the press, as Keywords does, and the merge is one step of Undo.
  - **Not confirmed:** how Google Contacts separates a contact on screen, the words of the iPhone's unlink, whether Zotero's and Dovetail's merges can be undone, and what Logseq's rename does to the old title after the question (its handler was not read). The Dovetail board's own look was not seen. Nothing here rests on any of them.
- **Date:** 2026-12-23

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | text | Page “[title]” already exists, merge to it? | Says that the name given belongs to another entry, as soon as it does. |
| 2 | button | Merge | Makes the two one. The entry on this page stays, and takes in what the other held. |
| 3 | button | — (a chip in the list of what the entry holds) | Opens the acts on that one. |
| 4 | menu item | Split into separate artists | Takes it out as an entry of its own. |

## Steps

1. The writer gives a name another entry's name, or adds it under Also written. The page says the two become one, with Merge under it.
2. They press Merge. The other entry leaves the list. This page holds its spellings under Also written, its note after this one's, and the places of both. The documents are as they were.
3. Or they press Rename in every document. The same merge happens, the text changes too, and the old spelling stays under Also written.
4. They undo. Both entries are back, and after a rename the open document's words are too.
5. They press a spelling under Also written and choose to split it out. The new name's page opens, ready for What it is.
6. They undo. The spelling is back under the name it was in, and that page shows.

## Sizes, states and gestures

- The offer is read from the list each time it is drawn: another entry has a spelling, its word or another, equal to one of this entry's, trimmed, the case kept. Nothing is kept about it, and two spellings that only look alike are not offered (ADR 0257 VD-4).
- More than one other entry can share a spelling. One press takes in every one of them, and the sentence says how many become one.
- In the list the sentence stands once for the names it is about: under the row being changed, or under the last of them.
- The kept entry's word, its place in the list and its note come first. Two notes are joined with the studio's separator, ` · `, in the one line; an empty one or the same one is not added.
- A chip shows its spelling and a chevron. Its words open the menu, as a keyword's do in Properties; its × still takes the spelling off.
- A phone has the sentence and Merge as rows under Rename in every document, and the chip's menu as the phone's own menu. The notice after each has Undo, as after a removal.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | “[name]” is already a name here, so the two become one. | The Keywords page's sentence, said before the press rather than asked after it. | ADR 0229 §2; ADR 0257 |
| 1 | “[spelling]” is already a spelling of “[name]”, so the two become one. | The same, where what is shared is the other entry's other spelling and not its name. | ADR 0257 |
| 1 | “[name]” is already a name here, so the three become one. | The same, where two other entries share a spelling with this one; four and more in figures. | ADR 0257 |
| 1 | “[name]” is already a name here | One part of the sentence, joined by "and" to the next, where the others share in different ways. | ADR 0257 |
| 1 | “[spelling]” is already a spelling of “[name]” | The same. | ADR 0257 |
| 2 | Merge: [name] | The button's name to a screen reader: the entry that stays, in the form of "Rename in every document: [name]". | WCAG 2.4.6 |
| 4 | Split into a separate name | MusicBrainz's words, of a name. | ADR 0257 |
| 2 | Merged into “[name]”. | The notice after Merge on a phone, whose record has no Undo in its bar. | ADR 0247; ADR 0257 |
| 4 | Split “[spelling]” out of “[name]”. | The notice after a split on a phone. | ADR 0247; ADR 0257 |
| 2 | Undo | The act in those two notices, as in the notice after a removal. | `notices-that-pass.md` |
| 2 | Same place as… | On a gig (ADR 0262 SU-3): two names of one room. The menu has the other places played; every gig there, and every set to be told there, takes the name chosen. | ADR 0262 SU-3 |
| 2 | “[name]” is now “[name]”. | The notice after it. | ADR 0262 SU-3 |
| 2 | Sorry, that could not be changed. | The device would not keep it; both names are as they were. | [notices-that-pass](notices-that-pass.md) |
