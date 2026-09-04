# In-app identity placement — where real apps show their own brand mark inside the working app, and where they deliberately don't

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** a DISCOVERY pass, post-ADR 0152, on whether/where the delivered kaf/K identity mark belongs anywhere inside the app's own UI (it is applied to icons/favicons only today). **The two load-bearing platform-level findings, both first-party and quoted directly**: Apple's HIG states outright, for the launch moment, "The launch screen isn't a branding opportunity. Avoid creating a screen that looks like a splash screen or an 'About' window, and don't include logos or other branding elements unless they're a fixed part of your app's first screen" — a real platform rule answering the owner's question almost in its own words; and the macOS/Electron **standard About panel** (`NSApplication.orderFrontStandardAboutPanel`, Electron's `setAboutPanelOptions`) is confirmed as the ONE surface every desktop app in the set structurally has, built by the platform specifically to hold icon+name+version+credits, separate from everything else. **Per-app survey across working UI / launch / About / splash / empty states / settings** (Figma, Notion, Linear, VS Code, Obsidian, Bear, iA Writer, Ulysses, Scrivener, Descript, Final Cut Pro, Premiere Pro): the working UI is near-universally mark-free, with exactly one confirmed real counter-example — **Figma's own Help Center confirms the Figma logo, top-left of the canvas, IS the main-menu button** — a mark doing a job, not decorating; Notion and Linear were both confirmed (their own help docs / shipped sidebar) to put a **workspace icon**, not the product mark, in the visually equivalent slot — a different fact (whose workspace, not whose product) that the existing `visual-identity-and-brand-marks.md` reduction-hierarchy finding should not be over-read to license. **Splash/loading is where platforms genuinely diverge**: Final Cut Pro (native Mac) shows no evidence of a branded splash step anywhere searched (Dock-bounce is the loading signal, consistent with the HIG rule above), while Adobe's own help pages use "splash screen" as a first-party term for Premiere Pro's real, separate loading surface — and separately name a "Home screen" (recent projects) as a DIFFERENT surface again, real evidence that "launch surface" and "splash surface" are two distinct things, not one, worth telling apart in the studio's own vocabulary. **Empty states carry no confirmed branding convention at all** — NN/g's own dedicated empty-state guidance (fetched directly) covers status text, contextual help and CTAs, and says nothing about a brand mark. Settings/Preferences branding is a named, honest, unresolved gap across the whole set. **A live method trap is named, not hidden**: two fetches (a Scrivener teaching site, a Bear FAQ page) initially reported "a logo is shown," which on inspection belonged to the WEBSITE's own page header, not the app being researched — discarded, and flagged so a future pass expects the same failure mode from a fetch-and-summarize tool asked about visual placement. Checked 2026-08-31.

