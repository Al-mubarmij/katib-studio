# How professional multi-pane apps arrange themselves on an iPad

**Provenance:** Sonnet 5.5 · subagent · 2026-10-09

Gathered for the tablet design pass (roadmap row 44, the tablet; pattern record `../reference/patterns/the-tablet-sidebar-and-split-layouts.md`, ADR 0237). It adds to `mobile-app-shell-and-navigation.md` §Q5, `phone-writing-screen-precedents.md` and `bottom-panels-across-studios.md`; it does not repeat them. It reports arrangement facts, not a recommendation. Every quote was read on 2026-10-09 at the address given. How each page was read is stated: "fetched" means a fetch tool returned a summary of the page (not the page's raw text); "search summary" means a search engine's paraphrase, which is second-hand and marked so. "Not found" means the page or the fact was looked for and not reached.

Questions answered per product: 1 the map, 2 the panes, 3 the inspector, 4 reference beside the writing, 5 bottom panels, 6 the keyboard, 7 reordering and drag and drop, 8 full-screen instruments, 9 Arabic and mirroring.

---

## 1. Ulysses on iPad

### 1.1 The map and the panes (questions 1, 2)

- Three panes, named in the first-steps page. Ulysses Help, "First Steps - Library & Editor" (https://help.ulysses.app/en_US/getting-started/first-steps-library-editor), fetched 2026-10-09: "The **library** lets you access your groups and projects," "The **sheet list** is where all your texts reside," "The **editor** is where you write." "To switch between three panes (library, sheet list and editor), two panes (sheet list and editor) and an editor-only view, use the shortcuts `⌘1`, `⌘2` and `⌘3`." "You can also switch views by swiping horizontally with one finger." The page does not name a width, an edge, or a hide button. (A search engine's summary of the same page said "two fingers" and a toolbar button "on the leftmost side"; the fetched page says one finger and names no toolbar button. The two disagree. **The one-finger text is the fetched page's.**)
- Ulysses stories, "navigate with ease" (https://stories.ulysses.app/navigate-with-ease), fetched, dated 2015-02-05 (iPad, an old version): "Just swipe left to right to change from editor only to two pane view, swipe another time for three pane view, and vice versa to get back." "Writing...only works when the other panes are hidden. Tap into your text to start – this will open the virtual keyboard with Ulysses' button row and automatically hide the navigation bar." Old, kept as history.
- Ulysses release notes (https://ulysses.app/releases/), fetched 2026-10-09 (the product's own list):
  - "October 2017 - iPad Multi-Pane Editing": "You can now keep the sheet list (and Library, if you're on the big iPad Pro) open while writing. Or the attachments."
  - "October 2017 - Library Focus on iOS": "Swipe a group to the right — and hide everything else."
  - "May 2019 - Split View (iPad)": "You're now able to keep two editors open at the same time in landscape orientation. Also, use this feature to see an export preview while editing."
  - "September 2021 - iPad Multitasking": "Export on iPad is now more convenient, as it always opens in a new window. Through the new multitasking menu, you can choose to display it in full screen, split view, slide over or in a centered window."
  - "November 2025 - Physical Keyboard Navigation": "Use the arrow keys to move from Library to Editor and back again. Use Return to drill down…" (the page's text breaks off at "CMD-Return to… drill up?").
  - "May 2026 - iPad Main Menu": "We have completely reworked the main menu, mirroring the full structure and functionality of the main menu on Mac."
- MacStories, "Ulysses 12: Writing on iOS Has Never Been Better" (https://www.macstories.net/?p=51466), fetched, 2017-10-18, second-hand: "now you can simultaneously view and work in as many panes as will comfortably fit on your screen." On a 12.9-inch iPad Pro: library, sheet list and editor at once. It "addressed a previous limitation where users couldn't view the sheet list while editing, despite having sufficient screen real estate." The review gives no pane widths, no landscape/portrait breakpoint, and does not say which pane hides first.
- The Sweet Setup (https://thesweetsetup.com/ulysses_class/ulysses-iphone-ipad/) was quoted in the older entry `mobile-app-shell-and-navigation.md` §Q5 ("On the iPad, you can actually see all three panes... but you can't interact with them all at the same time"); this pass's fetch of it returned a server error, so that quote is not re-read. It describes the pre-2017 version.
- **Pane order, widths, default state, push or float:** not found. No first-party page states pane widths, what hides first as the window narrows, or whether a pane pushes or floats over the editor. What the sources do say: sheet list and library are panes beside the editor on a large iPad (2017); the app's own word for the states is "three panes, two panes, editor-only."
- App Store listing "What's New" for version 40 (https://apps.apple.com/il/app/id1225570693, fetched 2026-10-09; the listing's version-history text): "resize the dashboard (iPad)" and "finally have sheet list AND dashboard open (iPad)". Also "Editor Focus" with CMD+. for "an editor-only view". These are the only first-party lines found that put a number-of-panes fact on the iPad after 2019.
- Split View and windows. Ulysses Help, "Split View" (https://help.ulysses.app/en_US/dive-into-editing/split-view), fetched: "Drag the icon of another app from the Dock to the left or right edge of the screen." Two Ulysses windows: "Touch and hold the sheet in the sheet list and select 'Open in New Window'," then "Touch and hold the window controls and select your preferred option from the Fill & Arrange section." "To scroll both views simultaneously, drag both editors up or down with two fingers." "Ulysses also supports other iPad-specific multitasking features, such as Slide Over." Each window "can show either a sheet for editing or an export preview."
- Stage Manager: not found on any Ulysses page read.

### 1.2 The dashboard, Ulysses' inspector (question 3)

- Ulysses Help, "Dashboard" (https://help.ulysses.app/tutorials/dashboard; the same text at https://help.ulysses.app/en_US/the-dashboard/dashboard), fetched: iPad: "To open the dashboard, tap the gauge icon on the toolbar." "On the iPad, there are four different dashboard views that you can access via the icons located at the top right." The four: **Overview** ("add keywords and get quick links to all the dashboard's relevant information"; progress and goals), **Navigation** ("all headings, media, links and footnotes"), **Attachments** (images), **Annotations** ("your annotations and attached notes"). iPhone: "the gauge icon, which you'll find at the bottom of the editor"; "Swipe any view up to expand it or down to close it."
- Whether the iPad dashboard is a docked column or an overlay: the Help page read does not say. A search engine's summary said "On Mac and iPad, the dashboard appears as a sidebar panel located to the right of the editor"; the Help page fetched this pass attributes the sidebar and its gear icon to the Mac only. **Not confirmed for iPad from a primary page.** The App Store lines above ("resize the dashboard (iPad)", "sheet list AND dashboard open (iPad)") imply a docked, resizable dashboard that coexists with the sheet list, but they do not say which side. The earlier entry `phone-writing-screen-precedents.md` §3 quotes the iPhone version ("not a sidebar but an overlay").
- Ulysses stories, "Ulysses 20" (https://stories.ulysses.app/ulysses-20/), fetched, dated 2020-07-14: "On iPad and iPhone, the dashboard replaces the attachment bar, integrates the statistics panel, and adds a much-requested navigator."

### 1.3 Reference beside the writing (question 4)

- A second editor: the May 2019 note above ("two editors open at the same time in landscape orientation") and the Split View page ("Open in New Window"). A third kind, a Material sheet, is covered in `research-materials-and-reference-readers.md` §2 and stays a sheet in the same library.
- Whether the second editor opens by a drag or only by the touch-and-hold menu: the page names only the menu.

### 1.4 Bottom panels (question 5)

- None found. Ulysses on iPad has no bottom region; the iPhone's controls are "at the bottom of the editor" (the dashboard gauge).

### 1.5 The keyboard (question 6)

- Ulysses Help, "Editor Customization Guide" (https://help.ulysses.app/en_US/dive-into-editing/editor-customization-guide), fetched: "Toggle **Hide Shortcut Bar** to enable/disable the shortcut bar when using a hardware keyboard." "Adjust the **Line Length** to your liking." "Toggle **Show Back/Forward** to enable/disable the back and forward buttons at the top left in the editor." Customising opens "by tapping the ellipsis and selecting 'Customize Editor'." The page names no content for the shortcut bar. The old story (2015) calls the on-screen row "Ulysses' button row."
- Published shortcut list: a search result lists "Keyboard Shortcuts" at https://help.ulysses.app/faqs/keyboard-shortcuts; the fetch returned 404. Its summary says "On iOS devices, external keyboards give you more room on the display for your text and allow you to operate large parts of the app with a number of functional keyboard shortcuts." **List not read.** The shortcuts found elsewhere: ⌘1, ⌘2, ⌘3 (panes), ⌘+, ⌘-, ⌘0 (text zoom), CMD+. (editor focus), arrow keys, Return and CMD-Return to move between library and editor.

### 1.6 Reordering and drag and drop (question 7)

- Ulysses stories, "Ulysses 12 release" (https://stories.ulysses.app/ulysses-12-release/), fetched, dated 2017-10-19: "This also extends to multi-tasking on iPad, where you can now drag text and images from, say, Safari into the editor, or from Ulysses into Mail." Reordering sheets and groups by drag was reported by a search engine's summary only (spring-loaded groups, one sheet at a time when sorting is manual); the product pages read this pass did not repeat it. **Second-hand.** The Sheets & Groups Help page (https://help.ulysses.app/the-library/567894-sheets-groups) was not read.

### 1.7 Full-screen instruments (question 8)

- Goals, statistics and the outline are in the dashboard (§1.2). Export opens in a new window with a choice of "full screen, split view, slide over or in a centered window" (Sept 2021). A teleprompter or presenter mode: not found.

### 1.8 Arabic and mirroring (question 9)

- App Store review of 2022-06-11 and the developer's reply of 2022-06-20 (https://apps.apple.com/il/app/id1225570693, fetched): "it doesn't support right-to-left languages, which prevents over 550 million people from using it." Reply: "We understand there's a need for right-to-left languages support and we've forwarded your request to our developers." The listing's languages (https://apps.apple.com/us/app/ulysses-writing-app/id1225570693): English plus Dutch, French, German, Italian, Japanese, Korean, Portuguese, Russian, Simplified and Traditional Chinese, Spanish; no Arabic. The editor-customization page has no text-direction setting. Whether it has changed since 2022: not found.

### Verdict (Ulysses)

The only first-party facts on iPad: three named panes with an editor-only state, a second editor in landscape, a dashboard with four views opened by a toolbar gauge and, since version 40, resizable beside the sheet list. Widths, the pane that hides first, and docked-versus-overlay for the dashboard are not published. **Partly confirmed.**

---

## 2. Scrivener for iPadOS

Scrivener for iOS is a separate, smaller product than the desktop one; its last release in the notes read is 1.2.4 of 2023-09-20. L&L has no standalone iOS manual: a staff member (kewms, 2020-04-25, https://forum.literatureandlatte.com/t/scrivener-for-ios-manual/49772, fetched) points to the "iOS Scrivener tutorial project" inside the app. The sources below are the L&L blog (2016, the launch series), the iOS release notes, the iOS knowledge base and forum threads. They describe a 2016-2023 app; **no page found describes it for the newest iPadOS** (Stage Manager, windowed apps).

### 2.1 The map and the panes (questions 1, 2)

- L&L blog, "Finding your place in Scrivener for iOS" (https://www.literatureandlatte.com/blog/finding-your-place-in-scrivener-for-ios), fetched, 2016-08-01: "the sidebar … can also be used to show the inspector and, on iPads, a Quick Reference editor." The **sidebar is one slot that swaps** between the Binder, the Inspector and a Quick Reference document. "simply tap the document title in the editor navigation bar to reveal the document in the binder"; a further tap on the container title "displays its full path in the project outline."
- L&L blog, "Get to know Scrivener for iPad and iPhone" (https://www.literatureandlatte.com/blog/get-to-know-scrivener-for-ipad-and-iphone), fetched, 2022-08-10: the app has "the three key elements of Scrivener: the Binder, Editor, and Inspector" and "a Corkboard and Outliner, just like it's sibling." "Scrivener for iPad is fairly similar to the desktop app, though its interface is compressed a bit to work on a mobile device with limited screen space."
- TidBITS, "First Look at Scrivener for iOS" (Michael E. Cohen, 2016-07-16, https://tidbits.com/2016/07/16/first-look-at-scrivener-for-ios/), fetched, second-hand: the Binder "uses a layered approach rather than the desktop version's persistent column"; it "shows the contents of an element only when you tap it," with back navigation up the hierarchy. A search button sits above the editor; pulling down in the Binder reveals a global search. "The interface shows only those that are relevant for any given situation."
- Closing the binder, forum thread "An alternative way to get full screen editing on the iPad/iPhone" (https://forum.literatureandlatte.com/t/an-alternative-way-to-get-full-screen-editing-on-the-ipad-iphone/153619), fetched, a user's answer dated 2026-04-24: "This icon right here closes the binder view and leaves you with just the active document." "You can then use a two finger gesture to zoom the margins to the width of the screen." The same thread: the iPad version "doesn't have a true Compose mode like the desktop version" and still shows "the top and bottom bars, all crowded with icons and accessory text." A user, not staff.
- Sidebar width. L&L blog, "Scrivener iOS outliner" (https://www.literatureandlatte.com/blog/scrivener-ios-outliner), fetched, 2016-07-11: Project Settings (gear in the sidebar footer) has "Compact" and "Expanded" sidebar choices; on iPad "Expanded" makes "the sidebar wider, so that it takes up nearly half of the screen." Quick Reference post (2016-07-04): "Users can adjust sidebar width to view more content." A forum answer of 2025-01-06 (https://forum.literatureandlatte.com/t/split-screen-for-ipados-scrivener/145106, a user, fetched): "To make the Binder wider, tap the Settings gear at the bottom left, then choose the Expanded Sidebar option."
- Binder rows: chevrons drill down ("tapping on the row will simply open the folder's contents in the editor or corkboard").
- **Not found:** pane widths in points, the portrait behaviour of the sidebar (beside the editor or over it), what hides first as the window narrows, any swipe that reveals the sidebar, Stage Manager. The 2016 corkboard post says only that the corkboard can be used "across landscape and portrait orientations on iPad" with the inspector in the sidebar.
- Multitasking. App Store description (https://apps.apple.com/at/app/scrivener/id972387337?l=en-GB, fetched): "On the iPad, open two documents side-by-side"; "Rearrange sections as index cards on the corkboard (iPad only)"; "Full-screen and typewriter modes" iPad only. Apple Magazine review (https://applemagazine.com/review-scrivener-ios-ipad/, 2016-08-14, fetched, second-hand): Split View and Slide Over supported; the review gives no layout description. The 2025 forum thread (a user): "The Binder has a secret identity as a second Editor," pointing to Quick Reference as the way to see two documents; no staff reply on native split screen. Two Scrivener windows: not found.

### 2.2 The inspector (question 3)

- Opened by "tap and hold" on a document, which "opens the inspector, allowing you to edit the title and synopsis of the associated document, add notes, and assign a label or status" (outliner post, 2016-07-11), or by the "i" button in the editor navigation bar "to open the inspector in the sidebar so you can work with the meta-data while keeping the corkboard fully visible" (corkboard post, "Scrivener for iPad: Travel with Your Corkboard", https://www.literatureandlatte.com/?p=2580, 2016-07-07). Double-tap on a corkboard card "pop[s] open the inspector."
- So the inspector is **in the sidebar slot, replacing the binder**, not a third column. Its tabs: not published in the pages read (a search summary names "document notes, label, synopsis, status, and settings, but not footnotes or annotations", second-hand). Keyboard: Cmd-Opt-I.
- The knowledge base "Will All Desktop Features Be Added to Scrivener for iOS?" (https://scrivener.tenderapp.com/help/kb/ios/will-all-desktop-features-be-added-to-scrivener-for-ios, fetched): "there are no current plans to bring features such as Scrivenings, collections, keywords, snapshots or custom meta-data (to name but a few) to the iOS version"; "There is no equivalent of the menu or toolbar on iOS."

### 2.3 Reference beside the writing (question 4)

- Quick Reference. L&L blog (https://www.literatureandlatte.com/blog/quick-reference-in-scrivener-for-ios-side-by-side-editing-and-research, 2016-07-04, fetched): on iPad, "swiping left on a document in the binder, tapping 'More,' then selecting 'Quick Reference'." In the corkboard, swipe left on a card to "throw" it into the sidebar. The document "slides into view right there in the sidebar, replacing the binder, so that you have it alongside your writing." Photos, PDFs and other documents work. The Quick Reference history can be cleared by swiping (release 1.0.1, 2016-12-14).
- So the writer sees the writing in the editor and the reference in the **sidebar column, which then no longer shows the binder**. A forum answer (2016, https://forum.literatureandlatte.com/t/split-editor-view-in-scrivener-ios/34690, fetched): iOS "does not have a traditional split editor view like the Mac version"; Quick Reference "only works on the iPad, the iPhone doesn't support it" (since changed: release 1.2.2, 2022-06-15, "Quick Reference can now be used in horizontal mode on the iPhone Plus").

### 2.4 Bottom panels (question 5)

- None. The only bottom element found is the word count in the footer: second-hand through a search summary of L&L forum posts: "on the iPad the count is always available in the footer"; tapping it opens the session target pane. TidBITS (2016): "Word count appears at the bottom—tapping it reveals the 'current session's word count target pane'." Project statistics on iOS: a forum thread "Project Statistics for IOS" exists; not read.

### 2.5 The keyboard (question 6)

- L&L blog "Get to know Scrivener for iPad and iPhone" (2022-08-10): "extended keyboard row. Appearing just above the iPadOS keyboard, this row gives you access to a number of commands." Users can "swipe the handle in the middle of the row" to "cycle through three sets of commands" (punctuation, navigating text, footnotes and formatting). TidBITS (2016): "press and hold any key on it to change its function," 24 customisable keys over three panes. Release 1.0.1 added a line-break button.
- Hardware keyboard, Scrivener knowledge base "Keyboard Shortcuts & Gestures" (https://scrivener.tenderapp.com/help/kb/ios/keyboard-shortcuts-gestures, fetched): Binder: ⌘N new document, ⌘⌥N new folder, ⌘⌥D duplicate, ⌘⌥G group, ⌘⌥↑ / ⌘⌥↓ previous and next document, ⌘⌥I Inspector, ⌘⌥E Compile, ⌘S save, ⌘⇧S sync. Text: ⌘⇧H highlight, ⌘⇧8 comment, ⌘⇧A inline annotation, ⌘⌥= and ⌘⌥- font bigger and smaller, ⌘⇧[ ⌘⇧\ ⌘⇧] align. Corkboard: ⌘D deselect all, ⌘N, ⌘O open, ⌘⌥I inspect. "The remaining commands require keyboard focus in the binder." L&L blog 2016-07-06 (https://www.literatureandlatte.com/blog/keyboard-shortcuts-in-scrivener-for-ios): "we have added so many shortcuts that we couldn't even list them all here"; a search summary adds that holding Cmd shows an overlay of the shortcuts (second-hand). The page "does not specifically detail gesture controls for iPad." A show/hide-the-binder shortcut: not found.

### 2.6 Reordering and drag and drop (question 7)

- Outliner post (2016-07-11): "In editing mode, users can 'drag and drop to rearrange binder documents by pressing and holding the drag indicator.'" Footer tools move, duplicate, merge and trash; "a 'move mode' button allows vertical repositioning and outline indentation adjustments." Corkboard (App Store): "Rearrange sections as index cards on the corkboard (iPad only)." Release 1.1.3 (2017-09-23): "Drag and drop text in Scrivener's editor." Dragging between two panes (binder row onto the Quick Reference): not found.

### 2.7 Full-screen instruments, export (question 8)

- Full-screen and typewriter modes are "iPad only" (App Store). Compile: the L&L tutorial project's "Exporting and Printing" section (staff pointer above); the knowledge base has "Customising Compile Settings on iOS" (https://scrivener.tenderapp.com/help/kb/ios/customising-compile-settings-on-ios), not read. A search summary: the Compile preview shows total word and character count and exports RTF, Word, FDX, PDF and plain text (second-hand). Teleprompter: not found.

### 2.8 Arabic and mirroring (question 9)

- Not found for the iOS app. The only thing seen is a desktop forum thread (https://forum.literatureandlatte.com/t/right-to-left/22929, in a search summary only): the desktop sets direction under Format > Text > Writing Direction. Whether the iOS app mirrors its binder and sidebar: not found.

### Verdict (Scrivener)

**Confirmed from first-party blog and release notes:** one sidebar slot that swaps Binder, Inspector and Quick Reference; the editor beside it; Expanded sidebar takes "nearly half of the screen". **Not found:** portrait behaviour, widths, what narrows first, Stage Manager. The 2016 pages are old and the iPad layout may have changed; the 2026 forum answer shows a hide-binder icon still in use.

---

## 3. Final Draft on iPad (Final Draft Go; earlier Final Draft Mobile and Writer)

**This section is thin on purpose: Final Draft's own help centre (kb.finaldraft.com) returned HTTP 403 to every fetch** (the Getting Started article for the iPad, "Common Questions about FD Go for iPad", the FD Mobile section index, the "swipe to switch elements" article). The Internet Archive is blocked for this tool. What follows is from the App Store listing, the product page, two reviews and search-result snippets of the help centre (second-hand, marked). **The user guide was not read.**

- Names. The product page (https://www.finaldraft.com/products/final-draft-iphone-ipad/, fetched 2026-10-09) is "Final Draft Go™ for iPad and iPhone", "$3.99USD/month or $19.99USD/year" (and a second price line "$1.99/month or $9.99/year" in the same fetch; which applies to which is not clear). Features listed: "Perfect Format", "Save & Share" (local, Dropbox, iCloud), "Grammarly Integration", "Character Highlight", "Improved Night Mode", "Scriptnotes™", "Title Page", "Revision Tools", "Advanced Reporting" ("Cast Reports, Scene Reports, Location Reports"), "Production Ready" ("Scene Numbering, Omit Scenes, and Colored and Locked Pages"). The page does not mention a Navigator, a Beat Board, Stage Manager or Split View.
- App Store listing (https://apps.apple.com/app/id1614876398 and https://apps.apple.com/tz/app/final-draft-go/id1614876398, fetched 2026-10-09): "Easily change script elements with classic Tab and Enter functionality or through the Elements bar (iPad) or Menu (iPhone)"; "iPhone Scene Navigator allows you to easily jump to different scenes in your script"; "Universal Control" to "Work seamlessly between your iPad and Mac, using your Mac keyboard, mouse, or trackpad." Version notes (as the fetch summarised them; the dates in the summary are out of order and are not relied on): "One-finger swipe to change an element", "Enhanced Magic Keyboard support", "New Acts & Sequences (4-Act) Template", "New Account Creation and Sign-in Process".
- **Navigator / Scene Navigator on iPad:** the listing names a Scene Navigator for **iPhone** only. Whether the iPad app has a Scene Navigator column, an outline or index cards: **not found**. A search summary of the help centre's index (second-hand) lists "Can I rearrange scenes in the Navigator?" and "What's the difference between Index Cards and Scene View?" as articles; they turned up in a search for the Navigator and read as desktop articles (the pages were not opened, so which product they cover is not confirmed), and no article found says the iPad app has them. **Beat Board on iPad: not found.** The product page and listing do not list it.
- Screens. A search-result snippet of the help centre's "Getting Started with the Final Draft Mobile App for the iPad" (https://kb.finaldraft.com/hc/en-us/articles/15575061312404-Getting-Started-with-the-Final-Draft-Mobile-App-for-the-iPad; second-hand, the page not read): the app "will open to a list of scripts, organized by storage location (iPad, Dropbox … or iCloud …)"; "touch the '+' in the upper left corner of your scripts list screen"; once a script is open, tapping the page brings up the keyboard, and "a list of all the element icons shown at the top of the keyboard" changes paragraph types. That is the whole map found: **a scripts list, then one script page with an element bar over the keyboard.**
- Split view. A search summary says Final Draft Go "includes a split-view mode that makes it easy to compare two sections of a script simultaneously". It cites no page and the product page and listing fetched do not say it; the same wording belongs to Final Draft 9/10 on the Mac (`blog.finaldraft.com`, Beat Board and split view). **Not confirmed for the iPad app.**
- Keyboard. Elements bar (iPad) above the keyboard; Tab and Enter change the element; one-finger swipe changes the element (the help article exists, its text not read); "Enhanced Magic Keyboard support" (listing). A published shortcut list: not found.
- Review, second-hand: 9to5Mac, "Final Draft 10 review" (2017-04-21, https://9to5mac.com/2017/04/21/final-draft-10-review-mac-ipad-screenplay-app/, fetched): the iPad app (then Final Draft Writer, $19.99) is a "fully-featured" editor of FDX files that "sacrifice[s] some features"; the review does not say which, and says nothing on the Scene Navigator, Beat Board or panes.
- Reordering and drag and drop: not found for the iPad app. Full-screen instruments (a table-read or Character Highlight view, night mode, reports): the listing names them; how they open: not found. Teleprompter: not found. Arabic: the listing says the app writes "in over 95 different languages" but its interface is "English and Spanish" only; no Arabic UI. Whether the page mirrors for an Arabic script: not found.
- Contrast the studio will want: Final Draft **13 on the desktop** has a Navigator 2.0 ("a set of configurable tables that display a script's scenes, ScriptNotes, characters and other information", help centre snippet, https://kb.finaldraft.com/hc/en-us/articles/27788910080020, second-hand) and the Beat Board. None of that is shown to be on the iPad.

### Verdict (Final Draft)

**Not confirmed.** The iPad app is, on all the first-party text reached, a script list plus one page with an element bar; the Navigator and Beat Board are not shown to exist on it. To settle this the help centre's iPad articles have to be read in a browser; this tool could not.

---

## 4. iA Writer on iPad

### 4.1 The map and the panes (questions 1, 2)

- Three parts, one app on every device. iA Writer quick tour (https://ia.net/writer/how-to/quick-tour, fetched): "The Editor is where you write", "The Library is where you organize files", "The Preview shows how your file will look"; shown on the Mac with "it works much the same on other devices."
- The Library has two panels. iA search summary of its support pages (second-hand): "the Organizer on the left and the File List to the right"; the iPad page "Navigate Your Files" (https://ia.net/writer/support/library/navigation/navigation-ipad, fetched) has "a < button at the top left to go back to the Organizer", "tap a folder to display its contents in the list", "tap a document to open it in the Editor", swipe left on a document for More and Delete, an Edit button for batch move, rename and delete "using the buttons in the bottom bar", and a magnifying glass for Quick Search. It adds: "if you are using a hardware keyboard, the onscreen keyboard may occlude the bottom row of the Library where these buttons exist." So on iPad **the Library is a sidebar-like column that drills from Organizer to File List with a back button**, as the Mail and Notes sidebars do; the page does not give a width.
- Show and hide. iA's shortcut page (https://ia.net/writer/support/basics/shortcuts/keyboard-shortcuts-ipad, fetched): "⌃⌘S: Show or hide Library on iPad"; "⌘R: Show or hide Preview". MacStories on 5.5 (https://www.macstories.net/linked/ia-writer-5-5, fetched, undated): "trackpad support includes the ability to swipe horizontally with two fingers to show/dismiss the Library sidebar." The word "sidebar" is the reviewer's, the shortcut page says "Library."
- Preview beside the editor. iA, "Modify the Preview iPad" (https://ia.net/writer/support/preview/modify-preview/modify-preview-ipados, fetched): "Preview can appear as half of the screen side by side with the Editor or in full screen." "You can select between Split and Full Preview via the Toolbar with the 'template' button." Half width is for writers "who want to keep track of the formatting as they go."
- Toolbars. iA, "Settings iPad" (https://ia.net/writer/support/basics/settings/settings-ipados, fetched): "By default, iA Writer hides the toolbars above and below the Editor and Preview when scrolling." "Maximum Line Length" is a setting. "On iPad, tap the ⚙️ icon at the top-left of the Library to modify settings." "Show/hide Favorites, Smart Folders or Hashtags panels on the main Library screen."
- Windows. MacStories, "iA Writer 5.3 adds multiwindow support" (2019-10-22, https://www.macstories.net/ios/ia-writer-5-3-adds-multiwindow-support-dark-mode-content-block-improvements/, fetched, second-hand): "full set of navigation controls" in the sidebar of every window; two documents side by side in Split View or kept in Slide Over; long-press a document in the sidebar for "Open in New Window"; ⇧⌘N new window, ⇧⌘O Quick Search, ⇧⏎ open in a new window. The Sweet Setup (2019-10-31, https://thesweetsetup.com/ia-writer-ios-13/, fetched): Split View "with other apps, with two iA Writer windows, or use an iA Writer window in Slide Over." Stage Manager and pane widths: not found.
- Newer. App Store listing (https://apps.apple.com/il/app/id775737172, fetched): Version 8.0 ("16 Jun", year not given; 9to5Mac's article is dated 2026-06-17): "Liquid Glass" refresh, "Document Outline navigation", "Command Palette", a Library compact layout; version 7.2: "New tree navigation" for the library, folder expansion, drag-and-drop file moving. Search summary of 9to5Mac (second-hand): Document Outline is built into Search, opened with ⇧⌘O as "a pane with both functions"; the Command Palette has "a command icon on mobile" and ⇧⌘P on the Mac. Which edge the outline sits on: not found.
- Not found: whether the Library pushes or floats over the editor in portrait; what hides first.

### 4.2 The inspector (question 3)

- None. iA Writer has no properties panel. The nearest things: Stats (opt-in, `phone-writing-screen-precedents.md` §2; "Stats iPhone" page, the iPad page was not read) and the Document Outline in Search (8.0).

### 4.3 Reference beside the writing (question 4)

- Two editors by windows (above); Preview beside the editor. A research document beside the writing: only another window, "Open in New Window".

### 4.4 Bottom panels (question 5)

- None. The toolbars above and below the editor hide on scroll; the Library has a bottom bar in Edit mode (above).

### 4.5 The keyboard (question 6)

- Keyboard Bar, iA "Settings iPad": "appears above the software keyboard and provides shortcuts to common functions." A primary page for the iPad keyboard bar returned 404 (https://ia.net/writer/support/ipados/keyboard-bar); search-summary details are in `phone-writing-screen-precedents.md` §5.
- Published shortcut list, full: https://ia.net/writer/support/basics/shortcuts/keyboard-shortcuts-ipad, fetched. Groups: Files (⌘N, ⇧⌘N), Quick Search (⇧⌘O; ⏎; ⇧⏎), Navigation (⌃⌘← and ⌃⌘→ previous and next document), Interface (⌃⌘N appearance, ⌃⌘S Library, ⌘R Preview), Editing structure (⌘1-6 headings, ⌘L lists, ⌥⌘↑ and ⌥⌘↓ move the line), formatting (⌘B, ⌘I, ⌘K), Focus (⌘D Focus Mode, ⇧⌘D Syntax Highlight, ⌥⇧⌘D Style Checking), Copy (⌥⌘C formatted, ⇧⌘C as HTML, ⌃⌘C as Markdown), Find (⌘F, ⌥⌘F, ⌘G), Text size (⌘+, ⌘-, ⌘0).

### 4.6 Reordering and drag and drop (question 7)

- 7.2 notes: drag-and-drop file moving in the Library tree. "⌥⌘↑ / ⌥⌘↓ move selected line up / down" reorders text by keyboard. The organise page (https://ia.net/writer/support/library/organize/organize-ipad, fetched) says nothing on drag and drop or reordering (it names Edit and long-press only).

### 4.7 Full-screen instruments (question 8)

- Preview full screen (above). Focus Mode, Typewriter: in "Settings iPad". Stats: see §4.2. A teleprompter: not found. Export and publish: not read.

### 4.8 Arabic and mirroring (question 9)

- Not found on any iA page. App Store listing: English plus French, German, Italian, Japanese, Korean, Portuguese, Russian, Simplified and Traditional Chinese, Spanish; no Arabic interface. A search for iA and right-to-left returned only another product (Zoho Writer).

### Verdict (iA Writer)

**Confirmed:** the Library as a drill-down column (Organizer, then File List), shown and hidden by ⌃⌘S or a two-finger swipe; Preview as half the screen beside the editor or full; every extra editor is a window. **Not found:** widths, portrait behaviour, push or float.

---

## 5. Obsidian on iPad

### 5.1 The map and the panes (questions 1, 2)

- Obsidian Help, "Sidebar" (https://obsidian.md/help/sidebar, formerly help.obsidian.md/sidebar; fetched 2026-10-09): "Obsidian has two sidebars: a left sidebar and a right sidebar". On "desktop and larger tablets, the left sidebar includes the Ribbon," while on "mobile and smaller tablets, the sidebars are collapsed by default." The help does not say what makes a tablet "larger" or "smaller"; no width is given. **Not found:** the threshold.
- Opening a hidden sidebar on "mobile and smaller tablets": "Swipe left or right"; "Select the left expand icon (left sidebar only)"; the "Toggle left" or "Toggle right" Command palette options (same page).
- Pinning. The product's changelog (each fetched 2026-10-09): mobile "1.0.4" (page at /changelog/2021-07-29-mobile-v0.1.4/): "Added a way to pin sidebars for tablet mode." 1.8.7 (2025-02-18; per a search summary): a regression "with sidebar pinning not being available on tablet" fixed. 1.9.0 (2025-05-21): "Minor fixes to the layout when sidebars are pinned on tablet"; "Added `Ctrl-Tab` and `Shift-Ctrl-Tab` to switch between tabs on iPad"; "Fixed toolbar placement on iPad when using Stage Manager or the floating keyboard"; "Ensure the sidebar collapses after opening a file from the file explorer"; "App now resizes correctly in split-screen mode." 1.13.0 (2026-05-28) and 1.13.4 (2026-07-30): "Tablet: Press-and-hold to resize splits and pinned sidebars"; "Tab switcher: Drag and drop tabs to reorder them." So on a tablet **a sidebar can be pinned (docked beside the notes, pushing them) or left collapsed (opened by swipe or button, and collapsing after a file opens)**, and a pinned sidebar and the splits are resizable by press-and-hold. The pinning control's place on screen: not found.
- Stage Manager and windows, user reports (forum, not staff): "Sidebar controls obscured on iPadOS when app is windowed" (https://forum.obsidian.md/t/sidebar-controls-obscured-on-ipados-when-app-is-windowed/108108, fetched): iPadOS 26's window controls overlap the sidebar button "covering the vault name"; "If the sidebar isn't pinned, the button to access the sidebar again is covered" (2025-11-17); a moderator, 2026-01-05: "will be fixed 1.11.4." The same sort of report for Split View (search results, second-hand): the layout reverting to full-screen after switching apps. Pane widths: not found.
- The navigation bar on mobile: Obsidian Help, "Mobile" (https://obsidian.md/help/mobile, fetched): back and forward, new note and note switching, "how many tabs are currently open", and a menu; "On mobile, you can manage open tabs from the tab counter in the Navigation bar" (Help, "Tabs", https://obsidian.md/help/tabs). A "row of icons at the bottom of the app" (the mobile toolbar) while editing; "swipe left and right on the toolbar to reveal more actions"; a "Quick Action" on pull-down.

### 5.2 The inspector (question 3)

- No inspector as such. The sidebars hold plugin tabs ("Backlinks", "File explorer"; Help, "Sidebar"); a tab can be dragged into a sidebar to pin ("To pin or unpin a tab to the sidebar, drag the tab over to or from the sidebar"; "multiple tab groups in the sidebar"). A properties tab is one of those tabs; its iPad behaviour: not found. A user's complaint (forum 109913, search summary only): with two notes in split, swiping the right sidebar open makes the other note active, so users pin the sidebar.

### 5.3 Reference beside the writing (question 4)

- Splits. Help, "Tabs": "Right-click a tab and select Split right or Split down to create a new tab group with that tab." "Linked views are tabs that reference a different tab." A forum thread "How to split panes on mobile" (search result, not read) is summarised as splitting having been removed on phones but working on tablets (second-hand). The press-and-hold resize note above confirms splits on tablets. How the split is made by touch on an iPad: not found on a help page.

### 5.4 Bottom panels (question 5)

- None. The only bottom element is the mobile toolbar of icons above the keyboard and the navigation bar (phone).

### 5.5 The keyboard (question 6)

- The mobile toolbar (a scrollable row of actions, user-configurable; Help, "Mobile"). iPad hardware shortcuts found: ⌃Tab and ⇧⌃Tab (1.9.0). A published iPad shortcut list: not found.

### 5.6 Reordering and drag and drop (question 7)

- 1.13: "Tab switcher: Drag and drop tabs to reorder them." Dragging tabs to and from the sidebar (Help, "Sidebar"). File explorer reordering by touch: not read.

### 5.7 Full-screen instruments (question 8)

- Not found; Obsidian has no teleprompter or presenter mode in the pages read.

### 5.8 Arabic and mirroring (question 9)

- Obsidian developer docs, "Right to left" (https://docs.obsidian.md/Plugins/User+interface/Right-to-left, fetched): "If the user selects an RTL language, the app interface is automatically reversed, and a `.mod-rtl` class is added to the `body` element." "When editing a file, the `dir` attribute is set to `rtl` or `ltr` per line on `.cm-line` elements by detecting the first strongly directional character." The 1.6 desktop changelog (2024-06-07, https://obsidian.md/changelog/2024-06-07-desktop-v1.6.2/): "The interface direction is now mirrored when the app is set to an RTL language." Whether the mobile sidebars and swipe edges mirror: the page "does not contain any information about sidebars or mobile-specific RTL handling": **not found for iPad.**

### Verdict (Obsidian)

**Confirmed (first party):** two sidebars, collapsed by default on mobile and smaller tablets; swipe, an expand icon or a command opens them; sidebars can be pinned on a tablet and resized by press-and-hold; splits exist on tablets; the interface mirrors when set to an RTL language. **Not found:** the tablet-versus-smaller-tablet threshold.

---

## 6. Final Cut Pro for iPad (a multi-pane studio reference)

Apple's own guide, read 2026-10-09 (fetched through a summarising tool; quotes are the tool's quotes of the page). The guide's current version is "Final Cut Pro for iPad 3.4" (What's new page, https://support.apple.com/guide/final-cut-pro-ipad/dev1fcc8d09e/ipados).

### 6.1 The map and the panes (questions 1, 2, 5)

- Two screens. "Intro to the interface" (https://support.apple.com/guide/final-cut-pro-ipad/intro-to-the-interface-devff3388f83/ipados): the **Projects screen** is "where you can open a project, see video previews of your projects, create a new project, and manage settings"; the **Edit screen** is "the main workspace where you assemble your clips and edit your video." Projects screen (https://support.apple.com/guide/final-cut-pro-ipad/projects-screen-dev0e211adbf/ipados): "a list of all your projects on the left, and a preview of the selected project on the right"; "tap Edit to open the Edit screen"; "a sidebar to manage your app and subscription settings, and to get app help and support."
- The Edit screen (https://support.apple.com/guide/final-cut-pro-ipad/edit-screen-dev3de99654f/ipados): the **browser** is "in the upper-right corner" and "switches between two views" (Media browser, Content browser, from toolbar buttons); the **viewer** is "at the top of the Edit screen"; the **Magnetic Timeline** is "at the bottom of the Edit screen"; the **inspector**: "Tap Inspect in the lower-left corner of the screen to open the inspector on the left side of the Edit screen." So the arrangement is **viewer top (left), browser upper right, timeline across the bottom, inspector as a left column opened by one button.**
- Customise (https://support.apple.com/guide/final-cut-pro-ipad/customize-the-edit-screen-dev8b472bcb8/ipados): the browser is hidden by deselecting its toolbar button ("When both media and content browser buttons are deselected, the browser becomes hidden"); the inspector: "tap Inspect in the lower-left corner of the screen to show or hide the inspector"; resizing: "drag the resize handle … at the top-left corner of the browser left or right" and "drag the resize handle … at the top of the timeline up or down." The menu bar: "tap Final Cut Pro at the top left" or "swipe down from the top of the screen."
- Shortcuts for the panes (https://support.apple.com/guide/final-cut-pro-ipad/dev2fb3e1503/ipados): "Command-4 … Show or hide the inspector"; "Control-Command-S … Show or hide the sidebar"; "Control-I … Show or hide information about the clip"; shortcuts are searchable "use the menu bar" (a search summary adds: press and hold Command to list them, second-hand).
- Orientation. "Switch between landscape and portrait orientation" (https://support.apple.com/guide/final-cut-pro-ipad/switch-landscape-portrait-orientation-dev36e762f52/ipados): "The Final Cut Pro interface adjusts to fit the new orientation." Two screenshots, no text on what moves. The App Store listing (https://apps.apple.com/us/app/-/id1631624924): "Expand your editing workflows with support for portrait orientation on your iPad". **What moves in portrait: not found in text.**
- Stage Manager and external display. The listing: "Extend your workspace by connecting an external monitor to view and play back your edits"; a fetch summary of the listing says the app works with Stage Manager and one reviewer noted export dialogs "will frequently close" (a user review). Apple's guide has a topic "Use an external display"; the page was not read. Split View and Slide Over for this app: not found.
- Narrowing order, pane widths: not found.

### 6.2 The inspector (question 3)

- Left side, one button, same button hides it (above). Apple: "the area on the left side of the Edit screen where you can view or modify the attributes of a clip selected in the browser or timeline" (search summary of the guide, second-hand); it holds clip speed and opacity, transform (scale, position, rotation), audio settings and effects, and effects added from the content browser, "Audio Effects section at the bottom of the inspector". It acts on the selected clip.

### 6.3 Reference beside the writing, drag and drop, the keyboard (questions 4, 6, 7)

- The browser is the reference beside the timeline; dragging a clip from the browser to the timeline adds it (the guide's editing pages were not read). The keyboard: "Connect a keyboard to access powerful key commands" (listing); five shortcut categories (Editing, Effects, Navigation and playback, View, General). The jog wheel (More menu, then Jog Wheel) is a touch-only control with no Mac equivalent.

### 6.4 Full-screen instruments (question 8)

- Not found as a presenter mode; the viewer takes the top of the screen. Live Drawing with Apple Pencil on top of footage (listing).

### 6.5 Arabic and mirroring (question 9)

- The listing gives English plus French, German, Italian, Japanese, Korean, Portuguese, Simplified and Traditional Chinese, Spanish. **No Arabic interface.** (A search for the app's languages returned an older seven-language list; the listing read is the current one.)

### Verdict (Final Cut Pro for iPad)

**Confirmed:** a project list screen apart from the editing screen; on the editing screen the timeline is a bottom region with a drag handle on its top edge, the browser a resizable right-hand column that hides from toolbar buttons, the inspector a left column from one button at the lower left, shortcuts for the inspector (⌘4) and sidebar (⌃⌘S). **Not found:** what portrait does.

---

## 7. Logic Pro for iPad (a multi-pane studio reference)

Apple's guide, read 2026-10-09 (fetch summaries; two pages returned only a table of contents, so the positions below rest on the Sound on Sound review and Apple's search snippet, not on a fetched Apple paragraph).

- Working areas. Apple, "Working areas in Logic Pro for iPad" (https://support.apple.com/guide/logicpro-ipad/working-areas-lpip878dfe7e/ipados, fetched): Tracks area, Live Loops, Browser, Inspector, Fader, Plug-ins area, Mixer, Editors (Audio, Piano Roll, Session Player, Step Sequencer); the "View Control Bar" controls which show; "multiple sections share the same physical space."
- Positions and swapping. Search-result snippet of Apple's guide (second-hand): "buttons to show and hide the Browser, inspector, Fader, editors, Plug-ins area, Mixer, and Play Surfaces are on the view control bar, located along the bottom of the Logic Pro interface"; "If the Browser is open and you tap the Inspector button, the Browser closes, and the inspector opens in the space previously occupied by the Browser"; "you can quickly close all working areas except the Tracks area (or Live Loops grid) by double-tapping the view control bar, and reopen them by double-tapping it again."
- Sound on Sound review (Mark Wherry, November 2023, https://www.soundonsound.com/reviews/apple-logic-pro-ipad, fetched, second-hand): a "Control Bar" with transport at the top; "the Tracks area or Live Loops grid" as the main display; the "View Control Bar" along the bottom; "the left side can display the Browser or Inspector alongside a 'tall, thin Fader view, giving you a channel strip-like control for the currently selected track'"; "the lower portion accommodates the Plug-ins area, Mixer, or Editor" (Audio, Piano Roll, Drummer, Step Sequencer depending on the Region). Region automation lives in the Editors area, which gives "a separate and larger area."
- So: **left column swaps Browser and Inspector (one at a time), lower region swaps Plug-ins, Mixer and Editors (one at a time), a thin Fader strip beside the selection, a bar of toggles at the foot of the screen.** This agrees with the older corpus entry `bottom-panels-across-studios.md` (the DAW puts a detail editor under the tracks).
- The inspector "follows your selection" and shows channel strip, region or track parameters (Apple's Inspector page; the fetched text was a table of contents plus a summary, **second-hand**). Tabs: not found.
- Drag and drop: the gestures page lists "Reorder tracks", "Reorder channel strips" and "Reorder plug-ins in the Plug-ins area" (a table of contents; the gestures themselves were not shown).
- Keyboard, Stage Manager, external display, portrait, widths, Arabic: not found in the pages read. The guide page exists in Arabic (a search result showed Apple's FCP iPad shortcuts page under an `ar-ae` address), which says nothing about the app's own interface; **not found** whether either app mirrors.
- Verdict: **Confirmed** for the swap rule and the bottom toggle bar (Apple snippet plus Sound on Sound). Positions of the right-hand areas in the Apple fetch summary (Plug-ins and Mixer "on the right") disagree with the review (lower region); the review is followed here and the disagreement is noted.

---

## 8. Affinity Designer and Publisher on iPad (a multi-pane studio reference)

- Affinity Help, Designer 2 for iPad, "Interface Visual Reference" (https://affinity.help/designer2ipad/English.lproj/pages/Workspace/interface.html and the en-US twin, fetched 2026-10-09): shared by the Designer, Pixel and Export personas: Home; Persona Menu ("switching between different workspaces"); Edit Menu; "Studio panels: Layers, Adjustments, Colour, and Navigator panels"; a Context Toolbar ("tool-specific options that vary by selection"); Helper ("Touch and hold to display tooltips"); Deselect; Delete; Command Controller ("toggleable modifier system for altering tool behavior", toggled from the Document Menu). The Studio panel icons "will be scrollable to accommodate all panel icons (except 12.9" iPad Pro)"; the Context Toolbar "may be scrollable for tools offering many options (except 12.9" iPad Pro)."
- Publisher 2 for iPad (https://affinity.help/publisher2ipad/en-US.lproj/pages/Workspace/interface.html, fetched): Studio panels "Pages panel, Text panel, Resource Manager panel and Preflight panel"; the Pages panel opens by "tapping its icon".
- **Positions disagree between this pass's fetches.** One summary put the Studio panels on the left and the Context Toolbar at the bottom; another put the Studio panels on the right and the Tools panel upper left; a search summary said the Context Toolbar sits at the bottom. The page's images carry the positions and the fetch tool cannot read images. **Not settled; look at the page in a browser.** What is firm: the studio's panels are an icon strip that scrolls on small iPads and does not need to on the 12.9-inch, so **the arrangement is sized by the screen, not the window**; a separate Tools panel; a Context Toolbar.
- Panel show/hide, docked versus popover, the keyboard, Stage Manager, drag and drop, Arabic: not found. The Studio page (https://affinity.help/designer2ipad/en-US.lproj/pages/Workspace/studio.html) returned HTTP 403.
- Affinity by Canva, the new single app: a search summary (second-hand; tbreak, jasondeegan, footagesecrets) says users can "rearrange panels", "save multiple setups" ("studios") and "share their custom studios", and "the iPad version is set to release in 2026". Whether the iPad version has shipped: **not found.**

## 9. Figma on iPad

- Figma Help, "Guide to the Figma mobile app" (https://help.figma.com/hc/en-us/articles/1500007537281-Guide-to-the-Figma-mobile-app, fetched): both iPad and phone pan and zoom Figma Design files; "You can view and edit FigJam boards on the go within the Figma iPad app"; FigJam on iPad has Apple Pencil drawing. Figma Help, "FigJam for iPad" (search result; fetched summary): "FigJam for iPad is moving to the Figma app. We will be retiring our FigJam for iPad app on January 8, 2026." A system-requirements article (listed in the same search result, not opened) is summarised as "iPad support[s] viewing Figma Design files and editing FigJam files."
- So **Figma Design has no editor on iPad** on these pages; what exists is a viewer with comments and the FigJam board editor. Panels (layers, properties) on iPad: not found. No layout facts.

## 10. Notion on iPad

- Notion's help pages "Navigating with the sidebar" (https://www.notion.com/help/guides/navigating-with-the-sidebar) and "Notion for mobile" (https://www.notion.com/help/notion-for-mobile), fetched 2026-10-09: **no iPad or tablet layout text**. The mobile page says "There are no columns on mobile. Any column structure that you created on desktop will be collapsed to a single column," and does not separate phone from tablet.
- Release note "Better iPad app", 2020-04-07 (https://www.notion.com/releases/2020-04-07, fetched, the product's own): "Keep your sidebar open when you're working in landscape orientation. It'll close automatically when you rotate your tablet to portrait orientation." "View multiple columns. While you can't create columns on tablets quite yet, you can now see them on your tablet after creating them on desktop." "Try Ctrl/cmd + \ to open and close the sidebar." "Menus such as the Share menu, ••• menu, Quick Find, and Notifications now open in a pop-up window instead of full-screen." A third-party summary (uno.notion.vip, not read) says later releases added full-width pages and Slide Over and multitasking. A third-party guide (thebricks.com, a search snippet) says in the tablet layout "there is a button to open the sidebar … in the upper-left corner." Both second-hand and older than the app's current build; **the current iPad layout was not found on a first-party page.**
- Inspector, bottom panels, teleprompter, drag: not found for iPad. A search snippet (third-party) says a block moves on iPad by tapping the six-dot handle, then holding and dragging.
- Arabic: not read.

## 11. Craft on iPad

- Craft Help, "Navigation" (https://support.craft.do/en/introduction/navigation, fetched): "On iPad the same menu is labeled **Customize Sidebar**, except in narrow split-screen windows, where it is labeled **Customize Home**." Sidebar sections can be switched on and off and reordered "using drag handles"; Quick Access can show Recents, Starred or None; "Table Of Contents" opens "a panel containing tasks, attachments, and page info accessible via icons at the top." Craft Help, "Tabs" (https://support.craft.do/en/introduction/navigation/tabs.md, fetched): "On iPad, tabs always appear in the sidebar above your main navigation. Each open document is listed as a tab."
- So Craft has **one sidebar on iPad that holds both open tabs and the navigation, and the app changes a label when the window is a narrow split.** Widths, a second pane, Stage Manager, split view of two documents, the keyboard: not found.

## 12. GoodNotes

- Not researched. The brief said "only if relevant"; its arrangement (a document list and one page canvas) adds nothing the products above do not show.

---

## Where they agree, and where they differ

Arrangement facts as the sources state them. A cell reads "not found" where no page reached stated it. Sources are in the sections above.

| Product | Columns in landscape | Columns in portrait | What hides first / how a pane is shown and hidden | Where the inspector lives | Docked or overlay | Bottom panel |
|---|---|---|---|---|---|---|
| Ulysses | up to three named panes (library, sheet list, editor); "as many panes as will comfortably fit" on a large iPad (2017); dashboard resizable beside the sheet list (v40) | not found | states are "three panes, two panes, editor only"; ⌘1, ⌘2, ⌘3; horizontal swipe; "Editor Focus" ⌘. | the dashboard: four views from a toolbar gauge icon (Overview, Navigation, Attachments, Annotations); sits beside the sheet list in v40 | panes docked beside the editor; dashboard docked and resizable (implied); iPhone dashboard is an overlay | none |
| Scrivener | editor plus one sidebar slot | not found | the sidebar is a slot that swaps Binder, Inspector and Quick Reference; a button closes it; "Expanded" takes nearly half the screen | in the sidebar slot, replacing the Binder ("i" button or tap and hold) | docked beside the editor (Quick Reference "alongside your writing") | none (a word count in the footer) |
| Final Draft Go | not found (a script list, then one page with an element bar) | not found | not found | not found; no Navigator or Beat Board shown for iPad | not found | none |
| iA Writer | Library (Organizer, then File List) beside the editor, Preview as half the screen or full | not found | Library: ⌃⌘S or two-finger swipe; Preview: ⌘R; toolbars hide on scroll | none | Library as a sidebar; Preview split side by side; push or float not found | none |
| Obsidian | two sidebars (left, right) plus the note area in splits; pinned or collapsed | collapsed by default on "mobile and smaller tablets" | swipe, expand icon or command; collapses after a file opens; press-and-hold resizes pinned sidebars and splits | right sidebar tabs (plugin tabs), pinned or opened | pinned = docked; unpinned = opened over/in place by swipe (the push or float of the unpinned one: not found) | none (a toolbar of icons above the keyboard) |
| Notion | sidebar open in landscape (2020 release note) | sidebar closes in portrait (2020) | sidebar opens and closes by ⌘\ (2020 note); menus open as pop-ups | not found | not found | none |
| Craft | one sidebar with open tabs on top of the navigation | not found | a narrow split window relabels the sidebar menu "Customize Home" | a Table Of Contents panel (tasks, attachments, page info) | not found | none |
| Final Cut Pro for iPad | viewer (top), browser (upper right), inspector (left), timeline (bottom) | "interface adjusts to fit"; what moves not found | browser: toolbar buttons; inspector: Inspect button or ⌘4; sidebar: ⌃⌘S | left column from one Inspect button, acts on the selected clip | docked, resizable by handles | the Magnetic Timeline across the bottom, resized by a handle on its top edge |
| Logic Pro for iPad | Tracks area centre; left column swaps Browser and Inspector; lower region swaps Plug-ins, Mixer and Editors; thin Fader strip | not found | a bar of toggle buttons at the foot; double-tap it to close all but Tracks | Inspector in the left column, follows the selection | docked, one thing per slot | the lower region (Mixer, Editors, Plug-ins) |
| Affinity (Designer, Publisher 2) | tools, Studio panel icon strip and a Context Toolbar; positions not settled | not found | the Studio strip scrolls on small iPads, not on the 12.9-inch | Studio panels (Layers, Adjustments, Colour, Navigator; Pages, Text and others in Publisher) | not found | not found |
| Figma | no Design editor on iPad (view and comment; FigJam editing) | n/a | n/a | n/a | n/a | n/a |

### Where the sources agree

- The three products with a project of many parts name the same three surfaces: a list or tree of what the project holds, the writing or editing surface, and a properties or dashboard surface. Ulysses: library, sheet list, editor, dashboard. Scrivener: Binder, Editor, Inspector. FCP: browser, viewer, timeline, inspector.
- The inspector is a left column in the two studio references with a selection on a canvas (Final Cut, Logic). Among the writing apps it is swapped into the list's slot (Scrivener), opened from a toolbar icon (Ulysses; since version 40 it can sit open beside the sheet list), or absent (iA Writer; Obsidian has sidebar tabs).
- A pane's hide and show has one control and one keyboard shortcut in each product that publishes it: Ulysses ⌘1-3, iA Writer ⌃⌘S and ⌘R, Notion ⌘\, Final Cut ⌘4 and ⌃⌘S.
- A second document is a window or a swap, not a new pane built in: Ulysses (Open in New Window, Split View), iA Writer (Open in New Window), Scrivener (Quick Reference swaps into the sidebar slot).
- No writing app has a bottom panel; both studio references (Final Cut, Logic) put their time or detail region at the bottom of the screen.

### Where they differ

- Whether the extra pane pushes or floats: Ulysses (panes beside, dashboard overlay on iPhone), Obsidian (pinned docks, unpinned opens on top), iA Writer and Scrivener (not stated).
- Whether the pane that gives way is the first one or the last: Scrivener swaps the list for the inspector; Logic swaps the Browser for the Inspector; Ulysses and Obsidian hide the library or sidebar with a swipe.
- Window size versus screen size: Craft and Obsidian name a window or tablet size; Affinity sizes the panel strip by the 12.9-inch screen; Final Cut and Logic state none; Notion keyed it to orientation in 2020.
- Reordering by drag: Scrivener in edit mode (press and hold the drag indicator); Obsidian drags tabs (1.13) and tabs to a sidebar; iA Writer's version 7.2 notes name drag-and-drop file moving in the Library tree; Ulysses sheet reordering is second-hand only; Logic lists reorder tracks, channel strips and plug-ins (titles only).
- Arabic: Obsidian mirrors its interface and sets direction per line; Ulysses, Final Draft Go, Final Cut Pro for iPad and iA Writer list no Arabic interface; Scrivener, Logic, Notion (this pass), Craft: not found.
- Disagreements inside the sources: Ulysses' one-finger swipe (help page) against a search summary's two fingers; Affinity's panel positions; Logic's right-hand areas.

---

## Not found, in one place

- Ulysses: pane widths, what hides first, portrait layout, whether the dashboard docks on the right on iPad, a read keyboard-shortcut page (404), Stage Manager.
- Scrivener: pane widths, portrait layout, what narrows first, Stage Manager, two windows, the inspector's tabs on iPad, current RTL behaviour, any 2025-2026 first-party description of the iPad layout.
- Final Draft: the whole of the iPad help centre (HTTP 403); the Navigator, Beat Board and split view on iPad; the keyboard list.
- iA Writer: how the Library sits in portrait, the keyboard bar page (404), widths, Arabic.
- Obsidian: the "larger tablet" threshold, where the pin control sits, iPad shortcut list.
- Final Cut: what portrait changes, the external display page's text, widths.
- Logic: positions from an Apple paragraph (fetches returned tables of contents), the inspector's tabs, gestures, languages.
- Affinity: panel positions (images), show/hide, the Studio page (403), whether the new iPad app has shipped.
- Notion: the current iPad layout on a first-party page. Craft: widths, a second pane. Figma: any iPad panel layout. GoodNotes: not researched.

## Also noticed

- Two Apple HIG facts already in `the-tablet-sidebar-and-split-layouts.md` bear on these results: that pass could not read the HIG's size-class table, and this pass found no product that states a width in points for its panes either. The only width numbers found anywhere are Scrivener's "nearly half of the screen" and Material's 360dp (from the earlier record).
- Obsidian's moderator promised a fix in 1.11.4 for the iPadOS 26 window controls covering the sidebar button (2026-01-05). Any studio button placed at the top-leading corner of a windowed iPad app has the same exposure.
- iA Writer's help page warns that the on-screen keyboard "may occlude the bottom row of the Library where these buttons exist" with a hardware keyboard: a bottom bar and the keyboard collide.
- Ulysses has asked for Arabic since 2022 and lists none; Final Cut for iPad lists none either. Obsidian is the one studio-style product found that mirrors its interface.
- The fetch tool returns a summary, not the page, and twice produced a layout claim a second fetch of the same page contradicted (Affinity, Logic). Positions should be taken from a browser look, not from this file alone.

