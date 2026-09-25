# Writing on the page, on a phone and a tablet: the journeys (Pass B)

**Provenance:** Opus 5.5 · subagent (Pass B of three) · 2026-09-25. Read only: nothing in the repository was changed. Brief: `scratchpad/mobile-grounding-brief-2026-09-25.md`.

This file holds, for each job a writer does on the page, what the phone and tablet apps of known writing software do, counted; the path the studio should take; and how that path meets the desk. The journey records in `journeys/` and the pattern records in `patterns/` copy their steps and words from here. The audit of today's shell is `mobile-page-audit-2026-09-25.md`.

## How to read this file

- **Counts.** A *tap* is one touch that does something (a double-tap to select a word counts as one; typing a field counts as one "typed field", not as taps). A *screen* is each surface the writer looks at to finish the job; a sheet over the page counts as one. *Reach* says where the controls are: "bar" means the row above the keyboard or the bottom edge, where the thumb already is; "top" means the top of the screen. No platform publishes thumb-reach numbers (`research/touch-targets-gestures-and-responsive-strategy.md` §1: "no authoritative numeric answer found"). The one first-party fact is Apple's own Reachability feature, which "slides the top half of the screen down within thumb range" (same entry, same section). This file takes that as Apple's own word that the top half is out of the thumb's reach on a phone, and says "top" rather than guessing a percentage.
- **Sources** are named once, below, by a short code, then cited by that code. Every one was read on 2026-09-25 unless the line says otherwise. A step no source gives is marked "not found".
- **The first-hand walks** are the main session's: `reference/first-hand-phone-walk-2026-09-25.md` (375 by 812, Android Chrome user agent, touch) and `reference/first-hand-arabic-walk-2026-09-25.md` (1052 by 837). Both are on disk in the scratchpad today and will be filed under those names.
- **Pass A and Pass C.** Where this path meets theirs, this file names the record they own and says what it needs from it. It writes none of their records.

## The sources, named once

