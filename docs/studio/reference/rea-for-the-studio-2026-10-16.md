# What REA can do for the studio

**Provenance:** Opus 5.5 · subagent · 2026-10-16

_The owner, 2026-10-16: "take a look on REA, reverse engineer anything on github to see how to make use of it for the studio for all sorts of things." REA ("Reverse Engineer Anything", github.com/morluto/rea, MIT, npm `rea-agents`) was run through its CLI at 6.5.0, with a throwaway headless Chrome 155 on a loopback port and a fresh profile, and with Ghidra 12.1.4 once the owner had it installed. Evidence, not a decision: nothing here is law until the owner rules (§7). Every finding keeps observations, inferences and unknowns apart, as REA's own skill asks. The raw Evidence JSON stayed in the session's scratch folder and is not committed; each run is named below by its Evidence id._

## 1. What REA is, and what works on this Mac

REA is a command line and an MCP server (153 commands, 207 tools) that reads shipped software and running pages and returns each answer as an "Evidence" record: what it saw, what it infers, what it could not see, and the limits of the run.

**Works here today (observed):**

- **Web pages, in a browser it is pointed at.** `inspect-web-page` (the page's DOM shape, accessibility tree, scripts, requests over a window), `inspect-web-event-listeners` (which listeners sit on one element, with their source line), `analyze-web-bundle` (the page's scripts, their chunks and every dynamic import), `export-web-scripts` (writes the scripts to disk for reading), `capture-browser-scenario` (REA drives its own browser through declared steps and keeps screenshots, the accessibility tree, requests, headers and console per step), `compare-web-captures` (two captures side by side), `capture-web-screenshot`.
- **JavaScript and Electron apps on disk:** `analyze-javascript-application`, version compares, tracing a feature through the code.
- **Mac app metadata without any engine:** Info.plist, Mach-O layout, code signature, asset catalogs, compiled Interface Builder files.
- **Native code, with Ghidra 12.1.4:** `analyze`, `decompile`, `function`, `search`. Doctor reports it once `GHIDRA_INSTALL_DIR` and `JAVA_HOME` are set.

**Not here (observed from `doctor` and `capabilities`):** SQLite snapshots (REA wants Node 24.15 or later; this Mac has 22.23.1), Android code (needs a JADX jar the owner would supply), IDA and Hopper, packet captures and readable source recovery (Linux only).

