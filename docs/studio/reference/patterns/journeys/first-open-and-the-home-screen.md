# First open on a phone, and adding the studio to the Home Screen

_A journey record (ADR 0237), written from `TEMPLATE.md` by Pass A of the mobile grounding. Provenance: Opus 5.5 · subagent · 2026-09-26. Every quotation was read on 2026-09-25; the page text Pass A captured stays out of the repository; each quotation carries its address and date._

- **Journey:** a writer opens the studio on a phone for the first time, starts a project, and later adds the studio to the Home Screen.
- **Who walks it:** every writer who meets the studio on a phone, once; the Home Screen step, those who come back.
- **Primary product:** Apple Pages for iPhone, for the first screen (a document manager that opens ready to write); Google Docs for Android as the cross-check for the create step. The install is each platform's own.
- **Cross-checks:** Apple HIG Launching, Onboarding, Managing accounts, File management; Chrome on Android; WebKit's storage notes.
- **Sources:**
  - Pages for iPhone, "Get started with Pages": https://support.apple.com/guide/pages-iphone/get-started-with-pages-tan239d80198/15.3/ios/1.0 ("Pages welcome screen with options for Start Writing and Choose a Template at the top, with recent documents displayed at the bottom.")
  - Google Docs for Android, "Create a document": https://support.google.com/docs/answer/148833?hl=en&co=GENIE.Platform%3DAndroid ("In the bottom corner, tap New."; "Tap Choose template.")
  - Apple HIG, Onboarding: https://developer.apple.com/design/human-interface-guidelines/onboarding ("Postpone nonessential setup flows or customization steps."); Managing accounts: https://developer.apple.com/design/human-interface-guidelines/managing-accounts ("Delay sign-in for as long as possible."); Launching: https://developer.apple.com/design/human-interface-guidelines/launching ("Launch instantly.")
  - Apple Support, "Open as Web App" (iOS 27): https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27 ("Tap [Page Menu], then tap Share… Scroll down… tap Add to Home Screen… Turn on Open as Web App. Tap Add.")
  - Google Chrome Help, "Use web apps" (Android): https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid ("On the right of the address bar, tap More Install and create shortcut Install.")
  - WebKit, "Full Third-Party Cookie Blocking and More", 2020-03-24: https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/ ("Web applications added to the home screen are not part of Safari and thus have their own counter of days of use.")
  - firt.dev, "PWA iOS notes" (secondary, undated): https://firt.dev/notes/pwa-ios/ ("Storage shared with Browser ❌"; "Installation Prompt or Banner ❌")
- **Date:** 2026-09-25

## The path

| # | Where | The person does | Meets | Record | Words |
|---|---|---|---|---|---|
| 1 | phone | opens app.katibstudio.com in the browser | the library, empty, ready | `../a-phones-first-run.md` | Pages: "Start Writing and Choose a Template at the top" |
| 2 | phone | taps the New project button | its menu: the project types, then the two ways to bring work in | `../a-create-button-and-its-menu.md` | Docs: "In the bottom corner, tap New." |
| 3 | phone | taps the type | the project's first document, full screen | `../the-navigation-stack.md` | Docs: "Tap Choose template." |
| 4 | phone | later: the browser's Share (iPhone) or More (Android) ▸ Add to Home Screen / Install | the platform's own sheet | — (the platform's) | Apple: "Turn on Open as Web App. Tap Add."; Chrome: "tap More Install" |
| 5 | phone | taps the icon | the studio, without the browser's bars | `../a-phones-first-run.md` | Apple: "the website opens just like an app." |

**Counts:** a first project, 2 taps after the page loads (steps 2-3); the install, 5 taps and a scroll on iPhone, 3 taps on Android · 0 emails · 0 typed fields.

## Variants

- **Deployed today.** The wall (ADR 0150): "Katib Studio needs a bigger screen."; 1 screen and no path (`the-phone-wall.md`).
- **The built shell (local build).** Step 1 shows a 56px Menu bar, a 400px brand block and three stacked buttons; "New project" is in view: 1 tap to a project (`reference/first-hand-phone-walk-2026-09-25.md`).
- **Work already made in Safari, then the Home Screen.** Step 5 opens an empty library: the home-screen app is "not part of Safari". The work moves with "Download a copy (.ktb)…" in Safari and "Add a Project Copy (.ktb)…" in the app: 4 taps and a browse (`files-in-and-out-on-a-phone.md`).
- **Android.** The installed app catches the studio's own links afterwards (web.dev, WebAPKs); otherwise the same.
- **A tablet.** The same; the first screen is the library at the window's width (`a-tablet-in-each-posture.md`).
- **In Arabic.** The same steps; a project title typed in Arabic shows right to left in its row; the chrome stays English (D11).

## Differences

| Step | Studio's step | Reason | Ruling |
|---|---|---|---|
| 1 | the empty state keeps the two tutorials beside New project, each by its type: "Open the YouTube video tutorial project", "Open the Campaign tutorial project" | Pages' second button, "Choose a Template"; the HIG's optional tutorial, easy to find later | ADR 0039 for the words |
| 2 | 2 taps, where the desk's one press makes a project | the phone has one create button, which also holds the two imports (Drive's New holds Upload) | this record |
| 5 | one line, once, in an empty home-screen library, saying that work made in the browser stays there | the storage split has no precedent's words | for the owner |
