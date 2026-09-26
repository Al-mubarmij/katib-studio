# A phone app's map, its bars, and what it says about data kept on the device

**Provenance:** Opus 5.5 · subagent · 2026-09-26

Gathered for the phone design pass of 2026-09-26 (area C, the phone's map and everything around the writing; the plan is in the session's scratchpad, `phone-plan-C-the-frame.md`, and enters the record only through an ADR). It adds to `mobile-app-shell-and-navigation.md` and `local-first-data-safety.md`; it does not repeat them. Every quotation was read on 2026-09-26 at the address given.

## 1. What decides "a phone": width, and height

- Android Developers, "Use window size classes" (https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes): "Available width and height are classified separately, so at any point in time, your app has two window size classes—one for width, one for height." Height classes: "Compact height: height < 480dp", which covers "99.78% of phones in landscape"; "Medium height 480dp ≤ height < 900dp". And: "also consider the height window size class for scenarios such as phones or open flippables in landscape orientation; the window width is typically medium, but window height is compact, in which case two pane layouts are not practical."
- Verdict: a phone on its side is medium width (600 to 839) but compact height. A layout chosen by width alone gives it a tablet's or a desk's layout. **Confirmed.**

## 2. Restoring where the person left off

- Apple HIG, Launching (JSON source, https://developer.apple.com/tutorials/data/design/human-interface-guidelines/launching.json): "Restore the previous state when your app restarts so people can continue where they left off." "Avoid making people retrace steps to reach their previous location in your app or game. Restore granular details of the previous state as much as possible. For example, scroll the view to people's most recent position".

## 3. Bars, More and search, from the HIG (JSON sources under the same path)

- Toolbars: "Add a More menu to contain additional actions." "Prioritize less important actions for inclusion in the More menu." "The trailing edge contains important items that need to remain available, buttons that open nearby inspectors, an optional search field, and the More menu". "Only specify one primary action, and put it on the trailing side of the toolbar." "Use the standard Back and Close buttons." "keep the title under 15 characters long". "Use a large title to help people stay oriented as they navigate and scroll" (an option, not a rule).
- Modality: "A sheet helps people perform a scoped task that's closely related to their current context." "Consider using a full-screen modal style for in-depth content or a complex task." "if closing the view could result in the loss of user-generated content, be sure to explain the situation and give people ways to resolve it."
- Search fields (iOS, updated for the current release): "Place search at the top when it's important to defer to content at the bottom of the screen, or there's no bottom toolbar." "When at the top, position an inline search field above the list it searches, and consider pinning it to the top toolbar when scrolling." Search may also sit "in a bottom toolbar either as an expanded field or as a toolbar button"; "When someone taps it, it animates into a search field above the keyboard".

## 4. The browser's own bars

- Chrome for Developers, "URL bar resizing" (https://developer.chrome.com/blog/url-bar-resizing): Chrome on Android shows and hides its URL bar as the page scrolls; "Lengths defined in viewport units (i.e. vh) will not resize in response to the URL bar being shown or hidden."
- 9to5Mac, "iOS 26: How to change Safari toolbar design on iPhone", 2025-09-15 (secondary): "As you scroll down, the elements shrink to a smaller minimized size, and bounce back when you scroll up." Apple's own layout page (https://support.apple.com/guide/iphone/change-the-layout-ipha9ffea1a3/ios) names the three layouts (Compact, Bottom, Top) and says nothing about scrolling.
- Verdict: the browsers give their bars' room back only when the window itself scrolls. A page whose frame never scrolls keeps Safari's bars at full size. **Mixed** (first-party for Chrome, secondary for Safari); a device check stands.

## 5. Data kept only on the device: what the phone's own apps say

- Apple Support, "Add or remove accounts in Notes on iPhone" (https://support.apple.com/guide/iphone/add-or-remove-accounts-iph7262fd4fe/ios, iOS 27): "You can also have an On My iPhone account for notes you keep only on this device." "Notes in this account appear only on your iPhone, and they're included in your iPhone backups to iCloud." The app itself shows only the account's name as a heading; the explanation is in the guide.
- Google Docs Editors Help, "Can't edit a file", Android (https://support.google.com/docs/answer/6239515?hl=en&co=GENIE.Platform%3DAndroid): "Under the title of the file, look for "View only" or "Comment only."" A state of the file lives under its title, not in a banner. The same page: "If you see "View only" or "Comment only," open the file on a computer to request edit access."
- Excalidraw, the closest web app to the studio's case: its welcome screen reads "Your drawings are saved in your browser's storage." / "Browser storage can be cleared unexpectedly." / "Save your work to a file regularly to avoid losing it." (`packages/excalidraw/locales/en.json`, `welcomeScreen.app`; Arabic `ar-SA.json` «رسوماتك محفوظة في تخزين متصفحك.»), revised by PR #10721 (merged 2026-01-31) after users found the older "All your data is saved locally in your browser" reassuring in a way it should not be. Where it shows: "When the canvas is empty, Excalidraw can show a welcome splash screen … Once the user picks a tool, or has created an element on the canvas, the welcome screen will disappear." (Excalidraw docs, WelcomeScreen). Its storage error: "Browser storage quota exceeded. Changes will not be saved." (`localStorageQuotaExceeded`).
- Verdict: no phone app warns about device-only storage while the person works; the one web app that says it at all says it on its empty first screen. **Confirmed.**

## 6. Browser storage policy, the 2023 revision

- WebKit, "Updates to Storage Policy", 2023-08-10 (https://webkit.org/blog/14403/updates-to-storage-policy/): "Eviction … can happen under a few conditions: when exceeding the overall quota, when the system is under storage pressure, or when the site has not been interacted with by the user for some time (see Intelligent Tracking Prevention)." "Origin might be excluded from eviction if it has active page at the time of eviction, or its storage is in persistent mode." "WebKit currently grants a request based on heuristics like whether the website is opened as a Home Screen Web App." "For a browser app, the origin quota is up to 60% of the total disk space." The seven-day wording is the 2020 post's, already in `local-first-data-safety.md` §2.

## 7. A new version of a web app

- web.dev, "The service worker lifecycle" (https://web.dev/articles/service-worker-lifecycle): "Once successfully installed, the updated worker will wait until the existing worker is controlling zero clients." "This state is called "waiting", and it's how the browser ensures that only one version of your service worker is running at a time." Verdict: without `skipWaiting`, a new version takes over the next time no page uses the old one, with no message needed.

## 8. A new document's language, and an open one's, in Pages on an iPhone

- Apple Support, Pages for iPhone, "Format a document for another language" (https://support.apple.com/guide/pages-iphone/format-a-document-for-another-language-tan2a7f8e5ce/ios), read 2026-09-26. A new document: "Tap [More] in the template chooser's top-right corner, then choose another language (you may need to tap the current language to see other languages)." "Tap Settings in the top-left corner of the language menu, tap Done, then tap the template you want to use." An open document: "Tap [More] in the toolbar, tap Document Options, then tap Language & Region." "Tap Language and choose a new language."
- Verdict: on a phone the language is chosen on the chooser itself, behind the chooser's own More in its bar, before a template is picked; afterwards it is in the document's More, two levels down. **Confirmed**, first-party.

## 9. An alert (added by the P0 builder, Opus 5.5 · subagent · 2026-09-26)

- Apple HIG, Alerts (JSON source, https://developer.apple.com/tutorials/data/design/human-interface-guidelines/alerts.json; change log February 2, 2024), read 2026-09-26: "In all platforms, alerts display a title, optional informative text, and up to three buttons." "Write a title that clearly and succinctly describes the situation." "Include informative text only if it adds value." "In general, place the button people are most likely to choose on the trailing side in a row of buttons or at the top in a stack of buttons." "Cancel buttons are typically on the leading side of a row or at the bottom of a stack." "Always use the title "Cancel" for a button that cancels an alert's action." "If there's a destructive action, include a Cancel button to give people a clear, safe way to avoid the action." "Use the destructive style to identify a button that performs a destructive action people didn't deliberately choose." Escape dismisses it on an attached keyboard. "Use an action sheet — not an alert — to offer choices related to an intentional action."
- Verdict: a destructive confirmation or a failure that loses work is an alert: title, an optional message, two buttons in a row (Cancel leading) or up to three in a stack (Cancel at the bottom), the destructive one marked; Escape is Cancel. **Confirmed**, first party.

## Not found

- A first-party figure for a phone's on-screen keyboard height (iPhone or Pixel). The phone studio's measures use 336px (iPhone 13, portrait, with predictions), an observed figure, and measure against the keyboard's top edge.
