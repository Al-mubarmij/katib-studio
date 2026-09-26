# How phone writing apps lay out the writing screen

**Provenance:** Opus 5.5 · subagent · 2026-09-26

Gathered for the phone design pass of 2026-09-26 (area A, the writing side: the document screen, its bars, its sheets, its full screens). The plan is in the session's scratchpad, `phone-plan-A-the-page.md`, and enters the record only through an ADR. It adds to `mobile-app-shell-and-navigation.md`, `phone-app-map-and-notices.md` and `../reference/mobile-page-journey-2026-09-25.md`; it does not repeat them. Every quotation was read on 2026-09-26 at the address given. A line marked "secondary" is a search engine's summary, not the product's own page.

## 1. Reading view and editing view

- Apple, Pages User Guide for iPhone, "Prevent accidental editing" (https://support.apple.com/guide/pages-iphone/prevent-accidental-editing-tanecbb0c509/ios): "Reading view minimizes the controls to just what you need to view the content and perform basic tasks." "When you send a Pages document to someone else or someone sends a document to you, it opens on iPhone and iPad in reading view." To edit: tap the Edit button at the top of the screen, or Edit in the menu over a selection. Back: "Tap the More button, then tap Reading View." A setting, "Open in Edit View", opens received documents for editing.
- Google, Docs Help, "Edit a document", iPhone and Android (https://support.google.com/docs/answer/7068618?hl=en&co=GENIE.Platform%3DiOS and `…%3DAndroid`): "Tap Edit"; "To select a word, double-tap it. Move the blue markers to select more text."; "To undo or redo an action, click Undo or Redo". The page does not say where Edit sits or how editing ends.
- Verdict: both open a document without a caret and switch to editing with "Edit"; Pages does it only for documents from someone else. **Pages' rule fits a writer's own documents and a reviewer's shared ones.**

## 2. The count on the page

- Apple, Pages User Guide for iPhone, "Show word count and other statistics" (https://support.apple.com/guide/pages-iphone/show-word-count-and-other-statistics-tand47165437/ios): "Tap the More button at the top of the screen, tap View Options, then tap Show Word Count." Off until then. "The word count appears near the bottom of the screen—you can drag it to a corner to reposition it." "To see other statistics, tap the word counter." With text selected, "the count updates to reflect only the selected text." Nothing on what the counter does while the keyboard is up.
- iA Writer, "Stats iPhone" (https://ia.net/writer/support/editor/stats/stats-iphone): "You can enable stats via the Editor options: AA → Show Stats". "The stats bubble remains at the top of the Editor allowing you to check your progress on the go." "By tapping it, you can select the specific stats you wish to view." "If no text is selected, the stats for the entire document will be displayed. When text is selected, the stats specifically for that selection will be shown."
- Verdict: **a count on the page is opt-in in both**, and counts the selection when there is one. Where it sits differs: Pages near the bottom (draggable), iA at the top.

## 3. The outline, the figures and the comments in one place

- Ulysses, "Everything at Your Fingertips: The Dashboard on iPhone" (https://stories.ulysses.app/the-dashboard-on-iphone/): "you can access the dashboard via the gauge icon at the bottom of the editor"; "the dashboard on the iPhone is not a sidebar but an overlay"; Progress shows "your text's number of characters, words, and average reading time" and lets you "add writing goals from here"; the Outline "displays all headings in a hierarchical order"; Annotations holds "all annotations, comments, marked text passages, and deletions"; also Keywords, navigation links and footnotes.
- Ulysses Help, "Dashboard" (https://help.ulysses.app/en_US/the-dashboard/dashboard): on iPhone, "Tap the dashboard icon to quickly access the Overview … you can see the sheet's statistics and goal from here"; on iPad, "tap the gauge icon on the toolbar"; the Outline lists "all of your headings in a hierarchical order", and a tap on a heading goes there.
- Ulysses Help, "Comments, Notes & Annotations" (https://help.ulysses.app/en_US/dive-into-editing/comments-notes-annotations): "open the dashboard via the gauge icon at the bottom of the editor"; "Once your sheet contains a note attachment or an annotation, the annotations icon will be displayed next to the dashboard icon."
- Apple, Pages User Guide for iPhone, "Quick navigation" (https://support.apple.com/guide/pages-iphone/quick-navigation-tan72488052/ios): "Tap the page number at the bottom of the screen"; the view that opens has "Page Thumbnails" and a Table of Contents switch; a tap on an entry jumps there and closes the navigator; "swipe down to close".
- Verdict: **one control opens the document's outline and its figures** (Ulysses: one overlay; Pages: one button). A second control for comments appears **only when there are comments** (Ulysses).

## 4. Comments on a phone

- Google, Docs Help, comments, iPhone (https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DiOS): "At the top of the screen, tap Comment"; "Select the text or cell and tap Add Comment"; to read one, "tap the cell or text and then View comment"; for all of them, "In the top right corner of a document, tap the number", which shows "the number of open: Action items, Suggestions".
- Verdict: **no card beside the text**; the passage is marked, the comment opens on request, and a count in the top bar leads to all of them.

## 5. Formatting and the bar above the keyboard

- Google, Docs Help, "Format text", iPhone (https://support.google.com/docs/answer/1663349?hl=en&co=GENIE.Platform%3DiOS): "Tap Format", then "Paragraph" or "Text"; "tap Style, Font, Size, Text color, or Highlight color". It does not say where the Format button sits.
- iA Writer, "Settings iPhone" (https://ia.net/writer/support/basics/settings/settings-iphone): "The Keyboard Bar appears above the software keyboard and provides shortcuts to common functions." It can be hidden with a hardware keyboard.
- Secondary (search summary of iA's support pages; the primary page, https://ia.net/writer/support/ipados/keyboard-bar, returned 404): iA's keyboard bar has a "Dismiss Keyboard" key in its centre, and a swipe down from the text to the keyboard hides it.
- Drafts Community, "Dismiss Keyboard on iOS" (https://forums.getdrafts.com/t/dismiss-keyboard-on-ios/8655): "Just hit 'Done' on the keyboard and the keyboard dismisses", which the poster calls "not very intuitive". (A native app's keyboard can carry a Done key; a web page's text cannot choose one.)
- Verdict: the writing apps put their acts **on the keyboard's top edge**; formatting beyond two or three marks is **one tap away in a sheet**.

## 6. Toolbars that hide

- iA Writer, "Settings iPhone" (same page): "By default, iA Writer hides the toolbars above and below the Editor and Preview when scrolling." They can be kept visible. Focus Mode can "blur out everything but the current Sentence or Paragraph", or "Typewriter", which "won't blur out any text, but will keep the cursor centered vertically on the screen."
- Secondary (search summaries): Ulysses' toolbar hides while typing on iOS by default; iA's Focus Mode can "eliminate the toolbar when you begin typing". Ulysses' own help pages read here (https://help.ulysses.app/en_US/getting-started/details-and-tips, https://help.ulysses.app/en_US/dive-into-editing/editor-customization-guide) state toolbar hiding for the Mac only. **Not confirmed from a primary page for iPhone.**
- Apple, Human Interface Guidelines, "Toolbars" (read from https://developer.apple.com/tutorials/data/design/human-interface-guidelines/toolbars.json): "Prioritize only the most important items for inclusion in the main toolbar area. Because space is so limited, carefully consider which actions are essential to your app and include those first. Create a More menu to include additional items." "Consider temporarily hiding toolbars for a distraction-free experience … offer ways to reliably restore hidden interface elements." "Only specify one primary action, and put it on the trailing side of the toolbar." "Minimize the number of groups … In general, aim for a maximum of three." "keep the title under 15 characters long".
- Verdict: **hiding the top bar on scroll is iA's default and the HIG allows it** with a reliable way back.

## 7. Not found

- Where Docs on iPhone puts its Format button and how its editing ends (its help pages do not say).
- What Pages' word counter does while the keyboard is up.
- A first-party keyboard height for any iPhone (the design uses the PH-2 builder's observed 336px, as area C does).
- A primary Ulysses page for its iPhone toolbar while typing.
- Word's default paragraph spacing: a search summary gave two answers (1.15 and 1.08 line spacing; "paragraphs are followed by a blank line"); not used.
