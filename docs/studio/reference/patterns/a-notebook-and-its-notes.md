# A notebook and its notes

_A pattern record (ADR 0237), written from `TEMPLATE.md` for the Notebook (ADR 0262 NB-1; drawings in `../people-with-no-fixed-way-2026-12-27/`). Provenance: Opus 5.6 · subagent · 2026-12-28, each page read on that day._

- **Pattern:** a person writes something down before they know what it is, and finds it again later.
- **Sources:**
  - Apple Notes on iPhone, https://support.apple.com/guide/iphone/create-and-format-notes-iph1ac0b3a2/ios : one button starts a note, and the note's first line becomes its title. https://support.apple.com/guide/iphone/delete-and-recover-notes-iph904eee369/ios : a note is deleted by a swipe on its row or by holding it, and can be recovered.
  - Apple Notes on a Mac, https://support.apple.com/guide/notes/get-started-apd441e46563/4.13/mac/27 : the list of notes stands beside the note, with New note and the search in its toolbar. The list under Today and Yesterday is what the app itself shows; the guide's page does not picture it.
  - Drafts, https://docs.getdrafts.com/docs/editor/new-drafts-and-pinning.html : the app opens on an empty draft ready to be written in. https://docs.getdrafts.com/docs/drafts/listoptions.html : a row shows the draft's title and its date.
  - Obsidian, https://obsidian.md/help/plugins/random-note : a command of its own opens a note at random.
  - Bear was looked for and its help pages did not open; nothing here comes from it.
  - Where they differ, this record follows Apple Notes: a list and a page, and a new note from one button. It opens on what the writer was last in, as Notes does, and not on a new page each time, as Drafts does.
- **Date:** 2026-12-28

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | Notes | The place's name, over the list. |
| 2 | button | New note | An empty page with the caret in it. |
| 3 | field | Search | Finds words in any note. |
| 4 | heading | Today | The notes written in today. |
| 5 | heading | Yesterday | The day before. |
| 6 | heading | [a month] | The rest, by month. |
| 7 | link | [the note's first line] | Opens the note. |
| 8 | text | [when it was last written in] | Under the first line. |
| 9 | text | New Note | The name of a note with nothing in it. |
| 10 | menu item | Delete | Held row, right click or swipe: to Recently Deleted. |
| 11 | menu item | Open random note | One of the notes, at random. |

## Steps

1. The person presses New note. An empty page opens with the caret in it, and on a phone the keyboard is up.
2. They write. The first line is the note's name in the list as it is typed.
3. They go back. The note is first, under Today. A note nothing was typed in is not kept.
4. They search a word. Every place it was written is listed, and one press opens it.
5. They leave the app and come back. It opens on the note they were in.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 1 | Notebook | The place's name. | ADR 0262 |
| 1 | Notebook, [how many notes] | What its row in the Library is read out as. | WCAG 2.4.6 |
| 3 | Search all your writing | One search finds everything, in the Notebook and in every project; the Library's own words. | ADR 0262 |
| 3 | Search all your writing… | The same, in the empty field. | ADR 0262 |
| 3 | Clear search | The field's own cross. | ADR 0237 |
| 3 | Searching… | The Library's word while it looks. | ADR 0237 |
| 3 | No matches for [the words] | The Library's words where nothing was found. | ADR 0237 |
| 3 | Search results for [the words] | What the list of matches is read out as. | WCAG 2.4.6 |
| 9 | New note | The studio's capitals. | ADR 0237 |
| 1 | Published | The list of what went out, at the foot of this one (`turning-a-note-into-something.md`). | ADR 0262 |
| 1 | Back to the notes | The arrow over that list, read out. | WCAG 2.4.6 |
| 10 | Move to trash | The studio's word for this act. | ADR 0237 |
| 10 | Note | The menu's name, read out. | WCAG 2.4.6 |
| 11 | Open an old note | One of another day, not out, not the one open nor one open a moment ago. | ADR 0262 point 6 |
| 11 | There is no other note yet. | Why it is greyed. | ADR 0237 |
| 1 | Notebook | The name of the list's menu, read out; its rows are in `several-rows-chosen.md` too. | WCAG 2.4.6 |
