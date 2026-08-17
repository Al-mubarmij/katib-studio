# Menus, terminology, formatting, settings, and help — research pass (2026-08-17)

**Status: evidence, not authority.** Nothing in this file is scheduled or decided. It is
a research + code-inventory pass, done at the owner's request, comparing Katib Studio's
current menu bar, wording, formatting toolbar (or lack of one), settings, and onboarding
against how real, well-known apps do the same things — cited by name throughout, per the
project's hard rule against inventing UI. No product code was changed to produce this
file. Any action taken on its recommendations needs its own decision (and, where it
touches a shipped ADR's scope, its own ADR) — this is not that decision.

Five tasks, kept in five separate sections below.

---

## TASK 1 — Menu bar audit

### 1.0 What we actually have today

Source: [`apps/studio/src/pages/editor/MenuBar.tsx`](../../../apps/studio/src/pages/editor/MenuBar.tsx)
(pure renderer) and [`apps/studio/src/app/commands.ts`](../../../apps/studio/src/app/commands.ts)
(the one command registry every menu row, keyboard shortcut, and future palette/context-menu
entry reads from). The file's own header comment says the model is "Google Docs / Word":
one bar, click to open, hover-to-switch between open menus, disabled-not-hidden rows. That
part is a correct, conventional implementation of the pattern — the audit below is about
menu **contents**, not the mechanics.

Today there are exactly **four top-level menus: File · Edit · View · Tools.** No Insert,
Format, Window, or Help menu exists (`grep` for `menu: ['Window']`, `['Insert']`,
`['Format']`, `['Help']` in `commands.ts` returns nothing). Full inventory:

**File** (14 static rows + 3 data-driven submenus, grouped with separators between groups):
New ▸ *(one row per format, from pack data)* · New project ▸ *(one row per project type)* ·
Add document ▸ *(one row per format, editor-only)* · Save (⌘S) · Rename… · Duplicate (⌘D) ·
Export ▸ *(one row per active format's export presets)* · Hand off… · Save a Project Copy
(.ktb)… · Add a Project Copy (.ktb)… · Import older writing (.txt, .md)… · Version history ·
Compare selected versions · Lock draft… · — group "close" — · Delete "\<title>" · Close (⌘W).

**Edit:** Undo (⌘Z) · Redo (⇧⌘Z) · — group "sections" — · Add section after "…" · Remove
"…" · Add take to "…" · Add Held Beat to "…" · Save this line · Mark "…" for reel · — group
"comments" — · Add comment (⌥⌘M) · Add on-screen text · Add quote card · — group "sources" —
· Link source passage · — group "promises" — · Mark "…" as a setup · Mark as the payoff for
"…" · Link to source ▸ *(one row per Material)* · — group "find" — · Find and replace (⌘F).

**View:** Show navigator (⌘B) · Show properties (⌥⌘B) · Show shelf (⌘J) · — group "lenses" —
· Focus lens (⇧⌘F) · Skim (⇧⌘K) · Reels · Coverage · — group "layout" — · Default layout ·
Hide panels · Save current layout · Restore saved layout · — group "palette" — · Command
palette (⌘K).

**Tools:** Review writing. *(One row. Nothing else lives here.)*

Four things not reachable from ANY menu at all, only from the project tree or in-canvas
UI: **Brief, Packaging, Deliverables, Materials, Cuts** (the tree/dock panels), the
selection-driven "Add comment"/"On-screen text" floating bar, and the right-click surface
probed but not shipped (§ below). This is a deliberate navigation choice recorded in
`docs/studio/NOW.md` ("the project tree is how you move," 2026-08-16 rooms-shell
retirement) — flagged here as context for 1(c), not re-litigated.

### 1.1 The comparison set, as it actually stands today

| App | Menu-bar paradigm today | Primary source |
| --- | --- | --- |
| **macOS system convention (HIG)** | Native menu bar: App menu (About/Settings/Quit) · File · Edit · View · Window · Help, app-specific menus inserted between Edit and View | [Apple HIG — Menus](https://developer.apple.com/design/human-interface-guidelines/menus); [HIG — Menu anatomy](https://developer.apple.com/design/human-interface-guidelines/macos/menus/menu-anatomy/) |
| **Microsoft Word** | Classic File/Edit/View/Insert/Format/Tools bar was **retired in Word 2007** for the Ribbon: Home · Insert · Draw · Design · Layout · References · Mailings · Review · View · Help (File remains as the "Backstage" tab, which is where Options/Preferences now live) | [Microsoft — Customize the ribbon in Word](https://support.microsoft.com/en-us/word/customize-the-ribbon-in-word); [The Ribbons of Microsoft Word 2007-2019](https://www.addbalance.com/word/ribbons.htm) |
| **Google Docs** | Still a classic browser menu bar (it is itself a web app rendering its own chrome, the closest architectural cousin to Katib): File · Edit · View · Insert · Format · Tools · Extensions · Help | [Menu Bar in Google Docs — Adazing](https://www.adazing.com/menu-bar-in-google-docs/) |
| **Scrivener (Mac)** | File · Edit · Insert · View · Navigate · Project · Documents · Format · Window · Help | [Scrivener keyboard shortcuts / walkthrough — Scrivener Superpowers](https://scrivenersuperpowers.com/scrivener-walkthrough-mac/); [Literature & Latte blog — Customize the Scrivener Toolbar](https://www.literatureandlatte.com/blog/how-to-customize-the-scrivener-toolbar) |
| **Final Draft** | File · Edit · View · Format · Document · Production · Tools · Window · Help | [Final Draft — How To Use Final Draft: The Toolbar](https://www.finaldraft.com/blog/how-to-use-final-draft-the-toolbar); [Final Draft KB — What features are in the Help menu?](https://kb.finaldraft.com/hc/en-us/articles/27982381266580-What-features-are-in-the-Help-menu) |
| **Ulysses (Mac)** | Ulysses (app menu, incl. Preferences) · File · Edit · View · Window · Help | [Ulysses — Keyboard Shortcuts](https://help.ulysses.app/keyboard-shortcuts-mac-ipad) |
| **Adobe Premiere Pro** | File · Edit · Clip · Sequence · Markers · Graphics and Titles · View · Window · Help | [School of Motion — Exploring the Menus of Adobe Premiere Pro: File](https://www.schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-file), [Clip](https://www.schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-clip), [Sequence](https://schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-sequence), [Window](https://schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-window), [Graphics](https://www.schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-graphics) |
| **Final Cut Pro** | Final Cut Pro (app menu, incl. Settings) · File · Edit · Trim · Mark · Clip · Modify · View · Window · Help | [Apple Support — Final Cut Pro keyboard shortcuts](https://support.apple.com/guide/final-cut-pro/keyboard-shortcuts-ver90ba5929/mac) |

**Reading this set correctly matters for what we compare Katib against.** Katib renders
its own in-page menu bar in a browser tab — it has no native macOS App menu, no OS-level
Preferences/Quit slot, and (per `docs/studio/CLAUDE.md` / `NOW.md`) is explicitly not
modelled as a native desktop shell. Its truest architectural peer in this list is **Google
Docs** (also a web app drawing its own bar) more than Scrivener/Premiere/FCP (native Mac
apps with an OS-supplied App menu). Word is included for completeness but is the weakest
comparison of the eight: Word abandoned the classic menu-bar pattern entirely in 2007, so
"what does Word's File menu have" is a historical question, not a current one — Katib
should not chase parity with a UI Microsoft itself retired.

### 1.2(a) — Items that are redundant, contradictory, misplaced, or too niche for top level

- **`file.exportProject` ("Save a Project Copy (.ktb)…") and `file.importProject` ("Add a
  Project Copy (.ktb)…") sit in the flat File list, one row apart from `file.publish`
  ("Hand off…") and the per-format `Export` submenu.** Every comparison app in 1.1 keeps
  "save this file for reading back into the same app" (Save/Save As), "produce a file for
  someone else to read in another program" (Export), and "back up / archive the whole
  project" as visibly distinct — Scrivener even names its whole-project backup mechanism
  separately from Export/Compile in its File menu (per the Scrivener sources above). Here
  the three are interleaved as five nearly-adjacent rows with only their labels
  distinguishing "a file for you," "a file for someone else," and "an archive," which is
  exactly the confusion `apps/studio/src/app/commands.ts:236-257`'s own long code comment
  says the team fought hard to resolve semantically (rejecting "Publish"/"Package"/
  "Compile" one at a time) — the wording fix did not come with a matching **structural**
  fix (a submenu or separator grouping "ways to get this out of the studio" together).
  **Recommendation for 1(c):** group Export ▸, Hand off…, Save a Project Copy…, Add a
  Project Copy… under one separator block, in that order (single document → one file,
  folder for someone else, whole-project archive out, whole-project archive in).

- **`file.versionHistory` and `file.compareVersions` are plain File rows**, sitting between
  Lock draft and Delete. Every comparison app that has a version/history feature (Word's
  Version History, Google Docs' Version history, Scrivener's Snapshots) nests it, because
  it is a secondary, occasional action on the current document, not a peer of Save/Export.
  It is also functionally identical to what the Properties dock's own **History tab**
  already shows (`apps/studio/src/pages/editor/PropertiesPanel.tsx`) — so the menu row is
  a second, thinner entrance to a feature that already has a first-class home. Niche for
  top-level File; belongs nested (see 1(c)).

- **`edit.saveLine` ("Save this line")** — this is the Craft drawer's "Memory" feature
  (`apps/studio/src/pages/editor/CraftTab.tsx`), reached everywhere else in the app only by
  opening the Craft tab and clicking there (craft is explicitly "optional, pull-only,
  post-hoc" per that file's own header comment). Putting it in the always-visible Edit menu
  contradicts that pull-only posture — nothing else Craft-related appears in a menu at all
  — and it is also the only Edit row that acts on the Properties/Craft dock rather than the
  manuscript or a comment. Misplaced by the app's own stated design law, not by convention.

- **`edit.linkSourcePassage` ("Link source passage") vs. `Edit ▸ Link to source ▸ <material>`**
  are two different mechanisms for what reads, in the menu, as the same verb ("link... to
  source"). The first is the exact-pointer feature (ADR 0020); the second is the coarse
  Material↔Section link (ADR 0008). A writer reading the Edit menu top-to-bottom sees "Link
  source passage" and, four rows later inside a submenu, "Link to source ▸" — two
  vocabulary-adjacent commands for two different link types, with nothing in either label
  saying which is coarse and which is exact. This is the kind of near-duplicate-looking
  pair the task asked to flag even though the underlying features are legitimately
  different; a label fix (e.g., "Link exact passage…" vs. "Link section to material") would
  cost nothing structurally.

- **`edit.markPromiseSetup` / `edit.markPromisePayoff` and `edit.toggleReel`** are section-
  scoped "mark this" actions that live in the flat Edit menu next to Undo/Redo/Find — the
  same family as `edit.addTake` / `edit.addHeldBeat` / `edit.addSection`. Six section-scoped
  marking commands sit unsubmenued in one menu, which is already the single largest menu
  in the app. None of the eight comparison apps put this many "mark the current selection
  as X" actions flat in Edit — Final Draft and Premiere both use a dedicated menu (Format/
  Production, Markers) for exactly this shape of command. See 1(c) for the regrouping.

- **`view.commandPalette` ("Command palette")** sits at the very end of View, its own group,
  with the comment in `commands.ts` explaining it exists there only "for discoverability."
  Command palettes in every app that has one (VS Code, Figma, Notion, Linear) are typically
  either **Help-menu** items ("Show All Commands") or omitted from the menu bar entirely in
  favor of a status-bar/search-field hint, because they are a power-user accelerator over
  the *existing* menu, not a View concern. Once a Help menu exists (see 1(b)), this row's
  natural home moves there.

- **The Tools menu has exactly one row** ("Review writing"). A single-item top-level menu
  is a smell in every one of the eight apps compared — none of them ships a menu with one
  row. Either Tools needs more content transferred into it (candidates below) or the row
  should fold into an existing menu (View, since it raises a shelf tab, is the nearest
  precedent — `view.toggleShelf` already does exactly that for the shelf as a whole).

- **Nothing contradictory was found** (no two rows doing opposite things under similar
  names) — the closest is the "Link source passage" / "Link to source" pair above, which is
  a labeling collision, not a contradiction.

### 1.2(b) — Near-universal items genuinely missing (verified, not assumed)

Checked against `commands.ts` directly rather than assumed:

- **Preferences/Settings — confirmed absent.** `grep -rln "Preferences\|SettingsPage\|SettingsView" apps/studio/src` returns nothing, and `commands.ts` has no `Settings`/`Preferences` string anywhere. Every one of the eight comparison apps has one (native apps: in the App menu; Google Docs: split across Tools ▸ Preferences and per-feature settings). See Task 4 for the shape.
- **Help menu — confirmed absent.** No `menu: ['Help']` row exists. All eight comparison apps have one; Apple's HIG lists Help as one of the six menus every Mac app should carry ([HIG — Menus](https://developer.apple.com/design/human-interface-guidelines/menus)). See Task 5 for what would actually live there (this product has almost nothing to put in a conventional Help menu today except a command-palette entry and, per Task 5, an eventual searchable-docs/what's-new surface).
- **Window menu — genuinely absent, but arguably N/A.** Katib is a single-document-per-tab web app with no MDI/tabbed-window model, so a literal Window menu (window list, Merge All Windows) has nothing to manage yet. Ulysses and Final Cut Pro both carry one because they support multiple open windows/tabs; Katib currently does not (confirmed: no `window.open`/multi-tab session code found in `apps/studio/src/features/session`). **Not a gap to fix — a menu with nothing behind it would violate the app's own "disabled, never hidden, never empty" law** (`commands.ts` docstring; `NOW.md`'s repeated "never absent" language for tree rows). Worth re-checking only if/when multi-window or multi-tab-per-project ships.
- **Insert menu — absent, and its candidate content already has a better home.** Word/Google Docs/Scrivener all have one for images, tables, page breaks, links, footnotes. Katib is plain-prose-only by schema (Task 3) and its closest "insert something structural" actions — Add section, Add comment, Add on-screen text, Add quote card — are exactly the six commands flagged as overcrowding Edit in 1(a). **This is the missing menu's natural destination**, not a new empty box: renaming that Edit cluster into an Insert menu is both a "fill a real gap" move and a "de-clutter Edit" move at once. See 1(c).
- **Format menu (text formatting) — absent, but currently correct, not missing.** The document schema has no inline marks at all (Task 3) — there is nothing for a Format menu to format yet. Not a gap until Task 3's recommendation ships.
- **Recent documents / Open Recent — absent.** File has no "Open Recent" row, and no comparison app omits one. Katib's File menu has New/New project but no way back into a recently-closed document except returning to the Library. Worth flagging even though it weakens the "always go through the tree/Library" navigation stance already recorded in `NOW.md` — recording it here as observed, not recommending a stance change.
- **Zoom controls — absent, and arguably fine.** None of the writing-first apps (Scrivener, Ulysses, Final Draft) put zoom in a menu either; Ulysses puts it in View but as a secondary row (`View ▸ Zoom In/Out`), and iA Writer and Bear (Task 3) don't expose a menu zoom control at all, relying on the OS/browser's native ⌘+/⌘-. Not flagged as missing.
- **Print — absent.** Every comparison app has one. Given the product's whole posture is "produce files, not print jobs" (exports, Hand off), this is plausibly a deliberate omission rather than a gap, but it was not found decided anywhere in the ADRs read for this pass — named here as a genuine unknown rather than assumed either way.

### 1.2(c) — Proposed menu skeleton (conventional names only, every existing command mapped)

This groups the **existing** commands under conventional headings; it invents no new
feature and drops nothing. Anything without a clean home is called out explicitly, per the
task's own requirement.

```
File
  New ▸ (formats)                       [unchanged]
  New project ▸ (types)                 [unchanged]
  Add document ▸ (formats)              [unchanged]
  ────────────────
  Save                                   ⌘S
  Rename…
  Duplicate                              ⌘D
  ────────────────
  Export ▸ (format presets)
  Hand off…
  Save a Project Copy (.ktb)…
  Add a Project Copy (.ktb)…             ← regrouped: "getting work out of / into the studio," together
  ────────────────
  Import older writing (.txt, .md)…
  ────────────────
  Delete "…"
  Close                                  ⌘W

Edit
  Undo                                   ⌘Z
  Redo                                   ⇧⌘Z
  ────────────────
  Find and replace                       ⌘F
  ────────────────
  Link exact passage…                    ← relabelled per 1(a); stays, it is a text-selection edit action
  Link section to material ▸ (materials) ← relabelled per 1(a)

Insert                                   ← NEW top-level menu, filled entirely from Edit's overcrowded cluster
  Add section after "…"
  Add take to "…"
  Add Held Beat to "…"
  ────────────────
  Add comment                            ⌥⌘M
  Add on-screen text
  Add quote card

Markers                                  ← NEW, small, mirrors Premiere's Markers / Final Draft's Production menu naming for "mark this moment" verbs
  Mark "…" for reel  /  Remove reel mark from "…"
  Mark "…" as a setup
  Mark as the payoff for "…"
  Remove "…" (section)                   ← moved from Edit's flat "sections" group; this is the delete-what-you-marked counterpart

View
  Show navigator                         ⌘B
  Show properties                        ⌥⌘B
  Show shelf                             ⌘J
  ────────────────
  Focus lens                             ⇧⌘F
  Skim                                   ⇧⌘K
  Reels
  Coverage
  ────────────────
  Default layout
  Hide panels
  Save current layout
  Restore saved layout

Tools                                    ← EITHER folds into View (Review writing behaves exactly like the other shelf-raising toggles) OR stays and gains a real second occupant once one exists; a permanent one-row menu should not ship as-is
  Review writing

Window                                   ← NOT proposed yet; no multi-window state exists to manage (1.2(b))

Help                                     ← NEW, content per Task 5's recommendation
  Command palette                        ⌘K   ← moved from View per 1(a)
  [Task 5 surface: onboarding / searchable docs / what's new, once built]
  [About Katib Studio]
```

**Nothing dropped silently.** Every row in the current four menus appears exactly once
above. **Two items have no clean conventional home and are named rather than force-fit:**
`view.defaultLayout` / `view.hidePanels` / `view.saveLayout` / `view.restoreLayout` are
layout-management, not view-toggling in the traditional sense (closer to Premiere/FCP's
"Workspace" submenu under Window) — they are left under View here only because Window does
not yet exist as a real menu; revisit if/when Window becomes real. And **Tools**, as noted,
is structurally unresolved — one row is not a menu, but folding it into View was the least
invasive option found rather than a strong recommendation either way.

---

## TASK 2 — Terminology / UX-copy audit

Method: for each term, the code and current docs were read to confirm what it concretely
is in this product (not what the name suggests), then compared against the closest
mainstream tool's word for the same thing. Rule applied throughout, as instructed: **keep
standard industry terms**; only flag genuinely invented/internal words for renaming.

| Term | What it actually is (confirmed in code) | Mainstream equivalent | Rename verdict |
| --- | --- | --- | --- |
| **Materials** | The document's research library: sources with title, notes, a "Direct quotation" field, a "Rights" field, linkable to sections (`apps/studio/src/pages/editor/MaterialsTab.tsx`; ADR 0026 names its two new fields after **Citavi**'s and **Zotero/Dublin Core/IPTC-XMP**'s own field names, per `NOW.md` line 77) | Scrivener's **Research** folder; a reference manager's **Library** (Zotero, EndNote) | **Keep.** Plain English, not invented, and the product already anchors two of its fields to the exact vocabulary of real reference-management tools. |
| **Cuts** | The trash for **removed sections** — `interface Cut` in `apps/studio/src/shared/persistence/cutsStore.ts` carries the removed section plus everything that hung off it (comments, links, deliverables) so it can be restored | Final Cut Pro's/Premiere's own metaphor: the "cutting room floor" — material cut from the timeline but kept | **Keep.** It is literally the video-editing term the product is already named after (Katib = "writer" in Arabic, but the whole product's metaphor set borrows from editing — Reels, Coverage, "Unused" filter all cite Final Cut Pro directly in `NOW.md`). Consistent with that chosen metaphor family. |
| **Takes** | `addTake` — "files a new take for a section, keeps the current words, opens it up to rewrite" (`commands.ts:92`); an alternate draft of one section, kept alongside the current one | Film/audio production's own word for an alternate recorded attempt at the same shot/line | **Keep.** Same reasoning as Cuts — it is the actual film-production term, used correctly (a "take" is exactly "another attempt at the same unit"). |
| **Threads** | A free-text tag list per section (`ThreadsCard` in `InspectorTab.tsx`; `documentThreads`) — the writer's own words for a throughline or motif running across sections | Closest mainstream analogue: a **tag** (every note app) or Scrivener's **Keywords**; "thread" specifically evokes a narrative throughline, which "tag" does not | **Borderline — likely keep, but worth an owner check.** "Thread" is plain English and not invented, but it is genuinely overloaded elsewhere in software (chat threads, forum threads) in a way "tag" is not. Not flagged for forced renaming (it is not niche/invented — it is a real, common storytelling word for a narrative throughline), but it is the one term on this list an owner unfamiliar with the code might misread on first sight. |
| **Promises** | The container for setup/payoff pairs (`ThreadsCard`'s sibling `Promises` card in `InspectorTab.tsx`; `openPromises`/`paidOffPromises`) — a section marked as a **setup**, later matched to a section marked as its **payoff** | "Narrative promise" / "promise of the premise" is established craft vocabulary (Blake Snyder's *Save the Cat*; K.M. Weiland's story-structure writing) | **Keep.** Genuinely standard craft terminology, not invented. |
| **Setup/Payoff** | The two literal action labels inside Promises — `markPromiseSetup` → "Mark … as a setup," `markPromisePayoff` → "Mark as the payoff for …" | "Setup and payoff" is one of the most standard phrases in all of screenwriting/fiction craft (Chekhov's Gun is the classical form of the same idea) | **Keep.** As standard as terminology gets in this domain. |
| **Held Beats** | An explicit, writer-declared duration of silence at a stable point in a section — "explicit valid seconds, optional intention, stable identity... never inline placement, inference, scoring" (`NOW.md`, ADR 0017) | "Beat" is the real screenwriting term for a dramatic pause — screenwriters are explicitly advised to write "(beat)" or "(pause)" in dialogue directions ([John August — Pause or beat](https://johnaugust.com/2007/pause-or-beat); [Beat (filmmaking) — Wikipedia](https://en.wikipedia.org/wiki/Beat_(filmmaking))) | **Keep the noun, the qualifier is doing real work.** "Beat" alone is standard; "Held" is the product's own qualifier distinguishing an *explicitly declared, timed* beat from an inferred one — which the same ADR explicitly refuses to build ("never... inference"). Not jargon, it is a precise compound of two real ideas. |
| **Craft** | The pull-only right-dock drawer of structure templates, idea prompts, and saved lines (`CraftTab.tsx`) — explicitly "optional, pull-only, post-hoc," never scored, no trademarked method names shown (Charter principle 6; ADR 0004) | Every writing tool that ships this kind of thing calls it roughly this — Scrivener has no single equivalent, but "craft" is the standard word writers themselves use for technique-level tools (writing-craft books, workshops) | **Keep.** Plain word, matches how the target audience (scriptwriters) already talks about technique. |
| **Rhythm** | Two related but distinct things sharing one word: (1) the bottom-shelf **sentence-length waveform** — "one small bar per sentence, its height proportional to word count... the way a waveform does" (`RhythmTab.tsx`), explicitly never scored (ADR 0004); (2) the **Timeline** view of the whole structure (Sections/Threads/Promises/Held Beats/Curves/Reels), also reached via "Shelf ▸ Rhythm" (`NOW.md`) | Closest mainstream concept: Hemingway App's/ProWritingAid's "sentence-length variation," which those tools do present as a **score** — Katib deliberately does not | **Keep the word; flag the double-duty.** "Rhythm" is a good plain metaphor and, unlike Hemingway, correctly non-judgmental per this product's own no-score rule. But it currently names two different views (a sentence waveform and a structural timeline) — worth a one-line disambiguation in the UI (e.g. a caption under each), not a rename. |
| **Skim** | A read-only, collapsed overview lens — every section reduced to heading + opening line + word count (`SkimView.tsx`) | Scrivener's **Outliner**/**Corkboard**; the general concept of a "reading mode" or "outline view" | **Keep.** "Skim" is a real English verb for exactly this reading behavior and is not confusable with anything else in the app. |
| **Findings** | The single flat, filterable list of every writing check plus open promises, comments, and source links — one row per issue, click to jump (`FindingsPanel.tsx`) | The panel's own code comment says it directly: "the VS Code 'Problems' grammar" | **Keep — and it already cites its own source.** This is the one term in the list whose mainstream equivalent is named in the code itself. |
| **Concordance** | **Not a UI-facing label at all.** It is internal/engineering vocabulary for the shared Arabic-correct text-matching service used by Find/Replace and back-catalogue search (`FR-U170`; `docs/studio/HANDOFF.md` line 29). Grep for the literal string in the UI layer returns nothing — the visible label is just "Find and replace" / "Find in document" (`FindReplaceBar.tsx`) | "Concordance" is itself a real, old term from literary scholarship (a full-text index of a work) | **No action needed — it is not exposed to the writer.** Listed here only to confirm, since it was asked about: there is no jargon to fix because there is no user-facing word here at all. |
| **Coverage** | A lens/finding category showing which sections rest on a linked source — reports **presence only**, explicitly never a score (ADR 0004, ADR 0008) | The product's own docs cite the closest mainstream precedent directly: Final Cut Pro's browser **"Unused"** filter and Resolve/Premiere's usage-count column (`NOW.md` line 76) | **Keep.** Deliberately chosen over note-app words ("orphan," "unlinked mentions") that the same passage says were rejected because they already mean something else. |
| **Lenses** | The umbrella word for the four derived, read-only views over the one continuous page — Focus, Skim, Reels, Coverage (`view.lens.*` commands) | No single mainstream app uses "lens" for this exact idea, but it is a common metaphor in data/analysis tools generally (a "lens" = a different way of looking at the same underlying thing without changing it) | **Keep.** It is not invented-sounding jargon (the metaphor is transparent and self-explanatory: a lens changes how you see something, not the thing itself), and no plainer single word covers "four different read-only views of the same document" as well. |
| **Shelf** | The bottom dock (`Shelf.tsx`), currently holding Findings and Rhythm | Common desktop-app word for a persistent bottom/side tray (VS Code's bottom **Panel**, Xcode's utility area) | **Keep.** Ordinary word, correctly used. |
| **Inspector** | **A tab inside the Properties dock**, not the dock itself — confirmed in `apps/studio/src/pages/editor/PropertiesPanel.tsx`: the panel's own `aria-label` is `"Properties"`, its dock title reads "Properties," and the code comment explicitly models it on "After Effects 'Properties', Premiere 'Effect Controls'." "Inspector" is the label on the **first of its three tabs** (`InspectorTab.tsx`) | Xcode/Interface Builder's own "Inspector" panel; Sketch/Figma's "Inspector" | **Keep both words, but note the nesting for anyone auditing labels.** This is not a product bug — ADR 0013 itself calls the container "Properties" (`docs/studio/decisions/0013-studio-workspace-architecture.md` line 15) and "Inspector" its first tab, and the menu row correctly says "Show properties," not "Show inspector." It is flagged here only because `CLAUDE.md`'s own summary paraphrases ADR 0013's five containers as "...Inspector...," which reads as if Inspector were the container name — worth keeping the ADR's own wording (Properties → Inspector tab) in mind before touching either label. |
| **Navigator** | The left dock: the project tree (Brief · Documents · Materials · Packaging · Deliverables) | Xcode's own **Navigator** pane; the term is also standard in IDEs generally (Project Navigator, Solution Explorer) | **Keep.** Correctly borrowed, unambiguous. |
| **Brief** | A four-field optional card: the one idea, who it's for, what they should do, the angle (`briefProfiles.ts`; ADR 0026) | Advertising/marketing's own **creative brief**; the code comments cite the exact source of each field — Saatchi & Saatchi's "single-minded proposition," standard "target audience" and "call to action," and journalism's "angle" chosen deliberately over brief-writing's "insight" (`NOW.md` line 72) | **Keep.** Already the standard word, and the product's own comments show the naming was researched field-by-field rather than invented. |
| **Packaging** | The title/description/tags/chapters/thumbnail-candidates node — everything a video needs to be published *around* (ADR 0024) | YouTube creator tooling doesn't have one universal word for this bundle, but "packaging" is exactly the term working YouTube creators and channel managers use colloially for thumbnail+title+description as a unit; InDesign's own "Package" command was explicitly considered and rejected for the *export* action (`commands.ts:240-244`) precisely to keep this word free for this node | **Keep — and note it was already fought over once.** The team already spent real effort making sure "Package"/"Packaging" doesn't collide with itself in this exact file; renaming Packaging now would undo that resolved conflict. |
| **Deliverables** | The node bundling Shot list, On-screen text, Quote cards, Captions, Pronunciation, Shorts export, Editor handoff — "everything the edit needs, derived from the script" (ADR 0025) | Standard production term across film/video/agency work — a "deliverable" is exactly this: an output an editor or client needs | **Keep.** Standard industry term, correctly used. |
| **Hand off** | File ▸ Hand off — one `.zip` with the finished material in a readable folder, for someone who isn't the writer and has no copy of the studio (ADR 0027) | This is a label-only rename the project already made (2026-08-16), explicitly rejecting "Publish" (wrong: implies a hosted URL, per Obsidian/Notion/Google Docs/Ulysses convention), "Package" (collides with Packaging, above), and "Compile" (Scrivener's word, wrong: implies one merged file, this makes a folder of many) — see `commands.ts:236-257` for the full reasoning already on record | **Already settled; no further action.** Included here only because the task asked for it explicitly — it is the second of the two label-only renames the project has already done (the first being the Format "Video script"), and the owner's rule ("the stored ids never change") was followed both times. |
| **Reel / Short** | Two words for adjacent but not identical things: **"reel"** is the verb/mark ("Mark … for reel," the `ReelsLens`, the "Reels" View lens) — a section flagged as short-form-worthy; **"Shorts export"** is the *Deliverables* node that turns marked sections into an actual export, per `NOW.md`'s own note that an earlier build accidentally had two tree rows both reading "Shorts to cut" before being corrected to the deliverable's real name, "Shorts export" | YouTube's own product name for the format is **"Shorts"**; "reel" is Instagram's/TikTok's word for the same short-vertical-video concept | **Flag for a small consistency pass, not a rename.** Both words are legitimate (each names a real product: Instagram Reels vs. YouTube Shorts) but the product currently mixes them for one feature — you *mark for reel*, you *view the Reels lens*, but you *export a Short*. Since Packaging already targets YouTube specifically (ADR 0024's `packagingProfileId` names YouTube), picking **"Short"** consistently (Mark for Short / Shorts lens / Shorts export) would match the destination the rest of the product already assumes, without inventing anything — this is exactly the kind of "don't half-drop a pair, but do make the pair consistent" fix the owner's naming rule is for. Not urgent; named because it was asked about directly. |

**Overall read:** almost none of these are actually jargon in the sense the owner is
worried about (invented internal words dressed up as product language). The one true
"internal-only" term (Concordance) never reaches the UI at all. The one real
inconsistency (Reel vs. Short) is a same-feature naming drift, not invented vocabulary.
The two soft flags (Threads' overload risk, Rhythm's double meaning) are both cases of a
perfectly good plain word doing double duty, not cases of the word itself being wrong.

---

## TASK 3 — Formatting toolbar

### What the schema actually supports today

Source: [`apps/studio/src/pages/editor/canvas/schema.ts`](../../../apps/studio/src/pages/editor/canvas/schema.ts).
The ProseMirror schema is instantiated as:

```ts
export const canvasSchema = new Schema<CanvasNodeName, never>({ nodes })
```

The `never` type parameter for marks is not a placeholder — the file's own comment says so
directly: *"No marks at all in stage 1: the manuscript model stores plain strings, so
bold/italic would have nowhere to be saved (Charter — never offer something the file
cannot keep)."* This was confirmed by reading the type definitions in
[`packages/core/src/document.ts`](../../../packages/core/src/document.ts): `Section.body`
is declared as a plain `string` everywhere it appears (four separate interface
declarations at lines 65, 113, 199, 607), and
[`apps/studio/src/pages/editor/canvas/sync.ts`](../../../apps/studio/src/pages/editor/canvas/sync.ts)
confirms the round trip: ProseMirror doc → plain string body, split/joined on blank lines,
required to be **byte-identical** on the way back out ("nothing a writer typed is quietly
reformatted"). There is no HTML, no Markdown, no rich JSON anywhere in the stored
document — `body` is one plain string, full stop.

**Conclusion: a formatting toolbar for bold/highlight/color is not a UI task today — it is
a data-model change first.** Adding it purely at the toolbar layer (e.g. wrapping selected
text in Markdown-style `**`/`==` characters inside the plain string) would be a real
option some minimal tools do use, but it would collide with this app's own "nothing a
writer typed is quietly reformatted" byte-identity rule, and with Find/Replace and the
Arabic-correct concordance matching, both of which currently operate on the literal typed
string — inserting synthetic markup characters into it would corrupt what Find sees and
what gets counted as "words."

### What a real data-model change would touch, concretely

Everything downstream currently assumes `body` is a plain, undecorated string:

- **Persistence / `.ktb`** — `Section.body: string` is the on-disk shape in IndexedDB and
  in the portable `.ktb` archive (`ktbArchive.ts` imports the same `Cut`/`Section` types).
  A schema version bump and migration would be needed for every existing saved document.
- **Range-based anchoring** — Comments (`RangeComment`) and exact Material-passage links
  (`MaterialPassageLink`) already anchor to **UTF-16 offsets into `body`**
  (`docs/studio/NOW.md`, ADR 0019/0020). This is actually good news, not bad: it is a
  precedent already proven in this codebase for layering **range-based metadata over an
  unmodified plain-string body** — which is the architecturally safe way to add marks
  (a parallel array of `{from, to, kind}` spans, the same shape comments already use)
  rather than embedding markup characters into the string itself.
  - This also directly answers the "what would it touch" question for offsets: if marks
    are stored as spans (comments' proven pattern) rather than inline characters, **Find/
    Replace, the Arabic-correct concordance, and word/runtime counts would not need to
    change at all** — they would keep reading the same plain string they read today.
- **Exports and Deliverables** — Captions (plain, untimed text per ADR 0025), the shot-list
  CSV, Packaging's preview frames, and every document export currently serialize `body` as
  plain text; each would need an explicit decision about whether/how a mark round-trips
  (Markdown `**bold**` in a `.md` export is the obvious, low-risk case; a caption file
  arguably should never carry inline emphasis markup at all, since ADR 0025 already
  states captions are plain text by design).
- **Packaging & Deliverables previews** — the mock preview frames (search/suggested/mobile/
  thumbnail) explicitly promise "nothing false is drawn" and currently read sections as
  plain text; marks would need to either render there too or be explicitly and visibly
  excluded, to keep that promise honest.

### How real minimal writing tools handle this

| App | Formatting surface | Source |
| --- | --- | --- |
| **iA Writer** | No persistent toolbar on the page itself — Markdown syntax typed inline (`**bold**`) is the primary route; Mac/Windows additionally expose a **Format menu** and, on iOS, a bottom "Lightning"/keyboard-shelf popover with the same options | [iA Writer — Format Text](https://ia.net/writer/how-to/format-text); [iA Writer — Markdown Guide](https://ia.net/writer/support/basics/markdown-guide) |
| **Ulysses** | A **Markup Bar** anchored to the bottom of the editor, off by default context-sensitive (shows only the tags relevant to where the cursor is), togglable from the View menu ("Hide Markup Bar"); keyboard shortcuts (⌘I, etc.) work regardless | [Ulysses — Markdown XL](https://help.ulysses.app/en_US/dive-into-editing/markdown-xl); [Ulysses — Keyboard Shortcuts](https://help.ulysses.app/keyboard-shortcuts-mac-ipad) |
| **Bear** | A small **Formatting Bar** (the "B I ~U~" button) that opens a floating row of icons — bold, italic, highlight (⇧⌘M), underline, strikethrough, link, lists, code — plus full keyboard-shortcut parity for every one of them | [Bear — How to use Markdown in Bear](https://bear.app/faq/how-to-use-markdown-in-bear/) |
| **Google Docs** | A persistent, always-visible toolbar (bold/italic/underline/color/highlight as icon buttons) plus the full **Format** menu for the same and more | [Menu Bar in Google Docs — Adazing](https://www.adazing.com/menu-bar-in-google-docs/) |
| **Scrivener** | A conventional **Format Bar** (font, bold/italic/underline, alignment, lists) sitting above the editor, closer to Word's model than to the minimal writing apps, because Scrivener's compiled output is print-typeset prose, not spoken video script | [Literature & Latte — Customize the Scrivener Editor](https://www.literatureandlatte.com/blog/customize-the-scrivener-editor-1-setting-up-the-editor) |

The pattern across the three tools closest to Katib's own posture (iA Writer, Ulysses,
Bear — all plain-text-first, all writing rather than layout tools) is consistent: a
**small, contextual, hideable bar** with at most bold/italic/highlight/underline/
strikethrough, never a full ribbon, and always with keyboard-shortcut parity so the bar is
an accelerator, not the only route (the same "never the only route" rule Katib's own
context-menu research already states for right-click, see Task 4).

### Recommended smallest honest step

1. **Do not build a toolbar first.** The honest first step is the data-model decision:
   add marks to the schema (`bold`, `highlight` — the two the owner actually asked for,
   not a full rich-text set) as ProseMirror `MarkSpec`s, stored as a parallel span array
   the same shape `RangeComment`/`MaterialPassageLink` already use, so `body` itself stays
   an unmodified plain string and every existing offset-based feature keeps working
   unchanged.
2. **Ship the toolbar as a small contextual bar, not a menu.** Bear's and Ulysses' pattern
   — appears near/above a selection, bold + highlight (+ maybe underline) as icon buttons,
   ⌘B/a highlight shortcut for the keyboard route — fits this app's own existing
   `SelectionCommentBar.tsx` precedent (a floating bar that already appears on a text
   selection for "Add comment") better than inventing a persistent top bar.
3. **Decide export behavior per surface before shipping**, not after: Markdown exports get
   `**`/`==`, captions stay plain (per ADR 0025's own stated posture), and the Packaging/
   Deliverables preview frames either render the marks or must keep saying so is exactly
   what they are.

This is a real, if small, feature addition — it needs its own ADR before any code changes,
per the project's working rules (no silent product-config or data-model changes). This
section is the research to make that ADR decision informed, not the decision itself.

---

## TASK 4 — Settings / Preferences window

### Confirmed: none exists today

`grep -rln "Preferences\|SettingsPage\|SettingsView" apps/studio/src` returns zero files,
and `commands.ts` contains no `Settings`/`Preferences` command at all. This matches
Feature Register row **FR-U066** ("Settings for reading tempo, appearance, shortcuts, and
backups") — `candidate`, `Future — unsequenced` (`docs/studio/FEATURE-REGISTER.md` line
53) — confirmed still fully unbuilt, not partially built anywhere.

### What real tools put in this window, by category

| App | Categories (as shipped) | Source |
| --- | --- | --- |
| **Scrivener** | General · **Editing** (four sub-tabs: Editing, Formatting, Notes, Revisions) · Corrections (spell-check, smart punctuation, auto-completion) · Backup (folder, frequency, exclude-project) · Appearance, and more | [Literature & Latte — Saving and Sharing Scrivener Preferences](https://www.literatureandlatte.com/blog/saving-and-sharing-scrivener-preferences-and-options); [Scrivener Classes — Preferences](https://scrivenerclasses.com/lesson/preferences-2/) |
| **Ulysses** | General (font, line height, paragraph spacing) · Markup (syntax theme, custom markup) — a deliberately short list, in keeping with the app's minimalism | [Ulysses — Markdown XL / Preferences](https://help.ulysses.app/en_US/dive-into-editing/markdown-xl) |
| **VS Code** | A single searchable **Settings editor** (not a fixed set of tabs) grouped by area (Text Editor, Workbench/Appearance, Features, Extensions…), plus a **separate Keyboard Shortcuts editor** reachable from the same Preferences menu | [VS Code — User and workspace settings](https://code.visualstudio.com/docs/configure/settings); [VS Code — Keyboard shortcuts](https://code.visualstudio.com/docs/configure/keybindings) |
| **Adobe Premiere Pro** | A long categorized list: General · Appearance · Audio · Audio Hardware · Auto Save · Collaboration · Color · Control Surface · Graphics · Labels · Media · Memory · Playback · Timeline · Trim, plus **separate** Keyboard Shortcuts editor | [Adobe — Customize Premiere preferences (overview)](https://helpx.adobe.com/premiere/desktop/get-started/preferences-and-settings/preferences-overview.html); [Adobe — General preferences](https://helpx.adobe.com/premiere/desktop/get-started/preferences-and-settings/general-preferences.html) |

**The pattern across all four, regardless of app size:** a **windowed, categorized**
settings surface (not a single flat page) is universal once an app has more than ~6
settings; **Keyboard Shortcuts is consistently its own category or its own separate
editor**, never folded into "General"; and **Backup**, where an app has one at all
(Scrivener), is its own category, not buried in General.

### Proposed shape for Katib, mapped to what the owner actually asked for

A conventional **windowed Preferences dialog with left-side categories** (Scrivener's/
Premiere's shape, scaled down to Ulysses' size — Katib does not need Premiere's 15
categories):

- **General** — reading tempo default (the owner's request: a **words-per-minute default**
  for time estimates). This is a real, concrete gap already visible in the code: today WPM
  is only settable **per-target, per-document** (`target?.wpm` in
  `apps/studio/src/pages/editor/InspectorTab.tsx` line 1143; `packages/core/src/targets.ts`
  falls back to the Format's own fixed speaking-clock WPM, e.g. 150 for video, when no
  override is set — `NOW.md` line 73). A studio-wide default the writer sets once, which
  every new target then inherits unless overridden, is exactly what "Settings for reading
  tempo" in FR-U066 already names, and slots into this category directly.
- **Editor / Behavior** — the owner's second request: **control over right-click
  behavior**. This is not a new question for this codebase — it was already researched in
  depth in [`docs/studio/reference/ui-depth-and-context-menu-probe-2026-08-16.md`](ui-depth-and-context-menu-probe-2026-08-16.md),
  which found that a custom context menu is the established pattern (citing Premiere,
  Resolve, Figma, VS Code, Scrivener, and Finder by name for overriding right-click) but
  flagged one real cost specific to a bilingual writing tool: overriding the browser's
  native context menu destroys its built-in spellcheck suggestions, "Add to dictionary,"
  and macOS Services — which a web page cannot recreate. That probe proposed three options
  (override everywhere / override on chrome only, leave the manuscript native / override
  only on a non-collapsed selection) and did not pick one. **A Preferences toggle between
  "native browser menu" and "studio menu" (or, more precisely, exposing option B vs. C as a
  choice) is the direct, conventional way to resolve exactly the tension that probe
  surfaced**, rather than the app picking one behavior for everyone — this is a case where
  a settings row is the correct resolution to research the product has already done, not
  new research.
- **Appearance** — named in FR-U066; no research was done here since the owner did not ask
  for it specifically, but every comparison app has this category and it would be the
  natural place for a future dark-mode/theme toggle if one is ever built.
- **Shortcuts** — named in FR-U066; per VS Code's and Premiere's pattern this is
  conventionally its own category (or its own dedicated editor), listing the exact
  registry `commands.ts` already builds every menu row from — meaning a Shortcuts settings
  page would not need new data, only a new read of the existing `Command[]` list.
  Whether shortcuts become **rebindable** here or the page is **read-only** (just showing
  what they are) is an open scope question outside what was asked.
- **Backup** — named in FR-U066; Scrivener's own Backup category (folder, frequency,
  exclude-from-backup) is the direct precedent, though it should be checked against this
  app's own explicit-save-plus-crash-backup model (`NOW.md`'s "ADR 0011 is untouched — still
  no autosave" language) before assuming Scrivener's automatic-backup shape applies as-is.

This is a shape proposal only — building it is new scope requiring its own decision (it
touches FR-U066, which is still `candidate`/unsequenced per the Feature Register, and the
Register's own maintenance rule requires updating that row and its roadmap/ADR counterpart
together if it is ever sequenced).

---

## TASK 5 — In-app help / onboarding

### What exists today (for context, not exhaustively re-audited)

The owner's complaint is about **hardcoded instruction labels** scattered through the UI
rather than a real teaching system — for example the disabled "No materials yet" row
(`commands.ts` line 479) or placeholder copy inside empty panels. No searchable Help
surface, first-run tour, or sample project was found anywhere in `apps/studio/src`
(confirmed no Help menu exists at all, Task 1). Feature Register row **FR-U229**
("In-product help") is `candidate`, `Future — unsequenced` (`FEATURE-REGISTER.md` line 96)
— fully unbuilt, matching what the code inventory shows.

### How real apps actually teach, cited

| App | Pattern | Source |
| --- | --- | --- |
| **Scrivener** | An **interactive tutorial project** — a real, fully-editable `.scriv` project (not a video, not a document) opened from the Help menu, that walks the writer through the app's own features inside the app itself, starting at a document called "START HERE"; users are explicitly told to close it and start a real project once done | [Scrivener Virgin — Interactive Tutorial (Scrivener 3)](https://www.scrivenervirgin.com/2018/03/interactive-tutorial-scrivener-3/); [Literature & Latte support — after finishing the tutorial](https://scrivener.tenderapp.com/help/kb/features-and-usage/i-have-just-finished-the-tutorial-and-am-ready-to-begin-what-should-i-do-first) |
| **VS Code** | A **Welcome/Get Started page** on first launch (not a modal tour) with recent-file links, a "Customize" panel and walkthrough checklists (each item deep-links straight into the real feature it teaches, in place), plus a permanently available Help menu with searchable docs and a Command Palette entry ("Help: Welcome") to reopen it any time | [VS Code — Personalize VS Code](https://code.visualstudio.com/docs/getstarted/personalize-vscode); [VS Code — Tips and Tricks](https://code.visualstudio.com/docs/getstarted/tips-and-tricks) |
| **Notion / Linear / Figma (general SaaS onboarding pattern)** | First-run flows built from **contextual tooltips + progressive checklists + illustrated empty states** rather than a single blocking tour — an empty database/board/canvas shows a short illustrated prompt with a direct call-to-action, and disappears the moment real content exists; Figma and Notion both favor monochrome, low-noise empty-state illustrations that "blend into the interface" rather than cartoonish graphics | [Eleken — Empty state UX examples and design rules](https://www.eleken.co/blog-posts/empty-state-ux); general onboarding-teardown coverage of Notion/Linear/Figma/Slack first-run design |
| **Nielsen Norman Group (cross-app UX research, not one app)** | An empty container is never neutral — a blank screen "reduces confidence, damages discoverability, and slows task completion"; the first empty screen a user sees **should be treated as onboarding**, not as an edge case to patch with placeholder text | [NN/g — Empty States in Application Design: 3 Guidelines](https://www.nngroup.com/videos/empty-states-in-application-design-guidelines/) |

### What this suggests for a local-first writing studio, specifically

- **A hardcoded instruction label baked permanently into a panel (e.g. "No materials
  yet") is not, by itself, wrong** — NN/g's own guidance says a blank state must say
  something. The owner's actual complaint, read against these four examples, is more
  precise: it is wrong for that text to be the **entire** teaching system, with no
  Help surface behind it and no path from "I don't understand this" to an answer.
- **Scrivener's tutorial-as-a-real-project is the closest fit to this product's own
  values**, more than a modal tour would be: Katib is explicitly local-first, non-modal,
  and "direct reversible manipulation beats ceremony" (ADR 0003) — a guided modal
  overlay is exactly the kind of ceremony the Charter already argues against elsewhere.
  A seeded **sample project** (a short pre-written video script exercising Brief,
  Packaging, Deliverables, Materials, comments, and a Held Beat) reachable from
  `File ▸ New project` or a Help menu, editable and disposable exactly like Scrivener's,
  would teach the whole tree without a single dialog box.
- **VS Code's pattern — a real page, not a popup, deep-linking into the live feature,
  reopenable any time from Help** — is the right model for the *reference* half of the
  problem (once someone knows roughly what they're looking for). This is also where a
  **Help menu** (flagged missing in Task 1) would earn its keep: "Getting started,"
  "What's new," and a search box over the product's own docs are the concrete, minimal
  content such a menu needs — not a large support site, since this is a local-first,
  single-owner tool, not a SaaS product with a large disparate user base.
- **The empty-state fix specifically:** per NN/g and the Eleken examples, the correct
  replacement for a hardcoded permanent label is text that is (a) short, (b) states what
  will appear there and why, (c) offers the one direct action that fills it, and
  (d) **disappears the moment real content exists** rather than persisting as a
  permanent fixture — several of Katib's current empty rows (e.g. "No materials yet")
  already satisfy (a)-(c) by inspection; whether they satisfy (d) (vanish once a Material
  is added, rather than becoming a stale disabled row) is a UI detail worth checking
  file-by-file before writing an ADR, since it was outside this pass's scope to verify.

**Recommendation:** the combination that best fits this specific product's stated values
(local-first, non-modal, no invented ceremony) is **Scrivener's interactive sample project
+ VS Code's reopenable reference page**, not a guided tour widget — both replace hardcoded
labels with something a writer can return to on demand, and neither requires a modal
interruption the app's own non-modal law would otherwise have to carve an exception for.
This maps directly onto FR-U229 once it is ever sequenced, and onto the new Help menu
proposed in Task 1(c).

---

## TASK 6 — Left sidebar internal architecture

### What we actually have today, and why the owner's complaint is correct

Source: [`apps/studio/src/pages/editor/NavigatorDock.tsx`](../../../apps/studio/src/pages/editor/NavigatorDock.tsx),
[`apps/studio/src/pages/editor/projectTreeModel.ts`](../../../apps/studio/src/pages/editor/projectTreeModel.ts),
[`apps/studio/src/pages/editor/EditorPage.tsx`](../../../apps/studio/src/pages/editor/EditorPage.tsx).

The Navigator dock today is: a fixed-height project tree (`<ProjectTree>`, always
rendered, `className="ed-nav-tree"`), then — only when `panel !== null` — one more
`<section className="ed-nav-panel">` rendered directly beneath it, holding either
`MaterialsTab` or `CutsTab`. `panel` is a single `NavigatorPanelId | null` state value
(`'materials' | 'cuts' | null`, `EditorPage.tsx` line 593), set by clicking the
corresponding tree row (`{ kind: 'open-panel'; panel: NavigatorPanelId }` in
`projectTreeModel.ts`). **Confirmed: there is no control anywhere in `NavigatorDock.tsx`
that sets `panel` back to `null`.** The tree itself has a collapse button in its own
header (`onCollapse`, "Hide navigator" — collapses the *entire* dock), and the whole
panel section has no header control of its own at all: no chevron, no close/×, no click-
same-row-again toggle. Once opened, Materials or Cuts occupies the bottom of the Navigator
permanently until something else in the app happens to change `panel`. This matches the
owner's description exactly: it "appears as a second region below the tree with no way to
close it."

The code's own comment is worth reading precisely, because it explains *why* this
shape was chosen, and shows the current build already reasoned about VS Code without
finishing the analogy: *"this is the VS Code sidebar shape (a tree plus a view beneath
it), and it keeps the dock at ZERO tabs."* That is correct as far as it goes — but VS
Code's actual sidebar is not "a tree plus **one** view slot." It is a tree plus
**several simultaneously-stacked, individually collapsible sections**, each with its own
header, chevron, and independent show/hide state (detailed below). ADR 0023 correctly
retired the old **4 mutually-exclusive tabs** (Sections/Materials/Cuts/Clips) in favor
of folding Sections into the tree — but it replaced them with a single either/or panel
slot rather than the accordion-of-sections VS Code actually uses. The owner's intuition —
"the tree should be one section *inside* the left panel, coexisting with other sections,
each individually collapsible/closable" — is naming precisely that missing second half.

### What ADR 0013 actually said, and what ADR 0023 changed

[`docs/studio/decisions/0013-studio-workspace-architecture.md`](../../decisions/0013-studio-workspace-architecture.md),
container 1: *"Left dock — Navigator (≤4 tabs): browsable lists you jump to or drag FROM.
Tabs now: Sections · Materials · Cuts (Clips joins when reel markers exist)."* So the
**original** budget was explicitly a **tab** budget — four mutually-exclusive, one-at-a-
time views, the same shape Scrivener's Collections tabs or Final Cut's three sidebar
panes use (both cited below). `NOW.md`'s account of ADR 0023 (2026-08-16) records that
this was deliberately narrowed: *"The Navigator's four tabs became ONE project tree, at
zero tabs."* Sections moved into the tree as rows; Materials and Cuts "keep their rich
panel beneath the tree." **Nothing in either ADR discusses collapse/close behavior for
that panel, or considers an accordion-of-sections shape as an alternative to "tabs vs.
one tree."** The two options ADR 0023 weighed were "four exclusive tabs" and "one tree +
one panel slot" — a third shape (one tree + N independently-collapsible sections) was not
on the table, so this is a genuine gap, not a reversal of a considered decision. **Any
fix proposed here must not resurrect the four-tab structure** — the tree-as-primary-
navigation decision stands — but it can add per-section collapse/close to the panel
region without touching that decision at all.

### How real apps structure this internally, cited

| App | Pattern | Detail | Source |
| --- | --- | --- | --- |
| **VS Code** | **Stacked, individually collapsible sections inside one sidebar view container** | The Explorer view container holds multiple **Views** (Open Editors, the folder tree, Outline, Timeline, and others) stacked vertically in one scrollable column. Each has its own header with a disclosure chevron; clicking a header collapses/expands *that section only*, independent of the others. Views can be hidden individually (right-click any header → toggle a view off) and reordered by drag; a `View: Reset View Locations` command restores defaults. The official guidance explicitly frames this as one **View Container** composed of many **Views**, each independently manageable. | [VS Code — Views (UX guidelines)](https://code.visualstudio.com/api/ux-guidelines/views); [VS Code — Custom Layout](https://code.visualstudio.com/docs/configure/custom-layout) |
| **Scrivener** | **Tab-switch, mutually exclusive** | Collections sit on **tabs at the top of the Binder sidebar** (a default Binder tab plus a Search Results tab plus one tab per saved Collection). Clicking a Collection tab makes it **overtake** the Binder view entirely — the Binder and a Collection are never shown at once, and the sidebar's background color changes to match the active tab so the swap is unmistakable. | [Literature & Latte — How to Use Scrivener's Collections](https://www.literatureandlatte.com/blog/how-to-use-scriveners-collections-to-access-groups-of-files-or-search-results-quickly) |
| **Final Cut Pro** | **Tab-switch via a segmented control, mutually exclusive** | Three sidebar panes — **Libraries**, **Photos/Videos/Audio**, **Titles and Generators** — each opened by its own toolbar button (or ⌘1 / ⇧⌘1 / ⌥⌘1) and each **replacing** the others in the same sidebar slot. They are different media domains, not complementary views of one thing, so full replacement is the right shape for them. | [Apple Support — Arrange the main window in Final Cut Pro](https://support.apple.com/guide/final-cut-pro/arrange-the-main-window-ver2a27194eb/mac); [Apple Support — Sidebar](https://support.apple.com/guide/final-cut-pro/sidebar-ver2d7263be7/mac) |
| **Adobe Premiere Pro** | **Both patterns exist, as an explicit user choice per dock** | A docked panel *group* can be **tabbed** (one panel visible at a time, others as tabs across the top — Scrivener/FCP's shape) or **stacked** (panels layered top-to-bottom, "expanded and collapsed with a single click of the mouse on the panel header," new panels auto-stack — VS Code's shape). Premiere does not force one convention; the user (or the workspace preset) picks per dock. | [Adobe — Dock, group, and undock panels](https://helpx.adobe.com/premiere/desktop/get-started/tour-the-workspace/dock-group-undock-panels.html) |
| **Ulysses** | **Stacked, individually collapsible sections inside one Library sidebar** | The Library sidebar shows, in one scrolling column: an optional **Filters** section (All / Last 7 Days / Favorites / Trash), then the **Notes** group, then the **Projects** group — all reachable at once, not tab-switched. A dedicated feature ("Collapse, Expand & Drill-Down") lets each group be individually collapsed to save space without leaving the others. | [Ulysses — The Library](https://help.ulysses.app/en_US/the-library/ulysses-library); [Ulysses blog — Collapse, Expand & Drill-Down](https://blog.ulysses.app/collapse-expand-drill-down-a-more-compact-library-for-prolific-writers/) |
| **Bear** | Single flat/nested list (tags), not a multi-section sidebar | Bear's sidebar is one tag tree, not multiple independent sections — not a useful precedent for this specific question (noted for completeness since the coordinator asked for it; it does not add a third pattern). | — |

### Tabs vs. accordion vs. stacked panes — when each applies

The six examples above sort cleanly into two families, and the deciding question is
**"are these views of the same information, or different domains that are rarely wanted
side by side?"**

- **Tab-switch (Scrivener Collections, Final Cut's three sidebar panes, Premiere's
  "tabbed" option)** fits when the sections are **substitutes** for each other — a
  Collection *is* an alternate filtered view of the same Binder contents (showing both
  would be showing overlapping/duplicate items); Final Cut's three panes are different
  *media domains* a user works in one at a time. Screen space is reused because the
  contents genuinely compete for the same attention.
- **Stacked/accordion sections (VS Code's Explorer, Ulysses' Library, Premiere's
  "stacked" option)** fits when the sections are **complements** — a developer routinely
  wants the folder tree and the current file's Outline visible together; a Ulysses writer
  wants Filters, Notes, and Projects all reachable in one glance. Each section keeps its
  own on/off state because the sections are not mutually exclusive.

**Katib's Navigator tenants are complements, not substitutes**, which is what makes this
a VS Code/Ulysses-shaped problem rather than a Scrivener/Final-Cut-shaped one. The
project tree is the primary "where am I" navigation; Materials is explicitly, in ADR
0013's own consequence note, "a drag-FROM list... this is also what makes drag-to-link
possible later" — a writer plausibly wants the tree open (to see which section they're
in) **while** Materials is open (to drag a source onto a section row), which a
tab-switch model would make impossible without losing tree context. Cuts (the section-
level trash) is a similar occasional-but-not-exclusive-of-the-tree lookup: restoring a
cut section is itself a tree-adjacent action.

### Recommendation

**The smallest conventional fix is to finish the VS Code analogy `NavigatorDock.tsx`'s
own comment already invoked, not to reopen ADR 0023's tab decision.** Concretely:

1. **Keep the tree as the Navigator's primary, default-open section** — ADR 0023's
   "the project tree is how you move" stands untouched.
2. **Give Materials and Cuts their own section headers inside the same dock**, each with
   its own disclosure chevron and its own close affordance, matching Premiere's "stacked"
   panel behavior and VS Code's per-view headers cited above — instead of the current
   single anonymous `<section className="ed-nav-panel">` with no header controls at all.
   Opening Materials from the tree expands its section (as today); a click on that
   section's own header (or a small "×"/chevron, VS Code's convention) collapses or
   closes it, returning the dock to tree-only — which is the concrete gap the owner
   named ("no way to close it").
3. **Allow more than one auxiliary section open at once** (tree + Materials + Cuts all
   expanded simultaneously, each independently collapsed/expanded), rather than the
   current one-panel-at-a-time `NavigatorPanelId | null` model — this is the one-line
   difference between "a tree plus a view slot" (what shipped) and "a tree plus several
   views" (what VS Code and Ulysses both actually do, and what the code comment claims
   to be modeled on).
4. **Use the standard accordion/disclosure markup for keyboard and screen-reader access**,
   the same family of pattern this codebase already uses for the tree itself (`NOW.md`
   records the tree following "the WAI-ARIA APG Tree View pattern" — the sibling pattern
   for this is the **WAI-ARIA APG Accordion**: each section header is a real `button`
   inside a heading element, carrying `aria-expanded` and `aria-controls`, toggled by
   Enter/Space, reachable by Tab in document order). [W3C WAI-ARIA APG — Accordion
   Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)

This is a change to one dock's internal structure, not a container-budget change — ADR
0013's Navigator "tabs" language and its ≤4 budget were about mutually-exclusive tabs,
which this proposal does not add back (it adds independently-collapsible **sections**,
the axis ADR 0013/0023 never actually addressed). It is small enough to be a UI fix to
`NavigatorDock.tsx`'s panel model rather than a new architectural container — but because
it changes a decision ADR 0023 shipped and documented in its own file header comment
("keeps the dock at ZERO tabs" / "a tree plus a view beneath it"), it should still get a
short ADR note or an explicit addendum to ADR 0023 recording the refinement, per this
project's working rule against silent changes to a shipped, documented decision.

---

## Sources consulted (full list)

- Apple — [Human Interface Guidelines: Menus](https://developer.apple.com/design/human-interface-guidelines/menus); [Menu anatomy](https://developer.apple.com/design/human-interface-guidelines/macos/menus/menu-anatomy/)
- Microsoft — [Customize the ribbon in Word](https://support.microsoft.com/en-us/word/customize-the-ribbon-in-word); [The Ribbons of Microsoft Word 2007-2019](https://www.addbalance.com/word/ribbons.htm)
- Google — [Menu Bar in Google Docs — Adazing](https://www.adazing.com/menu-bar-in-google-docs/)
- Literature & Latte (Scrivener) — [Scrivener Superpowers walkthrough](https://scrivenersuperpowers.com/scrivener-walkthrough-mac/); [Customize the Scrivener Toolbar](https://www.literatureandlatte.com/blog/how-to-customize-the-scrivener-toolbar); [Customize the Scrivener Editor](https://www.literatureandlatte.com/blog/customize-the-scrivener-editor-1-setting-up-the-editor); [Saving and Sharing Preferences](https://www.literatureandlatte.com/blog/saving-and-sharing-scrivener-preferences-and-options); [Scrivener Classes — Preferences](https://scrivenerclasses.com/lesson/preferences-2/); [Scrivener Virgin — Interactive Tutorial](https://www.scrivenervirgin.com/2018/03/interactive-tutorial-scrivener-3/); [Support — after the tutorial](https://scrivener.tenderapp.com/help/kb/features-and-usage/i-have-just-finished-the-tutorial-and-am-ready-to-begin-what-should-i-do-first)
- Final Draft — [How To Use Final Draft: The Toolbar](https://www.finaldraft.com/blog/how-to-use-final-draft-the-toolbar); [KB — Help menu features](https://kb.finaldraft.com/hc/en-us/articles/27982381266580-What-features-are-in-the-Help-menu)
- Ulysses — [Keyboard Shortcuts](https://help.ulysses.app/keyboard-shortcuts-mac-ipad); [Markdown XL](https://help.ulysses.app/en_US/dive-into-editing/markdown-xl); [Editor Themes](https://help.ulysses.app/customize-ulysses/editor-themes)
- Adobe — School of Motion "Exploring the Menus of Adobe Premiere Pro": [File](https://www.schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-file), [Clip](https://www.schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-clip), [Sequence](https://schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-sequence), [Window](https://schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-window), [Graphics](https://www.schoolofmotion.com/blog/exploring-the-menus-of-adobe-premiere-pro-graphics); [Preferences overview](https://helpx.adobe.com/premiere/desktop/get-started/preferences-and-settings/preferences-overview.html); [General preferences](https://helpx.adobe.com/premiere/desktop/get-started/preferences-and-settings/general-preferences.html)
- Apple — [Final Cut Pro keyboard shortcuts](https://support.apple.com/guide/final-cut-pro/keyboard-shortcuts-ver90ba5929/mac)
- iA — [Format Text](https://ia.net/writer/how-to/format-text); [Markdown Guide](https://ia.net/writer/support/basics/markdown-guide)
- Bear — [How to use Markdown in Bear](https://bear.app/faq/how-to-use-markdown-in-bear/)
- Microsoft — [VS Code: User and workspace settings](https://code.visualstudio.com/docs/configure/settings); [Keyboard shortcuts](https://code.visualstudio.com/docs/configure/keybindings); [Personalize VS Code](https://code.visualstudio.com/docs/getstarted/personalize-vscode); [Tips and Tricks](https://code.visualstudio.com/docs/getstarted/tips-and-tricks)
- Nielsen Norman Group — [Empty States in Application Design: 3 Guidelines](https://www.nngroup.com/videos/empty-states-in-application-design-guidelines/)
- Eleken — [Empty state UX examples and design rules that actually work](https://www.eleken.co/blog-posts/empty-state-ux)
- John August — [Pause or beat](https://johnaugust.com/2007/pause-or-beat); Wikipedia — [Beat (filmmaking)](https://en.wikipedia.org/wiki/Beat_(filmmaking))
- Microsoft — [VS Code: Views (UX guidelines)](https://code.visualstudio.com/api/ux-guidelines/views); [VS Code: Custom Layout](https://code.visualstudio.com/docs/configure/custom-layout)
- Literature & Latte — [How to Use Scrivener's Collections](https://www.literatureandlatte.com/blog/how-to-use-scriveners-collections-to-access-groups-of-files-or-search-results-quickly)
- Apple — [Final Cut Pro: Arrange the main window](https://support.apple.com/guide/final-cut-pro/arrange-the-main-window-ver2a27194eb/mac); [Final Cut Pro: Sidebar](https://support.apple.com/guide/final-cut-pro/sidebar-ver2d7263be7/mac)
- Adobe — [Dock, group, and undock panels in Premiere](https://helpx.adobe.com/premiere/desktop/get-started/tour-the-workspace/dock-group-undock-panels.html)
- Ulysses — [The Library](https://help.ulysses.app/en_US/the-library/ulysses-library); [Collapse, Expand & Drill-Down](https://blog.ulysses.app/collapse-expand-drill-down-a-more-compact-library-for-prolific-writers/)
- W3C WAI-ARIA APG — [Accordion Pattern](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/)

## Internal files read for this pass

`apps/studio/src/pages/editor/MenuBar.tsx` · `apps/studio/src/app/commands.ts` ·
`apps/studio/src/pages/editor/canvas/schema.ts` · `apps/studio/src/pages/editor/canvas/sync.ts` ·
`packages/core/src/document.ts` · `packages/core/src/targets.ts` · `packages/core/src/runtime.ts` ·
`apps/studio/src/pages/editor/InspectorTab.tsx` · `apps/studio/src/pages/editor/PropertiesPanel.tsx` ·
`apps/studio/src/pages/editor/CraftTab.tsx` · `apps/studio/src/pages/editor/FindingsPanel.tsx` ·
`apps/studio/src/pages/editor/RhythmTab.tsx` · `apps/studio/src/pages/editor/SkimView.tsx` ·
`apps/studio/src/pages/editor/ReelsLens.tsx` · `apps/studio/src/pages/editor/FindReplaceBar.tsx` ·
`apps/studio/src/shared/persistence/cutsStore.ts` ·
`docs/studio/FEATURE-REGISTER.md` · `docs/studio/NOW.md` · `docs/studio/HANDOFF.md` ·
`docs/studio/decisions/0013-studio-workspace-architecture.md` ·
`docs/studio/reference/ui-depth-and-context-menu-probe-2026-08-16.md` ·
`apps/studio/src/pages/editor/NavigatorDock.tsx` ·
`apps/studio/src/pages/editor/projectTreeModel.ts` (grep) ·
`apps/studio/src/pages/editor/EditorPage.tsx` (grep)
