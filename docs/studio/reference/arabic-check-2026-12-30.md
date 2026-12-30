# Arabic in the studio, checked on 30 December 2026

Every place that shows or takes a writer's words was opened with Arabic in it, at commit `dd86fb94`, by Claude Opus 5.6. This is what was found then, not how the studio is now: the rules are ADR 0243's, and "What holds it" there names the tests. The list it went by is [`research/arabic-what-can-go-wrong.md`](../research/arabic-what-can-go-wrong.md).

## The owner's words

- "do i see arabic text left aligned?"
- "launch a subagent to test every part of the studio, every field that displays text, or inputs text, and text it for arabic, and see what issues are there. first he has to know all the possible issues and enhancements related to arabic text possible then look for them"
- "not only fix the arabic but enaure they never happen again"

## The numbers

- 151 places. 144 were reached: 69 right, 75 with something wrong. A place is wrong if any one thing in it is.
- A video, a campaign, a podcast and a stand-up show, with the Notebook. The video and the campaign in Arabic, and in English with Arabic in it.
- 70 fields typed in. All 66 that take text went the right way; the four that take a number did not take ٢٥.
- Desk 1440, tablet 1024, phone 393. Chrome's engine for everything, Safari's and Firefox's for the editor and the fields, Safari's for the phone. The faults were the same in the three, but for the letter spacing.
- The hand-off folder in both languages, the Word files, the sheets, the captions, the PDF and the emails were opened.

## By cause, worst first

| | What a reader saw | Where | The cause |
|---|---|---|---|
| 1 | Arabic on the left in Word | the script, the hand-off, the Prep sheet, the Guest's sheet | `right` in a right-to-left paragraph is the end of the line, which is the left |
| 2 | Arabic on the left, or cut so that its first words are lost | about 95 boxes in 50 files: the top bar, the Navigator's roles, Library and its search, the Inspector's names, Translations, tables, Hand off, Facts, Ads, Sequence, Versions, Craft, Side by side | the direction was on the words and not on the box that holds them |
| 3 | «الفيضا / ن في»: a heading broken inside its words, in English too | the page at 1024 with both panels open | the heading could shrink to nothing beside its labels |
| 4 | the order of a sentence broken, a mark at the wrong end | the comment email, a finding with two names, "Still “…!”", `from “…”` in Cuts, the phone's search, menus | the writer's words in the studio's sentence with nothing round them |
| 5 | English in an Arabic file | the pace sentence, `[HELD IN THIS SECTION]`, `## Sources`, a Latin comma, «من ٢ مستندات» | no Arabic words for it; the comma and the count made by hand |
| 6 | paths of 373 characters, names of 294 bytes; a first page 955 px wider than its window | the hand-off folder | no limit, and the project's and document's names said again in every file |
| 7 | the dots of ي and the hamza cut or covered; marks of a hidden third line | calendar cards, a lit fact, the phone's Hook and Ads rows | lines too low for Arabic, and text cut to two lines in a dozen ways |
| 8 | ٢٥ is refused | every box for a number | `type="number"` |
| 9 | «أرتفع» does not find «ارتفع» | the command palette, Cuts, Deleted documents, people after @, a table's column | each search had its own way to compare |
| 10 | two sides in one card | comments, Notebook's list, calendar cards, tables, phone rows | each line found its own side |
| 11 | «~٠٠:٠٧~ → ٠٠:٠٢»: the end before the start | the editor's page | Arabic digits turn round an arrow, and the arrow does not |
| 12 | the flash and the month's arrows on the English side | the page, the calendar | `left` where the start was meant |
| 13 | Arabic letters pulled apart, worst in Safari | group headings, card titles | `letter-spacing` |
| 14 | Arabic in Courier or the computer's own face | captions, folder names, the first page | a fixed-width list with no Arabic face |
| 15 | Arabic on the left in an English email, two lines made one, «شارك مها» for a woman | the emails | one direction for the whole email; a verb before a name |
| 16 | "sits un-isolated" said of every Arabic paragraph with a number; speech in « » not known as speech; every Arabic project exported as "untitled"; lists not in Arabic order; «أولاً» beside «أولًا» | the review, the script, the account's export, Outline, Episodes, Materials, Keywords | separate small ones |

Right, and seen: the page's paragraphs, Brief, Packaging, Prep sheet, Names and terms, Teleprompter, On stage, Points, Preview, the client's page, the Guest's sheet, the sheets for Excel, captions files, copied words, and choosing words from the keyboard.

## What could be better

1. « » round Arabic words. Done in what leaves the studio (ADR 0243, point 7).
2. An honest reading time for Arabic. With no pace chosen the studio counts 150 words a minute, which is an English pace; Arabic was measured at 104 to 141 (`research/arabic-read-aloud-and-handoff.md`), so an Arabic script is shown shorter than it will be. ADR 0042 gives no Arabic number.
3. A field and the same words once shown can stand on two sides: a field goes by its first letter, shown words by most of them.
4. Near matches in Find for ى/ي and ة/ه, after the exact ones. ADR 0163 decided against it.
5. More room for names in the Navigator, where small words leave an Arabic name one word long.
6. One language on one line: «المقدمة» beside SETUP and PAYOFF.
7. A longer box for a reason; it shows about a quarter of a sentence.

## Not reached, and not tried

- The notice after a document is deleted, the Library's Trash with Arabic in it, the printed set list, the sign-in code with ٠-٩, the account's export, the people after @ in a comment.
- On a phone: the podcast, stand-up, Preferences, Help, Account and the palette.
- Microsoft Word, Windows, a real phone and its keyboards, a screen reader, the voice that reads aloud.

## Seen while the files were mended

- The Mac's Quick Look reads a Word paragraph's side as the page's own. It showed the old files on the right and shows the mended ones on the left; LibreOffice does the reverse, and Microsoft's own notes agree with it. Of `start`, `end`, `left`, `right`, `both` and none, only `both` (justified) stands on the right in the two, and it stretches the lines.
- At 390 wide a few wide tables (the shot list, shorts, on-screen text, quote cards, the run of show, films) are wider than the window, in English as in Arabic.
