# A phone's first run, and adding the studio to the Home Screen

_A pattern record (ADR 0237). Pass A of the mobile grounding, 2026-09-25 (finished 2026-09-26). Provenance: Opus 5.5 · subagent._

- **Pattern:** the first time a writer opens the studio on a phone, the first screen is the library, ready to use: no tour, no sign-in, no setup. An empty library offers one way to start a project and one way to open the tutorial. Adding the studio to the Home Screen is the phone's own act, done from the browser's menu; the studio does not draw an install prompt.
- **Sources:**
  - Apple HIG, Launching, https://developer.apple.com/design/human-interface-guidelines/launching: "Launch instantly."; "A launch screen's sole function is to enhance the perception of your experience as quick to launch"; "Downplay the launch experience."
  - Apple HIG, Onboarding, https://developer.apple.com/design/human-interface-guidelines/onboarding (change log June 10, 2024): "design a flow that's fast, fun, and optional"; "Teach through interactivity."; "Consider providing a collection of context-specific tips instead of a single onboarding flow."; a tutorial should be optional and "easy for people to find" later; "Postpone nonessential setup flows or customization steps."
  - Apple HIG, Managing accounts, https://developer.apple.com/design/human-interface-guidelines/managing-accounts: "Delay sign-in for as long as possible."
  - Apple HIG, File management, https://developer.apple.com/design/human-interface-guidelines/file-management: the iOS 18 document launcher, "A title card that displays the app title and two app-specific buttons"; "The primary button typically creates a new document"; "include an Add (+) button to help people create a new document".
  - Pages for iPhone, "Get started", https://support.apple.com/guide/pages-iphone/get-started-with-pages-tan239d80198/15.3/ios/1.0: the welcome screen has "options for Start Writing and Choose a Template at the top, with recent documents displayed at the bottom."
  - Apple Support, "Open as Web App" (iOS 27), https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/27/ios/27: "Tap [Page Menu], then tap Share… Scroll down… tap Add to Home Screen… Turn on Open as Web App. Tap Add."; "When you tap the icon, the website opens just like an app."
  - Google Chrome Help, "Use web apps" (Android), https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid: "On the right of the address bar, tap More Install and create shortcut Install."
  - WebKit, "Full Third-Party Cookie Blocking and More" (2020-03-24), https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/: the seven-day cap on script-writable storage counts "Safari use without user interaction on the site"; "Web applications added to the home screen are not part of Safari and thus have their own counter of days of use."
  - WebKit, "Updates to Storage Policy", https://webkit.org/blog/14403/updates-to-storage-policy/: a standalone home-screen web app "has the same origin quota and overall quota as when it is opened in a browser app."
  - firt.dev, "PWA iOS notes", https://firt.dev/notes/pwa-ios/ (secondary, undated): "Storage shared with Browser ❌"; "Link Capturing ❌"; "Installation Prompt or Banner ❌".
  - web.dev, "WebAPKs on Android" (last updated 2017-05-21), https://web.dev/articles/webapks: "When a user clicks on a link that is within the scope of the app, the app will be opened, rather than opening within a browser tab."
  - Where they differ: iOS gives no install prompt a page can call (firt.dev); Android's Chrome offers "Install" in its own menu. Neither is the page's to draw. This record follows the HIG: no prompt, no tour. The one fact a writer must meet is the storage split below, and it is said once, where it matters (see Differences).
- **Date:** 2026-09-25 (sources); written 2026-09-26

## Elements

| # | Kind | Words | Does |
|---|---|---|---|
| 1 | heading | [the library's title] | names the first screen |
| 2 | text | [the empty state's one line] | says the library is empty |
| 3 | button | [the primary button: Pages "Start Writing"; the HIG's "creates a new document"] | starts a new project |
| 4 | button | [the secondary button: Pages "Choose a Template"] | the second way in: for the studio, the tutorial project |
| 5 | other control | — (the platform's own Add to Home Screen, in the browser's Share menu or Chrome's More menu) | puts the studio's icon on the Home Screen; the page draws nothing for it |
| 6 | other control | — (the launch: the manifest's background colour, then the first screen) | shows while the app starts |

## Steps

1. The writer opens app.katibstudio.com in the browser. The library shows at once, empty, with the New project button and the tutorial.
2. The writer taps the New project button. The project opens on its first document (see `a-create-button-and-its-menu.md`).
3. Later, the writer adds the studio to the Home Screen from the browser (iPhone: Page Menu ▸ Share ▸ Add to Home Screen ▸ Open as Web App ▸ Add; Android: More ▸ Install). The icon opens the studio without the browser's bars.

## Sizes, states and gestures

- The launch colour is the manifest's `background_color`, and the status bar's is `theme_color`. Both must match the first screen's theme. Today both are paper, `#F6F3EC` (`webManifest.ts:38-39`), while the page opens in Ink (`index.html:11`, `data-theme="ink"`), so a dark first screen follows a light flash.
- The empty state sits in the first screen, not below a brand block.
- No gesture.

## Differences

| Element | Studio's words | Reason | Ruling |
|---|---|---|---|
| 2 | No projects yet. | the desk's sentence (`LibraryPage.tsx`) cut at its dash: "make your first one above" points at a button the phone draws at the screen's foot, and the create button there says the rest; the desk, whose button is above the list, keeps the whole sentence | ADR 0247 point 4; the phone design's §4.1 and Part 11 |
| 3 | New project | the studio's word (`LibraryPage.tsx`, the `library__new` button); "Start Writing" is Apple's | ADR 0039 |
| 4 | Open the YouTube video tutorial project; Open the Campaign tutorial project | the studio's own tutorials (`TUTORIALS`, `tutorialProject.ts`), as the HIG's optional, findable tutorial: one button each, under each other, named by the type of project | ADR 0039; ADR 0034 addendum 6 |
| 1 | the brand block, "Katib Studio" with the mark, about 400px tall above everything (`LibraryPage.tsx:529-531`; `reference/first-hand-phone-walk-2026-09-25.md`) | the HIG keeps branding out of the launch; the home-screen icon already carries the name | the brand block goes on a phone; the screen's title is the library's |
| 5 | one line, shown once in a home-screen app whose library is empty while the browser's may not be: the writer's projects stay in the browser they were made in, and move with "Download a copy (.ktb)…" there and "Add a Project Copy (.ktb)…" here | WebKit keeps a home-screen web app apart from Safari; a writer who made projects in Safari meets an empty library and may think the work is lost | for the owner: the wording, and whether the studio says it at all; no source gives words for it |
| 1 | Library | the desk's word for the list of projects, the one its Back names ("← Library", `the-navigation-stack.md` row 1) | ADR 0039 |
