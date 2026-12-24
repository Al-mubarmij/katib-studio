# A writer's own word rules, a mark that says a claim needs a source, a repetition window, and a report from chosen items

**Provenance:** Opus 5.5 · subagent · 2026-10-17

Grounds roadmap rows P34-voice, P34-source, P34-motif and P34-brief (`../reference/video-depth-phase-grounding-2026-10-17.md`). The corpus already holds forbidden-term QA in memoQ, Trados, Xbench and Verifika, and brand-voice tools (Writer.com, Acrolinx, Grammarly Business) in [`forbidden-and-required-terms-in-writing-tools.md`](forbidden-and-required-terms-in-writing-tools.md); First Draft's named unknowns and DACS in [`sourcing-disclosure-and-material-facts.md`](sourcing-disclosure-and-material-facts.md); and setup/payoff craft in [`promises-open-loops-and-story-craft.md`](promises-open-loops-and-story-craft.md). This entry adds four first-hand forms.

## 1. Vale's substitution rule

Source: Vale documentation, "substitution", https://docs.vale.sh/checks/substitution, read 2026-10-17 (redirected from vale.sh/docs).

- A rule file: `extends: substitution`, `message: Consider using '%s' instead of '%s'`, `level: warning`, `ignorecase: false`, and a `swap:` map from the word to avoid to the word to use (`abundance: plenty`, `accelerate: speed up`).
- Run over "There is an abundance of ways to accelerate this.", it reports "Consider using 'plenty' instead of 'abundance'" and "Consider using 'speed up' instead of 'accelerate'". The first `%s` is the word to use, the second the word found.
- Other keys: `exceptions`, `vocab`, `capitalize`, `matchcase`, `nonword`, `affix`, and an `action` block (`name: replace`) that offers the swap as a fix.
- The page shows only `level: warning` and does not list the levels.

Vale's real rule is a list the writer owns: a word, the word to use instead, a message, and a fix. That is the shape ADR 0227's wording rule already has (avoid, instead, reason), read first-hand from an open-source linter.

Read further on 2026-12-24, for VD-17 (Opus 5.6 · subagent): a rule that offers nothing in place of the word, and how chosen items are taken from another file.