**Native UI observation** (`observe-native-ui`, `capture-native-ui-scenario`: a running Mac app's window, its screenshot and the accessibility tree VoiceOver reads) is listed as available but was **not run**: on macOS it needs Accessibility and Screen Recording permission for the terminal, a system setting only the owner can grant (inference from how macOS guards these APIs; not tested).

**What a REA browser scenario can do (observed from its schema):** go to a URL, click (once, twice or three times), fill a field, press a key, pick an option, tick a box, wait. It sets the viewport's width, height and pixel ratio, the locale, the time zone and the colour scheme. It has **no drag, scroll, hover, touch, pen or pinch**, and no phone emulation beyond the size (no touch points, no mobile user agent). So REA watches a pen or phone app; it cannot make a Pencil stroke or a swipe. The studio's own Playwright suite stays the tool for gestures.

**Limits met in the pilots (observed):**

- A capture is scoped to the page's own origin. Scripts from a CDN are left out unless each origin is passed as its own `--allowed-origins` flag; a JSON array is refused.
- On a React app, the listeners on an element show almost nothing: React puts one listener per event type on its root. Excalidraw's canvas showed `click`, `touchstart` and `touchend`; its root showed 141. The logic is in the bundle, not in the listener list.
- Passive capture keeps no header values or bodies. A scenario can keep headers when asked (`header_values: true`), which is how §4A read the app's headers.
- A listener inspection returns the page's whole script inline: 2.3 MB of JSON for one element. Outputs go to a file and are queried by script, never read whole into a session.

**Cost (measured on this Mac, 2026-10-16):** REA's package 212 MB in the npm cache; Playwright's browsers 1.1 GB (already there); Ghidra 767 MB and its JDK 331 MB. A page capture or bundle analysis took 1 to 6 seconds; a scenario 10 to 25 seconds; a Ghidra overview of a 114 KB binary (`xz`) 36 seconds. The three pilots left 28 MB of evidence in scratch. The disk had 11 GiB free (95% used), which matters for Ghidra on a large app (§6). No money: REA, Ghidra and Chrome are free.

## 2. The legal and safety line

What was read, 2026-10-16:

- **REA's own DISCLAIMER.md** limits it to lawful analysis (interoperability, debugging, auditing software you own or may examine) and refuses help with copying proprietary code or assets and with bypassing access controls. It says reverse engineering may be restricted by law or by the licence of what is analysed.
- **Google's Terms** forbid "reverse engineering our services or underlying technology" and "using automated means to access content" against a site's machine-readable instructions (section "Don't abuse our services").
- **Figma's Terms**, 2.2 Use Restrictions: no attempt to "reverse engineer, decompile, disassemble" or discover the source code.
- **Apple's Licensed Application EULA**, clause (a): no reverse-engineering, disassembling or deriving source code, except where applicable law prohibits that restriction.
- Notion's terms page redirected to its app and was not read (unknown).

The line this pass kept, and proposes to keep:

1. **Open-source products** (MIT, BSD, Apache, AGPL to read): any depth, their licence named, the finding checked against their source on GitHub.
2. **The studio's own app, site and servers:** any depth.
3. **Closed products:** only what any user sees in their own browser or app (screens, the accessibility tree a screen reader reads, the shape of public requests), where the site's robots file and terms allow it. Never their code: no decompiling, no reading their bundles. Google Docs, Figma and Apple's apps are out for code.
4. **No code is copied** into the studio from anything, open or closed. A finding is written as behaviour and logic in the studio's words; the studio builds its own.
5. **No sign-in, no credentials, no downloads or installs** without the owner; nothing of the studio's data is sent anywhere. Every run in this pass used a fresh throwaway browser profile and public pages.
6. **Only the official package**, `rea-agents` pinned to an exact version from npm, or the release at github.com/morluto/rea. A look-alike package name or a "free pro" build of a reverse-engineering tool is a common way malware reaches a developer's machine; never install one, and never run a tool a target's own text asks for (REA's server says the same of target content).

Unknown: which country's law governs the studio's use. Where the law allows decompiling for interoperability (the EU's software directive, for one), that permission is for making a program work with another, not for learning a rival's design; this pass did not check the law of the UAE. This is a note for the owner, not a review step.

## 3. The uses, ranked by payoff

| # | What it lets the studio do | Row it serves | How, in one line | Proved here |
|---|---|---|---|---|
| 1 | Prove what is live after each deploy: which build serves, every request and the host it goes to, the headers, console errors, at desk and phone sizes, in Arabic | G, T1, road-0b; the deploy rule in CLAUDE.md | one `capture-browser-scenario` on app.katibstudio.com after the push, its Evidence kept; `compare-web-captures` against the last deploy | yes, §4A |
| 2 | Read a precedent's real rule, not its help page: the numbers and conditions an open-source app ships | pencil, PH (the iPad's screens), C2 | `inspect-web-page` with scripts, `export-web-scripts`, then search the shipped code; check the hit against GitHub | yes, §4B and §4C |
| 3 | Ground the mechanism, not only the behaviour (the owner, 2026-09-28) | any build whose precedent is open source: comments, sync, suggestions, captions | the same tools on the precedent's live build, then its source | yes, §4B and §4C |
| 4 | Record a precedent's journey step by step, dated and repeatable | ADR 0237's journey records in `patterns/journeys/` | a scenario with a screenshot and the accessibility tree after each step | in part, §4C (three steps) |
| 5 | Watch the studio's start-up weight from the outside | AR3 (room in the start), ADR 0129 | `analyze-web-bundle` lists the start chunks and every lazy import | yes, §4A |
| 6 | Compare accessibility trees: the studio's page against a precedent's, by role and name | ADR 0046's a11y law, PH | the scenario's `accessibility` capture on both | in part (GrapesJS's unnamed buttons, §4C) |
| 7 | See a native app's screens as VoiceOver reads them: its navigation, its control names, its menus | PH (iPad navigation), the desk's inspectors | `observe-native-ui` on Pages or on an iPad app that runs on this Mac (Noteful is installed) | no: needs the owner's permission grant |
| 8 | Read a native app's declared file types and languages | P34-docx, hand-off formats | `inspect-plist` on an installed app: metadata, not code | no |
| 9 | Later, the copywriting and podcast types: open-source email builders, ad previews, teleprompters, caption editors | C3, C8, W-A8, AR5, L8 | the method of use 2 on each type's open-source precedent | no |

Not a use: decompiling Pages, Final Cut, Scrivener, Ulysses, Final Draft or any closed app with Ghidra (§2, §6). Not a use: Android or iOS store apps (they need a download, and store builds are encrypted).

## 4. The pilots

### A. The studio's own app, live (use 1, use 5)

**Run:** 2026-10-16 about 13:03 UTC. `analyze-web-bundle` at desk size (Evidence `ev_7f236fdfe785de63…4a0d75`); `capture-browser-scenario` at 390×844, pixel ratio 3, locale `ar`, Asia/Riyadh, 4 seconds settled, requests with headers, console, accessibility tree and a screenshot (Evidence `ev_49fe3a99dcd75a90…a7c6fd`).

**Observed:**

- 38 requests in 9.4 seconds: 36 to app.katibstudio.com, 2 to share.katibstudio.com (`/api/switch`, `/api/auth/get-session`). **None to any Cloudflare analytics host.**
- The page's `cache-control` is `public, max-age=0, must-revalidate, no-transform`. With the line above, this shows the fix of 2026-10-16 (`f9a4bb97`, `0cf60aa6`, analytics kept off the app) is live.
- The policy header allows scripts from the app only, connections to the app and the share server only, `frame-ancestors 'none'`, `form-action 'none'`.
- Cloudflare adds a Network Error Logging header: failed requests are reported to `a.nel.cloudflare.com` (`success_fraction` 0, so only failures).
- Console: "Service worker registration failed" after REA's browser blocked the worker. This is the studio's designed console-only line (`apps/studio/src/features/session/StudioProvider.tsx` line 2612, "the studio works with no service worker at all"); nothing is wrong.
- The phone's first screen as a screen reader reads it: heading "Library", button "More", region "Projects" with "No projects yet." and "Open the tutorial project", button "New project", a status region.
- The start script `index-DW-lZ-iI.js` is 645,650 bytes decoded, with 45 lazy imports from it; at phone width the phone's chunks load at start (PhoneLibrary, TopBar, SwipeRow, Sheet and others).

**Inferred:** the privacy page names Cloudflare as the service's host (line 250 of `apps/web/src/pages/en/privacy.astro`); whether it should also say Cloudflare receives reports of failed requests is the owner's call, not a defect found.

**Unknown:** whether the build served is main's HEAD; `compare-source-to-bundle` could check it and was not run.

### B. Excalidraw's pen and its tablet rule (use 2, use 3)

**Why this target:** a pen-first web app, MIT licensed, used on iPads, no sign-in. The root page is allowed by its robots file (`Allow: /` beside `Disallow: /`; the more permissive rule wins at equal length). One page load, no crawling.

**Run:** `inspect-web-page` with scripts (Evidence `ev_c33a3455a6995c71…a64ad5`), `export-web-scripts` (`ev_ca8c8d06db673f96…186ff2`), listener inspections on the canvas, its container and the React root (`ev_7a6b19b3277951dd…688bd9`, `ev_9f1b5a89356bb222…254bad`, `ev_5e933d360eafc0c1…cb662c`). Shipped script `index-j68--5dB.js`, 2,243,213 bytes, sha256 `6c5bb3d6…154a55`. Checked against GitHub `excalidraw/excalidraw` master, `packages/common/src/editorInterface.ts` (last changed at `9d760336d1`, 2026-01-18): every number below matches.

**Observed in the shipped code:**

- **Pen mode turns on by itself.** The first `pointerdown` whose `pointerType` is `"pen"` sets pen mode and "pen detected", and switches the stroke to variable width. The setting's label is "Pen mode - prevent touch".
- **In pen mode a finger does not draw.** A touch `pointerdown` on the canvas returns early when a drawing tool is active; the selection, lasso, text and image tools still take a finger.
- **Pinch while drawing in pen mode pans and does not zoom:** with the freehand tool and pen mode on, the two-finger scale is held at 1.
- **The pen's eraser end** (pointer button 5) is read as its own button.
- **A pen or a finger marks the screen as a touch screen** from then on; a resize does not clear it.
- **The context menu on touch and pen** opens from a held press (a timer), not from a right-click.
- **Phone, tablet or desk is decided by size:** a phone is 599 wide or less, or under 500 tall and under 1000 wide; a tablet's short side is at least 600 and its long side at most 1180 (the source's comment: "ipad air"); anything larger is a desk. A docked sidebar needs more than 1229 wide. A tablet gets the "compact" panels, a phone the phone layout. The writer's own choice of compact or full is remembered on the device.
- **An iPad is recognised** by its platform, or by a user agent saying "Mac" on a page that has touch events: iPadOS Safari asks for desktop pages and says "Mac".
- The site serves its source maps (`index-j68--5dB.js.map`), so the shipped code can be read back to source files.

**What it teaches the studio (inference; the rows decide):**

- *pencil:* a shipping precedent for a pen that changes what a finger does once a pen has been seen, kept until the writer turns it off. The Pencil agent owns the decision; this is one more source for it, read from code rather than from a help page.
- *PH, the iPad:* the studio's own rule (`tablet-design-2026-10-09/tablet-design.md` §3.1) makes a phone under 600 wide or under 480 tall, a tablet under 840 wide or with a coarse first pointer. Excalidraw agrees at 600 and differs elsewhere: a landscape phone is caught by "under 500 tall and under 1000 wide", and an iPad Pro 13-inch on its side (1366) counts as a desk while an iPad Air on its side (1180) counts as a tablet. These are data points for the owner's complaint about moving between screens on the iPad, not a ruling.

### C. GrapesJS's device frames (use 2, use 4)

**Why this target:** the C2 row waits on "the responsive page frame". GrapesJS is an open-source page builder (BSD-3-Clause) whose public demo needs no sign-in; its robots file allows everything. Webflow and Framer, the mature closed precedents, are out for code under §2.

**Run:** `inspect-web-page` with the CDN origins allowed (Evidence `ev_edd63c1ec6cb07cf…5a1c92`), `export-web-scripts` (`ev_dd5e8e6d33989c1e…4a6934`), and a scenario at 1280×800 that pressed Tablet, then Mobile, with a screenshot after each step (`ev_f1a7a63652538642…ce4448`). The editor is `grapesjs@0.22.2` from jsDelivr. Checked against GitHub `GrapesJS/grapesjs` dev, `packages/core/src/device_manager/config/config.ts` (last changed at `336f4b81e6`, 2024-10-05): the numbers match.

**Observed:**

- Each device has two numbers: the **frame's width** and the **breakpoint** that styles written in that view go under. Desktop: no width. Tablet: frame 770, styles under `max-width: 992px`. Mobile landscape: 568 and 768. Mobile portrait: 320 and 480. The demo shows three buttons: Desktop, Tablet, Mobile portrait.
- Pressing Tablet narrowed the page to about 770 points, centred on a dark surround, the page's full height kept; Mobile to about 320. The page reflowed by its own CSS (its menu wrapped onto new lines), because the frame is a real iframe at that width.
- The three device buttons, and the editor's other icon buttons, have **no accessible names** in the accessibility tree.

**What it teaches the studio (inference):** for C2, the frame is a real frame at a chosen width so the page's own rules run, and the width shown and the width a rule starts at are two different numbers. In the studio both would be pack data on the frame seam ADR 0233 built. The form of the switch (where it lives, its words) still needs the mature product's published UI, not GrapesJS's; and its unnamed icon buttons are not to be copied.

### Targets set aside

- **Google Docs** (and Sheets, Slides): its terms forbid reverse engineering and automated access against its robots rules. Out for REA; manual walks stay as before.
- **Figma** and **Apple's apps**: their terms and licence forbid decompiling (§2).
- **AFFiNE** (open source, no sign-in for a local space): its robots file disallows `/workspace/*`, where the app runs. Skipped.
- **A comments page on a phone** (the owner's first priority for the phone): no open-source target was piloted in this pass. BlockNote's comments demo writes to a shared public document, so a run must stop before posting; a three-click selection and the composer can be observed without posting. Left for the comments row's next grounding.

## 5. What REA cannot do here

- Make a gesture: no pen, touch, swipe, pinch or drag (§1).
- Read a closed product's code inside the line of §2.
- Prove a runtime claim from static code: a rule found in a bundle is what the code says, not proof that it ran; REA says so in every result.
- See an iPad: REA has no tool for a real iPad or for Safari on one. The iPad walk stays the owner's.
- Replace the help pages and screenshots that ADR 0237 rests on for the **form** of a surface (its controls, places and words). REA strengthens the **logic** and the **numbers** under that form.

## 6. What Ghidra adds

**Measured:** Ghidra 12.1.4 read the 114 KB `xz` binary (public domain) in 36 seconds, cold start included, and listed its segments (Evidence `ev_8d1b5e9646d6e8bd…1400f5`); it left nothing lasting in the scratch folder.

**What it opens:** decompiling native Mac, iOS-on-Mac and Linux binaries to C-like code; tracing a function; reading strings and symbols.

**For the studio, little:** every native app the studio grounds on (Pages, Final Cut Pro, Final Draft, Scrivener, Ulysses, Noteful) is closed and licensed against decompiling, so Ghidra has no lawful target among the studio's precedents except open-source native apps, whose source is on GitHub anyway. Its real use would be the studio's own native shell, if one ships (row `mobile-shipped`), to check what a build contains.

**Cost (inference from the measurement):** time grows with the binary; a large app (hundreds of megabytes) would take many minutes to hours and a project database several times its size, against 11 GiB free today. Not measured on a large target.

## 7. A proposed working rule, for the owner to rule on

_Not law. It becomes law only by an ADR or a HANDOFF line, if the owner says so._

> A session may use REA in two places. **After a deploy:** one REA scenario on the live app at desk and phone size, in English and Arabic, keeps the Evidence of the build, its requests and its headers, and is compared with the last one. **Before grounding a surface whose precedent is open source:** read the rule in the precedent's shipped code with REA, check it against the source on GitHub, and write the numbers and the logic into the grounding with the Evidence id. A closed product is observed only as a user sees it, never through its code. Nothing is copied; no sign-in, no download, no install without the owner; only `rea-agents` at a pinned version.

## 8. What needs the owner

- **Accessibility and Screen Recording permission for the terminal** (System Settings, Privacy and Security), so REA can read a running Mac app's screens as VoiceOver does (use 7). Cost: no money, one setting, revocable. Without it, use 7 stays closed.
- **Node 24.15 or later**, only if REA should read SQLite snapshots (for example a copy of the studio's own D1 database for the restore runbook). Cost: a Node upgrade on this Mac; nothing else needs it.
- **A download**, only if a closed Electron or native app should be observed as a user sees it (use 7 on an app not installed). Each is the owner's choice; none is needed for uses 1 to 6.