_Checked 2026-08-31. DISCOVERY pass for the owner's question, after ADR 0152 delivered the
kaf/K identity mark and applied it to icons/favicons only: does the mark (or any identity
visual) belong anywhere INSIDE the app's own UI, and where? Method: real applications only,
checked via official documentation, support pages, brand pages, and platform API references
(WebFetch/WebSearch — no dev server or browser pane opened, per the task's own instruction).
Conclusions are this pass's own, not pre-loaded — including the possibility that most
professional apps show no mark in the working UI, which is close to what the evidence says._

**A method note, stated honestly up front:** these tools read text (documentation, support
articles, API references), not screenshots — several exact "is the logo pixel visible in
surface X" questions could not be pinned to a first-party source this pass, and are marked
GAP rather than guessed. Two specific traps were caught and discarded rather than reported
as findings: a Scrivener teaching site and a Bear FAQ page both carry the *website's own*
logo in their page header, which a text-summarizing fetch first conflated with the app's
own in-window UI — neither is used below as evidence about the app itself.

## 1. The two platform-level rules that decide most of this, found first and load-bearing

**Apple's Human Interface Guidelines state explicitly that a launch screen is not a branding
surface, in these words (quoted directly, HIG "Launching"):**

> "The launch screen isn't a branding opportunity. Avoid creating a screen that looks like a
> splash screen or an 'About' window, and don't include logos or other branding elements
> unless they're a fixed part of your app's first screen."
> "Avoid including text on your launch screen, even if your first screen displays text."

(Source: Apple Developer, Human Interface Guidelines — Launching; retrieved via a mirrored
copy of the same guidance at `raw.githubusercontent.com/tmaasen/apple-dev-mcp` after the live
`developer.apple.com` page returned only its title to this pass's fetch tool, a known
JS-rendering limit of the tool, not a claim the content differs.) This is a first-party,
platform-level rule that DIRECTLY answers "should a mark appear at launch" for one whole
family of apps (anything under Apple's HIG) — and the answer is a flat no, stated in almost
exactly the terms the owner's question uses ("branding opportunity").

**The macOS "About" panel is a standing, platform-provided identity surface, separate from
everything else, and every desktop app gets it by default:** `NSApplication`'s
`orderFrontStandardAboutPanel(_:)` is Apple's own API name for "the standard About panel" —
its existence as a named, standard, automatically-available panel is itself evidence that the
platform gives every Mac app exactly one dedicated identity surface (icon + name + version +
credits), separate from the working window. Electron — the framework behind several apps in
this survey (VS Code, Obsidian, Notion desktop, Figma desktop, Linear desktop) — ships the
direct cross-platform equivalent, `app.setAboutPanelOptions()`, taking `applicationName`,
`applicationVersion`, `credits`, and (Windows/Linux) an explicit `iconPath` — confirmed
directly from Electron's own API docs. **Reading these two together is the single most
decision-relevant finding of this pass: the platforms themselves draw the same line the
owner is asking about — one dedicated surface carries the mark (About), and the surface
users see most (launch, and by extension the working UI) explicitly should not.**

## 2. Per-app, per-surface findings

| App | Working UI | Launch/welcome/library | About | Splash/loading | Empty states | Settings/Prefs | Notes |
|---|---|---|---|---|---|---|---|
| **Figma** | **CONFIRMED, real counter-example**: the Figma icon, top-left of the canvas, IS the main-menu button — clicking it opens the file/edit/view menu. Figma's own Help Center: "Figma's menu can be found by clicking the Figma logo in the top-left of the screen." This is the mark inside the working UI — but doing a JOB (menu trigger), not sitting decoratively. | Not confirmed this pass (file browser/dashboard not checked directly). | GAP — not confirmed this pass for the desktop app specifically. | GAP. | GAP. | GAP. | The one clean, first-party-confirmed case of a brand mark living inside a working canvas — and it is functional, not decorative. |
| **Notion** | **CONFIRMED, a substitution, not an absence**: the top-left of the sidebar shows the current **workspace's own icon** (an emoji or an uploaded image the workspace owner sets) and workspace name — not a persistent "Notion" product mark. Source: Notion's own Help Center ("Intro to workspaces," "Workspace settings in Notion"). | Not directly confirmed (no separate launch surface distinct from the workspace shell was checked). | Standard Electron About panel exists (mechanism confirmed §1); exact contents not screenshotted this pass. | GAP. | GAP. | GAP. | Same slot a brand mark would occupy is given to the WORKSPACE's identity instead — a different meaning, load-bearing for a multi-tenant tool. |
| **Linear** | **CONFIRMED, the same substitution pattern**: sidebar top-left shows a workspace icon (e.g. a letter-tile for the workspace name), not the Linear mark, per a description of Linear's shipped sidebar found this pass. Linear's own brand page (already in this corpus, `visual-identity-and-brand-marks.md` §1) states its wordmark→logomark→chip reduction hierarchy as a MARKETING/brand-page rule — nothing in that page claims the hierarchy governs the in-app chrome, and the in-app evidence points the other way (workspace icon, not product mark, in the persistent slot). | GAP — Linear's public marketing site (already surveyed in `website-marketing-site.md`) is not the same as an in-app launch surface, and no in-app equivalent was checked this pass. | Electron desktop app; mechanism confirmed §1, contents not confirmed. | GAP. | GAP. | GAP. | Corrects a possible over-read of the existing corpus entry: the reduction-hierarchy finding is about brand-page/marketing usage, not a confirmed in-app rule. |
| **VS Code** | **Reasonably confident, not first-party-pinned**: VS Code's own "User interface" doc describes title bar, Activity Bar, Status Bar, Editor, Side Bars — none of Microsoft's own documentation text names the VS Code icon as appearing anywhere in that chrome. Widely-known behavior (many Windows/Linux builds show a small app icon at the custom title bar's far left, standard for Electron apps with a custom-drawn title bar) was NOT confirmed against a first-party source this pass — stated as background knowledge, not evidence. | The Welcome page / walkthroughs are real and documented (Help ▸ Welcome, `workbench.startupEditor` setting) — whether the VS Code logo itself appears on it was not confirmed by any fetched source (several attempts returned only functional/menu descriptions, no visual detail). GAP on the logo specifically. | Help ▸ About is documented as showing version/Electron/Node/V8 build info (used for troubleshooting) — mechanism-level Electron About panel confirmed §1 as available to any Electron app including VS Code; the panel's exact visual contents for VS Code specifically were not screenshotted this pass. | GAP — no splash-screen convention found documented for VS Code (consistent with it being a fast-starting Electron app with no separate splash step named in its own docs). | GAP. | GAP. | GAP. | The clearest instance in the set of "the tools available this pass cannot see pixels" — several real facts likely exist and are simply unconfirmed, not refuted. |
| **Obsidian** | GAP — not confirmed. Obsidian's own icon-design blog post (already in this corpus, `visual-identity-and-brand-marks.md` §1) discusses the MARK's design, not where it appears in-app. | GAP. | Electron app; mechanism confirmed §1 (Obsidian ships on Electron); contents not confirmed. | GAP. | GAP. | GAP. | Genuinely the weakest-covered app in the set this pass — worth a dedicated follow-up if Obsidian specifically becomes decision-relevant. |
| **Bear** | GAP, and a caught trap: an early fetch of Bear's own FAQ page reported "a Bear logo at the top of the navigation" — on inspection this is the FAQ WEBSITE's own page header, not the Mac/iOS app's sidebar, and is discarded as noise, not evidence. Bear's real sidebar (per its own "About the Sidebar in Bear" doc) is described purely functionally: Notes/Todo/Today/Locked/Archive/Trash, then Tags — no mention of a persistent app mark. | GAP. | Native Mac + iOS app; the macOS standard-About-panel mechanism (§1) applies by platform default; not screenshotted. | GAP. | GAP. | GAP. | The clearest example this pass of the summarizing-fetch trap named in the method note — flagged so it is not silently trusted later. |
| **iA Writer** | GAP — not directly confirmed; iA's own writing (already in this corpus) is about the mark's DESIGN (the caret), not its in-app placement. Native Mac/iOS app — HIG launch-screen rule (§1) applies. | The Library (Organizer + File List) is real and documented (iA's own support pages); no logo mentioned in any fetched description. | Native-app standard About panel applies by platform default (§1); not confirmed directly. | GAP — as a native, fast-starting Mac/iOS app under Apple's own anti-splash guidance (§1), a branded splash screen would be a genuine platform outlier if it existed; no evidence either way was found. | GAP. | GAP. | — |
| **Ulysses** | GAP. Native Mac/iOS app under the same Apple HIG umbrella as iA Writer. | GAP — the Library is real (per this corpus's existing `visual-identity-and-brand-marks.md` honest-gap note on Ulysses' own icon story) but its screen contents were not re-confirmed this pass. | Standard About panel applies by platform default. | GAP. | GAP. | GAP. | A subscription/paywall screen is documented to exist (Ulysses is a subscription app) but its content — whether it carries the Ulysses mark — was searched for directly and NOT confirmed; named as a candidate surface, not a finding. |
| **Scrivener** | GAP. Native Mac/Windows app. | **The launch surface itself is real and well-documented**: the Project Templates window/chooser opens on first launch or with no project open (Literature & Latte's own support pages, and this corpus's existing `startup-and-project-models.md` entry, both confirm this). Whether that window itself carries the Scrivener mark was NOT confirmed — one fetch surfaced a logo, traced back to the teaching WEBSITE's own header (see method note), and discarded. | Standard About panel applies by platform default. | GAP. | GAP. | GAP. | Real, useful negative-adjacent result: the launch SURFACE'S existence is solid corpus knowledge already; its BRANDING content is a genuinely separate, still-open question. |
| **Descript** | GAP. Descript's own "Navigating Descript" help article names two real surfaces — the Drive view (home base) and the in-project Editor — but its text does not describe logo placement in either, confirmed by direct fetch. | The Drive view is the real launch/library-equivalent surface (per Descript's own docs); logo presence not confirmed. | Desktop app exists; mechanism not confirmed for Descript specifically. | GAP. | GAP. | GAP. | — |
| **Final Cut Pro** | GAP, but a real platform-level inference with citable backing: FCP is a native Mac app with no splash-screen convention found in any troubleshooting/support source searched (its "loading" signal is the Dock icon, per Apple's own general Mac convention of Dock-bounce-as-loading-indicator, not a separate branded screen) — consistent with, not contradicting, the Apple anti-splash HIG rule in §1. | The Libraries sidebar (already documented in this corpus's `startup-and-project-models.md`) is the closest analogue to a launch surface; no logo confirmed there. | Standard macOS About panel applies by platform default. | **Real negative result, moderately confirmed**: no dedicated FCP splash-screen artwork was found documented anywhere in official Apple support content or troubleshooting threads searched — consistent with native Mac apps skipping this surface entirely, unlike the cross-platform Adobe apps below. | GAP. | GAP. | The strongest native-vs-cross-platform contrast found this pass (see Premiere, next row). |
| **Adobe Premiere Pro** | GAP on the timeline/editing UI itself; not confirmed either way. | **CONFIRMED as a real, distinct surface**: Adobe's own community and help pages ("Welcome to Premiere Pro" screen; "Get to know the Home screen," Premiere Elements' sibling doc) describe a **Home screen** that appears at launch showing recent projects, with a documented option to open a project directly from it — functionally the closest real analogue in this whole survey to the studio's own Library view as a described first-party pattern (not just an inference from the corpus's own broader launch-surface survey). | Adobe apps ship a real, standard-mechanism About box (native menu convention); exact Premiere content not screenshotted this pass. | **CONFIRMED to exist as a distinct, branded surface, exact logo-visibility not pinned**: Adobe's own help pages use the term "splash screen" natively (e.g. "No splash screen appears on app launch," "Premiere freezes on the splash screen") — a first-party name for a real loading surface shown before the Home screen appears, that displays a progress indicator and status text about what is loading. Whether the Premiere Pro icon/wordmark specifically renders on it was not confirmed by a first-party source this pass (widely reported in community threads as a branded loading graphic, not independently verified here). | GAP. | GAP. | The one app in the set with a first-party-named "splash screen" AND a first-party-named separate "Home screen" — i.e. real evidence that "launch surface" and "splash/loading surface" are two DIFFERENT things worth telling apart, not one. |
| **iA Writer / Ulysses / Scrivener / Bear** (Preferences) | — | — | — | — | — | GAP across all four — no source fetched this pass described Preferences-window branding for any of them. | Recorded as a genuine, unresolved surface for a future pass rather than guessed from general convention. |

## 3. The pattern, stated honestly

- **Working UI (title bar/toolbar/status bar/canvas): the near-universal default is NO
  persistent brand mark**, with exactly one confirmed, real counter-example in this
  survey (Figma) — and that counter-example is a MARK DOING A JOB (a menu trigger), not
  a decorative badge. Two more apps (Notion, Linear) were confirmed to put something
  visually similar in the same screen position — a workspace/team icon — which is a
  different fact carrying a different meaning (whose workspace this is, not whose
  product this is), not a data point for "the product mark belongs there."
- **The About panel is the one surface every desktop app in this survey structurally
  has, whether native (macOS's own standard panel) or Electron (the direct
  cross-platform equivalent API)** — confirmed as a platform-level mechanism, not
  screenshotted app-by-app. This is the one surface this pass can say with real
  confidence is BUILT to hold exactly this content (icon + name + version + credits),
  because the platform designed it that way, on purpose, as a mechanism separate from
  the rest of the app.
- **Apple's own HIG draws the line explicitly, in words that answer the owner's
  question almost directly**: a launch screen "isn't a branding opportunity," and
  should look like the app's first working screen — not like a splash screen or an
  About window. This is a real, first-party, platform-level ANSWER for the launch
  moment, not this pass's inference.
- **The launch/welcome/library surface is the genuinely contested middle ground.**
  Every app checked that HAS a distinct pre-project surface (Scrivener's Project
  Templates chooser, Premiere's Home screen, and — already established elsewhere in
  this corpus — DaVinci Resolve's Project Manager, Xcode, VS Code's multi-root
  workspace view) confirms the SURFACE exists; almost none of those confirmations
  extend to whether that surface specifically carries the product's brand mark. This
  pass could not close that gap with first-party sources for most of the set — it is
  reported as a real, honest limitation, not resolved by inference.
- **Splash/loading screens are where the platforms genuinely diverge.** Apple's native
  apps (Final Cut Pro, and by the HIG rule in §1, the whole native-Mac-app family)
  show no evidence of a dedicated branded splash step — the Dock icon bounce is the
  loading signal. Cross-platform tools with roots outside Apple's own HIG culture
  (Premiere Pro, confirmed via Adobe's own first-party "splash screen" terminology)
  DO ship one. Wikipedia's own general definition of a splash screen — "a window
  containing an image, a logo, and the current version of the software" — names the
  logo as a standard COMPONENT of the pattern where it exists, while also recording
  real, longstanding user criticism of the pattern (added wait time, frustration) as
  the reason many platforms and apps have moved away from it.
- **Empty states carry no confirmed branding convention at all.** Nielsen Norman
  Group's own dedicated guidance on empty-state design (fetched directly) discusses
  system-status text, contextual help, and direct-action CTAs as the components of a
  good empty state — and says nothing about a brand mark or illustration being part of
  the pattern. This is a real negative result from an authoritative source, not an
  absence of searching.
- **Settings/Preferences windows: a genuine, unresolved gap across the whole set.** No
  source fetched this pass described whether any of the twelve apps put their mark
  anywhere in a Preferences/Settings window. Recorded honestly rather than filled from
  general assumption.

## Found along the way

- **A live method trap, caught and named rather than silently avoided**: two separate
  fetches (a Scrivener teaching site, a Bear FAQ page) returned "a logo is shown," and
  in both cases the logo belonged to the WEBSITE's own page chrome, not the app being
  researched. Anyone reusing a fetch-and-summarize tool for "does the app show its logo
  here" should expect this exact failure mode and check which surface (the doc page or
  the app) the described logo actually belongs to.
- **Premiere Pro's own first-party vocabulary distinguishes a "splash screen" from a
  "Home screen"** as two different, sequential surfaces (loading, then project-picker)
  — a real, citable example that "launch surface" is not one monolithic thing even
  within a single app, relevant background for how the studio's own Library view (a
  Home-screen equivalent) and any future loading state relate to each other.
- **A subscription/paywall or upsell screen is a plausible eighth identity-bearing
  surface** (Ulysses is a subscription app; most of the set that isn't have some kind
  of upgrade/trial-ending moment) — searched for directly this pass and NOT confirmed
  either way for any app in the set. Named here so a future pass does not have to
  rediscover the question, not because evidence was found.
- **The Linear brand-page reduction hierarchy already recorded in this corpus
  (`visual-identity-and-brand-marks.md` §1) is marketing-surface evidence, not
  in-app evidence** — this pass's own look at Linear's actual sidebar (workspace icon,
  not product mark) shows the two are answering different questions, and a careless
  reuse of the marketing-page finding to justify in-app placement would be
  overreaching what that citation actually supports.
- **Google's PWA maskable-icon and favicon specs (already fully documented in
  `visual-identity-and-brand-marks.md` §4)** cover the OS-chrome-adjacent surfaces
  (home-screen icon, browser tab) that sit just outside "inside the app's own UI" —
  named here only to mark the boundary: those are already answered elsewhere in the
  corpus and are not re-litigated by this entry.

Checked 2026-08-31.
