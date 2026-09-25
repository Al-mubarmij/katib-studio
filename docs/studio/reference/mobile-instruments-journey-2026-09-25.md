# The studio's instruments on a phone and a tablet: the journeys

_Pass C of the mobile grounding (brief: `scratchpad/mobile-grounding-brief-2026-09-25.md`). Written 2026-09-25 by Opus 5.5, a subagent. Read only on the repository. Each section was written to disk as it landed; `progress.md` holds the order._

## How to read this file

For each job the writer does with one of the studio's instruments, this file gives:

1. **The precedents' paths**, on a phone and on a tablet, with counts: taps, screens (a new screen, sheet or menu is one), typed fields, and the reach where a source states it. Every step names its app and its source.
2. **The path the studio should take**, and what it copies from whom.
3. **How it meets the desktop path.** A project opened on a desk and then on a phone is the same project with the same words: same records, same commands (`commands.ts`), same files out.

Pattern records are in `patterns/`, journey records in `journeys/`, the audit of today's shell in `mobile-instruments-audit-2026-09-25.md`. The raw evidence each section rests on is in `mobile-instruments-evidence-2026-09-25/`, one file per topic, each quoting its sources with their addresses and the date read.

**Counting rule.** A tap is one press on a control. A screen is anything new that takes the view: a page, a sheet, a menu, the system share sheet, a system picker. Typing is counted as typed fields, not keystrokes. "Reach" is stated only where the source states it; no source read gives thumb-zone numbers (`research/touch-targets-gestures-and-responsive-strategy.md` §1: "no authoritative numeric answer found"), so this file never invents one.

**Sources shared with Pass A.** Apple's Human Interface Guidelines pages were read on 2026-09-25 through Apple's own JSON endpoint (`developer.apple.com/tutorials/data/design/human-interface-guidelines/<page>.json`), as Pass A saved them in `scratchpad/mobile/a-shape/sources/`; Material 3 pages through the `r.jina.ai` reader, in the same folder. This file cites each by its public address. Pass C wrote none of those files.

**The web search budget.** The session's web-search allowance ran out at the start of this pass (200 of 200). Everything below was read by fetching known first-party addresses directly, or by the evidence agents doing the same. Where a page could not be reached without a search, the item says "not found" and names what was tried.

## Where the studio stands, for Pass C's part

Read from the code on 2026-09-25 (details and line numbers in the audit):

- **The shape.** At `max-width: 37.5rem` (`shared/useCompactShell.ts:16`) the editor shows one of four areas, chosen by a bottom bar (`pages/editor/MobileTabBar.tsx:31-36`): Write, Navigator, Inspector, Shelf. The Canvas and every project view share "Write". There is no area for the hand-off, the deliverables or any instrument; each is reached through the Navigator's tree into the stage, or through the Menu sheet.
- **The instruments are the desktop's surfaces in one column.** No instrument has a compact branch of its own. The only compact rules in the app are the shell's (`editor.css:470-522`), the library's, and the ad card's measure (`adCards.css:31,52`, a width, not a branch). What each instrument does at 375px is whatever its desktop CSS does when its container is narrow: the shot list is a 44rem table in a sideways scroller (`deliverables.css:192-201`); the materials pane stacks under the writing at up to 60% of the height with no divider (`materials.css:732-764`); the teleprompter keeps its desktop gear popover and its desktop keys.
- **Files out are browser downloads only.** Every export goes through `shared/download.ts` (`<a download>` on a Blob URL). Nothing calls the Web Share API (no `navigator.share` anywhere in `apps/studio/src`).
- **Nothing keeps a phone's screen awake**, nothing asks for full screen except the Preview lens (`PreviewLens.tsx:344-351`), and nothing locks orientation.
- **Files in** are two `<input type="file">` controls, both for text documents (`BriefView.tsx:365`, `BackCatalogueImport.tsx:78`). A material can only be pasted today; ADR 0244 (MB-1, planned) adds files, web addresses and drop.
- **On the public deploy a phone sees the wall** (ADR 0150), so none of this reaches a phone writer today. The desktop journey records for these instruments say so: `journeys/takes.md` ("On a phone: the wall"), `journeys/adding-a-material.md` and `journeys/removing-a-material.md` ("On a phone: not found"), `journeys/reading-a-material-beside-the-writing.md` ("On a phone … Sources: not found"), `journeys/invited-by-email.md` (the phone gets the wall with the link used up).

### What the main session saw on the live shell (folded in 2026-09-25)