- Vale's `existence` rule (https://docs.vale.sh/checks/existence) is a list of tokens and a message, and reports each use; a rule that offers a word is another kind, `substitution`. A rule's `level` is suggestion, warning or error, and only an error fails the run (https://docs.vale.sh/topics/styles).
- Google Slides' Import slides, from Indiana University's course (https://ittrainingcontent.iu.edu/training/gslides/files/pc/inserting-slides-from-another-presentation.html): choose the presentation, see its slides, choose some or press All, then Import slides. Google's own page for it was not found.
- Word's Organizer (https://support.microsoft.com/en-us/office/87c7dde7-670c-43f4-a033-33309c86b61e) lists two files side by side, opens with one already shown, and copies the items chosen with Copy. The page does not say what happens to an item whose name is already there; tip sites say Word asks before it replaces it.
- memoQ's import into a term base (https://docs-memoq-com.azurewebsites.net/current/en/Workspace/term-base-csv-import-settings.html) has the box "Update existing entries based on ID"; without it the same term comes in twice and is cleaned up afterwards.
- Apple's Photos (https://support.apple.com/guide/photos/phtcca765b2b/mac) shows what is on the camera under Review for Import, with Import Selected and Import All New Items.
- Pages' own page for importing styles from another document is gone, so it is not used.

Verdict: CONFIRMED, first-hand, but for Slides, which is a university's course.

## 2. Wikipedia's "citation needed"

Source: Wikipedia, "Template:Citation needed", https://en.wikipedia.org/wiki/Template:Citation_needed, read 2026-10-17.

- It marks "claims in articles, particularly if questionable, that need a citation", and renders a superscript "[citation needed]" straight after the punctuation.
- `|date=` takes the month and year; `|reason=` says why a source is needed, shown as a tooltip.
- "Remove the template when you append a citation to a statement, or when removing the statement." It is not for common knowledge, and "drive-by" tagging is disliked.
- A span form marks the exact words rather than the sentence. Beside it sit templates that judge (Dubious, Failed verification, Better source needed, POV statement).

The writer's own mark that a line still needs a source is a mature, dated, reasoned inline form; the templates that judge a source are a different kind and are not this studio's (ADR 0004). Verdict: CONFIRMED, first-hand.

**Read again for VD-15 (Opus 5.6 · subagent · 2026-12-24),** at the template's page, the span form's page (https://en.wikipedia.org/wiki/Template:Citation_needed_span) and one example put through Wikipedia's own parser (its `action=parse` address):

- The mark is "[citation needed]", a superscript link in square brackets, straight after the words. The month and year are not in the mark: they close its tooltip, after the reason ("Who counted? (December 2026)"). With no reason the tooltip is the template's own sentence.
- The span form wraps the exact words. They are drawn in a softer grey with a thin light border, and the mark follows the last of them. It is for "a block of multiple unsourced facts, or to single out one unsourced fact among sourced ones", and not for several paragraphs or a list.
- Arabic Wikipedia's template (قالب:بحاجة لمصدر) shows "[بحاجة لمصدر]". Its parameters are تاريخ and السبب.
- The mark opens the page about citations. It has no form of its own: a reason is written in the source.

## 3. ProWritingAid's Echoes window

Source: ProWritingAid help, "How to Use the ProWritingAid Echoes Report", https://prowritingaid.com/art/345/How-to-use----The-Repeats-Check.aspx, search summary, 2026-10-17.

- Echoes "checks for overused words and phrases within a certain word count limit", for example a word used too often in a 150-word paragraph. All Repeats lists every repeat, longest phrase first.
- The check can be customised. Rarer words are said to echo even pages apart.

This is the mechanical form behind a repetition window: a distance measured in words. The studio's own echo check (`ECHO_WINDOW = 40` words in `checks.ts`) already is one. No product found sets a minimum distance for a phrase the writer repeats on purpose; that rest rule is a mechanism this studio designs (Charter, adapt and extend), with Echoes as its nearest form. Verdict: MIXED: the form is confirmed on a search summary, the rest rule has no shipped precedent.

**Read first-hand for VD-16 (Opus 5.6 · subagent · 2026-12-24),** at that page, at "How to Use ProWritingAid to Find Repeated Phrases" (https://prowritingaid.com/find-repeated-duplicate-phrases) and at "Getting started With ProWritingAid" (https://help.prowritingaid.com/article/296-getting-started-with-prowritingaid):

- Echoes looks "within a couple of paragraphs". Each repeated phrase is a row in a list at the left, under a count ("9 Close Repeats"), and its places are highlighted in the writing. Arrows on the row go from one place to the next. A phrase can have its highlights hidden, for repeats the writer is happy to keep.
- Repeats Settings has three: how far apart repeats may be and still be reported, the fewest words a phrase may have, and the fewest times it must appear. The distance is in words on the older page and in characters in the help centre. The report itself gives no distance between two places.
- All Repeats is sorted by the length of the phrase, longest first.

Its distance is a limit on what is reported, and the writer's rule here is the reverse: what stands nearer than the writer wants is reported. Verdict: CONFIRMED for the list, the count and the two kinds of number; the rule set by the writer for one phrase still has no shipped precedent.

Final Cut Pro's timeline index, read the same day (https://support.apple.com/guide/final-cut-pro/view-your-project-in-the-timeline-index-ver4e30596/mac and https://support.apple.com/guide/final-cut-pro/add-and-remove-markers-verf3fd3b5c/mac): a list beside the timeline with Name, Position and Notes, tags and markers "ordered chronologically"; selecting an item moves the playhead to its beginning; the same markers stand on the timeline. Verdict: CONFIRMED, first-hand.

## 4. Zotero's reports

Source: Zotero documentation, "Reports", https://www.zotero.org/support/reports, read 2026-10-17.

- Right-click items for "Generate Report from Selected Item(s)…", or a collection for "Generate Report from Collection".
- A report gives "an overview of the item metadata, notes, and attachments"; child notes sit under their parent item.
- "Reports are simple HTML pages", opened in their own window, saved with File ▸ Save… and printed with File ▸ Print…. Items sort by title, or by the collection's current column order. The fields cannot be chosen inside Zotero.

A brief assembled from what the writer has already gathered, for reading before writing, has this precedent: a read-only page generated from chosen items, printable and savable, with nothing generated beyond the items themselves. Verdict: CONFIRMED, first-hand.

Read further on 2026-12-24, for VD-20: the page Zotero makes, in its own code (`chrome/content/zotero/xpcom/report.js`, github.com/zotero/zotero), and two neighbours.

- An item is its title, then a table whose first row is the item's type. A field with no value is skipped, and a part with none (notes, tags, attachments, related items) is not written, heading included. Nothing says that a part is empty.
- An address is a link only where it starts with http or https; any other is words.
- Obsidian's Backlinks (https://obsidian.md/help/plugins/backlinks) lists "Unlinked mentions", where the rest of a vault says a note's name, by note, with the words around each. It looks for one note's name at a time, never for all of them.
- Apple's Notes prints the open note from its menu on an iPhone (https://support.apple.com/guide/iphone/export-or-print-notes-iphdf551cfa2/ios), and the print window is where a PDF is made.
- No product was found with one control called both print and save as PDF. Datalore's Print opens the browser's window, which offers the PDF (https://jetbrains.com/help/datalore/save-reports.html).

## 5. Zotero's item types

Sources: Zotero documentation, "Item Types and Fields", https://www.zotero.org/support/kb/item_types_and_fields; "Adding Items to Zotero", https://www.zotero.org/support/adding_items_to_zotero; and Zotero's own list in Arabic, https://api.zotero.org/itemTypes?locale=ar. All read 2026-12-24 (Opus 5.6 · subagent).

- 38 types, chosen by "how items should be cited". Among them Interview, Report, Book, Journal Article, Newspaper Article, Magazine Article, Webpage, Video Recording, Audio Recording, Dataset, Statute and Letter. "Document" is one the page advises against, and a note is not a source.
- The type is a field of the item, in the pane on the right, and can be changed there afterwards. No page read shows the control itself.
- The Arabic list has مقابلة, تقرير, كتاب, مقالة في دورية, مقالة في جريدة, مقالة في مجلة, صفحة ويب, تسجيل فيديو, تسجيل صوتي, مجموعة البيانات, قانون and خطاب.

Verdict: CONFIRMED, first-hand. Nothing in a type says how good a source is.