Platforms:
- [HIG-KB] Apple HIG, "Virtual keyboards": https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards (read through its data feed `https://developer.apple.com/tutorials/data/design/human-interface-guidelines/virtual-keyboards.json`; change log to June 9, 2025). "Place custom controls above the keyboard thoughtfully. Some apps position an input accessory view containing custom controls above the keyboard to offer app-specific functionality related to the data people are working with." "If your app offers custom controls that augment the keyboard, make sure they're relevant to the current task." "Use the keyboard layout guide to make the keyboard feel like an integrated part of your interface. Using the layout guide also helps you keep important parts of your interface visible while the virtual keyboard is onscreen." "if your app initiates a search, you can use a search Return key type rather than the standard one".
- [HIG-EM] Apple HIG, "Edit menus": https://developer.apple.com/design/human-interface-guidelines/edit-menus (data feed; change log to 2023-06-21). "In iOS, the edit menu displays commands in a compact, horizontal list that appears when people touch and hold or double-tap to select content in a view. People can tap a chevron on the trailing edge to expand it into a context menu." "In iPadOS, the edit menu looks different depending on how people reveal it. When people use touch interactions to reveal the menu, it uses the compact, horizontal appearance. In contrast, when people use a keyboard or pointing device to reveal it, the edit menu opens directly in a context menu." "Prefer the system-provided edit menu." "Offer commands that are relevant in the current context, removing or dimming commands that don't apply." "List custom commands near relevant system-provided ones." "Support undo and redo when possible." "In general, avoid implementing other controls that perform the same functions as edit menu items." "Depending on available space, the default menu position is above or below the insertion point or selection."
- [HIG-UR] Apple HIG, "Undo and redo": https://developer.apple.com/design/human-interface-guidelines/undo-and-redo (data feed). "Provide undo and redo buttons only when necessary. People generally expect to initiate undo and redo in system-supported ways, such as choosing the items in a macOS app's Edit menu, using keyboard shortcuts on a Mac or iPad, or shaking their iPhone. If it's important to provide dedicated undo and redo buttons in your app, use the standard system-provided symbols and put the buttons in a toolbar." "Avoid redefining standard gestures for undo and redo. For example, people can use a three-finger swipe to initiate an undo or redo, or shake their iPhone."
- [HIG-G] Apple HIG, "Gestures" (Pass A's copy, Pass A's capture `hig-gestures.txt` (not filed)): "Three-finger swipe | Initiate undo (left swipe); initiate redo (right swipe)."; "Three-finger pinch | Copy selected text (pinch in); paste copied text (pinch out)."; "Shake | Initiate undo; initiate redo."; "Touch and hold | Open a contextual menu."; "Double touch | Preview an object or file; select a word in an editing context."; "Avoid conflicting with gestures that access system UI."
- [HIG-SR] Apple HIG, "Searching": https://developer.apple.com/design/human-interface-guidelines/searching (change log June 8, 2026). "You can also help people find content within an open document or file by implementing ways to find content in a window or page". "in the Notes app, a search field is in the bottom toolbar alongside other important actions."
- [HIG-SV] Apple HIG, "Scroll views": https://developer.apple.com/design/human-interface-guidelines/scroll-views (change log June 8, 2026). "in iOS, iPadOS, macOS, visionOS, and watchOS, the indicator shows whether the currently visible content is near the beginning, middle, or end of the view." "Make it apparent when content is scrollable." No sentence on dragging the indicator: not found.
- [HIG-LT] Apple HIG, "Lists and tables": https://developer.apple.com/design/human-interface-guidelines/lists-and-tables. "In iOS and iPadOS, people must enter an edit mode before they can select table items." "Let people edit a table when it makes sense. People appreciate being able to reorder a list, even if they can't add or remove items."
- [HIG-DD] Apple HIG, "Drag and drop": https://developer.apple.com/design/human-interface-guidelines/drag-and-drop. "iOS and iPadOS support drag and drop through gestures on the touchscreen, interactions with a pointing device, and through full keyboard-access mode." "you might display an insertion point or highlight a containing view only when the destination can accept a dragged item". "Prefer letting people undo a drag-and-drop operation."
- [HIG-K] Apple HIG, "Keyboards": https://developer.apple.com/design/human-interface-guidelines/keyboards. "While using most apps, people generally expect to rely on the standard keyboard shortcuts that work in other apps and throughout the system." "In general, don't repurpose standard keyboard shortcuts for custom actions."
- [HIG-RTL] Apple HIG, "Right to left" (Pass A's copy, Pass A's capture `hig-right-to-left.txt` (not filed)). "Align a paragraph based on its language, not on the current context." "Flip controls that help people navigate or access items in a fixed order. For example, in the RTL context, a back button must point to the right [...] Similarly, next or previous buttons that let people access items in an ordered list need to flip in the RTL context to match the reading order." "Preserve the direction of a control that refers to an actual direction or points to an onscreen area."
- [UIK-FIND] Apple, UIKit `UIFindInteraction`: https://developer.apple.com/documentation/uikit/uifindinteraction (data feed; iOS 16.0). "An interaction that provides text finding and replacing operations using a system find panel." "When invoking the interaction, the system displays a find panel for entering a string to search, with buttons for navigating between results. When supporting replacement, this also includes a field for the text replacing matches. The find panel presents as a part of the onscreen keyboard when visible, or inline as part of the receiver's view hierarchy." "Input from a hardware keyboard triggers a find interaction using standard system shortcuts such as Command+F for find, Command+G for find next, and Command+Shift+G for find previous."
- [UIK-REORDER] Apple, UIKit `UITableViewCell.showsReorderControl`: https://developer.apple.com/documentation/uikit/uitableviewcell/showsreordercontrol. "The reordering control is gray, multiple horizontal bar control on the right side of the cell." "Users can drag this control to reorder the cell within the table."
- [M3-GEST] Material 3, "Gestures" (Pass A's copy, Pass A's capture `m3-gestures.txt` (not filed), https://m3.material.io/foundations/interaction/gestures). "Long pressing a list item selects it"; "A list can be reordered by dragging a list item"; "Pick up and move: A long press and drag allows people to reorder content."; swipe to "Switch between peer views like tabs".
- [M3-TB] Material 3, "Toolbars" (Pass A's copy, Pass A's capture `m3-toolbars.txt` (not filed), https://m3.material.io/components/toolbars/guidelines). "The toolbar and navigation bar [...] are both placed at the bottom of the window, so should not be shown at the same time. Show the navigation bar on primary pages, and toolbars on subsequent pages with actions." "When actions don't fit in a toolbar, add a menu".
- [M3-LISTS] Material 3, "Lists" (Pass A's copy, Pass A's capture `m3-lists.txt` (not filed)). "Swipeable list items should include alternative ways to access hidden actions, such as a more icon." No reorder guidance on the page: not found (the gestures page carries it).

Apple's apps:
- [PG-QF] Pages for iPhone, "Quickly format text and objects" (Pass A's copy, Pass A's capture `pages-iphone-quickformat.txt` (not filed), https://support.apple.com/guide/pages-iphone/quickly-format-text-and-objects-tan83a228834/ios). "The Quick Format bar puts frequently used settings within easy reach, directly above the iPhone keyboard. You can quickly change paragraph styles, choose type formatting and alignment, insert lists, and insert dates, page breaks, and more." "The Quick Format bar isn't displayed if: You're editing chart titles, chart data, equations, or comments. [...] Your iPhone is in landscape mode. The iPhone keyboard is hidden." "If you're using an external keyboard, the Quick Format bar is displayed even if the iPhone keyboard is hidden." Its switch: "Tap [the More button], then tap Settings. Turn Show Quick Format Bar on or off."
- [PG-FMT] Pages for iPhone, "Change the look of text": https://support.apple.com/guide/pages-iphone/change-the-look-of-text-tana29e86157/ios. "Select the text you want to change [...] then tap" the Format button; under it "Paragraph Style", "Font", the buttons for "bold, italic, underline, or strikethrough", "Size", "Text Color".
- [PG-SEL] Pages for iPhone, "Select text": https://support.apple.com/guide/pages-iphone/select-text-tan0a80d512e/ios. "Double-tap it." (a word); "Triple-tap in the paragraph."; "Double-tap a word, then move the drag points to include more or less text."; "To deselect all text selections, tap anywhere on the page outside a selection."
- [PG-UR] Pages for iPhone, "Undo or redo changes": https://support.apple.com/guide/pages-iphone/undo-or-redo-changes-tana7e101d4c/ios. "Tap [the Undo button]. Tap multiple times to undo all your recent actions." "Touch and hold [the Undo button], then tap Redo."
- [PG-FIND] Pages for iPhone, "Find and replace text": https://support.apple.com/guide/pages-iphone/find-and-replace-text-tan72486d0d/ios. "Tap [the More button], then tap Find." "Matches are highlighted as you enter text." Tap "Search" to hide the keyboard. "tap [the Search Options button], then choose either Whole Words or Match Case (or both)." Up and down arrows move between matches. "Tap [the Search Options button], then tap Find & Replace." "Replace"; "Touch and hold Replace, then tap Replace All".
- [PG-CMT] Pages for iPhone, "Add and print comments": https://support.apple.com/guide/pages-iphone/add-and-print-comments-tancde3b34f/ios. "Select text, an object, or a table cell, tap the Show More Items button, then tap Comment." "Type your comment, tap Done, then swipe down on the handle at the top of the comment to close it." "A small square appears in the left margin of a document to indicate a comment is attached to text (which is also highlighted)." "Tap the arrows at the bottom of a comment" to go to the next or previous one. "each person's comments appear in a unique color and include their author name." "Tap Reply at the bottom of the comment, type your reply, then tap Done."
- [PG-TOC] Pages for iPhone, "Table of contents": https://support.apple.com/guide/pages-iphone/table-of-contents-tan5b8c588d6/ios, and [PG-NAV] "Quick navigation": https://support.apple.com/guide/pages-iphone/quick-navigation-tan72488052/ios. Turn on Navigator once (More, "View Options", Navigator, Done); then "Tap the page number button at the bottom of the screen, then tap Table of Contents at the bottom of the view that opens." "Entries in the TOC are links, so you can tap a link to jump to that page." "Tap an entry to jump to that page and close the table of contents." To the start: "Tap the status bar (the border displaying the time, above the Pages toolbar)."
- [PG-BIDI] Pages for iPhone, "Use bidirectional text": https://support.apple.com/guide/pages-iphone/use-bidirectional-text-tan297cf5754/ios. Format, then Text; the button "to the right of the alignment buttons". "The insertion point moves to the other side of the document or object, and the text direction changes." "Enter text, then tap Return at the end of the paragraph. The next paragraph continues in the same direction." It needs "at least one right-to-left language in your device's preferred language list".
- [PG-SCREEN] Pages for iPhone, "View an optimized version of your document": https://support.apple.com/guide/pages-iphone/view-an-optimized-version-of-your-document-tan320d2e8cf/ios. "Screen View allows you to view and edit a version of your word-processing document that's optimized for your iPhone display." "Tap the More button in the toolbar, then turn Screen View on or off." It "lays out content in a continuous flow, hides elements like page numbers and page breaks, and resizes others to fit your screen." "tap the large A to increase the font size or tap the small A to decrease it." "Elements that are hidden or modified in Screen View remain part of the document and are not deleted."
- [PG-KEYS] Pages for iPhone, "Keyboard shortcuts" (Pass A's copy, Pass A's capture `pages-iphone-kbd.txt` (not filed)). "If you have an external keyboard connected to your iPhone or iPad, you can use keyboard shortcuts". "You can press and hold the Command key on the external keyboard to show a list of shortcuts". "Undo Command-Z"; "Redo Shift-Command-Z"; "Add a comment Shift-Command-K".
- [PG-GEST] Pages for iPhone, "Basic touchscreen gestures" (Pass A's copy). "To move an object, touch and hold the object, then drag it to where you want it."
- [IPH-TEXT] iPhone User Guide, "Select, edit, and move text": https://support.apple.com/guide/iphone/select-edit-and-move-text-iph1a9cae52c/ios (the body read through `https://r.jina.ai/`, since the page renders its text by script). "Select a word: Double-tap with one finger." "Select a paragraph: Triple-tap with one finger." "Select a block of text: Double-tap and hold the first word in the block, then drag the grab points." "After selecting the text you want to revise, tap the selection, then tap an editing option." "Cut: Pinch closed with three fingers two times." "Copy: Pinch closed with three fingers." "Paste: Pinch open with three fingers." "Undo the last edit: Swipe left with three fingers, then tap the Undo button or Undo at the top." "Redo the last edit: Swipe right with three fingers, then tap the Redo button or Redo at the top." "Touch and hold to magnify the insertion point, then drag it."
- [IPAD-TEXT] iPad User Guide, "Select, edit, and move text": https://support.apple.com/guide/ipad/select-edit-and-move-text-ipadac2fea3c/ipados (through the same reader). The same gestures, and: "To easily move the insertion point, touch and hold the Space bar of the onscreen keyboard until the characters on the keys disappear, then drag your finger around the keyboard to move the insertion point elsewhere."
- [IPH-KB] iPhone User Guide, "Type with the onscreen keyboard": https://support.apple.com/guide/iphone/type-with-the-onscreen-keyboard-iph3c50f96e/ios (through the reader). To switch keyboards: "Touch and hold [the Emoji button] or [the Switch Keyboard key]."
- [NOTES-FIND] iPhone User Guide, "Search through your notes" (Pass A's copy, Pass A's capture `notes-iphone-search.txt` (not filed)). "Tap [the Note Actions button], then tap Find in Note." "Enter the text you're looking for in the search field."

Google:
- [GD-CMT-A] Google Docs Help, comments, Android: https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DAndroid. "Select the text or cell"; "Tap More" then "Add Comment"; "Tap Send"; "Tap Comment" at the top to "View all comments"; "To move through discussion threads, swipe left or right"; "At the bottom, tap Add a reply"; "Tap More" then "Edit" or "Delete"; "Above the comment, tap Resolve".
- [GD-CMT-I] Google Docs Help, comments, iPhone & iPad: https://support.google.com/docs/answer/65129?hl=en&co=GENIE.Platform%3DiOS. "Select the text or cell and tap Add Comment." "Tap Done." "yellow highlighted text"; "tap the cell or text" and "View comment"; the Comment button "at the top of the screen"; "At the bottom of the comment, tap Reply."; "At the bottom of a comment, tap Resolve."; "Swipe left or right" between comments.
- [GD-FMT-A] Google Docs Help, "Change how paragraphs & fonts look", Android: https://support.google.com/docs/answer/1663349?hl=en&co=GENIE.Platform%3DAndroid. "Tap Edit"; "Double-tap the place in your document you want to edit. Move the blue markers to select more text."; "Tap Format"; "Choose a format option."
- [GD-FIND-A] and [GD-FIND-I] Google Docs Help, find and replace, Android and iPhone: https://support.google.com/docs/answer/62754?hl=en&co=GENIE.Platform%3DAndroid and `...co=GENIE.Platform%3DiOS`. Android: "Tap More" then "Find and replace"; "Tap the Search button"; "Use the arrows in the top right"; "Tap More," "Replace" or "Replace all"; "Tap Done". iPhone: "Tap More" then "Find and replace"; "Tap Search"; "the arrows at the top of the screen"; "Tap Replace with"; "Replace" or "All"; "Tap Close".
- [GD-OUT-A] and [GD-OUT-I] Google Docs Help, document outline, Android and iPhone: https://support.google.com/docs/answer/6367684?hl=en&co=GENIE.Platform%3DAndroid and `...%3DiOS`. "tap More"; "Tap Document outline. The outline will open on the bottom."; "Tap the heading you want to go to in the document. You will move to that place in the document."; "tap Close document outline".
- [GD-RTL-A] Google Docs Help, "Edit & view text from right to left", Android: https://support.google.com/docs/answer/65166?hl=en&co=GENIE.Platform%3DAndroid. "Tap Edit"; "Tap Format" followed by "Paragraph"; "To change paragraph direction, tap Paragraph direction". "Right-to-left controls will also automatically turn on for users that have a right-to-left language as their phone language setting."
- [GB-LANG] Gboard Help, "Type in a different language": https://support.google.com/gboard/answer/7068494?hl=en. "Touch and hold the space bar to switch languages." A "Show language switch key" setting adds a globe key.
- [GB-SUG] Gboard Help, "Get word suggestions & fix mistakes": https://support.google.com/gboard/answer/7068415?hl=en. "At the top of the keyboard, you'll see suggestions".

Microsoft:
- [WD-RIB] Microsoft Support, "Show or hide the ribbon in Word for mobile devices": https://support.microsoft.com/en-us/office/show-or-hide-the-ribbon-in-word-for-mobile-devices-b8a5b4c3-a187-45b7-a945-718e0524bfe1. iPhone: "you can show the ribbon by tapping the edit icon"; "You can hide the ribbon by tapping the down arrow." iPad: "tapping any tab (for example, tap Home)." Android phone: "tapping the edit icon" or "the up and down arrows".
- [WD-CMT] Microsoft Support, "Track changes and view, add, or edit comments" (Word for iPad and iPhone), as `reference/patterns/comments-in-a-document.md` quotes it: "Highlighted text indicates that somebody has added a comment."; "Tap highlighted text to open the comment pane."; the "Reply" and "Delete" buttons.
- [WD-FIND] and [WD-UNDO] Microsoft Support, "Find and replace text" (https://support.microsoft.com/en-us/office/find-and-replace-text-c6728c16-469e-43cd-afe4-7708c6c779b7) and "Undo, redo, or repeat an action" (https://support.microsoft.com/en-us/office/undo-redo-or-repeat-an-action-84bdb9bc-4e23-4f06-ba78-f7b893eb2d28): both cover Windows, macOS and the web only. Word's phone steps for find and for undo: not found.

Writing apps:
- [SCR-FMT] Scrivener knowledge base, "Changing Formatting and Setting Default Formatting on iOS": https://scrivener.tenderapp.com/help/kb/ios/changing-formatting-and-setting-default-formatting-on-ios. "On iPad, you can find the paintbrush icon in the toolbar above your Editor. On iPhone, it will be in the row above your keyboard." "If you cannot see a row of buttons above your keyboard on iPhone, you may have it turned off. [...] Flip the switch for 'Keyboard Row'."
- [SCR-IOS] Literature & Latte, "Get to know Scrivener for iPad and iPhone": https://www.literatureandlatte.com/blog/get-to-know-scrivener-for-ipad-and-iphone. "Appearing just above the iPadOS keyboard, this row gives you access to a number of commands." "If you swipe the handle in the middle of the row, you can cycle through three sets of commands, which offer buttons for commonly used punctuation, navigating text, and adding footnotes and adjusting some formatting elements." Scrivener's iOS manual is a zipped Scrivener project (https://www.literatureandlatte.com/learn-and-support/user-guides, "iOS / ZIP"); not read. The knowledge base's iOS "Keyboard Shortcuts & Gestures" page lists hardware-keyboard shortcuts only; its gestures: not found.
- [ULY-CMT] Ulysses Help, "Comments, Notes, Annotations": https://help.ulysses.app/en_US/dive-into-editing/comments-notes-annotations. On iOS, "Ulysses' markup buttons which are located above the virtual keyboard". "On iPhone, open the dashboard via the gauge icon at the bottom of the editor."
- [ULY-ED] Ulysses Help, "Customize the Editor": https://help.ulysses.app/en_US/dive-into-editing/editor-customization-guide. Typewriter Mode: "Show Line Marker" ("puts a light grey tint under your current line"), "Fixed Scrolling" ("keeps the current line in place vertically as you type. You can position this spot at the top, middle, or bottom of the screen"), "Highlight" ("can be set to either your current line, sentence, or paragraph"). iPad: "Toggle Hide Shortcut Bar to enable/disable the shortcut bar when using a hardware keyboard." "Tap the + or - icon to change the text size in the editor".
- [ULY-SG] Ulysses Help, "Sheets & Groups": https://help.ulysses.app/567894-sheets-groups. "On iPhone or iPad, go to the editor, touch and hold the position where you'd like to split the sheet, tap the arrow and then Split Here." "On iPhone or iPad, open the sheet list menu via the circled ellipsis top right, choose Select Sheets, and mark the sheets you'd like to glue or merge." "On iPhone and iPad, tap and hold the group, subgroup, or sheet, and then move it to the desired position." "On iOS, touch and hold the sheet or group, then select Move to Trash."
- [IA-BAR] iA Writer, "Customize your Keyboard Bar on iOS" (iA Writer's own Medium publication, 2016-03-09, https://medium.com/ia-writer-tips-and-tricks/customize-your-keyboard-bar-on-ios-97ab6245dc74, read through the reader): "There are now seven input buttons and two navigation keys on the keyboard bar." "Tap and hold a key on the keyboard bar until the pop-up appears and the keys begin to jiggle. Next, tap and hold a jiggling key in the pop-up to pick it up. Drag it into a new position." Key kinds: "Markdown keys," "Actions," "Smart Punctuation keys," "Punctuation keys". iA's current support site shows its iOS pages behind a platform tab the fetch did not reach; [IA-FOCUS] https://ia.net/writer/support/editor/focus-mode gives Focus Mode's three settings for the Mac ("Sentence", "Paragraph", "Typewriter": "The cursor remains vertically centered in the Editor when typing or moving up or down in your document").
- [OBS-MOB] Obsidian Help, "Mobile app" (Pass A's copy, Pass A's capture `obsidian-mobile-app.txt` (not filed), the help's own source https://raw.githubusercontent.com/obsidianmd/obsidian-help/master/en/Getting%20started/Mobile%20app.md). Obsidian is built on web technology, as the studio is. "Mobile toolbar is a customization toolbar for editing notes. When editing a note, you will notice a row of icons at the bottom of the app." "If you have lots of actions on the toolbar, you can swipe left and right on the toolbar to reveal more actions." "The navigation bar shows up when you're not editing the app." "With the Toggle keyboard toolbar option, you can close the mobile toolbar and switch to the navigation bar instead." [OBS-SB] Obsidian Help source, "Sidebar.md": on "Mobile and smaller tablets", sidebars open by "Swipe left or right", or "Select the left expand icon".
- [NOT-EDIT] Notion Help, "Writing & editing basics", its mobile part: https://www.notion.com/help/writing-and-editing-basics. "There are no / commands. And no icons that appear on hover. Instead, all content is created from the editing toolbar located above your keyboard." "Double tap to select text, and drag your selection to include content across multiple blocks. Tap the + to see a full menu of other content block types you can add to your page." "From this toolbar, you can also: @-tag a person or page, Add a comment, Insert an image, Delete content, Indent or un-indent, Select text color and highlight, Delete and duplicate a block, Copy a link to a block (under •••)." "Other editing options are located in the ••• menu at the top right: Style [...] Undo/Redo: Take back your last action on a page, or reinstate it."
- [NOT-MOB] Notion Help, "Notion for mobile": https://www.notion.com/help/notion-for-mobile. "There are no hover states on mobile. Instead, you'll see ••• and + icons. On desktop, these icons only appear on hover." "There are no columns on mobile." Cannot on mobile: "Select multiple blocks simultaneously".
- [NOT-CMT] Notion Help, "Comments, mentions & reactions": https://www.notion.com/help/comments-mentions-and-reminders. "Hover your cursor over a comment, or tap the comment if you're on mobile."
- [DRA-BAR] Drafts User Guide, "Action Bar": https://docs.getdrafts.com/docs/editor/action-bar.html. It "creates buttons to quickly access commonly used actions directly in the editor"; it sits "above the on-screen keyboard (iOS), or below the editor (macOS)"; on iPad, "a compact version of the action bar is also available as a menu in the iPad's keyboard shortcut bar."
- [BEAR-TOC] Bear FAQ, "Table of Contents and Backlinks": https://bear.app/faq/how-to-use-the-info-panel-table-of-contents-and-backlinks-in-bear/. "Tap the ⓘ info button in the upper right of a note"; on iPad and iPhone, "Drag to the left"; "Click or tap any heading in the ToC to quickly navigate to that part of the note."
- [WDU] WriterDuet Knowledgebase, "Move & Rearrange Scenes", as `scratchpad/sections-journey/patterns/reordering-sections-by-drag.md` quotes it: "Cards cannot be edited or rearranged in the mobile app or on mobile/tablet device web browsers."
- Final Draft Go (Final Draft's iOS app): its knowledge base lists two iOS articles (install, a black-screen fix; `https://kb.finaldraft.com/api/v2/help_center/en-us/articles.json`); its editing steps: not found. Craft: not read. Bear's formatting bar: not found in its FAQ index.

The web platform and the engine:
- [BCD-CTX] MDN browser-compat-data, `api.Element.contextmenu_event`: https://bcd.developer.mozilla.org/bcd/api/v0/current/api.Element.contextmenu_event.json. Safari on iOS: `version_added: false`, `impl_url` https://webkit.org/b/213953. Chrome Android: 18.
- [WK-213953] WebKit bug 213953, "AX: contextmenu event fired on Mac (w/VoiceOver) but not iOS (w/VoiceOver)": status NEW, modified 2026-03-28. Last comment: "would be nice to have it since it is the last platform to implement it".
- [WK-259770] WebKit bug 259770, "Implement the interactive-widget property in the viewport meta tag": status NEW, modified 2026-09-17; last comment 2026-06-07: "Is this feature being worked on? There's a feature flag in Webkit but i don't know if it's outdated or recently added".
- [WK-27] WebKit, "WebKit Features for Safari 27.0" (2026-09-17): https://webkit.org/blog/18325/webkit-features-for-safari-27-0/. No entry for the virtual keyboard, `interactive-widget`, the VirtualKeyboard API or `visualViewport`. One editing fix: "Fixed an issue where text selection was lost when focus transitioned from a `contentEditable` element to a non-editable target."
- [BCD-IW] browser-compat-data, `interactive-widget`: Chrome Android 108, Firefox Android 133 (2024-11-26), Samsung Internet 21.0, Safari on iOS `false`. The corpus had it as Chromium-only; Firefox Android is new to this file.
- [BCD-VK] browser-compat-data, `api.VirtualKeyboard`: Chrome and Chrome Android 94, Samsung Internet 17.0; Safari, Safari on iOS and Firefox Android `false`. [MDN-VK] MDN, "VirtualKeyboard API": "Experimental", "Limited availability".
- [BCD-VV] browser-compat-data, `api.VisualViewport`: Safari on iOS 13, Chrome Android 61 (events 62), Firefox Android 68.
- [PM] prosemirror-view 1.42.3, installed (`node_modules/.pnpm/prosemirror-view@1.42.3`, released 2026-08-25; repository now `code.haverbeke.berlin/prosemirror/prosemirror-view`, `package.json:26-28`, which answers the corpus's worry that the GitHub repository was archived: the library is maintained). Its CHANGELOG: "Enable a workaround for backspace not taking effect on Android for Firefox as well as Chrome" (1.42.2, 2026-07-24); "Fix an issue where some Backspace presses with SwiftKey on Android would get interpreted as Enter." (1.41.2, 2025-09-29); "Work around a Safari issue that broke composition right after changing the set of active marks." (1.41.0, 2025-09-06); "Fix an issue where some commands didn't properly scroll the cursor into view on Mobile Safari." (1.33.2, 2024-03-21); "Adding or removing a mark directly in the DOM (for example with the bold/italic buttons in iOS' context menu) now produces mark steps, rather than replace steps." (0.15.0, 2016-12-10). Its source: `src/domcoords.ts:8-16` measures the window with `window.visualViewport` when it exists; `:32-73` scrolls every scrollable parent so the caret's rectangle fits that parent's box, with the `scrollThreshold` and `scrollMargin` props per side; `src/input.ts:113-133` suppresses Enter keydowns on Chrome Android and replays iOS Enter through the DOM-change path.
- [PH] prosemirror-history 1.5.0, `src/history.ts:413`: it maps `beforeinput` `historyUndo` and `historyRedo` to its own undo and redo.

The corpus (read whole before any fetch; used as it stands where it holds):
- `research/mobile-text-editing-and-rtl.md` (2026-08-25) [C-EDIT]: the accessory-bar convergence (Q1), the keyboard-geometry support matrix (Q2), mobile RTL (Q3), the loupe and tap counts (Q4), input attributes and the ProseMirror Android history (Q5).
- `research/mobile-app-shell-and-navigation.md` (2026-08-25) [C-SHELL]: Docs mobile's full-screen discussion with swipe (Q5), popovers become sheets at compact width (GAP 2), Scrivener iOS summons its Inspector (Q5).
- `research/touch-targets-gestures-and-responsive-strategy.md` (2026-08-25) [C-TOUCH]: 44 and 48 targets, reserved edge gestures, `overscroll-behavior`, `touch-action`, `pointer: coarse` as the input gate.
- `research/arabic-writing-software.md` (2026-09-03) [C-AR], lines 725-728: "SwiftKey puts the diacritic marks behind the ظ key, Gboard puts them behind the period key."
- `research/annotated-text-interaction.md` (2026-08-21) [C-ANNOT]: Docs mobile, "tap the text" opens its comment.
- `research/splitting-and-joining-text-units.md` (2026-09-03), `research/tracking-position-in-long-documents.md`, `research/focus-and-distraction-free-modes.md`, `research/toolbars-and-formatting-controls.md`: the desk's own findings, reused where the phone path meets the desk.

The desk's records, which say what each job is:
- `reference/patterns/the-edit-menu.md`, `the-text-context-menu.md`, `comments-in-a-document.md`, `find-in-arabic-text.md`, `a-documents-language-and-direction.md`, `a-section-in-the-project-tree.md`, `notices-that-pass.md`, `journeys/writing-a-project-in-arabic.md`, `journeys/a-project-in-both-languages.md`.
- The sections pass's drafts for ADR 0242 (`scratchpad/sections-journey/`): `patterns/a-section-heading-on-the-page.md`, `split-and-join.md`, `reordering-sections-by-drag.md`, `the-cuts-tray.md`, `journeys/working-with-sections.md`; and `scratchpad/adr-drafts/0242-sections-work-like-the-manuscript-tools.md`.

## Part 0. The frame: what the screen holds while a writer writes

Every job below happens inside one frame, so it comes first.

### 0.1 What the precedents do

| App (source) | Top of the screen while writing | Above the keyboard | Bottom of the screen with the keyboard down |
|---|---|---|---|
| Pages, iPhone [PG-QF] [PG-UR] [PG-NAV] | the toolbar: Undo "at the top", Format, Insert, More | the Quick Format bar, "directly above the iPhone keyboard" | the page number button, "at the bottom of the screen" [PG-NAV] |
| Notion, iPhone and Android [NOT-EDIT] | "the ••• menu at the top right" (Style, Undo/Redo) | "the editing toolbar located above your keyboard"; "all content is created" from it | not found |
| Obsidian, iPhone and Android, web technology [OBS-MOB] | not found | "a row of icons at the bottom of the app" while editing, swiped sideways when it holds more | "The navigation bar shows up when you're not editing" |
| Scrivener, iPhone [SCR-FMT] | not found | "the row above your keyboard", holding the paintbrush | not found |
| Ulysses, iPhone [ULY-CMT] | not found | "markup buttons which are located above the virtual keyboard" | the gauge icon "at the bottom of the editor" |
| iA Writer, iPhone [IA-BAR] | not found | the keyboard bar: "seven input buttons and two navigation keys" | not found |
| Drafts, iPhone [DRA-BAR] | not found | the action bar, "above the on-screen keyboard" | not found |
| Word, iPhone [WD-RIB] | the edit icon shows the ribbon; "tapping the down arrow" hides it | not found (the page does not say where the ribbon draws) | not found |

Every writing app read puts its editing row directly above the keyboard. None keeps a formatting toolbar at the top of an iPhone screen. Material 3 gives the rule for the bottom edge: "The toolbar and navigation bar [...] are both placed at the bottom of the window, so should not be shown at the same time. Show the navigation bar on primary pages, and toolbars on subsequent pages with actions." [M3-TB]. Obsidian, the nearest web-built precedent, does exactly that: its navigation bar shows only when the writer is not editing [OBS-MOB].

Apple's rule for the row is "make sure they're relevant to the current task" and "keep important parts of your interface visible while the virtual keyboard is onscreen" [HIG-KB]. Pages hides its bar when "The iPhone keyboard is hidden" and when "Your iPhone is in landscape mode", and shows it without the keyboard when "you're using an external keyboard" [PG-QF].

On an iPad, Scrivener moves the same control up: "On iPad, you can find the paintbrush icon in the toolbar above your Editor. On iPhone, it will be in the row above your keyboard." [SCR-FMT]. Word on an iPad shows its ribbon by "tapping any tab (for example, tap Home)" [WD-RIB]. The row above the keyboard on an iPad holds other things. Scrivener's row there holds "punctuation, navigating text, and adding footnotes and adjusting some formatting elements" [SCR-IOS]. Drafts puts a compact action menu "in the iPad's keyboard shortcut bar" [DRA-BAR].

### 0.2 What the studio shows today (375 by 812, from `reference/first-hand-phone-walk-2026-09-25.md`)

- **Three bars, 149px, stand before the page:**
  - the "Menu" bar (56px);
  - the project bar: "← Library", the name, "Hand off" (56px);
  - the desk's formatting toolbar (37px): B, I, U, S, the emphasis mark, highlight, text colour and the two direction buttons.
- **"No bar sits above the keyboard."**
- **The recovery banner adds 129px, and the page starts at y 326,** 40% of the way down the screen.
- **The page column is 263px on a 375px screen:** 32px at the start and 80px at the end. The 80px is the column's own 32px padding (`editor.css:1099-1105`) plus the 48px comment icon lane (`comments.css:15-24`).
- **Section headings keep a 160px end padding.** A title has 103px, and "Payoff beat" wraps.
- **The section tool row (+ ×) is drawn on a touch screen.**
- **The bottom bar, "Write", "Navigator", "Inspector", "Shelf", stays up while the writer types:** 52px, plus the safe area (`mobileTabBar.css`).

So with the keyboard up on a 375 by 812 phone, the page gets what is left after the top bars, the tab bar and the keyboard. The keyboard's height is not in any first-party source read (not found; `research/mobile-text-editing-and-rtl.md` Q2 gives no number either). The same entry's Q2 does say that on iOS Safari the keyboard shrinks only the visual viewport and leaves the layout viewport whole. So a `100dvh` root (`editor.css:18`) keeps its height, and the page's lower part sits behind the keyboard. The studio has no code that reads `window.visualViewport`, uses the VirtualKeyboard API or sets `interactive-widget` (searched across `apps/studio/src` and `index.html`, 2026-09-25).

### 0.3 The frame the studio should have

At compact width, and only there (`useCompactShell`, `(max-width: 37.5rem)`, ADR 0110 and AC-0.1):

1. **One bar at the top.** It is Pass A's: the navigation stack and the overflow menu records filed from Pass A. The page asks two things of it:
   - it holds the page's overflow (the Notion ••• and Pages More pattern), where Find, the view options and Undo live when the keyboard is down;
   - the desk's formatting toolbar does not draw at compact width. Its controls move to the bar above the keyboard (Part 1).
2. **The page fills the width.**
   - The column's padding comes down to the phone margin. Material 3's toolbar margin is "a minimum 16dp margin from the edge of the window" (Pass A's copy, Pass A's capture `m3-toolbars.txt` (not filed):98`). No first-party source read gives a text column's margin on a phone (not found), so the record takes M3's 16 as the one number on file.
   - The comment icon lane goes. A comment shows as highlighted words only (Part 7; Docs mobile: "yellow highlighted text" [GD-CMT-I]).
   - The heading's 160px padding goes on every width (ADR 0242 §1).
   - On a 375px screen that gives the page 343px, where today it gets 263px.
3. **The bar above the keyboard takes the bottom edge while the keyboard is up.** The tab bar (Pass A's) stands down while the writer writes and comes back when the keyboard goes. The sources: M3's "should not be shown at the same time", Obsidian's "The navigation bar shows up when you're not editing" and Pages' bar that exists only with the keyboard.
4. **The app is sized to the visual viewport, so the bar sits on the keyboard and the caret stays above the bar** (Part 10). HIG: "keep important parts of your interface visible while the virtual keyboard is onscreen" [HIG-KB].
5. **The recovery banner must not push the page.** It is a message about a whole project and belongs to opening one, which is Pass A's journey. This pass found no source for the phone form of a recovery offer (not found). The page's part is that the offer must not take 129px above the first line.

On a tablet (600px and wider, or a tablet in a window of that width), the desk's toolbar stays above the page, as Scrivener's paintbrush and Word's ribbon do [SCR-FMT] [WD-RIB]. With a coarse pointer, its buttons grow to the 44px token (`--w-touch-target`, `app/mobile.css`; research: touch-targets §1). No second row is drawn above the on-screen keyboard. The toolbar already holds those controls, and Apple asks apps to "avoid implementing other controls that perform the same functions" [HIG-EM].

On a tablet narrower than 600px (a narrow Split View or Stage Manager window, or an Android multi-window pane), the phone frame applies. `useCompactShell` is a live media query, so a window crossing the line changes frame with it.

**One gap Pass A owns.** Windows between 600 and 768px get the desk's naive vertical stack (`editor.css:374-421`), where the body scrolls and the manuscript's own scroller is nested inside it. HIG: "Avoid putting a scroll view inside another scroll view with the same orientation." (Pass A's capture `hig-scroll-views.txt` (not filed):10`).

### 0.4 How it meets the desk

The desk is unchanged (AC-0.1): every rule above sits behind the compact class or `pointer: coarse`. The page's words, marks, sections and comments are the same project in both places. Only where the controls stand differs.

One more source landed while this part was written:
- [NOTES-FMT] iPhone User Guide (iOS 27), "Create and format notes": https://support.apple.com/guide/iphone/create-and-format-notes-iph1ac0b3a2/27/ios/27 (through the reader). "Format text: Tap [the Format button], then choose a style such as Heading, bold or italic font, highlight, and more. You can also swipe over the format bar options to quickly access commonly used styles." "Add a divider line: Tap to place the insertion point, tap [the Expand button], then choose Insert Divider Line." Headings make sections: "Collapse a section: Tap [the Collapse button]."

## Part 1. Writing and formatting a passage

The job: type on the page; make a word bold or italic; add one of the studio's marks to it (on-screen text, a quote card, a shot-list row, "Keep as-is", a pronunciation guide, a breath mark); set a paragraph's direction. The desk does this from the formatting toolbar above the page (`canvas/FormattingToolbar.tsx`, the Scrivener Format Bar order) and from the "/" and "@" menus.

### 1.1 The precedents' paths, counted

Counts start with the caret in the text and the keyboard up. "Select" means a double-tap on a word ([IPH-TEXT] "Double-tap with one finger"), counted as one tap.

| Job | App (source) | Path | Taps | Screens | Reach |
|---|---|---|---|---|---|
| Bold a written word | Pages, iPhone [PG-FMT] [PG-QF] | select · Format ("in the toolbar", `pages-iphone-getstarted.txt`) · bold | 3 | 2 (page, Format) | the toolbar (top) |
| | Notes, iPhone [NOTES-FMT] | select · Format · bold | 3 | 2 | above the keyboard (the "format bar") |
| | Docs, Android [GD-FMT-A] | (Edit, once) · select · Format · bold | 3 (+1) | 2 | not stated |
| | Scrivener, iPhone [SCR-FMT] | select · paintbrush ("in the row above your keyboard") · bold | 3 | 2 | bar |
| | the system edit menu, iOS [IPH-TEXT] [PM] | select · tap the selection · the edit menu's bold (Apple's own B/I/U, named by ProseMirror's changelog "the bold/italic buttons in iOS' context menu") | 3 | 1 | at the words |
| | Obsidian [OBS-MOB] | select · the toolbar's icon (swipe the row first if it is off the end) | 2 (3) | 1 | bar |
| Add a block or insert | Notion [NOT-EDIT] | "Tap the + to see a full menu" · the item | 2 | 2 | bar |
| | Notes [NOTES-FMT] | "tap [the Expand button], then choose Insert Divider Line" | 2 | 2 | bar |
| | Pages [PG-QF] | the Quick Format bar's insert ("insert lists, and insert dates, page breaks, and more") | 2 | 2 | bar |
| Set a paragraph's direction | Pages, iPhone [PG-BIDI] | Format · Text · the direction button | 3 | 2 | top |
| | Docs, Android [GD-RTL-A] | Edit · Format · Paragraph · Paragraph direction | 4 | 2 | not stated |
| Customize the row | iA Writer [IA-BAR] | "Tap and hold a key [...] until [...] the keys begin to jiggle", then drag | — | 1 | bar |
| | Obsidian [OBS-MOB] | the Mobile toolbar settings | — | settings | — |
| | Pages [PG-QF] | "Turn Show Quick Format Bar on or off" | — | settings | — |

On a tablet, the same apps keep the control at the top of the screen ([SCR-FMT] iPad; [WD-RIB] iPad). A hardware keyboard gives ⌘B, ⌘I and ⌘U ([PG-KEYS]; "people generally expect to rely on the standard keyboard shortcuts" [HIG-K]). Pages keeps its bar with a hardware keyboard: "the Quick Format bar is displayed even if the iPhone keyboard is hidden" [PG-QF].

### 1.2 The studio today (375 by 812)

- **Bold a written word:** select, then B on the desk toolbar. That is 2 taps, but the B sits at y 112 to 149, under two other bars (`reference/first-hand-phone-walk-2026-09-25.md`).
  - On iOS the keyboard does not shrink the layout viewport ([C-EDIT] Q2). If the page pans to show the caret, the top of the frame can pan out of view, and the toolbar with it. Device check K1 (Part 10).
  - The buttons are 28px (`canvas.css:383-388`). The editor has no `pointer: coarse` rule, so they stay at 28px on touch.
- **A studio mark:** at 375px, Link, Comment and the five act icons do not fit. They fold into "More actions" (`shared/overflowCollapse.ts`). The path is select · More actions · the act = 3 taps, at the top.
- **Direction:** 1 tap on the toolbar's pair, at the top.
- **Nothing sits above the keyboard.** Gboard's own suggestion strip sits at the top of the keyboard ([GB-SUG] "At the top of the keyboard, you'll see suggestions"). iOS draws its own predictions. The studio adds nothing.

### 1.3 The studio's path: the bar above the keyboard

Pattern record: `patterns/the-bar-above-the-keyboard.md`. In short:

- **When it shows:** at compact width, while the page has focus, which is Obsidian's "When editing a note" [OBS-MOB].
  - With the on-screen keyboard up, it stands on the keyboard.
  - With no on-screen keyboard, it sits at the bottom edge. This covers a hardware keyboard (Pages: "the Quick Format bar is displayed even if the iPhone keyboard is hidden" [PG-QF]) and Android's keyboard hidden while the field keeps focus.
  - When the page loses focus (iOS drops focus when its keyboard goes), the bar goes and the tab bar returns.
  - In this file, "keyboard up" is shorthand for editing and "keyboard down" for reading.
- **Where:** the last row of the app frame, which is sized to the visual viewport. It stands on the keyboard, with the page scrolling above it. While it shows, the tab bar is hidden ([M3-TB] [OBS-MOB]).
- **What it holds,** in this order, left to right (the chrome stays English and left to right until D11):
  1. **Aa, "Format".** It opens the format panel: B, I, U, S, the emphasis mark, Highlight, Colour, and the direction pair. Notes and Pages call this control "Format" [NOTES-FMT] [PG-FMT], Scrivener draws a paintbrush [SCR-FMT], and Docs calls it "Format" [GD-FMT-A]. The desk's names stand for each button inside it.
  2. **B, "Bold".**
  3. **I, "Italic".** These two sit on the bar itself. Notes says "swipe over the format bar options to quickly access commonly used styles" [NOTES-FMT], and Obsidian's row holds the writer's own picks [OBS-MOB].
  4. **"Add comment".** Notion's toolbar holds "Add a comment" [NOT-EDIT]. The desk's word is ADR 0039's one word.
  5. **+, "Insert".** It opens the acts sheet: "Link source passage", "Add on-screen text", "Add quote card", "Add to shot list", "Keep as-is (do not translate)", "Add pronunciation guide", "Add breath mark", "Add Held Beat to "[title]"", and the section acts "Split "[title]" here" and "Insert a section here". The labels are `commands.ts`'s own. The precedents are Notion's "+" and Notes' Expand, with the desk's "/" and "@" menus as the studio's own form.
  6. **Undo.**
  7. **Redo.** Apple: "If it's important to provide dedicated undo and redo buttons in your app, use the standard system-provided symbols and put the buttons in a toolbar" [HIG-UR]. Part 3 has the details.
- **Sizes.**
  - Each control has a 44px target (`--w-touch-target`), with 8px between targets (AC-5.1). Seven controls then take 356px.
  - The row inside M3's 16dp edge margins is 343px on a 375px phone and 361px on a 393px phone. So the seven fit from 388px wide.
  - On a narrower phone, the row scrolls sideways and Redo is the one past the end, as Obsidian's row does ("swipe left and right on the toolbar to reveal more actions" [OBS-MOB]).
  - The same scroll takes over at a larger text size. The row never wraps.
  - "Aa" is this file's shorthand for the Format button. The glyph a precedent draws for it is not given in the text of any source read (not found), so the icon is the build's, from the studio's icon set.
- **States:**
  - A mark button shows pressed when the selection carries that mark (`aria-pressed`, as the desk's toolbar does).
  - "Add comment" and the acts that need words are dimmed with no selection (HIG-EM "removing or dimming commands that don't apply").
  - Undo and Redo are dimmed when there is nothing to undo or redo.
  - In a view that cannot be edited (Teleprompter, Preview: Pass C), no bar shows, because no keyboard is up.
- **Its role:** the APG toolbar, one tab stop, arrows move within it (the desk's `FormattingToolbar` already follows it). Its name is "Formatting", the desk's word.

**Why this set.** Every precedent keeps bold and italic a tap away and puts the rest behind one control, and every one keeps undo on the bar or at the top. What the studio adds is its own acts behind "+", which is the desk's "@" and "/" in Notion's form. The comment is on the bar because a studio project is reviewed (ADR 0236), and Notion puts its comment on the bar too.

**Counts after:**
- Bold a written word: select · B = 2, bar.
- Turn bold on while typing: B, type, B = 2, bar.
- A studio mark on words: select · + · the act = 3, bar. Some acts open their own field next, as on the desk.
- Direction: Aa · the direction button = 2, bar. That is one tap more than today's top toolbar, one fewer than Pages, two fewer than Docs.

**Bar and panel on the keyboard.** The format panel and the acts sheet open as sheets (Pass A's sheet record). How Pages and Notes draw their Format panel over or in place of the keyboard is not stated in their guides (not found). A web page cannot draw into the keyboard's area, so the sheet takes the keyboard's place: opening it sends the keyboard down, and closing it puts the caret back where it was. ProseMirror keeps its selection in its own state while the page is blurred, so nothing is lost ([PM]; the desk's toolbar already keeps it with `onMouseDown` preventDefault in `FormattingToolbar.tsx`).

### 1.4 The tablet

- **600px and wider:** the desk's formatting toolbar stays above the page ([SCR-FMT] iPad; [WD-RIB] iPad). With `pointer: coarse` its buttons take the 44px target. No second row is drawn above the on-screen keyboard [HIG-EM].
- **iPad with a hardware keyboard:** the desk's shortcuts (⌘B, ⌘I, ⌘U, the desk's `commands.ts` chords). iPadOS lists an app's shortcuts when the writer holds ⌘ ([PG-KEYS] "press and hold the Command key [...] to show a list of shortcuts"). Whether iPadOS shows a web page's shortcuts in that list is not stated anywhere read (not found). The desk's own shortcut sheet stays the studio's list.
- **iPad with a trackpad:** the pointer "doesn't replace touch" (HIG pointing devices, Pass A's capture `hig-pointing-devices.txt` (not filed):18`), so the targets stay at the coarse size and the page works by touch and by pointer at once. What iPadOS Safari reports for `pointer` and `hover` with a trackpad attached is not found, so it is device check K13. The studio's behaviour therefore keys on each event's own `pointerType` rather than the media query: a hover affordance appears for a mouse or trackpad pointer that is over it, and never sticks after a touch.

### 1.5 How it meets the desk

The same marks, the same commands, the same words (`commands.ts`). The desk's toolbar and the phone's bar are two renderings of one command list, and the desk's order holds inside the Aa panel. A word made bold on the phone is bold on the desk. ProseMirror records the iOS edit menu's own bold as mark steps ([PM] 0.15.0). Device check K2 (Part 10) is whether the studio's schema reads the tag Safari writes.

### 1.6 Arabic and the bar

The keyboard and its language are the system's (Part 8). The bar's order stays left to right until D11. An Arabic interface would mirror the bar's order, putting Aa at the right, as a row read in a fixed order [HIG-RTL]. Whether the Undo and Redo glyphs flip is not stated in the sources read (not found). The B and I glyphs are letters, not directions, and would not flip.

## Part 2. Selecting words and acting on them

The job: select a word, a phrase or a paragraph. Cut, copy, paste. Then do one of the studio's own acts on it: comment, mark, link a material.

On the desk, the system's Edit menu holds the clipboard (`reference/patterns/the-edit-menu.md`). The studio's right-click menu over a selection holds "Add comment" and "Link source passage" (`the-text-context-menu.md`). The other acts stay on the toolbar and in the "@" and "/" menus.

### 2.1 Selecting, as the platforms define it

These gestures belong to the system; a page gets them for free and must not redefine them ([HIG-G] "Avoid conflicting with gestures that access system UI"; [HIG-EM] "Let people reveal an edit menu using the system-defined interactions they already know").

| Act | iPhone and iPad (source) | Android (source) |
|---|---|---|
| a word | "Double-tap with one finger." [IPH-TEXT] | "Double-tap the place in your document you want to edit." [GD-FMT-A] |
| a paragraph | "Triple-tap with one finger." [IPH-TEXT] | not found |
| more or less | "drag the grab points" [IPH-TEXT]; "move the drag points" [PG-SEL] | "Move the blue markers to select more text." [GD-FMT-A] |
| a block from a hold | "Double-tap and hold the first word in the block, then drag" [IPH-TEXT] | M3: "Long pressing a list item selects it" (lists only) [M3-GEST] |
| move the caret | "Touch and hold to magnify the insertion point, then drag it." [IPH-TEXT]; on iPad, "touch and hold the Space bar [...] then drag your finger around the keyboard" [IPAD-TEXT] | Android's `Magnifier`: "The magnifier is triggered immediately when the user grabs an insertion or selection handle", built into `WebView` since Android 9 ([C-EDIT] Q4, from developer.android.com). A Gboard space-bar slide: not found |
| clear the selection | "tap anywhere on the page outside a selection" [PG-SEL] | not found |
| the edit menu | "tap the selection, then tap an editing option" [IPH-TEXT]; "a compact, horizontal list [...] a chevron on the trailing edge to expand it into a context menu" [HIG-EM] | the "floating text-selection toolbar", `ActionMode.TYPE_FLOATING`, "positioned near the selection, carrying Cut/Copy/Paste plus app-registered custom actions" ([C-EDIT] Q1) |
| clipboard gestures | "Cut: Pinch closed with three fingers two times." "Copy: Pinch closed with three fingers." "Paste: Pinch open with three fingers." [IPH-TEXT] | not found |

The caret and the grab points are drawn by the system, in both directions. Pattern record: `patterns/the-caret-and-selection-handles.md`.

### 2.2 What a web page can change in the system edit menu

- **Items.** A native app can add its own commands ([HIG-EM] "List custom commands near relevant system-provided ones"). Pages adds Comment behind "Show More Items" [PG-CMT], and Docs on iOS adds "Add Comment" [GD-CMT-I]. A web page has no way to add an item. The corpus: "`UIMenuController`/`allowsEditingTextAttributes` and Android's `ActionMode.TYPE_FLOATING` are both native-app-only APIs with no web equivalent — a web page cannot add "Bold" into Safari's or Chrome's own selection callout" ([C-EDIT] Q1). No web API for it exists in the browser-compat data (checked 2026-09-25). So the studio's acts cannot live in the edit menu on either platform.
- **Opening the studio's own menu.** On iOS it cannot open by a touch at all, because Safari on iOS does not fire `contextmenu` ([BCD-CTX] `version_added: false`; [WK-213953] still NEW). On Android, Chrome fires it on a long press ([BCD-CTX] Chrome Android 18), so the studio's menu could open there. It would then stand over or beside Android's own selection toolbar. Whether the two draw together is device check K4.
- **What Apple's menu does to the text.** Its bold and italic write into the page's DOM. ProseMirror turns that into "mark steps, rather than replace steps" [PM]. The studio's schema reads bold only from `<strong>` and italic only from `<em>` (`packages/core/src/canvasSchema.ts:222-240`, `markSpec(kind, tag)` with `parseDOM: [{ tag }]`). If Safari writes `<b>` and `<i>`, the words stay but the mark could be lost. Device check K2.

### 2.3 The precedents' paths to act on a selection, counted

Counts start once the words are selected. Typing a comment's text counts as one typed field.

| Act | App (source) | Path | Taps | Screens | Reach |
|---|---|---|---|---|---|
| Comment | Docs, iPhone [GD-CMT-I] | Add Comment (in the edit menu) · type · Done | 2 + typing | 2 | at the words, then the box |
| | Docs, Android [GD-CMT-A] | More · Add Comment · type · Send | 3 + typing | 2 | not stated |
| | Pages, iPhone [PG-CMT] | Show More Items · Comment · type · Done · swipe down on the handle | 3 + typing + a swipe | 2 | at the words |
| | Notion [NOT-EDIT] | "Add a comment" on the toolbar above the keyboard · type · post | 2 + typing | 2 | bar |
| Cut, copy, paste | iPhone [IPH-TEXT] | tap the selection · Cut or Copy; or the three-finger pinch | 1–2 | 1 | at the words |
| A block act | Notion [NOT-EDIT] | the toolbar's ••• ("Copy a link to a block (under •••)") | 2 | 2 | bar |

### 2.4 The studio today

- **The clipboard:** the system's edit menu on both platforms, and the Menu sheet's Edit group (`MobileMenu.tsx`). The desk's own record greys Paste with the clipboard reason ("Most browsers will not let a menu read the clipboard. Use the keyboard shortcut.", `the-edit-menu.md`). On a phone that reason points at a shortcut the phone does not have. The system's own Paste in its edit menu is the phone's path.
- **The studio's menu over a selection:** unreachable on iOS. On Android it is reachable by a long press, which may double up with Android's toolbar (the handler reads `contextmenu` only, `EditorPage.tsx` context-menu handler; line numbers in the audit).
- **Comment:** More actions · Add comment · type · Comment = 3 + typing. The box is the desk's floating card, about 284px wide, standing over the page's end edge (`comments.css:15-24`, the Comments record's Differences row for 5, 10, 38). Whether the keyboard hides it is device check K5.
- **Link source passage:** More actions · Link source passage · pick = 3.
- **A mark** (on-screen text and the rest): More actions · the act = 2, after the selection.

### 2.5 The studio's path

- **Selecting and the clipboard: the system's, untouched.** The studio adds nothing to the edit menu and draws no copy of it ([HIG-EM] "Prefer the system-provided edit menu", "avoid implementing other controls that perform the same functions as edit menu items"). When the `contextmenu` event comes from a touch (the `pointerType` of the press that led to it), the studio does not open its own menu over the page's text. On iOS no such event comes, and on Android the menu would stand over the system's toolbar. A secondary click from a mouse or trackpad still opens it, as on the desk. The rows that menu holds on the desk ("Add comment", "Link source passage") are on the bar above the keyboard.
- **The studio's acts: on the bar** (Part 1). Precedents: Notion's toolbar above the keyboard [NOT-EDIT], Obsidian's row [OBS-MOB], Ulysses' markup buttons [ULY-CMT].
  - The comment is on the bar itself.
  - "Link source passage", the marks and the section acts are behind "+".
  - The edit menu and the bar are both in view while the words are selected: the edit menu at the words ([HIG-EM] "above or below the insertion point or selection"), the bar at the keyboard.
- **Counts after:**
  - Comment: Add comment · type · Comment = 2 + typing, at the bar. The box opens as a sheet above the keyboard (Part 7).
  - Link source passage: + · Link source passage · pick = 3.
  - A mark: + · the act = 2.
- **With the keyboard down** (the writer is reading and selects words):
  - The system shows its edit menu, but the studio's bar is not there, because the bar exists only with the keyboard ([PG-QF] "isn't displayed if [...] The iPhone keyboard is hidden").
  - A double-tap on a word in a page that is not focused may raise the keyboard, and with it the bar, or it may select without it. No source read says which, so this is device check K6.
  - If the keyboard does not rise, the studio's acts must still be reachable. The path is the page's overflow (Pass A), where the Edit and Insert groups of the Menu sheet already hold every act (`MobileMenu.tsx`, reading `commands.ts`).

### 2.6 The tablet

- **Touch:** the same system gestures, and iPadOS's compact edit menu ([HIG-EM] "When people use touch interactions to reveal the menu, it uses the compact, horizontal appearance").
- **With a trackpad or mouse:** "the edit menu opens directly in a context menu" [HIG-EM]. A secondary click on iPadOS does fire `contextmenu` in Safari? Not found. The browser-compat data lists no iPadOS row apart from Safari on iOS. So on an iPad with a pointer, the studio's desk menu over a selection is expected to open, but unverified (device check K4).
- **The studio's acts:** on the desk toolbar above the page.

### 2.7 How it meets the desk

The acts are the same commands (`commands.ts`), with the same words. A comment made on the phone is the same comment on the desk, in the same thread.

## Part 3. Undo and redo

The job: take back the last change, or several, and put one back. On the desk: Edit ▸ Undo ⌘Z and Redo ⇧⌘Z (`commands.ts:1270`, `:1281`), and the Undo on a passing notice (`notices-that-pass.md`).

### 3.1 The precedents' paths, counted

| App (source) | Undo | Redo | Reach |
|---|---|---|---|
| iPhone, system [IPH-TEXT] [HIG-UR] | "Swipe left with three fingers, then tap the Undo button or Undo at the top": 1 gesture + 1 tap; or shake | "Swipe right with three fingers", then Redo: 1 + 1 | anywhere; the confirm at the top |
| Pages, iPhone [PG-UR] | "Tap [the Undo button]. Tap multiple times": 1 | "Touch and hold [the Undo button], then tap Redo.": 2 | top |
| Notion [NOT-EDIT] | "the ••• menu at the top right [...] Undo/Redo": 2 | 2 | top |
| iPad with a keyboard [PG-KEYS] | "Undo Command-Z": 1 | "Redo Shift-Command-Z": 1 | keys |
| Docs, Word, Obsidian, Scrivener, iA, Ulysses, Drafts | not found in the pages read | not found | — |

Apple's rules: "Provide undo and redo buttons only when necessary"; "If it's important to provide dedicated undo and redo buttons in your app, use the standard system-provided symbols and put the buttons in a toolbar"; "Avoid redefining standard gestures for undo and redo" [HIG-UR].

### 3.2 The studio today

- **Menu, then scroll the 118-row sheet to Edit, then Undo:** 2 taps and a scroll, from the top (`reference/first-hand-phone-walk-2026-09-25.md`, the Menu sheet).
- **The three-finger swipe and shake:** these reach the studio if the browser sends them as `beforeinput` with `historyUndo` or `historyRedo`. The studio claims both events and sends them to its own stack (`canvas/useProseCanvas.ts:221-236`, `routeNativeHistoryInput`; `ProseCanvas.tsx:861-862`). prosemirror-history does the same for pages without a stack of their own ([PH] `history.ts:413`). Whether iOS Safari sends `historyUndo` for its swipe and shake is device check K7.
- **The passing notice's Undo,** where an act posts one (`notices-that-pass.md`).

### 3.3 The studio's path

- **With the keyboard up:** Undo and Redo on the bar above the keyboard, 1 tap each. The studio is a long-form writing tool where the writer changes structure (splits, joins, marks), so dedicated buttons are "important" in Apple's sense [HIG-UR]. The bar is a toolbar. The glyphs are the system's standard undo and redo arrows. Their names are "Undo" and "Redo". Apple's titles add what is undone ("Undo " and "Redo " as prefixes [HIG-UR]); the studio's command labels are "Undo" and "Redo" (`commands.ts`), and the button keeps them.
- **With the keyboard down:** Undo and Redo in the page's overflow (Pass A's record), Notion's place, 2 taps. There is also the notice's Undo after a structural act (a section removed, a split, a join). Pages keeps Undo in its top toolbar at all times [PG-UR]. Pass A's top bar holds "one action, two if necessary" ([M3] app bars, in the pass's progress log (not filed) finding 4), so the page does not ask it for an Undo slot.
- **The gestures:** kept. The studio never takes the three-finger swipe or the shake for anything else [HIG-UR].
- **With a hardware keyboard:** ⌘Z and ⇧⌘Z, as on the desk ([PG-KEYS]; [HIG-K] "don't repurpose standard keyboard shortcuts").

Counts after: Undo 1 (keyboard up) or 2 (keyboard down), from the thumb, where today it is 2 plus a scroll from the top. Redo is the same.

### 3.4 The tablet

The desk's Edit menu is Pass A's (the menu bar on an iPad: Pass A's capture `ipad-menu-bar.txt` (not filed)). The keys and the gestures work as on the phone. The desk toolbar has no Undo button today, and the tablet adds none. HIG-UR's "only when necessary" holds where a keyboard or the Edit menu is at hand.

### 3.5 How it meets the desk

One stack. Every path above lands in the studio's own undo (ADR 0011 and the history rules the desk already keeps). On the phone, Undo takes back exactly what it takes back on the desk.

## Part 4. Moving through a long document

The job: scroll a long script; see where you are; jump to a section; come back to where you were writing. The desk has the Navigator's tree, the section's own place in the tree, and the status bar's facts (`research/tracking-position-in-long-documents.md`).

### 4.1 The precedents' paths, counted

| Job | App (source) | Path | Taps | Screens | Reach |
|---|---|---|---|---|---|
| Scroll | iPhone [Pass A's capture `pages-iphone-gestures.txt` (not filed)]; HIG [HIG-SV] | swipe or flick; the indicator "shows whether the currently visible content is near the beginning, middle, or end of the view" | — | 1 | anywhere |
| Back to the start | Pages, iPhone [PG-NAV] | "Tap the status bar (the border displaying the time, above the Pages toolbar)" | 1 | 1 | top |
| See where you are | Pages, iPhone [PG-NAV] [Pass A's capture `pages-iphone-sections.txt` (not filed)] | the page number button "at the bottom center of the screen" | 0 | 1 | bottom |
| Jump by heading | Pages, iPhone [PG-TOC] [PG-NAV] | the page number button · Table of Contents · an entry ("Tap an entry to jump to that page and close the table of contents") | 3 | 2 | bottom |
| | Docs, Android and iPhone [GD-OUT-A] [GD-OUT-I] | More · Document outline ("The outline will open on the bottom") · the heading | 3 | 2 | top, then bottom |
| | Bear [BEAR-TOC] | ⓘ ("in the upper right of a note") · the heading; or "Drag to the left" | 2 | 2 | top |
| | Notes [NOTES-FMT] | Collapse and expand sections under their headings | 1 per section | 1 | at the heading |
| Jump by thumbnail | Pages, iPhone [PG-NAV] | the page number button · a thumbnail | 2 | 2 | bottom |
| Drag the indicator | any | not found (HIG-SV has no sentence on it; no app page read describes it) | — | — | — |

Apple also says: scroll "back to the insertion point as soon as they begin to enter text" when the writer has scrolled away, and scroll "only as much as necessary to help people retain context" (Pass A's capture `hig-scroll-views.txt` (not filed):12-17`).

### 4.2 The studio today

- **Scrolling:** the page scrolls inside `.ed-ms-scroll` (`editor.css:1090-1095`), not the document. Whether a tap on the iOS status bar reaches an inner scroller is device check K8. The HIG's scroll-to-top is Pages' way back to the start.
- **Where am I:** nothing while writing. The desk's status bar is hidden on compact (`editor.css`, the compact block, `.ed-statusbar {display:none}`). There is no section cue.
- **Jump to a section:**
  - Navigator (the tab bar) · scroll the 406px dock · the row = 2 taps and a scroll. The page changes to the tree and back (`reference/first-hand-phone-walk-2026-09-25.md`, Navigator; the rows are 32px). A row sends the phone back to the page (`EditorPage.tsx`, the compact row activation, audit).
  - The tree scrolls inside a half-height box (`editor.css:774-778`, `max-block-size: 50vh`). HIG: "Avoid putting a scroll view inside another scroll view with the same orientation."
- **Back to where I was writing:** the caret stays where it was, but no control returns to it. HIG-SV's rule (scroll back to the caret on the first keystroke) holds through ProseMirror's own scroll on input ([PM] `domcoords.ts:32-73`).

### 4.3 The studio's path

Pattern record: `patterns/jumping-through-a-long-document.md`.

- **Scrolling:** the system's, with its indicator. No custom scroller.
- **Where am I: the position control.**
  - It is a small control at the foot of the page, centred, in Pages' place for its page number button [PG-NAV]. It shows the title of the section that holds the top of the view, since the studio's page has sections, not pages (ADR 0014). It is named "Outline" for a screen reader, followed by the section's title and its place ("3 of 9").
  - It shows only with the keyboard down. With the keyboard up, the bar holds the bottom edge, and the caret itself says where the writer is.
  - This fills the gap ADR 0110 left open (its Consequences: "no real precedent exists for a mobile "where am I in the structure" cue DURING editing"; [C-EDIT] Q4). Pages' page number button is that precedent, from Apple's own guide.
  - Where it stands against the tab bar, when the tab bar is up, is for Pass A to settle with this pass. The tab bar and a floating control at the same edge must not overlap.
- **Jump: the outline sheet.** A tap on the position control opens the outline as a sheet from the bottom (Docs: "The outline will open on the bottom" [GD-OUT-A]).
  - One row per section, in order, each with its title, its role's word and its words or runtime (the desk tree's facts).
  - The current section is marked.
  - A tap on a row closes the sheet and scrolls the page to that heading, with the caret at the heading's start (Pages: "Tap an entry to jump to that page and close the table of contents" [PG-NAV]).
  - The sheet also holds the reorder (Part 6).
  - Counts: 2 taps, 2 screens, from the bottom edge. Today it is 2 taps and a scroll, with no cue while writing.
- **The document's other units** (other documents in the project) are in the Navigator. Moving between documents is Pass A's navigation stack; the outline sheet holds only this document's sections.
- **Back to the start:** the outline's first row. The status-bar tap too, if K8 shows it reaches the page.
- **Back to the caret:** the first keystroke brings the caret into view ([HIG-SV]; ProseMirror already does this).

### 4.4 The tablet

At regular width the Navigator is a sidebar beside the page (Pass A's tablet layouts), as on the desk, and the tree is the outline. With `pointer: coarse` its rows take the 44px target, where today they are 32px. The position control and the outline sheet are the phone's alone.

### 4.5 How it meets the desk

The outline sheet lists what the desk's tree lists for this document, in the same order and with the same words. A move made in it is the desk's move (ADR 0023 §4, ADR 0242 §5).

## Part 5. Find, and find and replace

The job: find a word in the document, step through the matches, replace one or all. On the desk: Edit ▸ Find and replace ⌘F opens `FindReplaceBar.tsx` above the page. Its words: "Find in document", "N of M" or "No results", "Match case", "Previous match", "Next match", "Show replace" and "Hide replace", "Replace with", "Replace", "Replace all", "Close find and replace". Folding for Arabic is always on (`find-in-arabic-text.md`).

### 5.1 The precedents' paths, counted

Counts run from the page to the first match highlighted; typing the word is one typed field.

| App (source) | Open | Step | Replace | Close | Taps to the first match | Reach |
|---|---|---|---|---|---|---|
| Pages, iPhone [PG-FIND] | "Tap [the More button], then tap Find." | the up and down arrows; "Matches are highlighted as you enter text"; "Search" hides the keyboard | Search Options · "Find & Replace" · "Replace", or hold "Replace" for "Replace All" | not stated | 2 + typing | top |
| Notes, iPhone [NOTES-FIND] | "Tap [the Note Actions button], then tap Find in Note." | not stated | not stated | not stated | 2 + typing | top |
| Docs, Android [GD-FIND-A] | "Tap More" · "Find and replace" | "the arrows in the top right" | "Tap More," "Replace" or "Replace all" | "Tap Done" | 2 + typing + Search | top |
| Docs, iPhone [GD-FIND-I] | "Tap More" · "Find and replace" | "the arrows at the top of the screen" | "Tap Replace with" · "Replace" or "All" | "Tap Close" | 2 + typing + Search | top |
| UIKit's system panel [UIK-FIND] | Command+F, or the app's own control | "buttons for navigating between results"; Command+G and Command+Shift+G | "a field for the text replacing matches" | not stated | — | "as a part of the onscreen keyboard when visible, or inline" |

Apple's search rule for the keyboard: "if your app initiates a search, you can use a search Return key type" [HIG-KB]. Notes puts search "in the bottom toolbar alongside other important actions" [HIG-SR].

### 5.2 The studio today

- **Menu · scroll to Edit · Find and replace:** 2 taps and a scroll, then typing. The bar opens above the page at the top, under the three bars.
- **Its buttons are 24px** (`editor.css:1218-1224`, `.ed-find-btn`), with no coarse rule.
- **The field is `type="text"`** with no `enterkeyhint` or `inputmode`, so the keyboard shows a plain Return. Enter goes to the next match (`FindReplaceBar.tsx`); the key is not labelled for it.
- **Matches are highlighted on the page, and the page scrolls to each.** With the keyboard up, the page between the find bar and the keyboard is what is left of the screen.

### 5.3 The studio's path

Pattern record: `patterns/find-on-a-phone.md`.

- **Open:** from the page's overflow (Pass A's record), "Find and replace" = 2 taps. Pages, Notes and Docs all open find from their overflow ("More", "Note Actions"). The desk's word stays.
- **The find row docks at the bottom, above the keyboard, in the bar's place.** The system panel "presents as a part of the onscreen keyboard when visible" [UIK-FIND], and Notes puts search in the bottom toolbar [HIG-SR]. The field and the arrows sit at the thumb, and the matches show on the page above.
- **What the row holds,** left to right:
  - the field, "Find in document", with `enterkeyhint="search"` and `inputmode="search"` [HIG-KB], so the Return key says Search and goes to the next match;
  - the count, "N of M" or "No results";
  - "Previous match" ∧ and "Next match" ∨, as Pages' up and down arrows [PG-FIND];
  - an options control, "Find options", holding "Match case" and "Show replace", as Pages' Search Options holds "Whole Words or Match Case" and "Find & Replace" [PG-FIND];
  - the close, "Close find and replace" (the desk's name; shown as "Close", the desk's tooltip word), which also puts the bar back. Docs on iPhone says "Tap Close" [GD-FIND-I], and Docs on Android says "Tap Done" [GD-FIND-A]. The record keeps the desk's word, which Docs iPhone shares.
- **Replace:** a second row above the first, "Replace with", "Replace", "Replace all". Pages' own is "Touch and hold Replace, then tap Replace All". That is a hidden gesture, so the studio keeps the desk's two visible buttons, as Docs iPhone shows "Replace" and "All" side by side [GD-FIND-I].
- **With the keyboard down** (the writer taps Search, or scrolls): the row stays at the bottom with the count and the arrows, so the writer steps through matches while reading. Pages: "Search" hides the keyboard and the arrows stay [PG-FIND].
- **Arabic:** the folds are always on, as on the desk. "Match case" does nothing for Arabic and says so where the desk says it (`find-in-arabic-text.md`).

Counts after: 2 taps + typing to the first match, with the match stepping at the thumb, where today it is 2 taps, a scroll and typing, with 24px arrows at the top. Precedents: Pages 2, Notes 2, Docs 2 plus Search.

### 5.4 The tablet

The desk's find bar above the page, with ⌘F, ⌘G and ⇧⌘G ([UIK-FIND] "Command+F for find, Command+G for find next, and Command+Shift+G for find previous"). The studio binds no ⌘G today (no `Mod+G` in `commands.ts`, `FindReplaceBar.tsx` or `EditorPage.tsx`, checked 2026-09-25). Enter and Shift+Enter step instead. So ⌘G is a gap on the desk too; the main session decides it (open points). With `pointer: coarse` its buttons take the 44px target. With the on-screen keyboard up on a tablet, the bar stays at the top, where the desk has it. The top of an iPad screen is where Docs and Pages keep find on an iPad as on the phone, and nothing read says otherwise (not found).

### 5.5 How it meets the desk

The same engine and the same folds (`find-in-arabic-text.md`). A replace on the phone is a replace on the desk, and undoable the same way.

## Part 6. Sections on a phone

The job: add a section, name it, split one where the caret is, join one with the next, move one, give it a role, cut it and bring it back. The desk is being rebuilt under ADR 0242 (the draft at `scratchpad/adr-drafts/0242-sections-work-like-the-manuscript-tools.md`). The phone path has to fit it:
- a heading takes its title's direction, and the 160px padding goes (§1);
- a placeholder in an empty heading (§2);
- no rule mark (§3);
- Scrivener's split and join, with the caret where the parts meet (§4);
- the move in the tree, with the pulse and ⌃⌘↑ and ⌃⌘↓ (§5);
- the tree row in its label's direction (§6).

The draft's stated limit: "Not built: dragging a section on the page itself (the manuscript tools move the unit in the outline, not on the page)".

The command words are `commands.ts`'s own:
- `Add section after "[title]"` or "Add section at end";
- `Split "[title]" here` (⌥⌘K) and "Insert a section here";
- `Join with "[next]"` (⌥⇧⌘K);
- `Add take to "[title]"` and `Add Held Beat to "[title]"`;
- `Remove "[title]"`.

Their reasons when greyed: "Put the cursor where the new section should start.", "Put the cursor in a section first.", "This is the last section — there is nothing after it to join.".

### 6.1 The precedents' paths, counted

| Job | App (source) | Path | Taps | Screens |
|---|---|---|---|---|
| Split at the caret | Ulysses, iPhone [ULY-SG] | "touch and hold the position where you'd like to split the sheet, tap the arrow and then Split Here" | a hold + 2 | 1 |
| | Pages, iPhone ("Add and format sections", https://support.apple.com/guide/pages-iphone/add-and-format-sections-tan7984a4b96/ios, Pass A's copy Pass A's capture `pages-iphone-sections.txt` (not filed)) | "Tap to place the insertion point [...] Tap again, tap [the Insert button], then tap Section Break." | 4 | 2 |
| Join | Ulysses, iPhone [ULY-SG] | "open the sheet list menu via the circled ellipsis top right, choose Select Sheets, and mark the sheets you'd like to glue or merge", then glue | 4 + | 2 |
| Reorder | Ulysses, iPhone [ULY-SG] | "tap and hold the group, subgroup, or sheet, and then move it to the desired position" (in the sheet list) | a hold and a drag | 2 (the list) |
| | UIKit table [UIK-REORDER] [HIG-LT] | the "gray, multiple horizontal bar control on the right side of the cell"; "people must enter an edit mode" first | edit + a drag | 1 |
| | Material 3 [M3-GEST] | "A long press and drag allows people to reorder content." | a hold and a drag | 1 |
| | WriterDuet [WDU] | "Cards cannot be edited or rearranged in the mobile app or on mobile/tablet device web browsers." | — (a job the precedent drops) | — |
| Remove | Ulysses, iOS [ULY-SG] | "touch and hold the sheet or group, then select Move to Trash" | a hold + 1 | 1 |
| A heading's controls | Word on touch (the sections pass's record) | "tap to place your cursor in the heading to see the triangle" | 1 | 1 |
| | Notion [NOT-MOB] | "There are no hover states on mobile. Instead, you'll see ••• and + icons." | 1 | 1 |
| Fold a section | Notes [NOTES-FMT] | "Collapse a section: Tap [the Collapse button]." | 1 | 1 |

On the tablet, Ulysses' steps are the same ("On iPhone and iPad") [ULY-SG]. A hardware keyboard adds the desk's chords.

### 6.2 The studio today (from the code and `reference/first-hand-phone-walk-2026-09-25.md`)

- **The heading:**
  - 103px for the title on a 375px screen, so "Payoff beat" wraps.
  - The tool row ("Short", "[n] sources", "[n] takes", "+", "×") is drawn on touch, over the heading's end. It shows on `:hover` or when the caret is in the section (`canvas/marks.css:303-304`). On a touch screen `:hover` sticks after a tap.
  - The tool row's buttons are 24px (`.ed-section-tool`).
- **Add:** place the caret · "+" (24px) = 2. Or Menu · scroll · Insert ▸ Add section after = 2 + a scroll.
- **Name:** tap the heading and type.
- **Split or insert:** Menu · scroll · Insert ▸ `Split "[title]" here` = 2 + a scroll, from the top.
- **Join:** the same, 2 + a scroll.
- **Move:**
  - The Navigator tab, then drag the row in the tree. The tree's drag is HTML5 drag and drop (`ProjectTree.tsx:302-319`); whether it starts from a touch in Safari and Chrome is device check K9.
  - The move pair is a hover overlay drawn over the title (ADR 0242 Context), with no hover on a phone.
  - ⌃⌘↑ and ⌃⌘↓ exist only with a hardware keyboard and are not yet built (ADR 0242 §5, planned).
  - Likely a dead end on a phone.
- **Role:** the role's word before the title opens the Inspector's Role select. On the phone the Inspector is a full-screen area, so the path is 2 to 3 taps and a change of screen.
- **Remove:** place the caret · "×" (24px, beside "+") = 2. One mis-tap between "+" and "×" removes a section; Undo follows in the notice.
- **Restore:** Navigator · Cuts · Restore = 3 (Pass C owns the Cuts tray on the phone: `mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md`).

### 6.3 The studio's path

Pattern records: `patterns/a-section-heading-on-a-phone.md` and `patterns/reordering-in-a-list-by-touch.md`.

- **The heading on a phone** follows ADR 0242 for direction, placeholder and no rule mark. At compact width:
  - The tool row becomes one "•••" button, "More actions for "[title]"", as the last item of the heading's line, in flow, in the heading's direction (ADR 0242 §1).
  - It shows when the caret is in the section (Word's touch rule; the desk's `.is-caret` rule). The `:hover` reveal is gated behind `@media (hover: hover)`, so a tap does not leave it stuck.
  - Notion's own mobile rule is "no hover states [...] you'll see ••• and + icons" [NOT-MOB]. The studio keeps the "+" of its tool row inside the sheet: two 44px buttons would take 88px from a title on a 343px line.
  - Its target is 44px.
  - The chips ("Short", "[n] sources", "[n] takes") move into the sheet as rows, because on a 343px line they would take the title's room.
- **The section sheet** ("•••") is one list, the same rows as the tree row's menu on the desk (`a-section-in-the-project-tree.md`), in the same order:
  1. `Add section after "[title]"`
  2. `Join with "[next]"`
  3. `Add take to "[title]"`
  4. `Add Held Beat to "[title]"`
  5. `Mark "[title]" as a Short`, or `Remove Short mark from "[title]"`
  6. `Make this a Short document: “[title]”`
  7. `Mark "[title]" as a setup` and `Mark as the payoff for "[setup]"`
  8. `Move "[title]" up` and `Move "[title]" down` (the tree row's own buttons on the desk)
  9. Role, which opens the role list in the same sheet (the Inspector's Role select)
  10. "[n] sources" and "[n] takes", each opening its home
  11. last, and apart, `Remove "[title]"`

  Pass A's long-press menu on a tree row holds the same list, so the page's "•••" and the tree's press are two doors to one menu, as the desk's heading row and tree row are.
- **Split and insert:** from the bar's "+": `Split "[title]" here` = 2 taps once the caret is placed, at the thumb. This is Ulysses' "Split Here" at the caret [ULY-SG]. After the split the caret stands where the parts meet, and the page scrolls only if that is off screen (ADR 0242 §4). The bar stays up, so the writer keeps typing.
- **Join:** "•••" · `Join with "[next]"` = 2 (Ulysses needs 4 or more).
- **Move:** in the outline sheet (Part 4), the one list that shows every section, since the ADR 0242 draft moves sections "in the outline, not on the page". Three ways, one result:
  1. a long press on the row, then drag (M3 [M3-GEST]; Ulysses [ULY-SG]);
  2. the drag handle at the row's trailing end, dragged at once (UIKit's reorder control [UIK-REORDER]);
  3. the row's own `Move "[title]" up` and `Move "[title]" down` in its "•••", for a writer who cannot drag (APG, as ADR 0242 §5 gives the desk a keyboard path).
  - HIG-LT asks for an edit mode before rows are selected. The outline has no selection, only a move, so the handle is always there. Differences row in the record.
  - During the drag, a line shows where the row will land (ADR 0242 §5; HIG-DD "display an insertion point [...] only when the destination can accept").
  - After the drop, a polite live region says where it went, and the section pulses on the page once it is in view (ADR 0242 §5, ADR 0054).
  - The move can be undone (HIG-DD "Prefer letting people undo a drag-and-drop operation").
  - The drag is built from pointer events with a hold threshold and `touch-action: none` on the handle alone ([C-TOUCH] on `touch-action`), not HTML5 drag, so it does not depend on K9.
- **Role:** the role's word before the title (ADR 0242 §3) opens the role list as a sheet = 2 taps, where today it is a screen change.
- **Remove:** "•••" · `Remove "[title]"` = 2. The notice's Undo follows, and the section goes to Cuts, which asks nothing (`notices-that-pass.md`; Ulysses "Move to Trash"). One tap more than today's "×", but a 24px "×" beside "+" on a phone is a mis-tap waiting to happen.
- **Restore:** the Cuts tray on the phone is Pass C's record. After a restore the section pulses in its place (ADR 0242 §5).
- **Fold one section:** not built, on the desk or the phone (ADR 0242 Stated limits). Notes has it [NOTES-FMT]; the studio folds the page in the Skim lens. Reported, not dropped silently.

**Counts after, against today:**

| Job | Today | After | Reach after |
|---|---|---|---|
| Add | 2 (24px) | "•••" · Add = 2 | the heading |
| Split or insert | 2 + a scroll | 2 | bar |
| Join | 2 + a scroll | 2 | the heading |
| Move | Navigator + an HTML5 drag, or no path | position control · drag, or · "•••" · Move up = 2–3 | bottom |
| Role | 2–3 + a screen change | 2 | the heading |
| Remove | 2 (24px) | 3 | the heading |
| Restore | 3 | Pass C | — |

### 6.4 The tablet

The heading's tool row is the desk's (ADR 0242, in flow). With `pointer: coarse` it shows on the caret, not on hover, and its buttons take 44px. The Navigator's tree is beside the page at regular width (Pass A). Its rows take the long-press drag and the handle, as the outline sheet does, and the move pair is always visible at `pointer: coarse` rather than on hover. With a hardware keyboard: ⌃⌘↑, ⌃⌘↓, ⌥⌘K, ⌥⇧⌘K.

### 6.5 How it meets the desk

The same commands, words, results and pulse. A split on the phone keeps what ADR 0242 §4 says it keeps. A section moved in the phone's outline is where the desk's tree shows it.

## Part 7. Comments on a phone

The job: see that a passage has a comment, read it, add one, reply, resolve, and see who wrote each (ADR 0019). The desk's record is `reference/patterns/comments-in-a-document.md`:
- "Add comment" on the toolbar;
- the box with "Comment" and "Cancel";
- highlighted words;
- the card with "Resolve", "More", "Edit", "Delete", "Link to comment", "Reply";
- the Comments tab of the right dock;
- View ▸ Comments: "Expand comments", "Minimize comments", "Hide comments";
- greyed words with the role's reason (`roleLimits.ts`);
- signed out, the time alone.

The desk's comment surfaces are being reworked by another unit now (the git state shows `CommentReplies.tsx` removed). The phone copies the record, whichever build lands.

### 7.1 The precedents' paths, counted

| Job | App (source) | Path | Taps | Screens |
|---|---|---|---|---|
| See a comment exists | Docs, iPhone [GD-CMT-I] | "yellow highlighted text" | 0 | 1 |
| | Pages, iPhone [PG-CMT] | "A small square appears in the left margin [...] (which is also highlighted)" | 0 | 1 |
| | Word, iPhone and iPad [WD-CMT] | "Highlighted text indicates that somebody has added a comment." | 0 | 1 |
| Read one | Docs, iPhone [GD-CMT-I] | tap the text · "View comment" | 2 | 2 |
| | Word [WD-CMT] | "Tap highlighted text to open the comment pane." | 1 | 2 |
| | Notion [NOT-CMT] | "tap the comment if you're on mobile" | 1 | 2 |
| Read all | Docs, Android [GD-CMT-A] | "Tap Comment" at the top · "View all comments" | 1–2 | 2 |
| Next and previous | Docs [GD-CMT-A] [GD-CMT-I] | "swipe left or right" | a swipe | 1 |
| | Pages [PG-CMT] | "Tap the arrows at the bottom of a comment" | 1 | 1 |
| Add | Docs iPhone 2, Docs Android 3, Pages 3 and a swipe, Notion 2 (Part 2.3) | | | 2 |
| Reply | Docs, Android [GD-CMT-A] | "At the bottom, tap Add a reply" · type · send | 2 + typing | 1 |
| | Pages [PG-CMT] | "Tap Reply at the bottom of the comment, type your reply, then tap Done." | 2 + typing | 1 |
| Resolve | Docs, Android [GD-CMT-A] | "Above the comment, tap Resolve" | 1 | 1 |
| | Docs, iPhone [GD-CMT-I] | "At the bottom of a comment, tap Resolve." | 1 | 1 |
| Edit or delete | Docs, Android [GD-CMT-A] | "Tap More" · "Edit" or "Delete" | 2 | 1 |
| Who wrote it | Pages [PG-CMT] | "each person's comments appear in a unique color and include their author name" | 0 | 1 |

Docs on a phone opens its comment as a full-screen discussion, swiped between threads ([C-SHELL] Q5). Pages closes its comment by a swipe "down on the handle at the top of the comment", which is a sheet [PG-CMT].

### 7.2 The studio today

- **The words are highlighted.** A 48px icon lane runs at the page's end edge, because the margin minimizes itself below 960px (`comments/CommentMargin.tsx`, `EXPANDED_MIN_WIDTH = 960`; `comments.css:15-24`). The lane takes 48px of a 375px screen.
- **Read:** tap an icon in the lane. The card, about 284px wide, stands over the page's end edge (the record's Differences row for 5, 10, 38). Or: Inspector (the tab bar) · Comments tab · the row, which changes the screen.
- **Add:** 3 taps + typing (Part 2.4), with the box floating over the page and possibly under the keyboard (K5).
- **Reply and Resolve:** on the card, at desk sizes, with no coarse rule.
- **All comments:** Inspector · Comments = 2 taps, a full-screen area with the desk's header (`reference/first-hand-phone-walk-2026-09-25.md`, Inspector).

### 7.3 The studio's path

Pattern record: `patterns/a-comment-on-a-phone.md`.

- **On the page:**
  - The commented words are highlighted, and nothing else is drawn. The icon lane goes, and the page takes its 48px back (Docs' "yellow highlighted text"; Word's highlight).
  - Pages also puts a square in the margin. Whether the studio keeps a margin mark is an open point, since the width it costs is what the phone lacks.
- **Read, with the keyboard down:** a tap on the highlighted words opens the thread in a sheet at medium height (Pages' comment with its handle; Pass A's sheet record), with the words still in view above it. That is 1 tap (Word, Notion).
- **Read, with the keyboard up:** a tap in the highlighted words places the caret, as any tap does. The bar's "Add comment" then reads "View comment" and opens the thread: 2 taps, Docs iPhone's path and word [GD-CMT-I]. Otherwise the thread would open every time the writer places the caret inside commented words while writing.
- **The thread sheet,** in the desk card's order:
  - the name and picture (signed in or shared) or the time alone (signed out; the desk's Differences row for 6 and 11);
  - the time;
  - the text;
  - "Resolve" at the top corner (Docs Android "Above the comment", and the desk's place);
  - "More" (•••), holding "Edit", "Delete", "Link to comment";
  - the replies;
  - the "Reply" field at the bottom, and its "Reply" button (Docs; Pages).
  - The role's greyed words and reasons are the desk's (`roleLimits.ts`).
  - At the foot, "Move to previous comment" and "Move to next comment" (Pages' arrows at the bottom), and a sideways swipe across the sheet between threads (Docs). The swipe starts away from the screen's edges, which belong to the system ([HIG-G]; [C-TOUCH] reserved edges).
  - While the sheet is up, the page scrolls so the thread's words stand above it (HIG-SV: scroll "only as much as necessary").
- **Add:** select · "Add comment" (bar) · type · "Comment" = 2 + typing. The box docks above the keyboard, holding the writer's name (signed in), the field and "Comment" and "Cancel". Docs Android's box posts with "Send" and Pages' with "Done". The studio's word is the desk's "Comment" (ADR 0039), which also names what it posts.
- **Reply:** in the sheet, the "Reply" field · type · "Reply" = 2 + typing, with the field docked above the keyboard as the Add box is.
- **Resolve:** 1 tap in the sheet.
- **All comments:** the page's overflow · "Comments" opens the list in a full-height sheet. One row per thread, newest first, as the desk's Comments tab lists them. In a shared project it has the two tabs, "All comments" and "For you" (the desk's Differences row for 31 and 32). A row closes the list and opens that thread on its words. Count: 2 (Docs: 1–2). On the desk the list is a tab of the right dock (the Comments record's Differences row for 28 and 29). On the phone it is reached from the page, where Docs puts its button. How Pass A presents the Inspector's other tabs is Pass A's.
- **View ▸ Comments on the phone:** "Hide comments" removes the highlight. "Minimize comments" is the phone's normal state, highlight only, so it shows checked. "Expand comments" is greyed with one line of reason, because a phone has no margin beside the page for cards. The reason's words wait on the record; the desk's own rule is to grey with a reason, never hide (ADR 0008).

**Counts after:** read 1 (keyboard down) or 2 (up); add 2 + typing; reply 2 + typing; resolve 1 once open; all comments 2.

### 7.4 The tablet

At 960px and wider, the desk's margin with cards beside the page ("Expand comments"), as on the desk. Below 960px the margin minimizes to its icon lane, as today, with the icons at 44px under `pointer: coarse`. The card opened from an icon stands over the page's end edge, as the desk record says. With the on-screen keyboard up, the box and the Reply field keep the desk's place. Whether the keyboard hides them on an iPad in portrait is device check K5.

### 7.5 How it meets the desk

The same threads, names, words and role rules. A reply written on the phone shows under its card on the desk. The desk's rule of "one Reply field on screen for a comment" holds: on the phone that one field is the sheet's.

## Part 8. Writing in Arabic and in both languages

The job: write Arabic, English, or both in one project, switching the keyboard in the middle of a paragraph. Each paragraph keeps its own direction (ADR 0175). The desk's records:
- `a-documents-language-and-direction.md`: Docs' form, the direction pair always shown;
- `journeys/writing-a-project-in-arabic.md` and `journeys/a-project-in-both-languages.md`;
- the draft ADR 0243: the project's language set in File ▸ Language; the chrome English; `:lang(ar)` resets; Western digits in the chrome.

### 8.1 What the platforms and apps do

| Job | Source | What it says |
|---|---|---|
| Switch the keyboard | iPhone [IPH-KB] | "Touch and hold [the Emoji button] or [the Switch Keyboard key]." A tap on the globe cycles the keyboards ([C-EDIT] Q3, community sourcing on the exact mechanic) |
| | Gboard [GB-LANG] | "Touch and hold the space bar to switch languages", or turn on "Show language switch key" |
| Diacritics | the corpus [C-AR] | "SwiftKey puts the diacritic marks behind the ظ key, Gboard puts them behind the period key." |
| The caret at a boundary | the corpus [C-EDIT] Q3 | a caret's direction at a mixed-direction boundary follows "the CURRENT KEYBOARD LANGUAGE", and on a phone that is the globe key |
| A paragraph's direction | HIG [HIG-RTL] | "Align a paragraph based on its language, not on the current context." |
| | Pages, iPhone [PG-BIDI] | Format · Text · the button "to the right of the alignment buttons"; "The insertion point moves to the other side [...] and the text direction changes"; "The next paragraph continues in the same direction"; it needs "at least one right-to-left language in your device's preferred language list" |
| | Docs, Android [GD-RTL-A] | Edit · Format · Paragraph · "Paragraph direction"; "Right-to-left controls will also automatically turn on for users that have a right-to-left language as their phone language setting" |
| Detection in a field | MDN via the corpus [C-EDIT] Q3 | `dir="auto"` "uses a basic algorithm as it parses the characters inside the element until it finds a character with a strong directionality" |
| The grab points in RTL text | any | not found. No platform page read describes how the selection handles behave in right-to-left or mixed text. They are the system's, and the page does not draw them |
| Mirroring in an RTL interface | HIG [HIG-RTL]; the corpus [C-EDIT] Q3 | back points right; "next or previous buttons [...] need to flip"; "Preserve the direction of a control that refers to an actual direction". The corpus records a known gap in shipped mirroring (SwiftUI's swipe-back, Apple forum thread 704049), so a real RTL run is needed (AC-7.3) |

### 8.2 The studio today

- **Detection works.** Each paragraph carries `dir` from its own text unless the writer has set one (`packages/core/src/canvasSchema.ts:148-159`, `'' → dir="auto"`). The title and the heading's text span carry `dir="auto"` (`:80`, `:123`).
- **The heading's `<h2>` has no `dir`** (ADR 0242 Context), so on the phone, as on the desk, an Arabic title stands in from its edge behind the 160px padding. On a 375px screen that leaves it 103px (`reference/first-hand-phone-walk-2026-09-25.md`; `reference/first-hand-arabic-walk-2026-09-25.md` S1 to S3).
- **The direction pair** is on the desk toolbar at the top of the phone screen: 1 tap, from the top.
- **The keyboard** is the system's. The studio sets `autocapitalize="sentences"` and `enterkeyhint="enter"` on the page (`useProseCanvas.ts:676-692`) and leaves spell-check and autocorrect to the platform.
- **Marks while composing** (Arabic keyboards compose, and so does Gboard's prediction): ProseMirror 1.41.0 fixed "a Safari issue that broke composition right after changing the set of active marks" [PM]. The real-device test on Android stays owed (AC-4.6, AC-9.3).

### 8.3 The studio's path

- **Switching keyboards:** the system's, untouched. The studio never draws a language switch on the bar. A switch there would only change the paragraph's direction, not the keyboard, and writers would confuse the two.
- **Direction:** detected by default (`dir="auto"`, AC-7.2), and set by hand from the Aa panel's pair: 2 taps. Pages puts it under Format · Text, 3 taps; Docs under Format · Paragraph, 4.
  - Open point for the owner: the studio is bilingual by charter, so the pair could stand on the bar itself, at the cost of a slot (U or Redo). Pages' form is a single toggle [PG-BIDI]; the desk's form is the pair (ADR 0175). The record keeps the pair and puts it in Aa.
- **The heading on a phone:** ADR 0242 §1. The `<h2>` takes its title's direction, the "•••" stands at the line's logical end, and the title has the whole line less 44px.
- **The caret and the grab points:** the system's. The studio's part is to give every block its `dir`, so the system places the caret and the handles in the right direction. Pattern record: `patterns/the-caret-and-selection-handles.md`.
- **Find in Arabic:** as on the desk (Part 5).
- **The bar, the sheets and the tab bar** stay left to right until D11. The content is right to left where it is Arabic, and so is every sheet that shows content: the outline's titles, the comment's text, the section sheet's titles in the labels (`dir="auto"` on each). ADR 0243's `:lang(ar)` resets apply on the phone as on the desk.

### 8.4 What an Arabic interface would mirror, for D11

From [HIG-RTL] and the corpus Q3:
- the bar's order, with Aa at the right;
- the tab bar's order (Pass A);
- back chevrons, pointing right;
- the comment sheet's "Move to previous comment" and "Move to next comment", and the swipe between threads ("next or previous buttons [...] need to flip");
- the outline sheet's drag handle, which moves to the row's left, its trailing edge in RTL ([UIK-REORDER] "on the right side of the cell" is the LTR case);
- the heading's "•••", which is at the line's logical end already (ADR 0242).

What would not flip:
- the find row's ∧ and ∨, which move through the document, up and down;
- the scroll indicator;
- the B and I letters.

AC-7.3 stands: every one of these is checked on a real RTL run.

### 8.5 The tablet

The same, with the desk's toolbar and its pair above the page. An iPad with a hardware keyboard switches layouts with the system's keyboard shortcut. Its keys are the system's (not found in the pages read), and the studio claims none of them ([HIG-K] "don't repurpose standard keyboard shortcuts").

### 8.6 How it meets the desk

The same `dir` on every block, the same pair, the same folds. An Arabic paragraph written on the phone reads the same on the desk.

## Part 9. The page's views (lenses) and focus

The job: change how the page reads without changing it:
- the lenses: "Focus lens", "Skim", "Shorts", "Coverage", "Teleprompter", "Preview", "Side by side";
- the marks shown: "All", "None", "Source links", "Screen-note anchors", "[Shot list]", "Kept as-is";
- the comments: "Expand comments", "Minimize comments", "Hide comments";
- the column: "Standard", "Wide", "Full";
- the text size: "Standard", "Large", "Largest".

All come from `commands.ts` (`view.*`). On the desk they sit in the View menu and on the status bar's toggles (`EditorPage.tsx`, the status bar; line numbers in the audit).

### 9.1 What the precedents do

| Job | App (source) | Path |
|---|---|---|
| View options | Pages, iPhone [PG-TOC] [Pass A's capture `pages-iphone-wordcount.txt` (not filed)] | More · "View Options" holds Navigator and "Show Word Count" |
| A phone reading of the document | Pages, iPhone [PG-SCREEN] | "Screen View [...] optimized for your iPhone display"; it "lays out content in a continuous flow, hides elements like page numbers and page breaks"; "Elements that are hidden or modified in Screen View remain part of the document and are not deleted" |
| Text size | Pages, Screen View [PG-SCREEN] | "tap the large A to increase the font size or tap the small A to decrease it" |
| | Ulysses [ULY-ED] | "Tap the + or - icon to change the text size in the editor" |
| Focus and typewriter | Ulysses [ULY-ED] | Typewriter Mode: "Highlight" ("your current line, sentence, or paragraph"), "Fixed Scrolling" ("keeps the current line in place vertically as you type. You can position this spot at the top, middle, or bottom of the screen"), "Show Line Marker" |
| | iA Writer [IA-FOCUS] (Mac page; the corpus Q4 says it ships the same on iOS, secondary sourcing) | "Sentence", "Paragraph", "Typewriter": "The cursor remains vertically centered in the Editor when typing or moving up or down in your document" |
| Word count | Pages, iPhone (Pass A's capture `pages-iphone-wordcount.txt` (not filed)) | "The word count appears near the bottom of the screen—you can drag it to a corner to reposition it"; "select the text [...] the count updates to reflect only the selected text" |
| Swipe between views | any writing app | not found. No writing app read switches views by a sideways swipe on the page. M3 names swipe for "peer views like tabs" [M3-GEST], which is navigation, not a page's reading mode |

### 9.2 The studio today

- **The status bar is hidden at compact width** (`editor.css`, the compact block's `.ed-statusbar { display: none }`; its own comment says the readouts "need a mobile home in a later phase"). The lens toggles, the word count, the runtime and the save state go with it (Pass A owns the status facts).
- **The lenses can be reached** only through Menu · scroll · View, or ⌘⇧F and ⌘⇧K with a hardware keyboard.
- **The Focus lens** lights the paragraph holding the caret (`canvas/focus.ts`, "the paragraph holding the caret stays lit, everything else steps back"). Nothing in it is desk-only.
- **The column widths** mean little on a 375px screen, where the column is already narrower than "Standard".
- **Expand comments** can be chosen below 960px, and the margin minimizes itself anyway (`CommentMargin.tsx`).

### 9.3 The studio's path

- **View options,** in the page's overflow (Pages' More · View Options; Pass A's overflow record). One sheet holds, in the View menu's order:
  1. the lenses, as one choice; turning one on turns off those it replaces, as on the desk;
  2. the text size, "Standard", "Large", "Largest", the desk's three steps (Pages' two As and Ulysses' + and − are the same job; the desk's three named steps stay);
  3. the marks;
  4. the comments.
  - Counts: 3 taps to a lens (the overflow, View options, the lens), from the top, where today it is 2 taps and a scroll through the 118-row Menu sheet. Pages takes 3 as well (More, View Options, the item).
- **The column width** is greyed with one line of reason on a phone, since the page already fills the screen (ADR 0008, the desk's greyed-with-reason rule). The reason's words wait on the record.
- **"Expand comments"** is greyed with its reason below 960px (Part 7.3).
- **Focus on the phone:** the desk's Focus lens, unchanged. The paragraph light follows the caret.
  - Ulysses' Fixed Scrolling and iA's Typewriter keep the line being typed at one height. On a phone with the keyboard up, that is the corpus's "keyboard-avoidance answer" ([C-EDIT] Q4). The desk has no typewriter scrolling today (not in `commands.ts`).
  - Whether the studio adds it is an open point for the owner. It would be a new view option on both the desk and the phone, with Ulysses' three positions as its words. The phone does not need it for the caret to stay visible (Part 10). AC-4.4's "~⅓ down" rule would become this option rather than a fixed behaviour.
- **Teleprompter, Preview and Side by side** are Pass C's (`reference/mobile-instruments-journey-2026-09-25.md`, the prompter and reading beside). Here they are only rows of the lens choice.
- **No swipe between lenses.** No writing app read does it. A sideways swipe on the page competes with selecting text, with the browser's edge swipe (AC-5.4) and with the thread swipe in the comment sheet. This drops AC-2.6's "swipe" and AC §10.1's "swipe reserved for lens-switching"; the in-canvas control (the view options) stays (AC-2.6's other half).
- **Word count** is Pass A's status fact. Pages' form is a count "near the bottom of the screen" that follows the selection, and with the keyboard down the page's foot is where the position control stands (Part 4). Two floating controls at one edge is a collision to settle with Pass A: one control that shows the section and, on a tap, the outline, with the count inside the outline sheet's head, is this pass's proposal.

### 9.4 The tablet

The desk's status bar returns at regular width. `editor.css` hides it only at compact width, so at 600px and wider it shows, with its toggles at 44px under `pointer: coarse`. The View menu is Pass A's (the iPad menu bar).

### 9.5 How it meets the desk

The same lens state. `checked` reads one switch (`commands.ts`, the lens rows' comment: "menu, key and chip are three handles on one switch"). The phone's view options are a fourth handle on it.

## Part 10. What the web platform allows

No writer walks this part, so it has no journey record. Its facts decide Parts 0 to 9, and the pattern records cite it.

### 10.1 The keyboard and the viewport, by engine (checked 2026-09-25)

| | Safari on iOS and iPadOS | Chrome on Android | Firefox on Android | Samsung Internet |
|---|---|---|---|---|
| The keyboard shrinks | the visual viewport only ([C-EDIT] Q2) | the visual viewport only, by default since Chrome 108 ([C-EDIT] Q2, from Chrome for Developers) | not found for the default | not found for the default |
| `visualViewport` and its `resize` and `scroll` events | yes, since 13 [BCD-VV] | yes, 61 (events 62) [BCD-VV] | yes, 68 [BCD-VV] | yes [BCD-VV] |
| `interactive-widget=resizes-content` | no. WebKit bug 259770 is NEW, modified 2026-09-17 [WK-259770], and Safari 27.0 (2026-09-17) lists nothing for it [WK-27] | yes, 108 [BCD-IW] | yes, 133 [BCD-IW]. This is new since the corpus, which called the key "Chromium-only" | yes, 21.0 [BCD-IW] |
| VirtualKeyboard API | no [BCD-VK] | yes, 94 [BCD-VK], with three bugs in practice ([C-EDIT] Q2) | no [BCD-VK] | yes, 17.0 [BCD-VK] |
| `contextmenu` on a long press | never fired [BCD-CTX] [WK-213953] | yes, since 18 [BCD-CTX] | not found | not found |

### 10.2 What the studio does with it

1. **Size the frame to the visual viewport, on every engine.** On `visualViewport` `resize` and `scroll`, the app's root takes the visual viewport's height and follows its `offsetTop`, so the frame is exactly what the writer sees above the keyboard. The bar above the keyboard is the frame's last row, a flex item, not `position: fixed`.
   - This is the corpus's one mechanism "confirmed to work on both current iOS Safari and Android Chrome" ([C-EDIT] Q2), and AC-4.3's own. It is applied to the whole frame rather than to a fixed bar, so the page's scroller ends where the bar begins.
2. **Add `interactive-widget=resizes-content` to the viewport meta** (`apps/studio/index.html`, which today reads `width=device-width, initial-scale=1, viewport-fit=cover`). On Chrome, Firefox and Samsung on Android, the keyboard then shrinks the layout viewport itself: `100dvh` follows, and step 1 has nothing left to correct. Safari ignores the key.
   - Change for the desk: none. The desk has no on-screen keyboard.
   - Change for a tablet: the same as for a phone. The key is not size-gated, and a tablet's keyboard shrinks the page there too. That is the point, and ADR 0110's "desktop untouched" holds, since a mouse desk never raises a keyboard.
3. **Leave the VirtualKeyboard API alone.** It is Chromium-only, with its own bugs ([C-EDIT] Q2). Step 2 does its job on Android with no script.
4. **Let ProseMirror keep the caret in view.**
   - ProseMirror 1.42.3 measures the window with `visualViewport` when it exists ([PM] `src/domcoords.ts:8-16`). It then scrolls every scrollable parent until the caret's rectangle fits that parent's box, less `scrollMargin`, once the caret passes `scrollThreshold` ([PM] `:32-73`; both props take a number or one per side).
   - With step 1, the page's scroller ends at the bar, so the caret stays above the bar with no new scroll code.
   - Under `pointer: coarse`, the build can raise the bottom `scrollMargin` so the line being typed stands clear of the bar. The value is the build's, checked on a device.
   - This meets AC-4.4's aim of a caret kept visible before the platform's own scroll acts. The "~⅓ down" position becomes the open Fixed Scrolling option of Part 9.3 rather than a rule. The corpus's source for ⅓ is the typewriter convention, not a platform rule ([C-EDIT] Q4).
5. **Keep the page one scroller.**
   - HIG: "Avoid putting a scroll view inside another scroll view with the same orientation" (Pass A's capture `hig-scroll-views.txt` (not filed):10`). At compact width the page's scroller (`.ed-ms-scroll`) is the only vertical one on screen, and that holds.
   - Two iOS facts argue for making the document itself the page's scroller at phone width instead: a tap on the status bar goes back to the start (Pages [PG-NAV]; K8), and the corpus records an open iOS bug where "the text caret and selection remain visible in hidden content areas after scrolling" in a scrollable contenteditable container, on TipTap's own demo ([C-EDIT] Q2; K11).
   - The cost is that the top bar and the bar above the keyboard must then be sticky or fixed against a layout viewport the keyboard does not shrink on iOS, which is the fault step 1 exists to avoid.
   - This pass does not decide it: open point, with K8 and K11 as the evidence to get first.

### 10.3 ProseMirror on touch, from the installed source ([PM], [PH])

| What | Where | Meaning for the studio |
|---|---|---|
| iOS Enter replayed through the DOM-change path; Chrome Android Enter keydowns suppressed | `prosemirror-view/src/input.ts:113-133` | Enter works on both keyboards. Nothing to add |
| "Enable a workaround for backspace not taking effect on Android for Firefox as well as Chrome" | CHANGELOG 1.42.2, 2026-07-24 | Firefox Android is now covered |
| "some Backspace presses with SwiftKey on Android would get interpreted as Enter" | CHANGELOG 1.41.2, 2025-09-29 | SwiftKey is covered |
| "a Safari issue that broke composition right after changing the set of active marks" | CHANGELOG 1.41.0, 2025-09-06 | the marks + composition risk is lower on iOS. AC-4.6 still asks for the Android device test |
| "some commands didn't properly scroll the cursor into view on Mobile Safari" | CHANGELOG 1.33.2, 2024-03-21 | fixed upstream |
| iOS' own bold and italic "now produces mark steps" | CHANGELOG 0.15.0 | the system edit menu's formatting becomes a mark if the schema parses the tag (K2) |
| `historyUndo` and `historyRedo` from `beforeinput` | `prosemirror-history/src/history.ts:413`; the studio's own at `useProseCanvas.ts:221-236` | the system undo gestures reach the studio's stack if the browser sends the event (K7) |
| The library is maintained | `prosemirror-view/package.json:26-28` (repository `code.haverbeke.berlin`) | the corpus's worry about an archived GitHub repository does not hold |

### 10.4 Input attributes

- **The page:** `autocapitalize="sentences"`, `enterkeyhint="enter"`. Spell-check and autocorrect are left to the platform. The code's reason: "those two DO change desktop rendering/behaviour, so setting them would break desktop-untouched — they stay at the browser default" (`useProseCanvas.ts:676-692`). AC-4.5 asks for "autocorrect/spellcheck on" set explicitly. The build's choice, the platform default, is recorded here, and the AC row should follow the build (ADR 0222 §2).
- **The find field:** `type="text"` (`FindReplaceBar.tsx:129`). It needs `enterkeyhint="search"` and `inputmode="search"` (AC-4.5; [HIG-KB]).
- **The replace field:** `type="text"` (`:195`). What Enter does in it is not traced, so no hint is proposed until it is.
- **Every text field that holds the writer's words** (a comment, a reply, a section title) keeps `dir="auto"` (AC-7.2).

### 10.5 What stays the system's

- The caret, the magnifier and the grab points in both directions.
- The edit menu and its clipboard: the studio cannot add to it.
- The three-finger gestures, the shake and the edge swipes ([HIG-G] "Avoid conflicting with gestures that access system UI"; AC-5.4).
- The keyboard, its language, its suggestion strip ([GB-SUG]) and its diacritics ([C-AR]).
- `overscroll-behavior: contain` under `pointer: coarse` is already set (`app/mobile.css`) and stays.

### 10.6 Device checks the build owes

"K" numbers, to keep them apart from the owner's decision D11. Each is one targeted check on a real device, the brief's "check once", and none of them can be done from this pass (no browser, no device).

| # | Check | Devices | What it decides |
|---|---|---|---|
| K1 | With the keyboard up and the frame sized to the visual viewport, the bar stands on the keyboard through its opening animation and while the page scrolls. iOS does not pan the frame away. Today: do the top bars pan out of view? | iPhone Safari, iPhone home-screen app, Android Chrome | Part 0.3 step 4, Part 10.2 |
| K2 | The iOS edit menu's bold, italic and underline write `<b>`, `<i>`, `<u>` or `<strong>`, `<em>` into the page. If `<b>` and `<i>`, the schema needs a parse rule for each beside `strong` and `em` (`canvasSchema.ts:222-240`) | iPhone Safari | Part 2.2 |
| K3 | A tap on a bar button keeps the caret and the keyboard (the desk toolbar's `onMouseDown` preventDefault, `FormattingToolbar.tsx:365` and on, under touch) | iPhone, Android | Part 1.3 |
| K4 | On Android, a long press on selected text fires `contextmenu`. With the studio's menu turned off under `pointer: coarse`, the system toolbar shows alone. On an iPad with a trackpad, a secondary click fires `contextmenu` | Android Chrome, iPad Safari + trackpad | Part 2.5, 2.6 |
| K5 | Today's comment box and card, opened with the keyboard up, are hidden by the keyboard | iPhone, Android, iPad portrait | Part 2.4, 7.4 |
| K6 | A double-tap on a word with the keyboard down focuses the page and raises the keyboard, or selects without it | iPhone, Android | Part 2.5 |
| K7 | The three-finger swipe and the shake send `beforeinput` with `historyUndo` and `historyRedo` to a contenteditable, and the studio's stack takes them | iPhone Safari | Part 3.2 |
| K8 | A tap on the iOS status bar scrolls `.ed-ms-scroll` to its start | iPhone Safari, home-screen app | Part 4.2, 10.2 step 5 |
| K9 | HTML5 drag and drop starts from a touch on a tree row today | iPhone Safari, Android Chrome | Part 6.2 (the new outline drag does not depend on it) |
| K10 | Safari draws its own row above the keyboard for a contenteditable (the ∧ ∨ Done row of forms). If it does, the studio's bar stands above it and the frame's height allows for it. If Safari draws no Done, the bar needs a keyboard-down button, which is the only case where the bar's eighth control is added | iPhone Safari | Part 1.3, the bar record |
| K11 | The iOS caret and selection bug in a scrollable contenteditable ([C-EDIT] Q2) shows in `.ed-ms-scroll` | iPhone Safari | Part 10.2 step 5 |
| K12 | Typing with a mark on, on Gboard and SwiftKey, and on the Arabic keyboards of both platforms (AC-4.6, AC-9.3) | Android Chrome, iPhone | Part 8.2 |
| K13 | What `pointer`, `any-pointer` and `hover` report on an iPad with a trackpad and on an Android tablet with a mouse, and whether a secondary click fires `contextmenu` there | iPad Safari, Android Chrome | Part 1.4, 2.6 |

## Part 11. Where the evidence disagrees with ADR 0110 and the acceptance criteria

The brief: "If the evidence says the ADR 0110 shape [...] is wrong for a writing studio, say so". Each row gives the rule, what the evidence says, and what this pass records.

| Rule | What it says | What the evidence says | This pass |
|---|---|---|---|
| AC-2.2 | "A persistent bar at the bottom" switches the areas | M3: the toolbar and the navigation bar "should not be shown at the same time" [M3-TB]. Obsidian: "The navigation bar shows up when you're not editing" [OBS-MOB]. Every writing app puts its editing row on the keyboard (Part 0.1) | The tab bar stands down while the keyboard is up and the bar above it shows. What the tab bar holds and whether it survives inside a project is Pass A's (its findings 1 and 2, the pass's progress log (not filed)) |
| AC-2.2 | the five areas "fit inside the 3–5 ceiling" | the HIG's tab bar page no longer gives that range: "Use the appropriate number of tabs required" and "Avoid overflow tabs" (Pass A, finding 1) | Pass A's |
| AC-2.3, ADR 0110 §2 | the Inspector and the Shelf are "summoned non-modal sheets" | the build shows them full screen (`reference/first-hand-phone-walk-2026-09-25.md`) | a build gap, not an evidence conflict. On the page, the comment thread, the section sheet and the outline are sheets |
| AC-2.6 and AC §10.1 | lenses switch by "swipe and/or an in-canvas control"; "swipe reserved for lens-switching within the Canvas" | no writing app read switches views by swipe. A page swipe competes with selection, the edge swipe (AC-5.4) and the thread swipe | Drop the swipe. Keep the in-canvas control: the view options (Part 9.3) |
| AC-4.1, ADR 0110 §4 | "REUSES the studio's existing `FormattingToolbar` [...] repositioned above the keyboard on coarse pointers, not a second toolbar" | the phone apps' bars hold a subset plus one door to the rest (Pages' Quick Format, Notes' format bar, Notion, Scrivener's paintbrush, Obsidian). The desk toolbar's full set is 16 controls, over 700px at 44px each, for a 343px row | One command list, two renderings: the bar is the desk toolbar's pattern (the same APG toolbar, the same `commands.ts` rows) with the phone's subset, plus the Aa panel holding the desk's order. "Not a second toolbar" holds for the code (one component, one pattern). It does not hold for the layout |
| AC-4.1 and AC-4.3 "on coarse pointers" | the bar keys on `pointer: coarse` | the tablet keeps the desk toolbar above the page (Scrivener iPad, Word iPad) | The bar keys on the compact width and the on-screen keyboard. `pointer: coarse` sizes the targets on every width |
| AC-4.3 | reposition "any bottom-anchored bar [...] with a CSS `transform`" | the same API, applied to the frame (Part 10.2) | Same mechanism, different target. It also adds Firefox Android 133+ to the `interactive-widget` engines |
| AC-4.4 | "~⅓ down, "typewriter"-style" on focus | the ⅓ rests on the typewriter convention ([C-EDIT] Q4), not a platform rule. ProseMirror already keeps the caret in the scroller's box [PM] | The caret stays visible through the frame's size and ProseMirror's margin. A fixed line position becomes an open option (Part 9.3) |
| AC-4.5 | "autocorrect/spellcheck on" set explicitly; `search` for the find field | the build left autocorrect and spell-check to the platform on purpose (`useProseCanvas.ts:676-692`). The find field is not done | Update the AC to the build on the first (ADR 0222 §2). Build the second |
| AC-5.1 | 44px targets under `pointer: coarse` | the editor has no coarse rules: toolbar 28px, find 24px, section tools 24px, tree rows 32px | a build gap |
| AC-5.2 | "Hover-reveal is replaced, additively, on coarse pointers" | the section tool row is drawn on touch because `:hover` sticks after a tap (Part 6.2) | Gate the hover reveal behind `(hover: hover)`, and on touch reveal on the caret (Word) |
| ADR 0110, Consequences | "no real precedent exists for a mobile "where am I in the structure" cue DURING editing" | Pages' page number button "at the bottom of the screen" opens the Table of Contents [PG-NAV]; Docs' outline "will open on the bottom" [GD-OUT-A]; Bear's ToC [BEAR-TOC] | The gap is closed with a precedent (Part 4.3). While typing, the caret is the cue; with the keyboard down, the position control is |
| ADR 0110 §2 | Navigator a "full-surface destination" | the build's Navigator is a 406px half-height dock with 32px rows (`editor.css:774-778`, `max-block-size: 50vh`) | a build gap for Pass A. For the page: the outline sheet holds this document's sections, and the Navigator holds the project |
| AC-8.2 | a capability not made touch-native is "HIDDEN with an honest signal" | the precedents drop some section jobs on mobile (WriterDuet [WDU]). Ulysses keeps them all [ULY-SG] | The studio keeps every section job on the phone (Part 6). Nothing is hidden on the page. The column width and "Expand comments" are greyed with reasons, not hidden |

## Part 12. Open points for the main session

**For the owner:**
1. **The tab bar while writing.** It stands down while the keyboard is up, per M3 and Obsidian. This pass and Pass A together recommend it. It changes AC-2.2's "persistent".
2. **Swipe between lenses.** Drop it (Part 9.3). It changes AC-2.6 and §10.1.
3. **The direction pair on the bar.** Put it on the bar itself for a bilingual writer, at the cost of a slot, or keep it in Aa (the record keeps it in Aa).
4. **Fixed Scrolling.** Add Ulysses' Fixed Scrolling (top, middle, bottom) as a view option on the desk and the phone, or not. The phone does not need it for the caret to stay visible.
5. **A comment's margin mark on the phone.** Keep Pages' small square, or go highlight only as Docs does (the record goes highlight only).
6. **D11.** The mirror list in Part 8.4 is ready for the day the chrome can be Arabic.

**For the main session:**
7. **The page as the document scroller** at phone width, or the inner scroller kept. Decide after K8 and K11 (Part 10.2 step 5).
8. **U on the bar or in Aa.** The record puts it in Aa, since every precedent's bar holds bold and italic and not all hold underline. Not found: a phone source that puts U on its bar.
9. **"View comment"** is Docs iPhone's word for the bar's comment button when the caret is inside commented words. It needs the vocabulary check against the desk's words (ADR 0039, `vocabulary.test.ts`).
10. **Closing find** keeps the desk's "Close find and replace" ("Close"), which Docs iPhone shares; Docs Android says "Done". No vocabulary change is needed.
10a. **"Find options"**, the phone's one control for "Match case" and "Show replace". Pages calls it "Search Options" [PG-FIND]; the studio's verb is "Find". It is a new word, so it needs the vocabulary check (ADR 0039). The desk's two buttons do not fit a 343px row beside the field, the count, the arrows and the close.
10b. **The bar in landscape.** Pages hides its bar in landscape [PG-QF]. The record keeps the studio's bar there, because its acts have no other home while typing.
11. **The greyed reasons** for the column width and "Expand comments" on a phone need words in the record (ADR 0008).
12. **⌘G and ⇧⌘G** for find next and previous are bound on no width (Part 5.4). A desk change, so it is outside this pass's gate.
13. **The position control and the word count** at the foot of the page, and the tab bar at the same edge, to settle with Pass A (Parts 4.3 and 9.3).
14. **The recovery banner's form** on a phone (Part 0.3 point 5). It is Pass A's journey, and no source was found.
15. **The naive stack at 600 to 768px** (`editor.css:374-421`), which puts a nested scroller on tablets in portrait and in split windows. Pass A's tablet layouts.
16. **The device checks K1 to K13** (Part 10.6), before the editing unit is called done (AC-9.3).

**What this pass needs from the others:**
- **Pass A:** the navigation stack and the top bar (with the page's overflow: Find and replace, View options, Comments, Undo and Redo with the keyboard down); the sheet and its heights (the Aa panel, the acts sheet, the section sheet, the outline, the comment thread, the comments list); the tab bar's rule while the keyboard is up; a long-press menu on a row (the tree's section row holds the section sheet's list); the tablet's sidebar; the status facts' home.
- **Pass C:** the Cuts tray on the phone (restore); the prompter, Preview and Side by side as lens rows; version history.


---

## The pass's report to the main session, verbatim (2026-09-26)

Opus 5.5

Pass B is finished. I wrote everything into `scratchpad/mobile/b-page/` and changed nothing in the repository. The main session's phone walk is folded into the journey file and the audit and cited as `reference/first-hand-phone-walk-2026-09-25.md`. The comments commit (C-4) landed while I worked; I re-read the code at HEAD `4c9b4f10`, and the phone comment design still follows the desk record.

**Files written** (folder `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/mobile/b-page/`):
- `mobile-page-journey-2026-09-25.md`: every source with its address, then Parts 0–12: the screen while writing, nine jobs, what the web platform allows, conflicts, open points.
- `journeys/` (9): writing and formatting, selecting and acting on words, undo and redo, moving through a long document, find and replace, sections, comments, Arabic and both languages, views and focus. Each name ends in `-on-a-phone.md`. The platform part has no writer walking it, so it stays in Part 10 of the journey file.
- `patterns/` (8): the six assigned (the bar above the keyboard, the edit menu on a selection, the caret and selection handles, reordering in a list by touch, find on a phone, jumping through a long document) plus two surfaces that had no record: a comment on a phone, a section heading on a phone.
- `mobile-page-audit-2026-09-25.md`, and `progress.md`.

**The main finding:** every writing app I read puts its editing row directly above the keyboard: Pages, Notes, Notion, Obsidian, Scrivener, Ulysses, iA Writer, Drafts. None keeps formatting at the top of an iPhone screen. The studio puts the desk toolbar at the top and nothing above the keyboard.

**Step counts, today → after:**

| Job | Today | After |
|---|---|---|
| Bold a word | 2, at the top | 2, above the keyboard |
| A studio mark | 3, behind a menu at the top | 3, above the keyboard |
| Paragraph direction | 1 | 2 (Pages needs 3, Docs 4) |
| Comment on words | 3 + typing; the box may sit under the keyboard | 2 + typing |
| Undo | 2 + a scroll in the Menu sheet | 1 while typing, 2 while reading |
| Jump to a section | 2 + a scroll, no "where am I" cue | 2, with a cue always there |
| Find | 2 + a scroll, 24px arrows at the top | 2, arrows at the thumb |
| Split a section | 2 + a scroll | 2 |
| Join | 2 + a scroll | 2 |
| Move a section | no reliable touch path | 2 taps and a drag |
| Set a role | 2–3 + a screen change | 2 |
| Remove a section | 2, on a 24px button | 3, on purpose: "×" sits 4px from "+" |
| Read a comment | a 48px icon lane, then a 284px card | 1 tap reading, 2 while typing |
| Choose a lens | 2 + a scroll | 3 (Pages also takes 3) |

**Where the built shell shrinks the desk instead of doing what phone apps do** (11 in the audit):
- The desk toolbar is a third bar at the top, with 28px buttons.
- The tab bar stays up while typing.
- The column is 263px of a 375px screen, from the desk padding plus the comment lane.
- Headings keep the desk's 160px end padding.
- The section tools are the desk's hover row, drawn on touch at 24px.
- The tree's reorder is the desk's mouse drag plus hover buttons.
- Find is the desk bar at the top, with a plain keyboard and no Search key.
- Comments are the desk margin, with a floating 284px card.
- The lenses are reachable only through the Menu sheet.
- The recovery banner wraps to 129px.
- The screen height ignores the keyboard.

**Dead ends** (10 in the audit):
- Nothing sits above the keyboard.
- The studio's menu over selected words can never open on iOS, because Safari there never fires the right-click event.
- Reordering sections by touch has no reliable path.
- The "×" beside "+" in the section tools is a mis-tap trap.
- The comment box may be hidden by the keyboard.
- There is no "where am I" cue while writing.
- A tap on the iOS status bar may not scroll the page to the top.
- Bold applied from the iOS text menu may be lost.
- "Expand comments" and the column widths can be chosen and do nothing at 375px.
- The recovery banner pushes the first line 40% down the screen.

**Conflicts with ADR 0110 and the acceptance criteria:**
- **AC-2.2, "persistent" bottom bar:** Material 3 says a toolbar and a navigation bar should not show at the same time, and Obsidian hides its bar while editing. So the tab bar stands down while typing.
- **AC-2.6 and §10.1, swipe between lenses:** no writing app does it, and it fights text selection and the system's edge swipes. I recommend dropping the swipe.
- **AC-4.1, "the same toolbar, repositioned":** the desk toolbar's 16 controls need over 700px on a 343px row. One component can stay, but the phone gets a subset plus a Format panel.
- **AC-4.3:** the same `visualViewport` technique, applied to the whole screen rather than one bar. Firefox on Android now supports the `interactive-widget` key too, so it is no longer Chromium-only.
- **AC-4.4, caret at "~⅓ down":** this rests on the typewriter convention, not a platform rule. The caret stays visible anyway, so the fixed line becomes an optional setting.
- **AC-4.5, autocorrect and spellcheck on:** the build left them to the browser on purpose to keep the desktop untouched, so the criterion should follow the build. The search keyboard for find is simply not built yet.
- **AC-5.1 and AC-5.2:** 44px targets and no hover-only controls on touch are not applied anywhere in the editor.
- **ADR 0110's "no precedent for where am I while editing"** is now answered: Pages' page number button at the bottom opens its table of contents.

**What the owner must decide:**
1. Whether the tab bar steps aside while typing (recommended, together with Pass A).
2. Whether to drop swipe between lenses.
3. Whether the direction buttons go on the bar itself, at the cost of a slot, or stay in the Format panel.
4. Whether to add Ulysses-style fixed scrolling (the typed line held at top, middle or bottom) as a view option.
5. Whether a comment shows a small mark in the margin, as Pages does, or only its highlight, as Docs does on a phone.
6. The list of what an Arabic interface would mirror (Part 8.4) is ready for the day of that decision (D11).

**For the main session:**
- Whether the whole document scrolls at phone width, decided after device checks K8 and K11.
- New words to check against the vocabulary rules: "View comment", "Find options", "Outline".
- Reason text for the greyed items on a phone.
- ⌘G and ⇧⌘G (find next and previous) are bound at no width.
- The bar in landscape: Pages hides its bar there; the record keeps the studio's.
- Thirteen checks on real devices (K1–K13, Part 10.6), before the editing unit counts as done.

**From Pass A I need:** the top bar and its overflow menu (Find, View options, Comments, and Undo when the keyboard is down), sheet heights, the tab bar's rule while typing, the long-press menu on a tree row, the tablet sidebar, a home for the status facts, and the form of the recovery banner. Their file names were not on disk yet, so I cite them by name only. Where the position control and the tab bar share the bottom edge needs settling with them. So does the 600–768px tablet stack, which nests one scroller inside another.

**From Pass C I need:** the Cuts tray on a phone, the Teleprompter, Preview and Side by side lenses, and version history.

_Main session, 2026-09-26: kept verbatim with the pass. Filed with passes A and C and the first-hand walk in one records commit; the mobile ADR takes the plan in after the owner sees it._