From `reference/first-hand-phone-walk-2026-09-25.md` (the main session's walk of a local build at 375 by 812, Android Chrome user agent, touch, dark theme, measured with `getBoundingClientRect`). The findings on Pass C's instruments:

- **Hand off has no place in the bar.** "Hand off" (the project bar's trailing control) opens the hand-off page, and the bottom bar keeps "Write" selected. The bar shows the wrong place.
- **The hand-off page has about 300px to read.** The recovery banner covers its top; a pinned footer takes the bottom 20% ("1 document · 9 files · about 3 KB · youtube-video-2026-09-25/ inside YouTube video — 2026-09-25.zip" and "Make the folder").
- **"Make the folder" downloads a zip.** It does not use the phone's share sheet, and nothing says where the file goes.
- **Nothing on the hand-off page is wider than the screen** (`scrollWidth` equals the width). The page is readable; it is the desktop page, in one column, under three bars.
- **The Shelf's Findings fill the screen** with the desktop's filter pair, Role and Condition, side by side, a desktop collapse chevron, and a 28px black strip above the bar.
- **The Inspector** replaces the page (not a sheet, against ADR 0110 §2), keeps the "PROPERTIES" header and chevron, and its tabs Inspector, Comments and Craft; its cards keep their uppercase eyebrows (SECTION, KEYWORDS, SOURCES, TAKES). Takes and sources, two of Pass C's instruments, live in these cards.
- **The Navigator's tree stops at "Packaging"** inside a 406px dock with black below it; Deliverables, Materials, Names and terms and Keywords (16 rows) are reachable only by scrolling a half-height box. Every instrument that is a tree row (the Brief, Packaging, Deliverables and each of its nine outputs, every material) sits in or below that cut.
- **Three bars before the page, 149px**, and the recovery banner's 129px on top: an instrument opened into the stage starts at 40% of the screen.

This agrees with the code reading above and adds three things the code alone did not show: the wrong current place on the bar, the height lost to the banner and the pinned footer, and the tree cut above the instruments' rows.

---

## 1. The teleprompter on a phone and a tablet

Evidence: `mobile-instruments-evidence-2026-09-25/prompter.md` (Sonnet agent, 2026-09-25; every line quotes its source) and this pass's own reads of Apple's Pages, Keynote and Speakflow pages, below. The corpus's `research/teleprompter-apps-and-view-controls.md` (2026-08-23) was reused, not re-fetched.

### What the job is on the desk

The Teleprompter is a read lens (View ▸ Lenses; ADR 0036, options ADR 0083). The script scrolls at the studio's speaking clock times a multiplier; a head row carries Play, Restart, the type-size stepper, Previous/Next section and a Settings gear whose flat popover holds Cue line, Focus current line, Countdown before play, Mirror, and the Speed, Line spacing, Column width, Reading theme, Text alignment and Diacritics choices (`TeleprompterLens.tsx:805-1040`). Keys: Space plays and pauses, Up/Down change speed, `[`/`]` or Page Up/Page Down jump a section, Home goes to the top, Escape closes the gear or goes to the top (`TeleprompterLens.tsx:702-753`).

### The precedents on a phone and a tablet

**Apple Pages, Presenter Mode (iPhone and iPad, the same on both).** Apple's own writing app ships a prompter inside the document. Pages User Guide for iPhone, "Use presenter mode", https://support.apple.com/guide/pages-iphone/use-presenter-mode-tan9564fba6b/ios, and for iPad, https://support.apple.com/guide/pages-ipad/use-presenter-mode-tan9564fba6b/ipados, both read 2026-09-25:
- "tap the More button at the top of the screen, then tap Presenter Mode."
- Manual reading: "Swipe up".
- Automatic: tap the Presenter Settings button, turn on Auto Scroll; "To adjust the scrolling speed, drag the slider. Tap the document to start scrolling, and tap again to pause."
- Presenter Settings also holds "background color, font size, and line spacing."
- "To return to your document, tap Done."
- The text "appears in a large font against a dark background"; "Presenter mode displays body text only."

Count, iPhone: open 2 taps (More, Presenter Mode), 2 screens (the menu, the presenter view); turn on scrolling 2 taps plus a drag (Presenter Settings, Auto Scroll, the speed slider), 1 screen; play 1 tap on the text; pause 1 tap; leave 1 tap (Done). Typed fields 0. The iPad path is the same count.

**Teleprompter Pro** (its published guide, `guide.teleprompterpro.com/teleprompter/settings/`, in `mobile-instruments-evidence-2026-09-25/prompter.md` Q1): "Tap to Scroll", "Hide Controls While Scrolling", "Dragging Stops Scrolling", a countdown slider up to 30 seconds, "Cue Indicator" (line or arrow), "Show Clocks", "Mirroring" vertical and horizontal separately, Size and Line Spacing as −/+ steppers, Margins as a slider, "Remote Control", "External Display Mode".

**Teleprompter.com** (its FAQ, in the evidence): the font size is "aA" at the bottom right, opening a slider, on iOS and Android.

**PromptSmart** (promptsmart.com/help.html): mirror "vertically (display underneath reflective surface) and … horizontally (display next to reflective surface)"; Bluetooth keys "up/down = move one line, page-up/page-down = move entire screen, home = back to top". Its VoiceTrack listens to the reader and is excluded by the owner's rule; its manual mode is "Scroll text".

**Every app that mirrors does it for glass.** Elgato, PromptSmart, Parrot and Teleprompter Pro each tie mirror to a beam-splitter rig in their own words (corpus, reused).

**The web platform** (MDN browser-compat-data, read 2026-09-25, in the evidence, Q4):
- `Element.requestFullscreen()` on iOS Safari: "Only available on iPad, not on iPhone." On iPad it "Shows an overlay button which can not be disabled. Swiping down exits fullscreen mode".
- Screen Wake Lock on iOS: from 16.4, but from 16.4 to 18.3 it "Does not work in standalone Home Screen Web Apps"; full support from 18.4. Chrome for Android from 84. A lock is released when the page is hidden and must be taken again on `visibilitychange`.
- `ScreenOrientation.lock()`: Safari iOS `false`; the manifest's `orientation` member: Safari iOS `false`. Android Chrome supports `lock()`.
- The manifest's `display: "fullscreen"`: Safari iOS `false`; `standalone` works from iOS 11.3 and "Only a status bar appears at the top of the screen" (Apple's archived "Configuring Web Applications").
- A Bluetooth presentation remote or keyboard pairs in the phone's Settings and sends ordinary key presses (every vendor describes it so; the exact channel of any named remote is not documented). Teleprompter.com names the Satechi R1 and the Logitech R500s and says "2.4GHz remotes will not work on iOS devices".

**Apple's HIG on a full-screen experience** (https://developer.apple.com/design/human-interface-guidelines/going-full-screen, read 2026-09-25): "Prioritize content by temporarily hiding toolbars and navigation controls … let people restore the hidden elements with a familiar gesture or action like tapping"; "a full-screen media experience needs to make playback controls persistently available or easy to reveal"; "Let people choose when to exit full-screen mode." And on sheets (https://developer.apple.com/design/human-interface-guidelines/sheets): iOS "offer[s] a full-screen style of modal view that can work well to display content like videos, photos, or camera views"; Popovers (https://developer.apple.com/design/human-interface-guidelines/popovers, as `research/mobile-app-shell-and-navigation.md` GAP 2 quotes it): "Avoid displaying popovers in compact views."

### Control from a second device

- **Keynote Remote** (Apple, Keynote User Guide for iPhone, "Use a remote", https://support.apple.com/guide/keynote-iphone/use-a-remote-tan9e9970a4/ios, read 2026-09-25): an iPhone, iPad, Apple Watch or Mac can be the remote; both need Keynote and Wi-Fi. On the presenting iPhone or iPad: "tap the More button, then tap Keynote Remote", "turn on Enable Remote Control", tap "Link" beside the remote; "A four-digit code appears" on both; "tap Confirm". The remote shows "the current slide, next slide, or presenter notes"; advance by "Tap the slide, or swipe left". Unlink from the same place. Count on the presenting device: 4 taps (More, Keynote Remote, Enable Remote Control, Link), then 1 (Confirm); on the remote: 1 (Remote), then the match.
- **Speakflow Remote Mode**, a prompter that runs in the browser, the nearest precedent for a web studio (https://www.speakflow.com/docs/syncing-devices-with-remote-mode?tag=using-speakflow, read 2026-09-25): "Sign into Speakflow.com on a device such as a phone or tablet", "select a script that you want to present", then "sign in on another device. Then, repeat the same steps". With the same script open on both, "you'll get a message"; one device is "Primary", marked by "a blue dot in the upper right corner", and clicking anywhere on a device makes it primary; the primary can "horizontally flip the script, adjust the alignment, change the font size"; "Sync Device Width" is in Settings; it advises "using both devices in the same orientation". Its marketing page: "Scroll your tablet from your phone...or your phone from your computer."
- **PromptSmart Pro Remote Control** (App Store): the remote mirrors the prompter's screen, with tap forward, tap backward, start/stop and return to the beginning, over Wi-Fi or a hotspot.
- **Teleprompter.com with Apple Watch**: start/stop, back and forward, to the start, speed with "the digital crown"; only for the watch's own phone.

### The path the studio should take

**On a phone** (copied from Pages' Presenter Mode for the way in, the tap and the settings; from Teleprompter Pro for the drag rule and the two mirrors; from Apple's full-screen guidance for the chrome):

1. The writer opens the Teleprompter from the document's own "More" menu (Pass A's overflow record; Pages' More ▸ Presenter Mode) or from the Canvas's lens switch (AC-2.6). 1 to 2 taps.
2. The prompter takes the whole screen as a full-screen view over the stage: the Menu bar, the project bar and the bottom bar go, and so does the formatting toolbar. On iPhone this is the page drawing over its own chrome, because the Fullscreen API does not exist there; on iPad, and on Android, the real Fullscreen API is used, as the Preview lens already does (`PreviewLens.tsx:344-351`). In a home-screen web app the status bar stays; nothing can remove it.
3. The text sits on the dark reading theme at a large size (Pages: "a large font against a dark background").
4. **Tap the text to play; tap again to pause** (Pages; Teleprompter Pro's "Tap to Scroll"). The countdown runs first when it is on, as on the desk.
5. **Drag the text to move back or ahead; a drag pauses the scroll** (Pages' "Swipe up"; Teleprompter Pro's "Dragging Stops Scrolling"). Today only a mouse wheel pauses (`TeleprompterLens.tsx:1113-1116`); a finger drag is folded into the running scroll without pausing it (`teleprompterView.ts:263-273`).
6. While playing, the controls hide (the desk's auto-hide, Teleprompter Pro's "Hide Controls While Scrolling"); any tap that pauses brings them back (Apple: "restore the hidden elements with a familiar gesture or action like tapping"). Today the reveal listens to `mousemove` only (`TeleprompterLens.tsx:675-690`).
7. The head row on a phone keeps only what a reader needs in the hand: Play/Pause, Restart, the type size (Pages keeps font size in its settings; Teleprompter.com puts "aA" at the bottom right; the studio's −/+ stepper stays, ADR 0084), and Settings. Previous/Next section stay (PromptSmart's cue points; Teleprompter Pro's cue points).
8. **Settings is a sheet at the medium detent**, not the desk's popover (HIG Popovers: "Avoid displaying popovers in compact views"; HIG Sheets: the medium detent "allow[s] progressive disclosure"), so the script stays visible above it while the writer sets the speed. Its rows are the desk's rows, same words, same order (one fact, one home).
9. **The screen stays awake while the prompter is open**, through the Screen Wake Lock, taken again on `visibilitychange`. Where the platform refuses (a home-screen web app on iOS 16.4 to 18.3), nothing is claimed.
10. **The phone is not locked to an orientation.** iOS allows no page to lock it; the phone's own rotation lock is the writer's. On Android, the same: the studio does not lock, so both platforms behave alike.
11. **Done**, at the top trailing corner (Pages' "Done"; HIG: "the Done button belongs on the trailing edge"), returns to the page, at the section the reader reached, as a pick does today (`onPick`).

Count on a phone: open 2 taps (More, Teleprompter); play 1; pause 1; speed 2 taps and a choice (Settings, Speed); leave 1. Typed fields 0. Pages: 2, 1, 1, 2 plus a drag, 1. The same.

**Mirror.** The desk's "Mirror" stays; the phone record adds the vertical flip beside it, because every app that mirrors for a rig offers both axes (PromptSmart, Teleprompter Pro, CuePrompter) and a phone lying under glass needs the vertical one (PromptSmart: "display underneath reflective surface"). This is a change to the desk too: it is a Difference the main session rules on (the desk stays as it is, so the vertical flip, if taken, is added on both at once or on neither; one fact, one home).

**A Bluetooth remote or keyboard.** It already works through the desk's keys, since a remote sends key presses. The phone path changes nothing but states it: Space, the arrows, Page Up/Page Down and Home reach the lens. Two differences from PromptSmart, kept on purpose and recorded: the studio's Up/Down change speed (the corpus's convention, Space/arrows/Esc, `research/teleprompter-apps-and-view-controls.md`) where PromptSmart's move a line; Page Up/Page Down move a section where PromptSmart's move a screen. The obligation: one named remote (Satechi R1) tried on a real iPhone and a real Android phone before the unit lands, because no vendor documents which channel it uses.

**On a tablet** (iPad, Android tablet): the same view, in real full screen where the platform gives it (iPad: Apple's overlay button stays and a swipe down leaves, which the record states). With a hardware keyboard, the desk's keys. In Split View or a Stage Manager window narrower than 37.5rem, the phone form; wider, the desk's lens in the stage. A tablet in a beam-splitter rig is the reason for the mirror (PrompterPeople's Flex: a tablet and a Bluetooth keyboard, "self-contained prompting").

**Control from a second device.** The precedents split two ways: Keynote Remote pairs two devices on one Wi-Fi with a four-digit code; Speakflow, a web prompter, pairs by signing in to the same account on both and opening the same script. A web page cannot find a device on the local network, so Keynote's form is out of reach; Speakflow's is the one a web studio can copy, and it maps onto the studio's own shared projects (ADR 0236): the same project, signed in, open on both devices. The phone that holds the script becomes the remote; the tablet in the rig is the prompter; one is "primary" (Speakflow's blue dot). **This is not in the studio today and needs an ADR and the owner's word:** a writer's own project lives on one device only (local-first, ADR 0011), so a remote needs the project on the server, or a relay session of its own (the link relay, ADR 0235, carries only links). Reported as an open point, not designed further here.

### How it meets the desk

The same lens, the same text (`autocueBlocks()`), the same settings and keys, the same speaking clock. The phone changes the chrome (full screen, tap, drag, sheet) and adds the wake lock; it adds no second prompter. Where the phone record adds something the desk lacks (the vertical mirror, a drag that pauses), it is asked for on both, never phone-only.

### Arabic

The script's lines keep their own direction (`dir={line.dir ?? 'auto'}`, `TeleprompterLens.tsx:1141`); a drag moves the text up and down in both languages. The chrome stays English and left to right (CHARTER principle 7). An Arabic interface would mirror the head row; Done stays on the trailing edge, which in right-to-left is the left edge (`research/rtl-and-localization.md`, reused). The corpus's own warning stands: no prompter vendor documents Arabic behaviour (`research/arabic-read-aloud-and-handoff.md`, "QMaster does not support Complex Languages, such as Arabic").

---

## 2. Reading a material beside the writing, on a phone and a tablet

Evidence: `mobile-instruments-evidence-2026-09-25/second-document-beside.md` (Sonnet agent, 2026-09-25), and Pass A's saved Material 3 and HIG pages. The desk's records are `patterns/the-reading-pane-beside-the-editor.md` and `patterns/journeys/reading-a-material-beside-the-writing.md`, which say: "On a phone: one area at a time … the pane is the material's page. Sources: not found." This section fills that gap. ADR 0244 (draft, accepted 2026-09-25) rebuilds the desk's pane to show one material with a fixed header and one scroll; the phone path below fits that decision.

### The precedents

**No writing app documents a second document beside the writing on a phone.**
- **Ulysses** (Help, "Split View", https://help.ulysses.app/en_US/dive-into-editing/split-view, read 2026-09-25): its split view works on iPad and Mac only; the page has no iPhone section. On iPad a second sheet opens as its own window: "Touch and hold the sheet in the sheet list and select 'Open in New Window.'" (Windowed Apps on first.) Mac has "Open in Second Editor".
- **Obsidian mobile** (Help, Mobile, iOS, Android, Tabs and Sidebar pages, read 2026-09-25): splits are documented only on the desktop Tabs page; on mobile "you can manage open tabs from the tab counter in the Navigation bar", one note at a time. "On mobile and smaller tablets, the sidebars are collapsed by default."
- **Notion** ("Notion for mobile", https://www.notion.com/help/notion-for-mobile): "There are no columns on mobile. Any column structure that you created on desktop will be collapsed to a single column". Side peek on mobile: not found.
- **Scrivener for iOS**: its 14-article iOS knowledge base (https://scrivener.tenderapp.com/help/kb/ios) has no article on a copyholder, a split or Quick Reference. Not found; likely a true absence.
- **Apple Pages on iPad**: "Two Pages View" shows two pages of the same document (https://support.apple.com/guide/pages-ipad/view-pages-side-by-side-tan85bb6afd9/ipados), not a second document. Apple Notes and Pages rely on iPadOS's own windows (next).
- **iA Writer, Word, Google Docs on tablets, Zotero, LiquidText**: no first-party page found for a second document beside the writing on a phone (details and the addresses tried are in the evidence). LiquidText's listing: "view up to 3 at once", no device named.

**The platforms give the shape.**
- **Material 3, supporting pane** (https://m3.material.io/foundations/layout/canonical-layouts/supporting-pane, read 2026-09-25 through Pass A's saved copy): "Use the supporting pane layout when the secondary content is only meaningful in relation to the primary content." Its table: below the focus pane, flexible width, at Compact or Medium; leading or trailing, "Fixed (360 dp)", at Expanded. At Compact: "The supporting pane should appear below the focus pane. A bottom sheet can be useful for keeping focus on the primary pane while providing access to supporting information." Key use cases include "Document editing and commenting".
- **Material 3, list-detail** (same site): at Compact "Only one view is visible at a time, either list or detail", and the back button "Appears in detail view only for single-pane layouts".
- **Apple HIG, Split views** (https://developer.apple.com/design/human-interface-guidelines/split-views): "Prefer using a split view in a regular — not a compact — environment. … In a compact environment, such as iPhone in portrait orientation, it's difficult to display multiple panes without wrapping or truncating the content".
- **Apple HIG, Sheets** (https://developer.apple.com/design/human-interface-guidelines/sheets): "In iOS and iPadOS, a sheet can be either modal or nonmodal. When a nonmodal sheet is onscreen, people use its functionality to affect the parent view without dismissing the sheet. For example, Notes on iPhone and iPad uses a nonmodal sheet"; "in iOS and iPadOS, you can use a nonmodal sheet for this workflow"; the system detents are "large" and "medium … about half of the fully expanded height"; "Include a grabber in a resizable sheet"; "they can also tap it to cycle through the detents".
- **iPadOS 26** ("Multitask on iPad with iPadOS 26", https://support.apple.com/en-us/125309, read 2026-09-25): two apps side by side by dragging one "to the left or right edge of the screen"; a second window of an app by "tap and hold the app icon, then tap New Window"; Slide Over (iPadOS 26.2) keeps a floating window "for maintaining quick access to reference content". The divider between two windows: "Drag the divider between two side-by-side windows to adjust their size at the same time" (https://support.apple.com/guide/ipad/change-the-layout-of-windows-ipadfe7c65e9/ipados).
- **Android, activity embedding** (https://developer.android.com/guide/topics/large-screens/activity-embedding): below the split width, the secondary pane's activities "are stacked on top of the activities in the primary pane"; the standard split minimum is `splitMinWidthDp="840"`.

Counts. Ulysses on iPad: 2 (touch and hold the sheet, Open in New Window) after Windowed Apps is on. Obsidian on a phone: 2 to switch (the tab counter, the tab), 2 to switch back. iPadOS side by side with another app: 1 drag.

### The path the studio should take

**The relation decides the shape**, and Material names both: a material is "only meaningful in relation to the primary content" while the writer writes, so it is a supporting pane; a material opened for its own sake (to edit it, to mark it) is a detail of the Materials list. The desk already has both: the pane beside, and the material's own page (`patterns/a-materials-own-page.md`).

**On a phone** (Material's compact supporting pane as a bottom sheet; Apple's nonmodal sheet with detents):

1. From the writing, the writer asks for the material: from the document's More menu (Pass A's overflow; the desk's View ▸ "Materials beside the [Script]"), or from a material's row in the Materials list (the desk's row menu "Read "[title]" beside the [Script]"). 1 to 2 taps.
2. The material opens as a **nonmodal sheet at the medium detent** over the lower half of the writing. The writing stays live above it, scrollable. The sheet's header is the desk's pane header under ADR 0244: the material's title, and its menu; a grabber at the top.
3. The writer drags the grabber up to the **large detent** to read more, or taps the grabber to cycle (Apple); the header stays, the body is the sheet's one scroll (ADR 0244 §4).
4. Tapping into the writing keeps the sheet (nonmodal). When the keyboard comes up the sheet drops to its lowest height so the caret stays in view. **No precedent shows reading and typing at once on a phone** (every writing app above switches instead); this rule is the studio's own consequence of Apple's nonmodal sheet plus the keyboard, and it is reported as an open point for the owner rather than claimed as a copy.
5. "Open in full" (the desk's header icon, Scrivener's Quick Reference icon) opens the material's own page as a pushed screen with Back (Material list-detail; Pass A's navigation stack record). Back returns to the writing with the sheet as it was.
6. Swipe the sheet down, or tap its close control, to close it (Apple: "People expect to swipe vertically to dismiss a sheet"; a visible close, AC-2.4).
7. A linked passage's way back (ADR 0244 §5, Zotero's "Show on Page") opens the sheet at the words with one tap; the writing stays where it is.

Counts on a phone: open 2 taps (More, the Materials row) or 2 (the list row's long-press menu, Read beside); read more 1 drag or 1 tap; open in full 1; close 1 swipe. Obsidian: 2 to switch and 2 back. The studio's path saves the way back, because the writing never left.

**On a tablet** (Material's expanded supporting pane; Apple's split view in a regular environment):

- **Regular width, 840 dp and up** (a landscape iPad, a large Android tablet, a Stage Manager window that wide): the desk's pane, beside the writing, on the trailing side, with the ADR 0244 splitter. Material's fixed 360 dp is a default, and the splitter moves it, as on the desk.
- **600 to 839 dp** (a portrait iPad, a Split View half, a narrow window): Material says "below" the focus pane at Medium; the desk already stacks the pane below the writing under 52rem (`materials.css:732-764`). The record keeps "below" but as the same sheet, docked at the medium detent, because the stacked row today has no divider and a fixed 60% height; a grabber gives it the height control the desk's splitter gives.
- **Under 600 dp** (Slide Over, a third of a split, a phone-width window): the phone path.
- **A window resized across the line** keeps the material open and moves it between the pane and the sheet; it never closes (Material: compact width "always gets SOME route back"; Apple: "Keep functionality the same as size classes change").
- **The platform's own two windows** (iPadOS side by side, Slide Over; Android split-screen): the studio in one window and Files or Safari with the source in the other is the writer's own arrangement and works with no studio feature. Whether a home-screen web app can open a second studio window on iPad: not found; not claimed.

### How it meets the desk

The same one material, the same header and menu, the same body and its one scroll, the same way back (ADR 0244 points 3 and 5). Only the container changes: a pane beside at regular width, a sheet at compact. The material read last is remembered per document, as ADR 0244 says for the desk.

### Arabic

The material's body keeps its own direction (ADR 0175, `dir` per paragraph). The sheet slides from the bottom in both directions; the grabber is centred; the chrome stays English. In an Arabic interface the pane beside, on a tablet, would move to the other side, since trailing is left in right-to-left (Material: "leading or trailing").


---

## 3. The hand-off and its deliverables: checking, previewing, exporting, sending

Evidence: `mobile-instruments-evidence-2026-09-25/export-and-share.md` (Sonnet agent, 2026-09-25), Pass A's saved Pages pages (Pass A's capture `pages-iphone-export.txt` (not filed), `pages-iphone-send.txt`, read by Pass A 2026-09-25 from https://support.apple.com/guide/pages-iphone/export-to-word-pdf-or-another-file-format-tance1161f26/ios and https://support.apple.com/guide/pages-iphone/send-a-document-tan78c0ddfdb/ios) and HIG pages in the same folder. The corpus's `research/export-destinations-and-primary-actions.md` and `research/script-export-pdf-word.md` were reused, not re-fetched. The desk's record: `patterns/a-deliverable-in-the-list.md`.

### What the job is on the desk

The project bar's trailing control, "Hand off" (`ProjectBar.tsx:246-260`), opens the Hand off page (`publish/PublishView.tsx`): the title and the project's name; "Before you hand off", the preflight findings in plain sentences (`:812-838`); "What's ready", one row per output with "Ready" or "Nothing written yet" (`:847-870`); "Which documents", when the job has more than one (`:876`); "What goes in", the "Package for" presets (Editor pack, Translator pack; For the client, the designer, the developer; `packages/packs/src/publishRecipes.ts:340-372`) over the tick-list of files, and "Never in the folder" (`:919-1036`); and a bar pinned to the bottom with the folder's facts and "Make the folder" (`:1045-1071`, `publish.css:180-188`). Making it downloads one `.zip` and says "Your browser has it — N files, [size]. Where it lands is your browser's own download setting." (`shared/download.ts:40-45`). Each deliverable also has its own page, reached from the Deliverables list, with its own buttons: "Download CSV", "Download a readable page", "Download the untimed draft" (`deliverables/DeliverablesView.tsx:275-281, 455-456, 695-696, 1299, 1471`).

### The precedents on a phone and a tablet

**Where the export lives: the document's own More menu, never a tab.**
- **Pages, iPhone:** "tap the More button … tap Export, then tap a format", then "Tap one of the options for sending, saving, or posting". On iPad the same button is "the Actions Menu button". Count: 3 taps to the format, 1 more in the share sheet; 2 screens (the format list, the share sheet), plus a format's own options screen where it has one: PDF's "Layout Options" ends with "tap Export in the top-right corner", Word's "Export Details" with "Tap Continue in the top-right corner" (Pages for iPhone, "Send a document", read 2026-09-25).
- **Pages, the second door:** "tap [the Share button] in the toolbar, then tap Export and Send", then a format; and "Send Copy" for the document as it is, over "AirDrop", "Messages, Mail, or another service" or "Notes" (same page). Apple does not say whether the two doors are one flow.
- **Google Docs, Android and iPhone/iPad, word for word the same:** More, "Share & export", then "Save as Word" (3 taps) or "Send a copy", "Word", "OK" (4 taps, 2 menus, then the share sheet). A plain "Download" is separate: More, "Download"; "The file will download onto your phone and you'll see a notification message" (2 taps). (support.google.com/docs/answer/6055139 and /answer/49114, Android and iOS tabs, read 2026-09-25.)
- **Word for iPhone and iPad:** "tap the File button at the top left, choose Export and then PDF" (3 taps, 1 screen). Word's Share or Send a copy path: not found. Android: not found.
- **Ulysses, iPhone and iPad:** "Tap the circled ellipsis in the editor and select Export"; the export screen lets the writer "tap the specified format at the top" ("HTML, ePub, PDF, DOCX, or Plain Text") and "tap the controls icon next to the Export button to select the export style and paper format"; Export then opens the system sheet: "send your writings to friends or coworkers, open them in other apps, save them to Files or print them" (help.ulysses.app/en_US/export-publishing/export, read 2026-09-25). Count: 2 taps to the export screen, which is the preview; 1 tap to the share sheet; 2 screens.
- **iA Writer, iPhone and iPad:** "tap the iOS sharing button" from the Editor or Preview, 1 tap to the share sheet; formats PDF, MS Word, HTML, Markdown and "Project Archive (.zip)"; and "Preview determines what Export and Print will look like" (ia.net/writer/support/preview/export-share-print, `?platform=iphone` and `?platform=ipad`, read 2026-09-25).
- **Scrivener for iOS:** "You can compile your Scrivener projects on iPad and iPhone"; "On iPad and iPhone, you are more limited in your options, both for file formats and for customization options" (literatureandlatte.com blog, 2026-09-09, read 2026-09-25). Compile is kept on the phone, reduced.
- **Final Draft Go:** its knowledge base lists "Creating customized script reports on iPhone" and "Emailing reports from iPhone" (kb.finaldraft.com, FD Go Mobile section, read 2026-09-25). A production report goes out from the phone.
- **Notion mobile:** its export produces a download link rather than a file on the device (evidence file, Q1). **Obsidian mobile:** no export feature is documented on its mobile pages (evidence file; no single sentence says so).

**Checking before sending.** Ulysses' export screen and iA Writer's Preview are the phone precedents for seeing the thing before it goes. No phone app read has a preflight list; the desk's "Before you hand off" is InDesign's Preflight (a desk precedent) and stays.

**The platform's share surface.**
- Apple HIG, Activity views (https://developer.apple.com/design/human-interface-guidelines/activity-views, read 2026-09-25): an activity view "can appear as a sheet or a popover, depending on the device and orientation"; people reveal it "by choosing an Action button". Android (https://developer.android.com/training/sharing/send): "Don't display your app's own list of share targets or create your own Sharesheet variations."
- **The web page's door is the Web Share API** (MDN `Navigator.share()`, read 2026-09-25): `files` is "An array of File objects"; it "requires transient activation, and hence must be triggered off a UI event like a button click"; `canShare()` answers first, and returns false when "Files are specified but the implementation does not support file sharing". Safari shares files from Safari 15 (WebKit, "New WebKit Features in Safari 15").
- **Chromium shares only some file types** (Chromium's own `third_party/blink/renderer/modules/webshare/FILE_TYPES.md`, read 2026-09-25): `.pdf`, `.txt`, `.html`, `.csv` and media are permitted; **`.docx`, `.md`, `.zip` and `.srt` are not**. So on Android Chrome the hand-off's folder (`.zip`), a Word file (`.docx`) and a Markdown file cannot reach the share sheet from a web page at all. WebKit's own list: not found.
- **A download on a phone** (Apple, "Find your downloaded files on iPhone", read 2026-09-25): it lands in the Files app, Browse ▸ Downloads, or in iCloud Drive; Safari's own Downloads button shows its state. Android Chrome: "The file will be saved in your default download location", found through the Files app (support.google.com/chrome/answer/95759, Android tab). A page's own `<a download>` of a Blob works on iOS Safari from 13. **Whether a download works the same from a home-screen web app on iOS: not found** (no Apple or WebKit page says, and the one secondary source is silent).
- **No save dialog on a phone.** `showSaveFilePicker` exists on no mobile browser (the corpus's `local-first-data-safety.md`, confirmed by `firt.dev`); a phone web page cannot ask where to save.

**Words.** Pages and Docs name sending a file out "Send Copy" and "Send a copy", a different word from inviting people to work on the document: Pages' Share menu holds both "Collaborate" and "Send Copy" (Pages for iPhone, "Invite others to collaborate", in Pass A's `pages-iphone-invite.txt`); Drive's "Share" invites people (`gdrive-share-ios.txt`). The studio already uses "Share" for people (ADR 0236). "Send a copy" is the word left free for the share sheet.

### The path the studio should take

**The hand-off on a phone** (Pages' More ▸ Export for the door; Ulysses' export screen and Pages' Layout Options for the page with its action at the top; Docs for the two ways out):

1. The writer taps the project's name in the top bar, then **"Hand off…"** (Pass A's `reference/patterns/a-document-menu-in-the-title.md`, row 6, the desk's File menu words; today the project bar's trailing button). The Hand off page is **pushed** as a screen of its own, with Back at the leading edge and its title (Pass A, the navigation stack). No tab of the bottom bar is lit, because the page is not a tab's place (M3 navigation bar: "Navigation bars shouldn't be used for accessing single tasks", Pass A's source `m3-navigation-bar.txt`; M3 toolbars: "Show the navigation bar on primary pages, and toolbars on subsequent pages with actions"). This removes the first-hand walk's wrong "Write" and its 149px of bars.
2. **"Make the folder" moves to the top bar's trailing edge** (HIG Toolbars: "Only specify one primary action, and put it on the trailing side of the toolbar"; Pages' "tap Export in the top-right corner of Layout Options"; Ulysses' Export at the top of its screen). The pinned footer goes on a phone, and with it the 20% of the screen.
3. The folder's facts ("1 document · 9 files · about 3 KB") become the last line of "What goes in", where the ticks that change them are. The archive's name is said after it is made, in the outcome line, as today.
4. The sections keep the desk's order and words: "Before you hand off", "What's ready", "Which documents", "What goes in", "Never in the folder". Each is a grouped list (HIG Lists and tables: iOS uses "a grouped style with headers/footers"). The presets ("Package for") stay a row of buttons that wraps.
5. **A row of "What's ready" opens that output's page** (Material's list-detail: one pane at compact, Back in the detail). On the desk the row is plain text today; making it a way in is asked for on both (a Difference), because on a phone the tree row "Deliverables" is below the Navigator's cut (first-hand walk) and "What's ready" is the list the writer is already reading.
6. The writer taps **Make the folder**. The studio builds the `.zip` and then does what the platform allows, in this order:
   - if `navigator.canShare({ files: [zip] })` is true, it opens the share sheet ("Save to Files", AirDrop, Mail) in the same press;
   - otherwise it downloads, as today, and the outcome line keeps today's honest sentence.
   On Android Chrome the `.zip` is not a permitted type, so the folder always downloads there. On iOS, whether Safari shares a `.zip`: not found, so the build decides from `canShare`, never from the browser's name. **Open point:** building a large folder may outlast the press's transient activation, after which `share()` throws `NotAllowedError`; no source gives the time. If the real-device check fails, the outcome line offers "Send a copy" as a second press (Ulysses' and Pages' export screens are the same two presses).
7. When it is made, the outcome line stays as today and adds, on a phone, **"Send a copy"** where `canShare` accepts the file, greyed with its reason where it does not ("This browser can't send a .zip. Find it in Files, in Downloads."; ADR 0047, greyed with a reason, never hidden).

**A deliverable's own page on a phone** (Docs' "Download" beside "Send a copy"):
- Each file button keeps the desk's words and act, "Download CSV", "Download a readable page", "Download the untimed draft" (Docs mobile keeps a plain "Download").
- Beside it, on a coarse pointer, "Send a copy" opens the share sheet for the same file. `.csv`, `.html` and `.txt` are Chromium's permitted types, so this works on both platforms for every deliverable file the desk offers today.
- The tables inside a deliverable page (the shot list, the terms, the shorts) are §8's.

**Previewing on a phone.** The studio's Preview lens (View ▸ Lenses) is the export's look, as iA Writer's Preview is ("Preview determines what Export and Print will look like"). On a phone it opens as the prompter does (§1): full screen over the chrome, the real Fullscreen API on iPad and Android, the page drawing over its own chrome on iPhone, where today its "Full screen" does nothing (`PreviewLens.tsx:344-351`; MDN: "Only available on iPad, not on iPhone"). Done at the trailing top returns.

**On a tablet.** The same page. At regular width the desk's page is right, with its pinned bar, since the bar's facts fit on one line there (the first-hand walk measured the wrap at 375px only). The share sheet is a popover on iPad (HIG). A hardware keyboard reaches every control, as on the desk.

Counts, the whole folder: the project's name 1 tap and "Hand off…" 1; Make the folder 1; then 1 in the share sheet (Save to Files, or a person). **4 taps, 3 screens** (the menu, the page, the share sheet); typed fields 0. Pages: 4 taps and 2 screens; Docs "Send a copy": 4 taps, 2 menus and the share sheet; Ulysses: 3 taps, 2 screens. Today on the phone shell: 1 (Hand off) and 1 (Make the folder), then the file is in Downloads and the writer leaves the studio for Files to send it: 2 taps in the studio, and the rest outside it with no word of where.

### How it meets the desk

The same page, the same sections, the same recipe (`publishRecipes.ts`), the same `.zip` with the same paths and name. The phone moves the one action to the top trailing edge and adds a second way out, the share sheet, because the phone has one and the desk has a folder on disk instead. "Send a copy" is phone and tablet only (coarse pointer), since the desk's browsers either lack the share sheet or offer it where the writer does not look for it.

### Arabic

The folder's names are the recipe's (ASCII, as the Help page says); the project's title keeps its own direction (`<Bidi>`). The chrome stays English. In an Arabic interface, Back and the top bar's action trade edges (leading and trailing), and the share sheet is the system's, mirrored by the system.

---

## 4. Adding a material from Files, Photos, the camera or a web address

Evidence: `mobile-instruments-evidence-2026-09-25/choosing-files.md` (Sonnet agent, 2026-09-25; its WebKit section was checked by this pass against the source, below). The desk's records: `patterns/adding-a-material.md` and `patterns/journeys/adding-a-material.md`; the decision is ADR 0244 points 1 and 2 (draft, accepted 2026-09-25, unit MB-1 planned): one "+" on the Navigator's Materials row with three choices, a file, a web address or a paste; a dropped file; a web address "kept as a link: its address and a title the writer can edit"; "A PDF or an image is kept and opens in the browser's own viewer"; "Every added material opens in the pane."

### The precedents on a phone and a tablet

**The platform's own chooser, which every web page on a phone gets.**
- **iOS Safari** (WebKit's `Source/WebKit/UIProcess/ios/forms/WKFileUploadPanel.mm` and `LocalizedStrings.cpp`, fetched from github.com/WebKit/WebKit on 2026-09-25 and read by this pass): a file input opens a menu of "Photo Library", "Take Photo or Video" (or "Take Photo", "Take Video" by type) and "Choose File", "Choose Files" when the input takes several. With no `accept` list, all of them show: the code adds image and video types when the list is empty. An `accept` list with no image or video type leaves "Choose File" alone. The menu opens "below the anchor", or at the last tap when the input is hidden behind a styled button. "Scan Documents" is not in it (the source has no such string).
- **Android Chrome's chooser** for a web page's file input: not found on a first-party page (MDN, Android's Photo Picker page and web.dev were read; none says).
- **The iPad's drag and drop** (Apple, "Drag and drop on iPad", read 2026-09-25): "touch and hold the item you want to copy until it lifts up … Drag it to the other app"; "As you drag, the Insert icon appears wherever you can drop the item." WebKit's release notes for Safari 18.3 and 27.0 fix bugs in dropping files onto a page, so a dropped file reaches a web page on iPad.
- **Receiving a share from another app.** A web app can be a target in the system share sheet only through the Web Share Target manifest member, which MDN marks "Limited availability" and "Experimental"; Chrome documents it for Android from Chrome 76, for an installed app. No iOS support is found or claimed anywhere.

**The writing apps.**
- **Scrivener for iOS** (knowledge base, "Importing Work into Scrivener", read 2026-09-25): select the folder, tap the import icon ("a box with an arrow pointing downward"), "Browse…", choose the document, "Open". 4 taps, 2 screens. No web page import on iOS.
- **Ulysses, iPhone:** the dashboard icon, "Attach an image…"; **iPad:** the paperclip, "Attach an Image", then the photo library, Files or the camera (help.ulysses.app, "Images and Sketches", read 2026-09-25). Its inline image path puts the camera one level down: Insert, Image, More.
- **Apple Notes, iPhone and iPad:** the Attachments button, then an option; "Scan Documents" saves "as a PDF in the note" (iPhone User Guide, read 2026-09-25). Scanning is Notes' own feature, not the system chooser's.
- **Bear:** "the camera icon or the attachments icon" in the bar above the keyboard (bear.app/faq/insert-attachments).
- **A web address.** Craft: "paste a link into an empty block" and it becomes a card with a thumbnail, title and description, edited from the card's "…" menu (Craft Support, "Files and Links"). Bear: the link button, paste the address, "Show Preview", Done; the card's title is edited from its pencil (bear.app FAQ). Notion mobile: paste an address and choose "Create bookmark". Apple Notes on iPhone: "Add Link", the address and an optional name, Done. In every one, the title is edited apart from the address.
- **Sharing into the app from Safari:** Notion's Web Clipper ("Save page", then "Add to"), Drafts' share extension, Zotero's "Share button in Safari" (their help pages, read 2026-09-25). Each is a native app's share extension.

Counts, a photo on an iPhone: Ulysses 3 taps and the picker; Scrivener 4 taps, 2 screens (for a file). A web address: Notes 2 taps and 1 to 2 typed fields; Bear 3 taps, 1 typed field or a paste.

### The path the studio should take

**On a phone:**

1. The writer taps "+" on the Materials row (the desk's one "+"; on a phone, in the Navigator's tree, Pass A's record) or chooses Add material from the document's More menu (Pass A's overflow; the desk's File menu row). The three choices open as a menu (Pass A's menu record decides its form on a phone): "From a file…", "From a web address…", "Paste text".
2. **From a file…** opens the phone's own chooser, with no `accept` list, so iOS offers "Photo Library", "Take Photo or Video" and "Choose File" (WebKit). The studio adds no menu of its own for these: the phone's menu is the one every web page on an iPhone shows (WebKit), and both platforms tell apps not to rebuild the system's own sheet for sharing out (Android: "Don't display your app's own list of share targets or create your own Sharesheet variations"), which is the same rule read in the other direction. Several files may be chosen at once, as the desk's chooser allows; iOS then says "Choose Files".
3. The chosen file becomes a material named for the file (a photo keeps the name iOS gives it, which the writer renames in place), and **opens in the reading sheet** (§2), as ADR 0244 says it opens in the pane. A `.txt`, `.md` or `.docx` is read into text; a PDF or an image is kept and shown by the browser's own viewer (ADR 0244 point 1). Until MB-4 lands, a photo or a PDF cannot be read beside the writing, only opened; on a phone, where the camera and the photo library are the common sources, this matters more than on the desk. **Open point for the main session:** MB-4's order after MB-1.
4. **From a web address…** opens a sheet at the medium detent (Pass A's sheet record) with two fields, the address (the URL keyboard) and the title (optional), and Add at the top trailing edge (HIG Toolbars; Notes' Done). An address already on the clipboard is not read unasked: iOS shows its own "Paste" prompt when a page reads the clipboard, so the writer pastes it with the system's edit menu (Pass B's record). The link is kept with its title, as ADR 0244 says; the title is edited apart from the address (Craft, Bear, Notes). Tapping it opens the browser.
5. **Paste text** makes the blank material and opens it in the sheet with its body focused; the writer pastes with the system's edit menu (Pass B).
6. **Scan a page:** not in the web platform's chooser. On iOS the writer can scan into Notes or Files and choose the PDF (not found: whether Files' own picker offers a scan). The studio claims no scan.

Counts on an iPhone: a photo 4 taps ("+", From a file…, Photo Library, the photo) and 3 screens (the studio's menu, the system's, the picker); the camera 3 taps and the camera's own; a file from Files 4 taps. A web address 3 taps ("+", From a web address…, Add), 1 typed field or a paste. Scrivener: 4 taps for a file; Ulysses: 3 for a photo. Today on the phone shell: 1 tap ("+") and a paste; a file, a photo and a web address are dead ends.

**On a tablet:** the same, and a file dragged from Files or Photos in Split View or Slide Over onto the Materials row or the pane is dropped as on the desk (Apple's iPad guide; ADR 0244 point 2).

**Sharing into the studio from another app.** The precedents do it with a native share extension. A web app can do it only on Android, only installed, through Web Share Target; on iOS it cannot. **Not in the studio, and it needs an ADR and the owner's word:** it asks which project a shared file goes to (Notion's "Add to"), which is a picker the studio has nowhere today. Reported, not designed.

### How it meets the desk

The same "+", the same three choices and words, the same material with the same kept file, opening in the same one-material reader (a pane on the desk and a regular-width tablet, a sheet on a phone). What the phone adds is the phone's own chooser, which the desk's "From a file…" already opens there.

### Arabic

A material's name and text keep their own direction. The phone's chooser, camera and picker are the system's, mirrored by the system in an Arabic phone. The studio's menu and sheet keep the English chrome.

---

## 5. The brief on a phone

Evidence: `mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md` Q4 (Notion and Linear properties on mobile), and §4 above for the files. The desk's record: `patterns/the-brief-page.md`; the decision: ADR 0244 point 8 (unit MB-2, planned after MB-1): "a page with properties, files and a document". The properties are "label-and-value rows, with no paragraph under any of them"; the files are "GOV.UK's drop zone with "Choose file"", each file "a row with Open, Read beside the writing, Download, Replace with a new version and Remove"; the document is "the block fields as the brief's own text, one heading per field"; filling from a file "shows a review in place, never a dialog", applied by "Update".

### The precedents on a phone

- **Notion mobile** (Notion Help, "Customize database layouts", https://www.notion.com/help/layouts, read 2026-09-25): a page's top holds "A Heading with the name of your page and room to pin specific properties", up to 15; "When you pin more properties than fit on screen, they appear in a horizontal scroller"; "While you can view layouts on mobile, you'll only get the full layout builder experience on desktop or web." An older Notion form, "X more properties", is reported by a forum thread and not confirmed.
- **Linear mobile**: its issue-property screen is not documented in text (the docs page returned another page's content every time); not found.
- **Asana, Linear on the desk** are the brief page's precedents; neither documents the phone form of a project brief.
- **The HIG's list** (https://developer.apple.com/design/human-interface-guidelines/lists-and-tables, read 2026-09-25): "the row-based format is especially well suited to making text easy to scan and read"; iOS lists use a grouped style with headers and footers.

No precedent shows a brief, as such, on a phone. The page's three parts are each a familiar phone form: properties as a list of label and value rows (Notion's pinned properties, the HIG's grouped list), files as a list of rows (the Files app, the materials list), the document as a page (Pass B).

### The path the studio should take

1. The writer opens the Brief from its tree row (Pass A's navigation stack; the row is inside the Navigator's cut today, first-hand walk) or from the Promise strip, as on the desk. The page is pushed, with Back.
2. **The properties** are a grouped list, one row per property: the label above, the value below, full width, because a phone has no room for the desk's label beside its value at the type sizes the studio uses. A line is typed in place (ADR 0003, in place); a choice is a pop-up button on its value: a tap opens its answers as a menu, the chosen one checked, the empty answer first (HIG Pull-down buttons: "If you need to provide a list of mutually exclusive choices that aren't commands, use a pop-up button instead"; HIG Tab views: "a pop-up button requires two" taps; both in Pass A's `sources/`). The desk's answers are a radio list today (`BriefView.tsx:279-330`), and each answer carries a help line (`br-choice__help`, `BriefView.tsx:321`) that a menu row has no room for. Where it goes is an open point: ADR 0244 point 8 puts a field's own help on its label's hover and the Help page, and says nothing of an answer's. Every property shows, in the profile's order; there are four to six, not Notion's fifteen, so no scroller is needed. A campaign's read-back mark ("Mark confirmed") stays on its row.
3. **The files** are a list of rows under "Files" (the desk's word is an open point in `the-brief-page.md`). "Choose file" opens the phone's chooser (§4: Photo Library, Take Photo or Video, Choose File). GOV.UK's drop zone is a desk shape: on a phone there is nothing to drop from, so the zone is the button alone; on a tablet a dropped file still lands. Each row's acts are its long-press menu and a trailing More (Pass A's row record): Open, Read beside the writing (the sheet, §2), Download, and on a phone "Send a copy" (§3), Replace with a new version, Remove.
4. **The document** follows, one heading per field, written like any page (Pass B's journeys on the page).
5. **Fill the brief from this file** is on a file's row. The review shows in place under the properties, one row per field, each editable, and "Update" applies it. On a phone the review is the same list, with "Update" at the top trailing edge while the review is open (HIG Toolbars), so it is never below the keyboard.

Counts: open 1 to 2 taps; change a choice 2 taps (the value, the answer); type a line 1 tap and the typing; attach a photo 3 taps (Choose file, Photo Library, the photo); read a file beside 2 (the row's More, Read beside the writing). Today's phone shell: the desk's page in one column, the raw file control, a paragraph under every field (the audit).

**On a tablet:** the desk's page, since its label-and-value rows fit at regular width.

### How it meets the desk

The same page, the same three parts, the same fields in the same order with the same words, the same file rows and acts, the same review and "Update". The phone stacks each property's label over its value, uses the phone's chooser, and adds "Send a copy" to a file's row.

### Arabic

A property's value and the document keep their own direction (`autoDir`). The labels are the pack's, in the interface's language; an Arabic interface would put the label on the right and the row's More on the left.

---

## 6. Reviewing a shared project on a phone, as an editor or a reviewer

Evidence: `mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md` Q1 (Sonnet agent, 2026-09-25). The desk's records: `patterns/comments-in-a-document.md`, `patterns/suggesting-edits.md` (S-17, planned), `patterns/version-history-in-a-document.md` (S-7, landed), and the journey `patterns/journeys/invited-by-email.md`, whose phone step is the wall "with the link used up". Where this path meets Pass A (opening the invite link, signing in, the roles on Share) and Pass B (adding, replying to and resolving a comment on the page), it cites their records and does not redo them.

### The precedents on a phone and a tablet

- **Google Docs, comments.** Android: select the text, "Tap More... and then Add Comment", type, "Tap Send"; reply "At the bottom, tap Add a reply"; "Above the comment, tap Resolve". iPhone and iPad: select, "tap Add Comment", type, "Tap Done"; reply by tapping the commented text, "View comment", "Reply" (support.google.com/docs/answer/65129, both tabs, read 2026-09-25).
- **Google Docs, suggestions.** The desk's three modes become one switch on a phone: "tap More", turn on "Suggest changes" (Android and iOS alike). Accept or reject: Android "tap Suggestion", then "Accept" or "Reject" (2 taps); iOS "Tap the highlighted text", "View comment", then the verdict (3) (support.google.com/docs/answer/6033474, both tabs).
- **Google Docs, what the phone does not do.** "You can only request edit access from a computer" (answer/6239515, Android). "To see version history, open a document at docs.google.com on a computer" (answer/190843, both mobile tabs).
- **Word for iPhone and iPad** (Microsoft Support, "Track changes in Word", its iPad and iPhone sections, read 2026-09-25): iPad "Tap the Review tab", the Track Changes button, "For Everyone or Just Mine"; iPhone "Tap the edit button to open the ribbon. Tap Home, then tap Review" (one screen more); accept "Tap twice on a change … tap Accept", with "Accept & Move to Next" and "Accept All". No Android section.
- **Pages, iPhone and iPad:** a comment closes on iPhone by "swipe down on the handle at the top of the comment", a sheet; on iPad it sits in place. There is no resolve, only "Delete" on the conversation. Change Tracking is under More; accepting one is "Tap an instance of marked text, then tap Accept or Reject"; turning tracking off asks to accept or reject all. Two roles: "Can make changes" and "View only".
- **Figma mobile** (Figma Help, "Guide to the Figma mobile app", read 2026-09-25): "Anyone with at least can view access can view and leave comments"; "It's not possible to edit Figma Design files or Figma Slides decks using the mobile app". The phone is its reviewer's device by design.
- **Notion mobile:** the five roles, "Full access, Can edit, Can comment, Can view or No access", from the mobile share sheet; "Many more Notion settings are available on desktop. We've slimmed these down".

What the precedents agree on: reviewing is the phone's strong job. Comments and verdicts on suggestions work on every phone app read. What they drop on a phone is history (Docs), requesting access (Docs) and editing itself (Figma).

### The path the studio should take

The studio does not drop them: the owner's bar is the whole studio on a phone. Each job below is the desk's, in the phone's form.

1. **Opening.** The invite link opens the project on the phone (Pass A's journey; today the wall, which uses up the link: `journeys/invited-by-email.md`). Pass A's record decides the wall's end; this path needs only that the link opens the project and keeps the role.
2. **Reading.** The page, with comments marked (Pass B). A commenter's and a viewer's limits are the desk's: every act shown, greyed with its one line of reason ("You can comment on this project but not change it.", `roleLimits.ts`; ADR 0236 §2a). On a phone, "greyed with its reason" needs the reason reachable by touch, since there is no hover: a press on a greyed row shows its reason (Pass A's menu record carries it; ADR 0047).
3. **Commenting, replying, resolving.** Pass B's journey and record. The one Pass C point: on a phone the comment opens as a sheet with a handle, which the writer swipes down to close (Pages on iPhone), and the desk's resolve stays (Docs, Word; Pages' delete-only is not followed, since the studio already resolves on the desk).
4. **Suggesting** (when S-17 lands). Docs' phone form: one switch, "Suggest changes", in the document's More menu, where the desk has its three modes; accept or reject from the suggestion's own card (2 taps, Docs Android). The desk record's words stay; the phone collapses the switch because the phone's More menu holds one row per act (Docs, both platforms).
5. **Asking for edit access.** The desk's "Ask to edit" (ADR 0236 S-6b) on a phone, from the same greyed row's reason. Docs does not do it on a phone; the studio does, since the row and its request already exist.
6. **Going back through versions.** §9. Docs does not do it on a phone; Notion does, as a list without the comparison.
7. **The brief, the materials, the hand-off.** A reviewer reads them as the desk shows them to their role: the Brief page read-only, a material in the reading sheet (§2), the Hand off page with "Make the folder" greyed for a viewer if the desk greys it.

Counts, a comment and a verdict on a suggestion: the comment is Pass B's; a verdict 2 taps (the suggestion, Accept); resolving 1. Docs: 2 and 1; Pages: 2 and (no resolve). Today on the phone shell: the wall.

**On a tablet:** the desk's comment margin at regular width, the phone's sheets below it (Pass B's record for the margin).

### How it meets the desk

The same roles, the same greyed rows and reasons, the same comments with their replies, the same suggestions, the same history. A person who reviews on a phone and a person on a desk see each other's comments and verdicts as they land, since a shared project saves as it changes (ADR 0236).

### Arabic

Comments keep their own direction, as on the desk (`patterns/comments-in-a-document.md`). An Arabic interface would put a comment's actions on the left; the sheet's handle stays centred.

---

## 7. The Campaign's own surfaces: the ads, the web page, the email sequence, the strings sheet

Evidence: `mobile-instruments-evidence-2026-09-25/tables-and-boards.md` and `mobile-instruments-evidence-2026-09-25/production-tools-on-phones.md` Q5 (Sonnet agents, 2026-09-25). The studio's Campaign surfaces are not wide tables on the desk, and that decides most of this section. Read from the code on 2026-09-25:

- **The ads** are documents written on the page, one Format per platform (Google search ad, Microsoft search ad, Meta ad, …; `packages/packs/src/formats.ts:789-1000`), each slot a section with its published cap. The Ad card lens previews them as the platforms draw them, and the card is already a phone's width: `max-inline-size: 37.5rem` and `22.5rem` (`adCards.css:31, 52, 55`). A search ad and a feed ad are shown on phones in the first place.
- **The web page and the landing page** are Formats with the Skim lens as their outline and drawn Preview frames (`formats.ts:1298-1590`).
- **The email sequence** is a list (`sequence/SequenceView.tsx`, ADR 0205, Kit's Sequences): one row per email, with two fields side by side, the gap and the reason, in a fixed `11rem` column and the rest (`sequence.css:86-93`), with no narrow rule.
- **The strings sheet** is a Format whose grid "IS THE SKIM LENS" (`formats.ts:1664-1669`): kind, key, string, read down a list. "Building a spreadsheet surface would hand-roll a shipped pattern (ADR 0046) and take the writing off the canvas."
- **The ad matrix** named in the brief is, in the studio, these Formats and their slots, not a grid; the research's `ad-variant-matrix-platforms.md` is their evidence.

### The precedents on a phone

- **Mailchimp's app**: "cross-device compatibility allows you to start or edit a campaign from your mobile device and save the progress in your Mailchimp account" (mailchimp.com/features/mailchimp-mobile, read 2026-09-25). Preview on the phone: not found.
- **Squarespace's app**: existing blocks can be edited, but "It's not possible to add or rearrange blocks on pages in the app"; "For actions that you can't make in the app, use the full version of Squarespace on a computer" (support.squarespace.com, "Edit your site with the Squarespace app", read 2026-09-25).
- **Klaviyo**: no marketer's app found (its only app is a conference app). **Framer**: "Download Framer for Mac and Windows"; "Get the desktop app for the ultimate Framer experience." **Webflow**: not found. **Canva**: its listing claims its design, photo and video tools on the phone, with no desktop-only line.
- **Kit's Sequences**, the email sequence's desk precedent, on a phone: not found.
- **Lists on a phone** (M3 Lists, https://m3.material.io/components/lists/overview, read 2026-09-25): "Use lists to help people find a specific item and act on it"; "Keep items short and easy to scan." A list item is "either 56dp, 72dp, or 88dp", and "If a list is 88dp or larger, or contains three or more lines of text, elements are top-aligned."

The split in the trade: tools whose surface is a page of text (Mailchimp's email, Squarespace's blocks) let the phone write it and hold back building its structure; tools whose surface is a visual canvas (Framer, Webflow) do not come to the phone.

### The path the studio should take

The studio's Campaign surfaces are pages of text and lists, not canvases, so all of them come to the phone.

1. **The ads**: written on the page (Pass B), a slot per section with its count (the desk's). The Ad card lens is kept as it is on a phone: it is phone-sized and shows the ad the way a phone shows it. A tap on a slot in the card goes to its section, as a click does on the desk.
2. **The web page and landing page**: written on the page; Skim is their outline (Pass B's jumping record); Preview is the full-screen lens (§3). The drawn frames scale to the width.
3. **The email sequence**: a list of emails (M3 list; Kit's list), one row per email with its subject and derived day, and the row's two fields stacked, the gap over the reason, at compact width, since an 11rem column leaves the reason about 150px at 375px (the measure, from `sequence.css:88` and the shell's 16px gutters). Tapping an email's title opens that email (the desk's `onOpen`).
4. **The strings sheet**: its grid is the Skim list already: each string one row (kind, key, the string). On a phone a row wraps to two or three lines (M3's 88dp, top-aligned), and tapping it goes to the string on the page, as on the desk. No spreadsheet is built for the phone, for the desk's own reason (ADR 0046).
5. **Rearranging** a sequence or a page's sections by touch is Pass B's reordering record, since the order is the page's order.

Counts: open an ad's card 2 taps (the lens switch, Ad cards); jump to a slot 1; open an email 1 from the sequence; jump to a string 1. The desk's counts, with no step added.

**On a tablet:** the desk's surfaces, since none is wider than a portrait iPad's width except the sequence's two columns, which fit there.

### How it meets the desk

The same Formats, slots, caps and words, the same lenses, the same list. The phone stacks the sequence's two fields. Nothing is phone-only.

### Arabic

Each slot's text keeps its own direction (`dir="auto"` on the card, `AdCardLens.tsx:169-248`). An Arabic ad on a Meta card would read right to left, as Meta draws it; the card's drawn bars would mirror in an Arabic interface only.

---

## 8. The video's production surfaces, and every table that is wide on the desk

Evidence: `mobile-instruments-evidence-2026-09-25/tables-and-boards.md` and `mobile-instruments-evidence-2026-09-25/production-tools-on-phones.md` (Sonnet agents, 2026-09-25). The surfaces, read from the code on 2026-09-25:

| Surface | On the desk | At 375px today |
|---|---|---|
| Shot list (deliverable) | a table, one row per shot, grouped under each section: the number, the passage, Start, End, then inputs for Delivery (where the pack has it), Visual, Footage type, Source, Notes, and Remove (`DeliverablesView.tsx:472-600`) | a 44rem table in a sideways scroller (`deliverables.css:190-201`) |
| Pronunciation (the pronouncer, a deliverable) | one row of five inputs per term: Term, Say it like, Transliteration, IPA, Variant, and Remove (`DeliverablesView.tsx:1300-1390`) | each term's five fields stacked (`deliverables.css:318-329`), every term open at once |
| Translations (deliverable) | source and target side by side | source above target (`deliverables.css:864-876`) |
| Shorts (deliverable) | the list beside a drawn frame | the list, then the frame (`deliverables.css:339-347`) |
| Packaging | the fields beside a sticky preview | the fields, then the preview (`packaging/packaging.css:41-55, 297-313`) |
| Takes | the Inspector's TAKES card | inside the full-screen Inspector (first-hand walk) |
| Names and terms | a list, each row the word and its note | the same list; rows wrap (`terms/terms.css:63-84`) |
| Running order (ADR 0239 I-1) | proposed, not built: "each item with its front time, its length and its back time", a full-width read lens | — |
| Production board (ADR 0239 I-2) | proposed, not built: "a list with a stage column, not a card kanban" | — |

### The precedents on a phone and a tablet

**The guidance on a wide table.**
- **NN/g, "Mobile Tables"** (https://www.nngroup.com/articles/mobile-tables/, read 2026-09-25): "You must first create a usable table for a large screen before translating it to a small one." Five patterns: sticky column headers; a fixed first column with sideways scroll; columns the person picks; accordions for grouped data; and "if users need to see data, but don't need to compare it", drilling into one record after narrowing. The job decides.
- **Apple's HIG** (Lists and tables, read 2026-09-25) has no sideways-scrolling table for iPhone or iPad; column sorting and resizing are macOS's. Its answer to width is shorter text, "an ellipsis in the middle of text", or another component.
- **Material 3** has no data table at all; Material 2's is "iOS not available" and hover-driven.

**The products.**
- **Apple Numbers, iPhone and iPad** (Numbers User Guide, "Enter data using forms", read 2026-09-25): a form where "each row of your table is shown as a record, and each column corresponds with a field", in step with the table; previous and next buttons step between records; an add button makes a row; "Go To Source Table" returns to the grid. To make one: Add Sheet, New Form, the table (3 taps).
- **Excel mobile, Cards View** (Microsoft 365 Blog, 2020 and 2023): "tap on the Card View icon in the bottom left corner of the screen"; each card holds "the data from each row", for the case where "columns often span beyond the limits of a screen … it can be difficult to keep track of which row you are viewing". Phone only, by a community thread (not first-party).
- **Airtable mobile**: grid, list and record views on iOS and Android; "full screen record detail pages will not load on iPads", so the record opens "as a sidesheet"; inline editing in its list layout on Android and not on iOS.
- **Google Sheets mobile**: double-tap a cell, type, Done; freeze a row or column: Android "Touch and hold a row or column … tap Freeze", iPhone and iPad "Tap a row number or column letter … tap the Right arrow, [then] Freeze".
- **Notion**: an opened row is its own page; its mobile table behaviour is not documented (not found).

**Boards and running orders.**
- **Linear's app** ships no board: a list (secondary source; its changelog speaks only of "mobile lists"). **Trello**: touch and hold a card and drag it to the next list, or "Move Card" from the card's menu for any list (secondary). **Notion's** board on a phone: a view that can be chosen; how a card moves: not found. **Asana**: not found.
- **YouTube Studio's app**: the Content tab, from "the bottom menu", lists the channel's videos (support.google.com/youtube/answer/72431).
- **Rundowns:** no rundown product (Cuez, LASSO/Shoflo, Avid iNews, AP ENPS) documents a phone or iPad rundown. LASSO's phone use is following: "Show Caller Tracking syncs crew devices with the producer, allowing the crew to follow the show caller's position in real-time" (lasso.io/rundown, read 2026-09-25).

**What production tools keep on a phone.**
- **Final Draft Go** keeps revisions, ScriptNotes and reports ("Creating customized script reports on iPhone"); its 30 phone articles, its listing and its product page never name the Beat Board, Index Cards or Alternate Dialogue (a probable drop, stated nowhere).
- **Scrivener for iOS**: the corkboard is "(iPad only)"; "no current plans to bring features such as Scrivenings, collections, keywords, snapshots or custom meta-data … to the iOS version"; labels, status and project targets are on iOS now.
- **YouTube Studio's app**, editing a video: Thumbnail, Title, Description, Visibility, Location, Playlist, Audience, Age restriction, then "Show more" (support.google.com/youtube/answer/57407, iOS and Android tabs alike); a thumbnail in 7 taps; and "Custom Shorts thumbnails are currently only available to add in YouTube Studio on a computer" (answer/72431, both tabs). No live preview is described on the phone.
- **StudioBinder** (a web app, no native app) on phones: "Track your day's progress on your phone. See what's done, and what's left to do." **Frame.io**: status and rating edited "right in the player"; file management "as easily as using Frame.io on your desktop". **Descript**: "not officially supported on mobile browsers or tablet devices".

### The path the studio should take

The rule: no table scrolls sideways on a phone (the HIG has no such pattern and M3 no table); a table whose job is one record at a time becomes a list that opens a record (NN/g's drill-down; Numbers' form; Excel's cards); a table whose job is comparing stays a list whose rows carry the one or two values compared.

1. **The shot list.** A list, one row per shot, under its section's heading (the desk's groups): its passage from the script (the row's title), its Start and End on the second line, and its Visual on the third; its Delivery mark is the row's trailing value. Tapping a row opens **the shot's record**: the passage and times read-only at the top, then the five fields labelled, each full width, with Previous and Next to step through the shots and Remove at the end (Numbers' form: previous and next, add, delete; Excel's card). On set, the writer or the editor steps shot by shot (StudioBinder's "See what's done, and what's left"). Download CSV and Download a readable page stay at the list's head (and "Send a copy", §3). Counts: open a shot 1 tap; next shot 1; change its Delivery 2 (the field, the choice). Today: a sideways-scrolled table of inputs, 44rem wide in 343px.
2. **The pronunciation list.** The same form: a list of terms (the term, and "Say it like" on the second line), each opening its record of five fields with Previous and Next. "Add a term" adds a row and opens its record. Today every term's five fields are open at once, so ten terms are fifty fields in one scroll.
3. **Translations.** Kept as it reflows today, source above target, since the job is reading one against the other (NN/g: when the job is comparing, keep the comparison). The language picker stays at the head.
4. **Shorts and Packaging.** Kept in their one-column order, fields first, then the drawn frame or preview (the DOM order keeps focus and sight the same). YouTube Studio's own phone screen holds no preview, and none was found anywhere on a phone, so the studio's preview below the fields is more than the precedent, not less. The field order stays the desk's (the pack's), not YouTube Studio's, because the studio's fields are the writer's, not the platform's upload form. **Open point:** the home-feed frame draws three tiles across (`packaging.css:512-521`), a desk's feed; how YouTube's phone home feed lays out a video was not read, so no phone frame is proposed.
5. **Takes.** Kept on a phone, though Final Draft Go and Scrivener for iOS drop their equivalents (reported, ADR 0008: shown honestly, and here the studio keeps the job). The stepper ("‹ 2 of 3 ›", "+", "−"; `journeys/takes.md`) sits in the Inspector's sheet at the medium detent, with the section visible above it (Apple's nonmodal sheet: "people use its functionality to affect the parent view without dismissing the sheet"). Every control is 44px (the studio's touch token, `app/mobile.css`). The counter's list of takes is a menu (Pass A). Counts: 1 tap to the Inspector (Pass A's door), then add 1, switch 1, remove 1, as on the desk.
6. **Names and terms.** Kept: already a list whose rows wrap.
7. **The running order (I-1, when built).** A list, one row per item: its title, and on its second line its front time, its length and its back time (M3's three-line list item, top-aligned). No sideways scroll: four values fit on two lines at 375px. A running order's live job on a phone is following (LASSO), and the studio's version of that is the prompter's reached section (§1), not a second live view. Proposed for I-1's build; I-1 is not built.
8. **The production board (I-2, when built).** Already a list with a stage column (ADR 0239): on a phone, a list grouped by stage, one group heading per stage (the HIG's grouped list), each piece's row opening the piece. A piece's stage changes from its row's long-press menu or its trailing More, which pushes the list of stages with the current one checked (Trello's "Move Card"; the HIG's option list). No card kanban and no drag between columns, on the phone as on the desk (Linear ships a list on its phone app). Proposed for I-2's build.

**On a tablet.** The desk's tables at regular width, where each fits: the shot list's 44rem is 704px, under a landscape iPad's width. A portrait iPad in Split View under 600dp takes the phone forms. The record form is also offered on a tablet as the way to step through shots on set; the row opens it on every size.

### How it meets the desk

The same records, the same fields and words, the same order, the same CSV. The list-and-record form is a second view of the same rows, as Numbers' form is "in step with" its table: an edit in the record is an edit in the table. The record form (a row opening its shot) is asked for on the desk too, since the desk has no way to step shot by shot today (a Difference for the main session).

### Arabic

Each field keeps its own direction (`autoDir`). In an Arabic interface Previous and Next trade places (the HIG's "Right to left": "next or previous buttons that let people access items in an ordered list need to flip in the RTL context to match the reading order", Pass A's `hig-right-to-left.txt`); the chrome stays English until D11.

---

## 9. Version history and the Cuts tray

Evidence: `mobile-instruments-evidence-2026-09-25/review-history-trash-properties.md` Q2 and Q3 (Sonnet agent, 2026-09-25). The desk's records: `patterns/version-history-in-a-document.md` (S-7 landed; S-14, "version history in its record's place", planned) and `patterns/the-cuts-tray.md` (the sections pass, 2026-09-25). Today Version history opens in the Properties dock under its tab strip with no tab lit, from File ▸ Version history (`PropertiesPanel.tsx:52-60`, `EditorPage.tsx:2821-2825`; C-4, `3ea9ac0b`, 2026-09-25), and the Cuts tray is a panel of the Navigator under the tree (`NavigatorDock.tsx:255-267`, `CutsTab.tsx`). Cutting a section on the page is Pass B's journey; this section is the tray and the history.

### The precedents on a phone and a tablet

**Version history.**
- **Google Docs** carries none on a phone: "To see version history, open a document at docs.google.com on a computer" (answer/190843, the Android and the iPhone and iPad tabs, read 2026-09-25).
- **Notion mobile** (Notion Help, "Delete & restore content", read 2026-09-25): "Version history works a bit differently on mobile" [than] "on the web or desktop": "Click the ••• icon at the top of your page", "Tap Version history. You'll see a full list of versions organized by time." Then "Detailed version comparison isn't available on mobile." A version is tapped to view it, and Restore makes it current. Count: 3 taps to a version, 1 to restore.
- **Pages, iPhone and iPad** (Pages User Guide, "Restore an earlier version of a document", read 2026-09-25): from the document list, "Select", the document, "Versions", a version, "Preview", then "Save a Copy", "Restore" or "Close", and "Done". 8 taps. The Mac's "Browse All Versions" is not the phone's word; it is "Versions".
- **Word mobile**: its version history page has no phone section; not found. **Scrivener for iOS**: no snapshots ("no current plans to bring … snapshots"). **Ulysses for iOS**: whole-library backups, restored with "Restore to…", no per-sheet history. **Apple Notes**: none.

**The trash.**
- **Notion mobile:** "On both iOS and Android, Trash is located in the ••• menu in the top left of the sidebar"; a searchable list, each row with Restore and a permanent delete.
- **Apple Notes on iPhone:** "In the folder list, tap 'Recently Deleted'"; restore: "Swipe left on the note, then tap 'Move.'"; kept "30 days before being permanently removed".
- **Files on iPhone and iPad** (support.apple.com/104953): iPhone: the Browse tab, "Under Locations, tap Recently Deleted", More, Select, the files, "Recover" (4 screens); iPad one fewer, with the sidebar always there; one file: "Touch and hold the file, then tap Recover."
- **Google Drive, Android and iPhone alike:** "In the upper left, tap Menu", "Trash"; a file's row "Menu", "Restore" (2 taps each).
- **Ulysses for iOS:** "touch and hold the sheet or group, then select Move to Trash"; restoring from the trash on iOS: not found in its manual.

### The path the studio should take

**Version history on a phone** (Notion's door and list; the desk's page-as-it-was, kept):

1. From the document's More menu, "Version history" (Notion's "•••"; the desk's File menu row and the project bar's Last edit).
2. **The list is a pushed screen** (Pass A's navigation stack): versions by time, newest first, each with its time, its name if named, and who changed it with their colour's dot; "Only show named versions" at the top. The same rows as the desk's panel.
3. **Tapping a version pushes the page as it was**, read-only, with each person's changes in their colour, as on the desk. Notion drops the comparison on a phone; the studio keeps it, because the desk's comparison is already one column of text and fits a phone as it is. "Restore this version" is the top bar's trailing action (HIG Toolbars; Google's "At the top, click Restore this version"), then "Restore" to confirm. The version's More holds "Name this version" and "Make a copy".
4. Back returns to the list, and Back again to the page as it is. After a restore, the page shows, as on the desk (`versionRestored`).

Counts: open 2 taps (More, Version history); a version 1; restore 2. **5 taps, 3 screens.** Notion: 4 taps, no comparison. Pages: 8. Today on the phone shell (re-read 2026-09-26, after C-4 landed as `3ea9ac0b` and took Version history out of the dock's tabs, `PropertiesPanel.tsx:52-60`): the Menu sheet, File, Version history (3 taps) runs `openVersions`, which opens the Properties dock on Version history (`EditorPage.tsx:2821-2825`) but does not move the phone to the Inspector area, so **nothing visible changes**; the writer must also tap Inspector (1). Then a version (1): `pickVersion` draws the page as it was in the stage (`EditorPage.tsx:3215-3220`) while the phone stays on the Inspector area (the area returns to Write only for a project view, `:1578`), so **again nothing visible changes**. Two dead ends in one path.

**The Cuts tray on a phone** (Notion's searchable list with a row Restore; Files' touch and hold):

1. The tray is reached from the project's list, where Pass A's navigation stack keeps "Cuts" as a group with inline disclosure (`reference/patterns/the-navigation-stack.md`, Differences row 3), and from the document's More menu (Pass A's overflow). Today it is a folded panel under the 406px tree box (first-hand walk). **Where the paths meet:** Pass A opens the group inline; this pass needs the tray's search above its rows, which Notion's Trash has. Either form holds both, the group opened inline with "Search cuts" at its head, or a pushed list; the main session picks one, with Pass A.
2. "Search cuts" at the top (the desk's; Notion's search). Each row: the cut's words, "Cut [when]", and a trailing **Restore** (Notion's row Restore; Drive's row menu). A long press opens the row's menu with Restore (Files: "Touch and hold the file, then tap Recover"). A swipe on the row is Pass A's swipe-actions record to rule on (Apple Notes restores by a swipe).
3. **Restore takes the writer to the page with the section in view and pulsed**, the desk record's own Difference ("the restored section revealed: pulsed, in view"), since on a phone the page is not beside the tray. Today the restore leaves the phone on the Navigator (`restoreCut` has no area change; `EditorPage.tsx:5448`), so the writer does not see the section come back.
4. A take's row says "Put back" today (`CutsTab.tsx:154-157`); the desk record rules "Restore" for both, and the phone follows the desk.

Counts: open 2 taps (Navigator, Cuts); restore 1; **3 taps, 2 screens**, and the page. Notion: 2 and 1 (3). Files, one file: 3. Today: Navigator (1), scroll the dock to Cuts and open its panel (1 or more), Restore (1), Write (1) to see it: 4 or more, with the scroll.

**On a tablet:** the desk's forms at regular width (the panel and the dock, as S-14 places them); the phone's pushed lists below 600dp; in between, the list as a pushed screen and the page as it was in the stage, as the desk does.

### How it meets the desk

The same versions, names, colours, restore and its checkpoint; the same cuts, search and restore. The phone puts the list and the version on their own screens, because the page cannot sit beside them, and ends each restore on the page, which is where the desk already shows it.

### Arabic

The version list's times follow the interface's numerals; a restored section keeps its own direction. In an Arabic interface Back points right, and a row's Restore moves to its left edge.

---

## Tablets, across every instrument

- **Regular width, 840dp and up** (a landscape iPad, a large Android tablet, a Stage Manager window that wide): the desk's instruments, unchanged, since each was designed for that width (M3 window size classes: Expanded from 840dp; Pass A's `m3-window-size-classes.txt`).
- **600 to 839dp** (a portrait iPad, half of a split): the desk's page forms where they fit; the reading pane as a docked sheet (§2); the shot list's table, 704px, does not fit under 704px, so its list-and-record form (§8) takes over below its own width, as the desk's container rules already switch forms by the container, not the screen.
- **Under 600dp** (Slide Over, a third of a split): the phone forms.
- **A window resized across a line** keeps what is open: the material stays open, the prompter stays in its place, the hand-off keeps its ticks (Apple: "Keep functionality the same as size classes change", as §2 quotes it).
- **A hardware keyboard and a pointer on a tablet**: the desk's keys and menus reach every instrument, as on the desk (Pass A's tablet record).

## Where today's shell rescales the desk instead of doing what phone apps do (for the audit and the report)

1. The hand-off page is the desk's page under three bars and a pinned footer, reached with "Write" still lit (§3).
2. "Make the folder" downloads a `.zip`; nothing uses the share sheet (§3).
3. The teleprompter keeps the desk's popover, its mouse-only reveal and its wheel-only pause; it has no wake lock, and on iPhone no full screen (§1).
4. Preview's "Full screen" does nothing on iPhone (§3).
5. The reading pane stacks under the writing at a fixed 60% with no divider (§2).
6. The shot list is a 44rem table in a sideways scroller (§8).
7. The pronunciation list opens every term's five fields at once (§8).
8. The email sequence keeps an 11rem column beside the reason (§7).
9. File inputs accept text documents only, so the phone's Photos and camera are never offered (§4, §5).
10. Version history opens in a dock the phone does not show, and then draws the picked version where the phone cannot see it (§9).
11. The Cuts tray is a folded panel under a half-height tree, and restoring stays in the Navigator (§9).
12. Takes, sources and the other Inspector cards sit in the full-screen Inspector with the desk's header, not in a sheet over the section (§8; first-hand walk).

---

## Dead ends on today's phone shell (2026-09-26)

1. Hand off opens with "Write" lit; the page has no place of its own (`EditorPage.tsx:1578`).
2. "Make the folder" ends in a download; sending it means leaving the studio, with no word of where the file went.
3. File ▸ Version history opens a dock the phone does not show (`openVersions`, `EditorPage.tsx:2821-2825`).
4. Picking a version draws it where the phone cannot see it (`pickVersion`, `:3215-3220`).
5. Restoring a cut leaves the phone on the Navigator; the section's return is never seen (`:5448`).
6. Preview's "Full screen" does nothing on iPhone.
7. A material from a file, a photo, the camera or a web address: none can be added (paste only; ADR 0244's finding).
8. The brief's file control hides Photos and the camera (text-only accepted types).
9. The Navigator's tree cuts off at "Packaging": Deliverables, Materials, Names and terms and Keywords are reachable only by scrolling a half-height box (the walk).
10. The teleprompter's screen sleeps mid-read (no wake lock), a finger drag does not pause it, and its controls come back only on a mouse move.
11. The invite link on a phone meets the wall and is used up (`journeys/invited-by-email.md`).

## Where this pass meets ADR 0110 and the acceptance criteria

- **ADR 0110 §2 and AC-2.2 (a bottom bar over five areas, Deliverables among them).** The evidence does not support Deliverables, or the hand-off, as a tab: M3, "Navigation bars shouldn't be used for accessing single tasks"; Pages, Docs and Word put export in the document's More or File menu. Pass A's `the-tab-bar.md` rules the bar out for the whole shell. This pass agrees for its part: the hand-off is a pushed page from the project's title menu, and each deliverable a row of the project's list and of "What's ready".
- **ADR 0110 §2 and AC-2.3 (Inspector and Shelf as non-modal sheets).** The ADR is right and the built shell is not: both are full-screen takeovers today. Takes and Sources, two of this pass's instruments, live in the Inspector, so they need the sheet.
- **AC-2.4 (the sheet contract).** Every sheet this pass proposes (the prompter's settings, the reading sheet, the web address sheet) is held to it: detents, a grabber that also taps to cycle, swipe to dismiss with a visible close.
- **AC-2.6 (the lenses stay the Canvas's own switch).** Kept: the Teleprompter and Preview are opened from the lens switch as today, and also from the document's More menu, as Pages opens Presenter Mode.
- **Not in ADR 0110 at all:** the share sheet (Web Share with files), the wake lock, a full-screen prompter on iPhone, the phone's file chooser for Photos and the camera, and a table's phone form. Each is recorded here with its source.

## Open points for the main session

**For the owner to decide:**
1. Control of the prompter from a second device (Speakflow's form: the same project open on a phone and a tablet). It needs the project on both, so a shared project (ADR 0236) or a relay session, and an ADR.
2. Sharing into the studio from another app's share sheet: Android and installed only (Web Share Target); none on iOS; it needs a choice of project. Build it, or say plainly it is not there.
3. Reading a material while typing on a phone: no precedent does both at once; this pass proposes the sheet dropping to its lowest height while the keyboard is up.
4. Changes this pass asks for on the desk too, because the phone record has them and one fact has one home: a vertical mirror for the prompter; a finger drag that pauses the prompter on a touch desk; "What's ready" rows that open their deliverable; a shot's and a term's record with Previous and Next.

**For the main session:**
5. MB-4 (a PDF or an image read beside the writing) weighs more on a phone, where the camera and Photos are the common sources; its order after MB-1.
6. Real-device checks before the units land: a named Bluetooth remote (Satechi R1) on a real iPhone and Android phone; the wake lock in an iOS home-screen web app (broken from 16.4 to 18.3); whether building a large folder outlasts the press, after which `share()` throws `NotAllowedError`; whether Safari shares a `.zip`; where a download lands from an iOS home-screen web app (not found).
7. With Pass A: the Cuts tray as an inline group on the project's list (Pass A's `the-navigation-stack.md`) or a pushed list with its search; the Hand off page's door, which this pass takes from Pass A's `a-document-menu-in-the-title.md` row 6.
8. With Pass B: comments, suggestions and reordering on the page, which this pass cites and does not redo.
9. The brief's answer help lines (`br-choice__help`) have no room in a pop-up menu; where they go.
10. Packaging's home-feed frame on a phone: YouTube's phone feed was not read.
11. ADR 0239's running order (I-1) and production board (I-2) have their phone forms recorded here (`patterns/a-table-or-grid-on-a-phone.md`) for when they are built.
12. Line numbers in `EditorPage.tsx` moved by about 200 between 2026-09-25 and 2026-09-26 (C-4 landed); the audit names each symbol.


---

## The pass's report to the main session, verbatim (2026-09-26)

Opus 5.5

Pass C is finished. All five parts are on disk: the journey file, 10 journey records, 7 pattern records, the audit and the progress log. Nothing in the repository was changed, and I used no browser, no dev server and no commit. The web-search allowance was already used up when this pass started, so every source was fetched directly from its address, or marked "not found". The seven evidence helpers ran as Sonnet (`claude-sonnet-5`). I checked their work and fixed two errors: a wrong claim about the iPhone file chooser, checked against WebKit's source, and a claim that the prompter has no mirror.

**Files written** (all under `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/mobile/c-instruments/`):
- `mobile-instruments-journey-2026-09-25.md`, `mobile-instruments-audit-2026-09-25.md`, `progress.md`
- `journeys/`: handing-off-on-a-phone, prompting-on-a-phone-and-a-tablet, adding-a-material-on-a-phone, reading-a-material-beside-the-writing-on-a-phone, the-brief-on-a-phone, reviewing-a-shared-project-on-a-phone, a-campaigns-surfaces-on-a-phone, a-videos-production-surfaces-on-a-phone, version-history-on-a-phone, the-cuts-tray-on-a-phone
- `patterns/`: the-prompter-on-a-phone-and-a-tablet, reading-a-second-document-beside-the-writing, previewing-and-exporting-on-a-phone, choosing-a-file-on-a-phone, a-table-or-grid-on-a-phone, version-history-on-a-phone, the-cuts-tray-on-a-phone
- `evidence/`: seven source files, each quote with its address and the date read.

**Step counts, today and proposed:**

| Journey | Today on the phone | Proposed |
|---|---|---|
| Hand-off | 2 taps, then the writer must leave the studio to send the file, with no word of where it went | 4 taps, 3 screens, ending in the share sheet (Pages: 4 + 1) |
| Prompter | the counts are about the same | open 2 · play 1 · pause 1 · speed 2 · leave 1. What changes is that it now works on a phone: full screen, screen kept awake, a drag pauses it, a tap brings the controls back |
| Adding a material | paste only, 1 tap and a paste; files, photos, camera and web addresses cannot be added | photo 4 taps · camera 3 · file 4 · web address 3 and one typed field |
| Reading beside the writing | not possible: the material replaces the writing | open 2 · read more 1 · open in full 1 · close 1, with the writing still on screen |
| Brief | the desk's page in one column | change a choice 2 taps; attach a photo 3 |
| Reviewing | the phone wall | a comment, a verdict on a suggestion in 2, resolve in 1 (Docs: 2 and 1) |
| Version history | 4 taps and two dead ends | 5 taps, 3 screens (Notion 4, Pages 8) |
| Cuts tray | 4 or more taps plus scrolling, and the restored section is never shown | 3 taps, then the page with the section in view |
| Campaign and video surfaces | a 44rem shot list in a sideways scroll; every pronunciation term open at once | a list whose row opens one record, with Previous and Next: open 1, next 1 |

**Where the built shell shrinks the desk instead of doing what phone apps do** (12 places):
- The hand-off page sits under three bars and a pinned footer.
- "Make the folder" downloads a zip; nothing uses the share sheet.
- The prompter keeps the desk's pop-up menu, reveals its controls only on a mouse move, pauses only on a mouse wheel, lets the screen sleep, and has no full screen on iPhone.
- Preview's "Full screen" does nothing on iPhone.
- The materials pane is stacked at a fixed 60% of the height with no divider.
- The shot list is a sideways-scrolling table.
- The pronunciation list opens every term's five fields at once.
- The email sequence keeps a fixed 11rem column beside the reason.
- The file controls accept text only, which hides Photos and the camera on iPhone.
- Version history opens in a panel the phone does not show.
- The Cuts tray is a folded panel under a half-height tree.
- The Inspector and the Shelf fill the whole screen instead of being sheets.

**Dead ends** (11, listed in the journey file):
- Hand off keeps "Write" lit (`EditorPage.tsx:1578`).
- Since C-4 landed, File ▸ Version history opens a panel the phone never shows (`EditorPage.tsx:2821-2825`), and picking a version draws it off screen (`:3215-3220`).
- Restoring a cut stays in the Navigator (`:5448`).
- The zip download sends the writer out of the studio.
- Preview full screen fails on iPhone.
- Materials can't be added from files, photos, the camera or a web address.
- The brief's file control hides Photos and the camera.
- The tree cuts off at "Packaging".
- The prompter's screen sleeps mid-read.
- The invite link meets the wall and is used up.

**Conflicts with ADR 0110 and the acceptance criteria:**
- ADR 0110 §2 and AC-2.2 put Deliverables in a bottom bar. The evidence goes against this, and Pass A rules the bar out for the whole shell. Hand-off belongs in the project's title menu ("Hand off…"), and each deliverable is a row in the project's list and on "What's ready".
- ADR 0110 §2 and AC-2.3 (the Inspector and Shelf as sheets) are right; the built shell breaks them. That matters here because takes and sources live in the Inspector.
- ADR 0110 leaves out several things this pass needed: the share sheet, keeping the screen awake, the phone's file chooser, and a phone form for wide tables.

**For the owner to decide:**
1. Whether a second device can drive the prompter (Speakflow's way: the same project open on a phone and a tablet). This needs a shared project or a relay, and an ADR.
2. Whether to build sharing into the studio from another app's share sheet. It works only on Android and only once installed; iOS has none.
3. Reading a material while typing on a phone. No app does both at once. I propose the sheet drops to its lowest height while the keyboard is up.
4. Four changes this pass also asks of the desk, so each fact keeps one home:
   - a vertical mirror for the prompter;
   - a finger drag that pauses the prompter;
   - "What's ready" rows that open their deliverable;
   - a record view with Previous and Next for a shot and for a term.

**For the main session:**
- Where MB-4 (reading a PDF or photo beside the writing) goes after MB-1. It matters more on a phone, where photos and the camera are the usual sources.
- Real-device checks before building:
  - one named Bluetooth remote on a real iPhone and Android phone;
  - the wake lock in an iOS home-screen app (broken on iOS 16.4 to 18.3);
  - whether building a large folder takes longer than the tap allows, so the share sheet refuses;
  - whether Safari can share a zip;
  - where a download lands from an iOS home-screen app.
- With Pass A: whether the Cuts tray opens inline on the project's list or as its own screen.
- Where the brief's help lines for each answer go, since a menu row has no room for them.
- A phone frame for Packaging's home feed (YouTube's phone feed was not read).

What I need from the other passes:
- **Pass A:** the navigation stack, sheet heights, overflow menu, long-press menu, swipe actions, share sheet and title-menu records are all cited.
- **Pass B:** comments, suggestions, cutting and reordering on the page are cited, not redone. Pass B's records were not on disk yet when I finished.

Line numbers in `EditorPage.tsx` moved by about 200 overnight when C-4 landed. The audit names each function so the places can be found again.

_Main session, 2026-09-26: kept verbatim with the pass. Filed with passes A and B and the first-hand walk in one records commit; the mobile ADR takes the plan in after the owner sees it._
