# Startup and project models

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** whether a one-window-one-project app repeats the project as a tree row (it does not, and Obsidian 1.6.0 removed one); what the front door is when projects are database records rather than files; the eleven-tool launch-surface survey (chooser in front, workspace hidden until chosen — resolve by ASK or MAKE ONE); hidden-versus-disabled chrome with nothing open. Checked 2026-08-20. **Extended 2026-08-27 (G10, build-wave grounding):** cards vs. list on real launch surfaces (Resolve and Google Docs ship BOTH, switchable; Craft — the closest text-only peer — ships content-derived preview cards, the direct answer to "what does a text-only card carry"; verdict for the studio is text-only cards, no invented image slot); press-anywhere-to-open's citable source, Heydon Pickering's "Inclusive Components — Cards" (the title as the real stretched target, a nested control kept clickable via `position: relative`); the ⋯ menu's mechanism already shipped THIS SAME PASS one section over (`MoreIcon` + `ContextMenu`, `FormattingToolbar.tsx`, ADR 0136) — reuse, not new precedent; the download icon's canonical Lucide glyph, transcribed from source; and the menu-bar-on-launcher question, REVISING how ADR 0049 §3 should be read (not what it built): only six commands are truly usable from the library today, five reachable via the already-working ⌘K palette, one (`Import older writing`) with no on-page control at all — and Figma's own file-browser precedent (fetched first-party) names corner controls, not a full bar, as the real answer. **Further extended 2026-08-27 (G14, build-wave grounding):** naming a singleton typed document in a project tree — Scrivener/Notion/Craft all keep the title as its OWN fact, never scraped from body content, while Ulysses is a real, named counter-example that does not transfer (no type system to protect); the studio's own two leaks (`promoteShortToDocument`'s section-title fallback, `derivedTitle`'s source-title-led format) are named with the fix (default to the plain type label, matching `createDocument`'s own already-correct default); siblings-not-nested is already correct (ADR 0063). **And (G16):** the launcher's own "new" control — Figma/Canva/Notion/Craft all put it in a fixed CORNER/header position, never a grid tile, and defer the type choice to a second step — refuting the shipped full-width in-list "New video" row on both position and content.

_Checked 2026-08-20 (pass for the four owner directives of 2026-08-20: root the tree at the project's children; no document outside a project; a project-first startup surface; one finished project type named after YouTube). Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

_Written incrementally, as findings landed, rather than batched at the end — the previous attempt at this pass was lost to a crash with everything still only in one session's context, which is the exact failure this corpus exists to prevent._

## Does a one-window-one-project app show a node for the PROJECT ITSELF at the root of its tree, or does it root directly at the project's children?

**Verdict: CONFIRMED — it roots at the children. A root row for the container appears only when the row EARNS it, and there are exactly two things that earn it: the row is a destination that opens something, or there can be more than one root in the same tree.**

**Tools that do NOT show a project node.** Scrivener's Binder has three root folders — Draft (or Manuscript), Research and Trash — and nothing above them; the support documentation calls them root folders because "they each serve a special function in your project, and they cannot be deleted" ([Literature & Latte, The Three Root Folders](https://scrivener.tenderapp.com/help/kb/features-and-usage/the-three-root-folders)). Where the project's identity lives instead is answered directly in a Literature & Latte forum thread in which a user asked for exactly the row this studio has today: L&L's AmberV replied that Scrivener follows the standard convention of displaying the name of the currently edited file in the title bar at the very top, and the workaround another user offered was to RENAME the top-level Draft folder to the project's name — that is, to make an existing row carry it, not to add one ([Literature & Latte forum, "Display project identity at top of window or in binder"](https://forum.literatureandlatte.com/viewtopic.php?t=27841)). Ulysses is the closest match to Katib's own shape and it is unambiguous: opening a Project hides the main library and the sidebar then shows the project's own groups and sections — "Each project is actually a standalone library" — with no row representing the project ([Ulysses help, Projects](https://help.ulysses.app/en_US/the-library/projects)). Obsidian is the strongest evidence of all, because it is a case of a shipped app REMOVING the row: the vault name was shown in the file-explorer sidebar before version 1.6.0 and was taken out in it, and a community plugin exists whose entire stated purpose is restoring the pre-1.6.0 behaviour for people who miss it ([Vault Name plugin, community listing](https://community.obsidian.md/plugins/vault-name), [gapmiss/vault-name on GitHub](https://github.com/gapmiss/vault-name)). DaVinci Resolve's Media Pool does show a root bin, but it is named "Master" — a fixed container label like Scrivener's "Draft", not the project's name ([DaVinci Resolve 18 manual, Bins, Power Bins, and Smart Bins](https://www.steakunderwater.com/VFXPedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part784.htm)).

**Tools that DO show one, and why each earns it.** Xcode's Project navigator has the project as its topmost row — and that row is a real destination: clicking it opens the project's settings editor, the place app icons, capabilities and build settings live ([Apple, About the Project navigator](https://help.apple.com/xcode/mac/current/en.lproj/deva4f92d838.html); [Matt Neuburg, Anatomy of an Xcode Project](https://www.apeth.com/iOSBook/ch06.html)). Xcode also allows a WORKSPACE holding several projects, so the row is a genuine discriminator. VS Code shows root folder rows only once there is more than one: its own documentation says that "After you open a folder in VS Code, the contents of the folder are shown in the Explorer view" ([VS Code, User interface](https://code.visualstudio.com/docs/getstarted/userinterface)) — the contents, not the folder — while in a multi-root workspace "Once a root folder is added, the Explorer will show the new folder as a root in the File Explorer", and the UI gains a "(Workspace)" suffix to mark the difference ([VS Code, Multi-root Workspaces](https://code.visualstudio.com/docs/editing/workspaces/multi-root-workspaces)). Final Cut Pro is the same rule in a video tool: the sidebar is called the Libraries sidebar, plural, and it holds the libraries and events you have open at once, so a library name row distinguishes one open library from another ([Apple, Libraries sidebar](https://support.apple.com/guide/final-cut-pro/libraries-sidebar-ver91709d39/mac)).

**Where the name goes instead.** Modern one-workspace apps put it in the sidebar's HEADER, as a switcher or a settings entry, never as a tree row: Notion's workspace switcher sits at the top of the sidebar as part of the control panel ([Notion help, Navigate Notion with the sidebar](https://www.notion.com/help/navigate-with-the-sidebar)), and Linear puts the workspace name in the upper-left corner where clicking it opens workspace settings ([Linear docs, Workspaces](https://linear.app/docs/workspaces)). Apple's own guidance points the same way — its sidebar guidance is to keep labels short and omit unnecessary words, citing Mail dropping "Messages" from every mailbox title ([Apple HIG, Sidebars](https://developer.apple.com/design/human-interface-guidelines/components/navigation-and-search/sidebars/)); HIG guidance on navigation bars goes further and says that if a title seems redundant you can leave it empty, giving Notes as the example, because the first line of content already supplies the context. (That last sentence was surfaced by search against Apple's HIG rather than read on a page I fetched directly, so treat the wording as reported, not quoted.)

**Two collateral facts that matter for building it.** The WAI-ARIA Authoring Practices Tree View pattern does NOT require a single root: each root node is contained in the element with `role="tree"`, and multiple top-level treeitems are permitted ([W3C APG, Tree View pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)). And the one function a project root row plausibly carries — collapse everything at once — is, in VS Code, a "Collapse Folders in Explorer" button in the view header's toolbar rather than a row in the tree ([bobbyhadz, How to collapse all folders in the VS Code Explorer](https://bobbyhadz.com/blog/collapse-all-folders-in-explorer-in-vscode)).

**For this studio:** root the tree at the project's children and drop the project row. Katib is one window, one project; the project bar above the tree already carries the project's name and its type, which is the Notion/Linear header placement, and the row therefore repeats a fact that already has a home (ADR 0013). Neither thing that earns a root row is true here: the row's action is `{ kind: 'branch' }` — expand and collapse, no destination, unlike Xcode's — and there is never a second project in the same tree, unlike VS Code multi-root or Final Cut. Two concrete gains, both checkable: the tree drops from five levels to four (`projectTreeModel.ts` uses depths 0 through 4 today), which directly answers the known trade-off ADR 0023 recorded in its own Consequences about sitting at Microsoft's stated ceiling for tree depth; and the collapse-all affordance the root row informally provided has a published home already in use in this dock — the section header — rather than needing invention. Obsidian 1.6.0 is the precedent for the removal itself, and Ulysses' opened-Project sidebar is the precedent for the end state.

## Single-child groups and one-type badges — checked 2026-08-21 (A2e)

_The level BELOW the root-row question above. That section removed the project-name row; it never examined the row beneath it. A2e asks two things about a one-document project whose Navigator reads `Documents ▸ Script  [Video script]`: (a) keep the intermediate "Documents" GROUP when it holds exactly one document, and (b) keep the per-document "Video script" format BADGE when the project has only one document of one type — "these act as differentiators and there is nothing to differentiate them from" (owner). The two halves resolve DIFFERENTLY, and that difference is the answer._

**(a) The "Documents" GROUP — VERDICT: KEEP (CONFIRMED). A structural container is shown regardless of how few children it holds; the ONE mainstream tool that optimizes single-child containers merges only folder→folder chains and never collapses a container whose child is a real item.**

Every surveyed tool shows a structural container row whatever its child count. Two are already established above and reused here: Scrivener's Draft/Manuscript folder is always shown and "cannot be deleted" ([Literature & Latte, The Three Root Folders](https://scrivener.tenderapp.com/help/kb/features-and-usage/the-three-root-folders)), and DaVinci Resolve's Media Pool always shows its "Master" bin ([DaVinci Resolve 18 manual, Bins, Power Bins, and Smart Bins](https://www.steakunderwater.com/VFXPedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part784.htm)). The new evidence is the tool that comes CLOSEST to doing what the owner asks — VS Code's compact-folders feature — and the precise way it stops short is the whole finding. `explorer.compactFolders`, on by default since v1.41 (Nov 2019), renders "single child folders in a compact form" where "single child folders will be compressed in a combined tree element", stated to be "useful for Java package structures" ([VS Code, November 2019 (v1.41) release notes](https://code.visualstudio.com/updates/v1_41), checked 2026-08-21). But it compacts only chains of nested FOLDERS: "if a folder has only a child folder (this child can also be the parent of another folder), both the parent and the child will be automatically merged" ([KindaCode, VS Code: Prevent Single-Child Folders from Being Merged](https://www.kindacode.com/article/vs-code-prevent-single-child-folders-from-being-merged), checked 2026-08-21) — a folder that holds an actual FILE (a leaf/real item) is shown as its own row, never compacted. Obsidian has no mechanism that hides a folder by child count; collapse is user-initiated only (the community "collapse all" command/plugin) ([CodyBontecou/obsidian-collapse-all](https://github.com/CodyBontecou/obsidian-collapse-all), checked 2026-08-21). Ulysses is the same: collapsing is a deliberate user act — "If you don't always want to see the contents of the sections, you can also collapse them" — never automatic by size ([Ulysses help, Ulysses' Library](https://help.ulysses.app/en_US/the-library/ulysses-library), checked 2026-08-21).

Mapped to the studio: the "Documents" group's single child, the Script row, is a real DESTINATION — the way back to the manuscript, a leaf, not an intermediate folder. So even VS Code's optimization, the only one that touches single-child containers at all, would KEEP it, because VS Code compacts folder→folder chains and never a container holding a leaf. Scrivener's Draft and Resolve's Master are the exact structural-container analogues, and both are shown with one child or none. The group is earned structurally, exactly as the root-row section's test predicts a CONTAINER (not a qualifier) should be.

**(b) The "Video script" format BADGE — VERDICT: DEPENDS, leaning HIDE-until-differentiating for the TEXT qualifier. Real tools indicate an item's TYPE with a persistent ICON or an opt-in COLUMN — an ambient, structural signal — not with an inline text qualifier appended to each row; a text qualifier with no sibling of another type differentiates nothing.**

How each surveyed tool shows item TYPE, checked against whether it is a text label or something quieter:

- **Scrivener** distinguishes types by ICON, not text: "Icons in the Binder show you which items are folders and which are text, and variants of these icons give you more information about each item" ([Literature & Latte, What Do the Icons in Scrivener's Binder Mean?](https://www.literatureandlatte.com/blog/what-do-the-icons-in-scriveners-binder-mean), checked 2026-08-21). The icon is always present; there is no "Text document" text badge beside each row.
- **Obsidian** shows type through the file/folder icon and the file extension — ambient, always on, never a redundant text label.
- **Ulysses** distinguishes a sheet from a group by icon/shape, not by a text badge (its docs describe no per-item type label; the distinction is visual).
- **DaVinci Resolve** carries clip type as "Type", a user-toggleable METADATA COLUMN in List view — one of ~14 columns you right-click to show or hide ([DaVinci Resolve 18 manual, Working With Columns in List View](https://www.steakunderwater.com/VFXPedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part517.htm), checked 2026-08-21) — and in the DEFAULT Thumbnail view there is no type text label at all. So even the one tool that shows type as text makes it opt-in and columnar, never a mandatory per-item qualifier.

The convention, then, is that TYPE is ambient structure (an icon) or opt-in metadata (a column), and the studio's "Video script" is neither: it is an inline text QUALIFIER on the row's name. A qualifier's job is to tell siblings apart, and with no sibling of another type it tells nothing apart — which runs squarely against the Apple sidebar guidance already in this corpus (omit unnecessary words; Mail drops "Messages" from every mailbox name — [Apple HIG, Sidebars](https://developer.apple.com/design/human-interface-guidelines/components/navigation-and-search/sidebars/)) and against ADR 0049's own earned-row test (a mark earns its place by being a destination or by distinguishing siblings — the badge is neither in a one-type project). The badge DOES earn its place the moment the project holds a second document of another format — a Short, a Newsletter, a Thread, an Article (ADR 0037/0038), the multi-document case it was built for. So the evidence-backed rule is: show the format label only when there is more than one document/format to tell apart. If the studio wants a type signal present even in the one-type case, the precedent supports a persistent low-cost ICON (Scrivener/Obsidian), not a bold text qualifier.

**The distinction that answers the owner in one line:** a CONTAINER is shown always because it is structure (kept even with one child, or none — Scrivener's Draft, Resolve's Master, VS Code's leaf-holding folders); a QUALIFIER is shown only to differentiate (hidden when there is nothing to tell apart — Apple's omit-unnecessary-words, ADR 0049's earned-row test). The "Documents" group is a container → keep it. The "Video script" text badge is a qualifier → let it appear when a second document/format exists, and present any always-on type signal as a quiet icon rather than a text label.

**Nuance the owner should weigh.** If a badge that flips on and off as documents are added feels less stable than a fixed rule, the conservative single-rule default is: keep the group always (structural, matches every tool checked), and keep a persistent type ICON always if a signal is wanted (Scrivener/Obsidian precedent), but render the format as an icon or quiet affordance rather than a bold "Video script" text qualifier — so it reads as ambient structure, not as a redundant label. Either way the GROUP stays.

**DECIDED and SHIPPED 2026-08-21 (ADR 0063).** The owner chose the CONDITIONAL badge: keep the "Documents" group always, and show a document's format badge only when the project holds ≥2 distinct formats. The persistent-icon alternative was not taken (the flip was accepted). One line in `projectTreeModel.ts` (`showFormatNote = distinct formatLabels ≥ 2`); the format still shows in the Inspector's Document card and the status bar (ADR 0013). Fresh-tab verified: a one-Script project reads `Documents ▸ Script` with no badge.

**Honest gaps.** No Obsidian- or Ulysses-specific document states in words "a container holding a single item is still shown" — that is inferred from the absence of any auto-hide-by-count mechanism in either (both collapse only on a user command) plus the universal structural-container convention. The DIRECTLY sourced always-shown containers are Scrivener's Draft, Resolve's Master, and VS Code's content-bearing (leaf-holding) folders. The VS Code release notes describe the compaction; the folder-chain-only scope is sourced to KindaCode rather than to Microsoft's own prose, so treat "leaf-holding folders are never compacted" as well-attested third-party behaviour, not a first-party quote.

**Found along the way.**
- **VS Code's compact folders is an OPT-OUT optimization of redundant intermediate folders** — a `explorer.compactFolders: false` setting restores the traditional one-row-per-folder tree, and the feature exists for deep single-subfolder chains (Java packages), never for content-bearing containers ([VS Code v1.41 release notes](https://code.visualstudio.com/updates/v1_41)). The existence of the opt-out is itself evidence that even the tool that compacts single-child cases treats it as a display nicety for empty-ish chains, not a rule about containers that hold real items.
- **Resolve's List view exposes ~14 toggleable columns** — File Name, Reel Name, Clip Name, Start TC, Duration, Type, FPS, Audio Ch, Flags, Date Modified, Date Created, Shot, Scene, Take — so clip Type is opt-in metadata the user chooses to surface, not a default per-clip badge ([DaVinci Resolve 18 manual, Working With Columns in List View](https://www.steakunderwater.com/VFXPedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part517.htm)).
- **Both Obsidian and Ulysses collapse containers only on a user command, never automatically by child count** ([obsidian-collapse-all](https://github.com/CodyBontecou/obsidian-collapse-all); [Ulysses help, Ulysses' Library](https://help.ulysses.app/en_US/the-library/ulysses-library)) — a general confirmation that structural-container visibility is not a function of how much a container holds.

## Where do projects live when an app has no project files — and what is the front door then?

**Verdict: CONFIRMED that a database-backed project model gets a dedicated manager surface rather than a file-open dialog; this is the closest structural match to Katib, whose projects are records in IndexedDB.**

DaVinci Resolve does not store projects as files you double-click. From version 18 the Project Manager refers to "project libraries", which are individual databases — either the default managed disk database or a PostgreSQL database for shared work — and every project is a record inside one ([Daniel Grindrod, Databases Explained (blog)](https://www.danielgrindrod.com/blog/databases); [The Post Flow, Where DaVinci Resolve stores your projects (blog)](https://thepostflow.com/post-production/post-production-workflows/resolve-project-file-locations/)). Because there is no file to open, the Project Manager IS the front door, and moving a project between machines is an explicit import/export of a portable copy: you right-click empty space in the Project Manager and choose Import to pick a `.drp` file, or drag a `.drp` into the window; exporting is File ▸ Export Project or a right-click on the project ([DaVinci Resolve 18 manual, Importing and Exporting DaVinci Resolve Projects (.drp Files)](https://www.steakunderwater.com/VFXPedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part100.htm)).

The browser constrains the alternative. A literal "open a project from the file system" needs the File System Access API (`showOpenFilePicker` / `showDirectoryPicker`), which works in Chrome, Edge and Opera and is not implemented in Firefox or Safari; Safari 15.2+ supports only the Origin Private File System, which is not the user's disk ([Chrome for Developers, The File System Access API](https://developer.chrome.com/docs/capabilities/web-apis/file-system-access); [MDN, File System API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API)).

**For this studio:** Katib's projects are records in IndexedDB, so Resolve's Project Manager is the honest model and the honest wording. "Open a project from the file system" should be read as the two things that model actually offers: OPEN one of the projects the studio already holds (Resolve's project grid, Xcode's and Premiere's recents), and IMPORT a portable copy from disk — which the studio already ships as `File ▸ Add a Project Copy (.ktb)`, the exact analogue of Resolve's `.drp` import, with `File ▸ Save a Project Copy (.ktb)` as the export half. A real directory-backed project is not available in Firefox or Safari and should not be promised.

## What does a project-first app show at launch, and does it force the project choice?

**Verdict: CONFIRMED — project-first tools put a chooser in front of the workspace and keep the workspace off screen until a project is chosen; the chooser is consistently the same four things (create new · open existing · recents · templates or learning material); and no surveyed tool shows a greyed-out editing workspace with nothing open — the chrome is either absent or genuinely live. The no-container state resolves in one of two ways: ASK, or MAKE ONE FOR YOU. The tools disagree on three narrower points, recorded at the end. (Nine-tool survey re-run 2026-08-20 after the crash lost the first pass; the honest gaps are listed below with the findings they qualify.)**

**Scrivener 3 ASKS with a template chooser, and quits if you stop answering.** The Project Templates window (the "Start Panel" on Windows) appears "when you first open Scrivener, or when you use the 'New Project...' command from the File menu", offering starter templates "such as Novel, Documentary Script, Poem, or even Recipe Collection", which Literature & Latte describe as fully customizable and "not designed to constrict you in any way, but rather to give you a starting point" ([Literature & Latte, Project and Document Templates](https://scrivener.tenderapp.com/help/kb/features-and-usage/project-and-document-templates)). Two things follow: the same surface serves both "no project open" and "new project", so it is one screen and not two; and the templates are named after the FORM OR MEDIUM of the work, never after a platform — a point that bears directly on the naming question below. The closing edge is the sharp part: by default macOS Scrivener QUITS when the last project window closes, and a preference exists specifically to soften that — Scrivener ▸ Settings ▸ General ▸ Startup, "Show template chooser when there are no projects open", which keeps the chooser up instead (Windows: Tools ▸ Options ▸ General ▸ Startup, show the start panel when no projects are open). The quit-by-default behaviour and the preference labels are from Scrivener training sites, not the manual — treat as third-party ([Scrivener Classes, Automatic Quit (training site)](https://scrivenerclasses.com/lesson/automatic-quit/); [Scrivener Classes, Options (training site)](https://scrivenerclasses.com/lesson/preferences-2/); [Gwen Hernandez, Scrivener Basics (blog)](https://gwenhernandez.com/2013/11/20/scrivener-basics-starting-opening-and-closing/)).

**DaVinci Resolve ASKS with the Project Manager, always.** The Resolve 18.6 manual: "Ordinarily, the Project Manager is the first window you'll see when DaVinci Resolve starts up" ([DaVinci Resolve 18.6 manual, Using the Project Manager (mirror)](https://www.steakunderwater.com/VFXPedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part98.htm) — that quote reached this pass through the search index of the mirror page, not a rendered read; treat as reported). A film-school support page confirms the loop from the other side: the Project Manager "opens automatically each time you launch DaVinci Resolve", the Home icon in the lower-right (or File ▸ Project Manager) returns you to it from inside a project, and an **Untitled Project** tile is always present next to New Project — the Project Manager never offers zero doors ([CalArts 2 Pop, DaVinci Resolve Project Manager](https://2pop.calarts.edu/technicalsupport/davinci-project-manager/)). Opening the Project Manager does not itself create or save anything; you must enter the Untitled tile or click New Project ([Blackmagic forum thread (forum)](https://forum.blackmagicdesign.com/viewtopic.php?f=21&t=222398)).

**Premiere Pro ASKS with a Home screen it will not let you skip.** A left rail with New Project / Open Project, a recent-projects grid, and learn/tutorial modules whose mix Adobe deliberately shifts — more recents, fewer tutorials — as you gain experience ([Adobe, Premiere Pro workspaces and home screen overview](https://helpx.adobe.com/premiere/desktop/get-started/tour-the-workspace/what-are-workspaces.html) — helpx.adobe.com refused every direct fetch this pass attempted, so that page's wording came via its search index; treat as reported). There is no setting to bypass it: an Adobe Community Strategist answered the request by pointing at the feature-request form, and the community workarounds are Esc or opening the project file from Finder/Explorer ([Adobe Community forum, "No way to stop Home or Recent Project on launch?" (forum)](https://community.adobe.com/t5/premiere-pro/no-way-to-stop-home-or-recent-project-on-launch/td-p/11391958)). File ▸ Close Project returns you to the Home screen rather than quitting ([Miracamp, How to close a project (tutorial site)](https://www.miracamp.com/learn/premiere-pro/how-to-close-a-project)).

**Xcode ASKS with a Welcome window.** Create a new project, clone a Git repository, open an existing project, with recents listed beside them; Window ▸ Welcome to Xcode (Cmd-Shift-1) brings it back; a "Show this window when Xcode launches" checkbox governed it until Xcode 15, which removed the checkbox and stopped honouring the underlying `XCShowWelcomeWindow` default ([Apple Developer Forums, "Xcode 15 not respecting Welcome Window settings" (forum)](https://developer.apple.com/forums/thread/738094)). Evidence quality is the weakest of the nine: Apple's own pages are JavaScript-rendered and yielded only titles to this pass, so the window's contents are from search snippets, and what happens on closing the last project window was NOT verified from any Apple source.

**Logic Pro ASKS with the Project Chooser, and lets you reroute the ask.** The chooser appears at launch and at File ▸ New from Template (Cmd-N): template categories, an Empty Project option that goes straight to the New Tracks dialog, Demo Projects in the sidebar, and a route to existing projects ([Apple, Create Logic Pro projects](https://support.apple.com/en-al/guide/logicpro/lgcpce0f09d9/10.7/mac/11.0)). A **Startup Action** preference under Settings ▸ General ▸ Project Handling decides what launch does instead ([Apple, Project Handling settings in Logic Pro for Mac](https://support.apple.com/guide/logicpro/project-handling-settings-lgcp43defb63/mac)) — but its option list and default were NOT verified: every URL variant returned only the guide's table of contents.

**Final Cut Pro MAKES ONE, so the question never arises.** "The first time you open Final Cut Pro, it creates a library file in the Movies folder", and thereafter "you can open and close libraries in the Libraries sidebar as needed" — no launch gate, full live chrome from the first second ([Apple, What are libraries in Final Cut Pro for Mac?](https://support.apple.com/guide/final-cut-pro/what-are-libraries-verfdd5c590e/mac); [Apple, Open and close libraries](https://support.apple.com/guide/final-cut-pro/open-and-close-libraries-ver217d6e77d/mac)). Community sources state FCP requires at least one library open at all times, which is why it can afford no chooser — but Apple's documentation nowhere says so; NOT verified from a primary source.

**Blender is the counterexample: it never has a no-document state.** The splash screen appears centred over an ALREADY-OPEN default scene; its interactive half offers New File (from templates), Recent Files, Open, Recover Last Session, What's New and Donate to Blender; and dismissing it — click outside it, or Esc — "reveals the default workspace" that was live behind it the whole time ([Blender manual, Splash Screen (source file)](https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/interface/window_system/splash.rst); rendered page [docs.blender.org](https://docs.blender.org/manual/en/latest/interface/window_system/splash.html) returns 403 to non-browser fetchers). The splash is a shortcut panel, not a gate.

**Obsidian ASKS.** "The first time you open Obsidian, you'll be asked to add a new vault", and a vault is simply "a folder on your local file system where Obsidian stores your notes" — create an empty one or point at an existing folder before you can begin ([Obsidian help, Vault](https://obsidian.md/help/vault); [Obsidian help, Manage vaults](https://obsidian.md/help/manage-vaults)). Whether Obsidian can run with ZERO vaults open, and what its window would show, was NOT verified — the documentation assumes a vault throughout.

**VS Code and Visual Studio are the dissenters: the empty shell is a first-class, named state.** VS Code's documentation says it plainly: "It is also possible to open VS Code without a workspace", and in that state "some of VS Code's capabilities are reduced but you can still open text files and edit them" ([VS Code, Workspaces](https://code.visualstudio.com/docs/editor/workspaces)). Visual Studio ships the choice as a setting with three literal labels — Tools ▸ Options ▸ Environment ▸ General, "On startup, open": "**Start window** (where you can open a new or existing project), **Most recent solution**, or **Empty environment**" ([Microsoft Learn, Change the startup experience](https://learn.microsoft.com/en-us/visualstudio/ide/customizing-the-start-page-for-visual-studio?view=vs-2022)). Two adjacent single-document tools sit with the choosers rather than the shells: Sketch — "The Workspace window will pop up every time you open the Mac app", and no document is created for you ([Sketch docs, Creating, opening & viewing documents](https://www.sketch.com/docs/getting-started/creating-opening-and-viewing-documents/)) — and Figma, whose desktop app opens into "the file browser where you can explore and access drafts, teams, and resources" ([Figma Learn, Guide to the Figma desktop app](https://help.figma.com/hc/en-us/articles/5601429983767-Guide-to-the-Figma-desktop-app)).

**Hidden versus shown-disabled, at the workspace level.** Across every tool surveyed the editing workspace is HIDDEN while no project is open, never displayed greyed out: the chooser is its own window (Scrivener, Xcode, Logic, Resolve, Obsidian, Sketch) or a full-window screen that replaces the workspace (Premiere's Home, Figma's file browser), and where chrome IS visible it is genuinely live because something is open behind it (Blender's default scene, FCP's auto-created library). The one documented exception is VS Code's reduced mode, and it earns the exception by naming its own cost in its docs (quote above). This does not contradict the menu-dimming rule in the next section — Apple's dimmed-not-removed guidance is about MENUS staying browsable, and the surveyed tools obey both at once: menus present and dimmed, workspace absent.

**Where the tools disagree — three points, not one.** Escapability: Blender's splash dismisses into a working app; Premiere's Home and Resolve's Project Manager dismiss into nothing. Closing the last project: Scrivener quits by default (its own preference exists to change that); Premiere and Resolve return to their chooser and keep running; Xcode reportedly returns to the Welcome window (unverified from Apple); FCP cannot reach the state at all. Legitimacy of the empty shell: VS Code and Visual Studio bless it by name; FCP takes the opposite position and guarantees a container instead.

**The platform guidance underneath: macOS's untitled-document convention.** AppKit documents an opt-out hook on the app delegate — `applicationShouldOpenUntitledFile(_:)` "Returns a Boolean value that indicates if the app can open an untitled file", with the discussion "Use this method to decide whether the application should open a new, untitled file"; returning true leads AppKit to call `applicationOpenUntitledFile(_:)` ([Apple Developer, applicationShouldOpenUntitledFile(_:)](https://developer.apple.com/documentation/appkit/nsapplicationdelegate/applicationshouldopenuntitledfile(_:))). The existence of an opt-OUT is itself the evidence that the framework's default posture for a document-based Mac app is an untitled document on screen at launch — **stated limit: no Apple prose stating that default directly was reached this pass** (the current HIG "Launching"/"Onboarding" pages are JavaScript-rendered and yielded nothing, the JSON endpoints 404 for HIG paths, and the archived OS X HIG redirects), so treat "default on, apps opt out" as a strong inference from the API's shape, not a quoted rule. Sketch is a live counterexample to the default even on Apple's own platform: a classic Mac document app that shows a chooser and creates nothing.

**For this studio:** the "opens empty with no project" directive is already half-built — `AppShell` boots with `view = 'library'` and only switches to the editor when a document opens, so the state exists; what is wrong is only WHAT that screen shows (a document list and five loose-document tiles). The full survey sharpens the requirement to three rules. First, the surface must RESOLVE the no-project state, not display it — every project-first tool either asks or makes a container, and the ask is always the same four offers (create, open, recents, templates), which the library view should carry in that shape; Resolve's Project Manager is the structural match, since Katib's projects are database records too (see the section above). Second, do not grey out the workspace: the surveyed field hides it until a project opens, and the studio's existing library-view boot already does this — the dimmed-with-reason machinery (next section) is for MENUS and commands, not for an idle canvas. Third, if closing the last open project is ever allowed, return to this surface and keep running — Scrivener's quit-by-default is the outlier its own preference exists to fix, and Premiere and Resolve both model the return loop. NN/g's three jobs for a first-run empty state (below) remain the test the surface must pass.

## Should app chrome be hidden or shown-disabled while no project is open?

**Verdict: CONFIRMED for shown-and-disabled, and this studio already implements it.**

Apple's macOS menu guidance is explicit that an unavailable command is dimmed rather than removed — when a command does not apply to the selection or its current state it appears grey and does not highlight, and even a menu whose every item is unavailable still opens with its title undimmed. The stated reason is the load-bearing part: it matters that people can browse menus and submenus to learn where commands reside, even when those commands are not available ([Apple Human Interface Guidelines, Menu Anatomy (archived macOS HIG)](https://developers.apple.com/design/human-interface-guidelines/macos/menus/menu-anatomy/)).

On what the empty surface itself should carry, Nielsen Norman Group's guidance for a first-run empty state is that it must orient the user, explain what the product does, and prompt one clear action — a blank slate left silent is a failure state, not a neutral one ([NN/g, Designing Empty States in Complex Applications: 3 Guidelines](https://www.nngroup.com/articles/empty-state-interface-design/)).

**For this studio:** nothing new is needed for the disabled half. `commands.ts` already declares three standing preconditions once each with the sentence that says how to meet them — `NEEDS_PROJECT` and `NEEDS_EDITOR_VIEW` both read "Open a project first." — thirty-one commands spread one of them, and ADR 0047 made `enabled`/`whyDisabled` a discriminated pair so a greyed row cannot exist without a reason. That is Apple's rule already built and already guarded. What the phase actually has to build is the surface itself, and NN/g's three jobs are the test it must pass.

## Can a document live outside a container at all, and where does quick capture go?

**Verdict: CONFIRMED that library-based writing tools refuse loose documents. The quick-capture answer is an Inbox — a pre-made container, not the absence of one.**

Ulysses states the rule plainly in its own documentation: "Ulysses is a library-based app. This means that all of the contents live in this library." Loose, unfiled writing is not homeless — it lands in a named default container: new sheets in the Notes section are filed in what the documentation calls the Inbox, and groups are how you tidy them afterwards ([Ulysses help, Ulysses' Library](https://help.ulysses.app/en_US/the-library/ulysses-library)). Ulysses also confirms the container-focus behaviour from the tree question above: a Project there hides the rest of the library while you are in it ([Ulysses help, Projects](https://help.ulysses.app/en_US/the-library/projects)).

Final Cut Pro is the same rule in a professional video tool, and it goes one step further by MAKING the container for you: "In Final Cut Pro, you organize your work in libraries. A library can contain multiple events and projects in the same location", and — the sentence that matters most for this studio — "The first time you open Final Cut Pro, it creates a library file in the Movies folder." Nothing can be created outside it: "When you create a new project or event, it's automatically included in the active library" ([Apple, What are libraries in Final Cut Pro for Mac?](https://support.apple.com/guide/final-cut-pro/what-are-libraries-verfdd5c590e/mac)). Libraries can be opened and closed as needed, so the container is required but not fixed.

_(A dedicated research pass covered this question and the migration question in more depth — Scrivener, Final Cut, Word/Pages, Notion/Obsidian, Bear, Drafts, Things/OmniFocus, and the Photos/Scrivener-2-to-3 migration precedents. Its findings are being folded in; this section holds what was verified directly here.)_

**For this studio:** the directive "a document should never live outside a project" is already true in the code and needs no enforcement work — `projectIdOf` resolves every unfiled document to a real project, so there has never been a document outside one. What the evidence does NOT support is removing the pre-made container: Ulysses ships an Inbox precisely so unplanned writing has somewhere to land. The honest reading is that the fallback's problem is not that it exists but that it is INVISIBLE and UNTYPED — the writer never chose it, it is the destination of the most prominent action on the home screen, and being a blank-type project it offers none of the studio's actual machinery. Removing the loose-document tiles from the home screen (directive C) removes the capture case from that screen entirely, which leaves quick capture as a question about capture INSIDE a project — which is `FR-U011`, already named, already deferred.

## Is it conventional to name a project type after a platform ("YouTube") rather than a medium ("Long video")?

**Verdict: PARTIAL — the trademark half is CONFIRMED and is the sharpest constraint; the tool survey is being re-sent by a dedicated pass and will be folded in.**

**The trademark rule is explicit and it is Google's own.** YouTube's branding guidelines for third-party developers state: "You must never use the YouTube name or any abbreviation, acronym, or variant of the word YouTube, such as YT or You-Tube in conjunction with the overall name of your application." The permitted form is descriptive rather than possessive: "you may reference the fact that your app is for YouTube or works with YouTube by stating that it is a 'great app for YouTube' or using other similar language" ([Google, YouTube API Services — Branding Guidelines](https://developers.google.com/youtube/terms/branding-guidelines)). Read precisely, the prohibition is on the APPLICATION's overall name — this studio is called Katib Studio, so a project type labelled after the platform is not what that sentence forbids. But the sentence still sets the register: the sanctioned use is descriptive and adjectival ("for YouTube", "works with YouTube"), which argues for the platform paired with the medium over a bare platform noun standing alone as the name of a thing.

**The writing tools name templates by form, not platform.** Scrivener's shipped starter templates are Novel, Documentary Script, Poem and Recipe Collection ([Literature & Latte, Project and Document Templates](https://scrivener.tenderapp.com/help/kb/features-and-usage/project-and-document-templates)) — the closest peer to this studio's own type, "Documentary Script", is named after the form of the writing. The design-tool half of the survey (Canva, Adobe Express, CapCut, Kapwing, Descript), where platform naming is expected to be the norm, is pending.

The word is already taken inside this studio, and it is taken by a DIFFERENT thing. `packages/packs/src/packagingProfiles.ts` declares the packaging destination with `label: 'YouTube'`, and that profile is what the Packaging view reads every published limit and rule from; the Long-video project type points at it by id (`packagingProfileId: 'packaging.youtube'`). So "YouTube" currently means one thing to a writer — the place this video is published to. Making it also mean the kind of production is the shape ADR 0039's vocabulary table exists to catch: each reserved word names its ONE meaning and where that meaning lives, and a second meaning fails the build. "YouTube" is not in `RESERVED` today, so nothing would fail automatically — which is precisely the situation ADR 0039 describes, where a guard written for one word cannot see the next one.

Two further studio-side couplings that any renaming decision has to carry, both checked in the code rather than assumed:

- **A typed project is NAMED after its type.** `createProjectOfType` passes `type.label` as the new project's title when the type seeds documents, so renaming the type label also renames every new project of that type, and the "ask for the name at first save" behaviour keys off the title still equalling the type's label. `ProjectNaming.integration.test.tsx` pins the literal string `Long video` in five assertions, and `AppShell.test.tsx` asserts `.ed-project-name` reads `Long video`.
- **The rename must be label-only.** ADR 0039's rule and ADR 0023's migration rule agree: the stored id stays `project.long-video`, because `metadata.projectTypeId` on every project already on disk carries it and `projectTypeFor` would fall them all through to the blank type. The precedent is already in this repo — the `format.long-video` Format was relabelled "Video script" with its id untouched for exactly this reason (ADR 0023 §2).

**For this studio (provisional, pending the design-tool half of the survey):** two independent lines of evidence point the same way, so the recommendation is stable even before the survey lands. Google's own guideline sanctions the descriptive, adjectival form and warns off the bare name standing as an identity; and the studio's own vocabulary rule needs the type's label not to collide with the Packaging destination's bare "YouTube". **"YouTube video" satisfies both** — it is the platform used as an adjective on the medium, it reads as the kind of production rather than as branding, and it leaves bare "YouTube" meaning exactly one thing (the destination). It also keeps the owner's stated intent intact: nothing about the label prevents using the type for any other long-video script, which is the same posture Literature & Latte state for their own templates ("not designed to constrict you in any way"). "YouTube" should be added to the vocabulary table as a row in the same pass, so whichever meaning is chosen is the one the build defends. Whatever is chosen, it is a label change only: `project.long-video` and `packaging.youtube` do not move.

## Found along the way

- **Scrivener's Draft folder is renameable, and users rename it to the book's title.** This is the community's own answer to "where is my project's name in the binder", and it means the top-level folder doubles as project identity for people who want it ([Literature & Latte forum thread](https://forum.literatureandlatte.com/viewtopic.php?t=27841)).
- **Ulysses has External Folders**, which embed a system folder into the library and behave like groups and sheets while staying visible to the file manager — a library-based app's escape hatch to the file system ([Ulysses help, Ulysses' Library](https://help.ulysses.app/en_US/the-library/ulysses-library)).
- **Ulysses' library sections are Projects and Notes**, both on by default, with global filters (All, Last 7 Days, Favorites, Trash) available at the top and configurable under Ulysses ▸ Settings ▸ Sidebar ([Ulysses help](https://help.ulysses.app/en_US/the-library/ulysses-library)).
- **Ulysses places new items relative to the current selection**, and when there is no usable selection they go to the Inbox of the topmost category — a concrete rule for "where does a new thing go when nothing is selected" ([Ulysses help](https://help.ulysses.app/en_US/the-library/ulysses-library)).
- **VS Code marks a multi-root workspace in the UI with a "(Workspace)" suffix** next to the name, and lets a workspace file override a folder's display name with a `name` attribute ([VS Code, Multi-root Workspaces](https://code.visualstudio.com/docs/editing/workspaces/multi-root-workspaces)).
- **VS Code's Collapse All is scoped per root** in a multi-root workspace — it collapses folders under each root rather than collapsing the roots themselves ([bobbyhadz](https://bobbyhadz.com/blog/collapse-all-folders-in-explorer-in-vscode)).
- **Resolve's `.dra` project archive is a separate thing from the `.drp` project file** — the archive carries the media, the `.drp` carries only the project, and restoring an archive is "Restore Project Archive…" from the Project Manager's own right-click menu ([DaVinci Resolve 18 manual](https://www.steakunderwater.com/VFXPedia/__man/Resolve18-6/DaVinciResolve18_Manual_files/part100.htm)). A useful distinction if Katib ever separates "the writing" from "the writing plus its materials".
- **Resolve's shared-project story is a PostgreSQL database, not shared files** — worth knowing before anyone proposes file-based project sharing for this studio ([Daniel Grindrod (blog)](https://www.danielgrindrod.com/blog/databases)).
- **A DaVinci Resolve database holds everything that is not media** — projects, bins and timelines ([Daniel Grindrod (blog)](https://www.danielgrindrod.com/blog/databases)). The same split Katib has: documents in the store, nothing else.
- **Apple's rule that a menu title stays undimmed even when every item under it is dimmed** is a specific, testable detail the studio's own menu bar can be checked against ([Apple HIG, Menu Anatomy](https://developers.apple.com/design/human-interface-guidelines/macos/menus/menu-anatomy/)).
- **Apple's sidebar guidance is to omit unnecessary words from sidebar labels**, with Mail dropping "Messages" from every mailbox name as the worked example ([Apple HIG, Sidebars](https://developer.apple.com/design/human-interface-guidelines/components/navigation-and-search/sidebars/)).
- **The APG Tree View pattern only demands `aria-level`, `aria-setsize` and `aria-posinset` be declared when the full node set is not in the DOM** (dynamic loading or virtualised scrolling); for a fully-rendered tree the browser may compute them ([W3C APG, Tree View](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/)). Katib declares them anyway because it renders rows flat, which is a stricter position than the pattern requires and is worth stating as a choice rather than a requirement.
- **Google's branding rule names the specific abbreviations it forbids** — "YT" and "You-Tube" as well as "YouTube" — in conjunction with an application's overall name ([Google, Branding Guidelines](https://developers.google.com/youtube/terms/branding-guidelines)). Relevant if the studio ever shortens a label.
- **Scrivener's template chooser is the SAME surface for "no project open" and for File ▸ New Project** — it appears at first launch and on the New Project command ([Literature & Latte, Project and Document Templates](https://scrivener.tenderapp.com/help/kb/features-and-usage/project-and-document-templates)). A front door and a create dialog do not have to be two screens.
- **Scrivener's shipped template names are Novel, Documentary Script, Poem, Recipe Collection** — the form of the work, not a destination or a platform ([Literature & Latte](https://scrivener.tenderapp.com/help/kb/features-and-usage/project-and-document-templates)). "Documentary Script" is the closest peer to this studio's own video-script type.
- **Literature & Latte state the PURPOSE of a template in one sentence** — templates "gently guide you through the process of organizing and writing for a particular form or medium", and are explicitly not meant to constrict ([Literature & Latte](https://scrivener.tenderapp.com/help/kb/features-and-usage/project-and-document-templates)). This is the same posture ADR 0023 already takes ("a type is a template, never a gate"), independently arrived at, and it is worth citing rather than re-deriving.
- **Final Cut Pro's default library is created in the Movies folder on first launch** — a named, real, on-disk container the user never asked for, which is the same shape as this studio's default "Writing" project ([Apple, What are libraries](https://support.apple.com/guide/final-cut-pro/what-are-libraries-verfdd5c590e/mac)).
- **An Obsidian vault is just a folder** — no proprietary container, no database — which is why "open an existing folder as a vault" is a first-class option alongside "create new" ([Obsidian help, Vault](https://obsidian.md/help/vault)).
- **Final Cut Pro libraries can be opened and closed at will, and more than one can be open at once** ([Apple, What are libraries](https://support.apple.com/guide/final-cut-pro/what-are-libraries-verfdd5c590e/mac)) — which is the reason its sidebar shows a library-name row at all, per the tree question above. The two facts are the same fact.
- **Safari's File System API support is Origin Private File System only, from 15.2** — an origin-private sandbox, not the user's disk, so it cannot back a "your projects folder" feature even where it exists ([MDN, Origin private file system](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system)).
- **Visual Studio's three startup states have exact, literal labels worth copying** — "Start window", "Most recent solution", "Empty environment" — under Tools ▸ Options ▸ Environment ▸ General, "On startup, open" ([Microsoft Learn, Change the startup experience](https://learn.microsoft.com/en-us/visualstudio/ide/customizing-the-start-page-for-visual-studio?view=vs-2022)). A ready-made vocabulary if this studio ever ships a startup preference.
- **VS Code names the cost of its empty shell instead of hiding it** — "some of VS Code's capabilities are reduced but you can still open text files and edit them" ([VS Code, Workspaces](https://code.visualstudio.com/docs/editor/workspaces)). The precedent for a shell that stays open but tells the truth about what it cannot do.
- **Premiere's Home screen is deliberately adaptive, and Adobe states the reason** — its mix shifts toward recent projects and away from tutorials as the user gains experience ([Adobe, workspaces and home screen overview](https://helpx.adobe.com/premiere/desktop/get-started/tour-the-workspace/what-are-workspaces.html) — wording via search index; helpx refused direct fetches). A stated rationale for a launch surface that ages with its user.
- **Adobe ships NO opt-out for Premiere's Home screen and treats one as a feature request** — an Adobe Community Strategist pointed the asker at the feature-request form; the workarounds are Esc or opening the project file from the OS ([Adobe Community forum (forum)](https://community.adobe.com/t5/premiere-pro/no-way-to-stop-home-or-recent-project-on-launch/td-p/11391958)). Contradicts the assumption that a welcome screen always carries a "don't show this again" checkbox.
- **Xcode 15 ignores its own welcome-window preference** — the "Show this window when Xcode launches" checkbox was removed and the surviving `XCShowWelcomeWindow` default is no longer consulted ([Apple Developer Forums (forum)](https://developer.apple.com/forums/thread/738094)). Even first-party choosers drift toward mandatory.
- **Resolve's Project Manager always shows an "Untitled Project" tile, and opening the manager creates nothing** — a project exists only once you enter the tile or click New Project ([Blackmagic forum (forum)](https://forum.blackmagicdesign.com/viewtopic.php?f=21&t=222398); [CalArts 2 Pop](https://2pop.calarts.edu/technicalsupport/davinci-project-manager/)). A chooser can offer a zero-ceremony door without pre-creating anything.
- **Blender's splash doubles as first-run onboarding and carries non-task links** — on a fresh install or after an update the same interactive region hosts a Quick Set Up process, and the standing splash includes What's New and Donate to Blender beside New File and Recent Files ([Blender manual, Splash Screen (source file)](https://projects.blender.org/blender/blender-manual/raw/branch/main/manual/interface/window_system/splash.rst)). One surface serving launch, onboarding and announcements.
- **Final Cut Pro has undocumented launch modifiers** — Option-click the Dock icon for a locate/create/choose-library dialog, Shift-click to launch into "an untitled empty library containing a single event" ([Larry Jordan, The Secret Launch Options of Final Cut Pro X (trainer blog)](https://larryjordan.com/articles/the-secret-options-of-final-cut-pro-x/); commenters there report the shortcuts broke in later versions). The escape hatch for "make one for you" tools is hidden on the launcher, not in the app.
- **Sketch does not auto-create a document, despite AppKit's untitled-document default on its own platform** — "The Workspace window will pop up every time you open the Mac app", and creating a document is an explicit plus-click, File ▸ New, or Cmd-N ([Sketch docs, Creating, opening & viewing documents](https://www.sketch.com/docs/getting-started/creating-opening-and-viewing-documents/)). A first-party-platform counterexample to the untitled-document convention.
- **Figma's no-document state is a browsing surface, not a welcome panel** — the desktop app opens into "the file browser where you can explore and access drafts, teams, and resources" ([Figma Learn, Guide to the Figma desktop app](https://help.figma.com/hc/en-us/articles/5601429983767-Guide-to-the-Figma-desktop-app)). The home IS the file manager, the same posture as Katib's library view.

## Extended 2026-08-27 (G10) — cards vs. list on the launch surface, text-only cards, press-anywhere-to-open, and whether the app's menu bar belongs on it

Grounds `reference/build-wave-grounding-2026-08-27.md` §G10. The owner's ruling: the
Library's project rows should be CARDS, opened by pressing anywhere on the card (no
"Open" button), with per-project acts behind a standard ⋯ menu and Download as an icon
— and the app's own menu bar should not be on this screen at all, since nothing it
offers applies before a project is open. Four sub-questions, each checked against real
launch surfaces rather than composed.

### (a) Card-grid vs. list — CONFIRMED: card-grid-with-preview is the dominant form, but the studio's OWN cited precedent (Resolve) ships both, and the "preview" a text-only tool shows is drawn from the CONTENT, never invented

**DaVinci Resolve's Project Manager — this studio's own already-adopted structural
precedent (ADR 0049 §3) — ships BOTH a thumbnail grid and a list view, switchable from
a toolbar icon** (widely and consistently reported across current tutorials and forum
threads, checked 2026-08-27; no single Blackmagic manual page fetched directly states
the toggle in so many words, so treat as well-attested, not vendor-quoted). This matters
for the studio's own choice: even its own cited precedent does not commit to cards-only.

**Google Docs' start screen ships the same pair.** Google's Material-Design-era Docs/
Sheets/Slides home redesign presents documents "in a visual grid" by default, with a
one-click switch to a list layout (Google Docs Editors Community threads and TechCrunch
coverage of the redesign, checked 2026-08-27) — grid-with-thumbnail as the default,
list as the alternate, the same shape Resolve ships.

**Craft — the closest TEXT-ONLY peer checked — ships cards whose preview is drawn from
the document's own content, never a designed thumbnail.** Craft's folder view is
grid-based ("a symmetrical grid or... a dynamic layout where pages have different-sized
previews"), and a card's preview is generated FROM the page's own blocks — a content
snapshot, not an artwork placeholder (multiple current Craft reviews, checked
2026-08-27). This is the direct answer to "what does a text-only card carry when there
is no rendered image": either a genuine content-derived preview (a snippet of the
document's own text) or nothing in that slot at all — never an invented graphic. Given
this studio's own standing rule that a template FRAME is the only kind of picture the
product ever shows (never an invented or finished visual), and a project card is not a
template frame, **the evidenced, safe form for THIS studio's cards is text-only: title,
type label, count, last-worked time — the same facts `ProjectRow.tsx` already carries —
with no image slot at all**, rather than inventing a content-snippet preview Craft's own
tool has no equivalent for in a script (a script is prose, not blocks with natural
thumbnail candidates the way a Craft page's cover block is).

**Video/design tools with real rendered output ship thumbnail cards, as expected and
not in tension with the above.** Descript's Drive gained a grid view with real
first-frame thumbnails; CapCut's home shows a grid of project cards with preview images
— both confirmed current (2026-08-27) and both unsurprising, since both tools' projects
ARE video. Not a precedent this studio's own script-only projects can borrow the IMAGE
half from — only the CARD SHAPE (bounded rectangle, title + metadata inside it).

**Figma's file browser and Notion's home both confirm cards (not rows) as the norm even
without heavy visual content.** Figma's desktop app opens into a file browser with a
grid/list toggle and a thumbnail per file (help.figma.com, checked 2026-08-27 —
consistent with the existing corpus finding above, "the home IS the file manager").
Notion Home's "Recently visited" section is described as "a carousel of pages" —
card-shaped, not a plain list — though the exact per-card content (icon vs. thumbnail)
was not pinned down by any page fetched this pass; recorded as a lower-confidence
corroboration, not a primary finding.

**Verdict for the studio: cards, TEXT-ONLY (no image slot), matching Craft's own
solution to "a writing tool with no rendered visual" more closely than the video/design
tools' thumbnail grids — and offering a list-view toggle is a legitimate LATER
extension with real precedent (Resolve, Docs) if the project count ever makes cards
unwieldy, not a requirement of this pass.**

### (b) Press-anywhere-to-open, and its accessible/keyboard shape — CONFIRMED, with the exact citable pattern

**Heydon Pickering's "Inclusive Components — Cards" is the named, citable source the
brief asked for** (inclusive-components.design/cards/, fetched 2026-08-27; also
mirrored/cited by Brad Frost and multiple government/enterprise design-system
accessibility pages, corroborating its status as a real, widely-adopted reference, not
a one-off blog post). Its core recommendation, quoted directly: put the real `<a>`
(or here, a real interactive element) on the card's HEADING/title text as the primary,
uniquely-named target — never wrap the WHOLE card's content in one link, because
"all card contents form the link label" and a screen reader then reads the entire card
as one run-on link name. To make the whole card visually/pointer-clickable while
keeping that one accessible name, the pattern stretches the link's hit area across the
card with `position: absolute` pseudo-content (`::after`) covering the full card box —
Tab focus and the accessible name stay on the title alone; only the CLICKABLE AREA
expands.

**The nested-control half — exactly the ⋯ menu button's problem — has a named
solution.** For a second interactive element inside a card whose body is already
"clickable" via the stretched pseudo-link, the pattern is `position: relative` on the
nested control (no `z-index` needed) so it physically sits above the stretched overlay
and receives its own clicks first — "just the positioning is needed." This is the
precedent for the studio's own card shape: title (the real "open" target, stretched
across the card), with the ⋯ button positioned above the stretch so it keeps working as
its own, separate, keyboard-reachable control.

**Keyboard equivalent:** the heading link/button is a normal Tab stop; the stretched
click area adds no new tab stops and needs none — "click anywhere" is a pointer/touch
convenience layered on a keyboard model that was already correct (Tab to the card's
title, Enter/Space activates it; Tab again reaches the ⋯ button next).

### (c) The ⋯ menu — content, order, and the mechanism the studio ALREADY ships

**Material Design 3's own card guidance gives the citable rule for WHEN and WHERE an
overflow menu belongs on a card:** "For more than two supplemental actions, use an
overflow menu instead," typically "placed in the upper-right or lower-right corner of a
card," each row "a single word or short phrase," with the explicit caution "take care
not to overload an overflow menu with too many actions" (m3.material.io/components/
cards/guidelines, fetched 2026-08-27). Combined with this corpus's own
`menu-ordering-and-command-names.md` (already-confirmed Apple/Microsoft rule: group
destructive rows, fence them with a separator, put them last) the evidenced ⋯ content
for a project card is: **Rename, Download a copy (.ktb)…, ⎯ separator ⎯, Delete** —
mapped one-to-one onto `ProjectRow.tsx`'s own real, already-shipped per-project acts
(rename via `useInlineRename`, export via `onExport`, delete via `useInlineConfirm` —
no Duplicate exists at the project level; ADR 0135 cut the DOCUMENT-level Duplicate,
a different act, not this one).

**The mechanism does not need new research — the studio shipped it THIS SAME PASS, one
section over.** `FormattingToolbar.tsx` (built for §G2/ADR 0136, read directly this
pass, 2026-08-27) already has the exact shape needed: a `MoreIcon`-bearing button
(`aria-label="More actions"`, line 237-262) opening `ContextMenu` — the studio's one
shared popover-menu component (`../ContextMenu`, imported line 73) — as a
pointer-anchored popup under the button (lines 266-275). `MoreIcon` itself
(`apps/studio/src/shared/icons.tsx:425-433`) is ALREADY the studio's own kebab glyph — a
vertical three-dot column, transcribed from PatternFly's Toolbar/Overflow guidance and
Docs' own toolbar overflow (per that file's own comment, ADR 0136) — used today in
exactly one place. **Reusing `MoreIcon` + `ContextMenu` for the card's own ⋯ trigger is
the direct, low-invention extension of a pattern the studio adopted in this identical
grounding pass, not a new pattern needing its own precedent citation** — it keeps ADR
0046's "one pattern, one implementation" rule intact rather than growing a second kebab
glyph or a second popover mechanism.

**The delete-confirmation shape, once Delete moves off a persistent visible button and
behind a menu:** `useInlineConfirm` (`@/shared/useInlineConfirm`) is already the
studio's ONE shared "swap in a confirm step before a destructive act" hook, reused
across four files (`ProjectRow.tsx`, `TrashCard.tsx`, `InspectorTab.tsx`,
`VersionsTab.tsx` — grepped directly, 2026-08-27) — so extending it to swap the OPEN
`ContextMenu`'s own content (rather than a row's action buttons, which this card no
longer shows by default) is the same hook doing the same job in a new host, not a new
confirmation pattern. Worth stating why this project's delete needs any beat at all
when Notion's and Figma's own kebab "Delete" rows do not: **their delete is reversible
(Trash, with a retention window) and this studio's project delete is NOT** —
`ProjectRow.tsx`'s own comment says so plainly ("the project itself still goes away with
no undo") — so the confirm step is not cosmetic caution copied from nowhere, it is
covering a real, irreversible act neither cited precedent has to guard against the same
way.

### (d) The download icon's canonical glyph — CONFIRMED, transcribed from source

**Lucide's `download` icon — tagged "import · export · save," fetched directly from the
library's own raw source** (raw.githubusercontent.com/lucide-icons/lucide/main/icons/
download.svg, fetched 2026-08-27): a vertical line dropping from the top
(`M12 15V3`), a downward chevron/arrowhead partway down (`m7 10 5 5 5-5`), and a
rounded-corner tray/base beneath it (`M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4`) — the
"arrow down into a tray" form the brief named, confirmed rather than assumed. **The
studio's OWN icon file already has the house pattern to add it to**:
`apps/studio/src/shared/icons.tsx` is the studio's one icon set, guarded by
`app/patterns.test.ts`'s `elements: ['svg']` row (no `<svg` may be written outside this
file), every icon `aria-hidden="true"` with the accessible name living on the WRAPPING
CONTROL's `aria-label` — exactly the convention `ProjectRow.tsx`'s existing
`PencilIcon`/`TrashIcon` buttons already use (`aria-label={\`Rename ${project.title}\`}`,
etc.). A new `DownloadIcon` transcribing the path data above, in the same file, with the
card's download row wearing `aria-label={\`Download a copy of ${project.title}\`}` (the
exact label `ProjectRow.tsx` already prints on today's text button — the label survives
the move from a labelled button to an icon-only ⋯ row), is the whole change; no new icon
mechanism.

### (e) The menu bar on the launch surface — REVISES the reading of ADR 0049 §3, names its own precedent limits

**What the studio actually offers from the library today, read directly from
`commands.ts` (2026-08-27):** of every command in the registry, the ones that remain
truly USABLE (not merely visible-and-greyed) with no project open are: `file.preferences`
(explicitly "Enabled everywhere, including the library," line 870-871),
`file.importProject` ("Add a Project Copy (.ktb)…," no gate at all, lines 746-756),
`file.importWriting` ("Import older writing…," gated the OPPOSITE way —
`...NEEDS_LIBRARY_VIEW`, only usable HERE, line 778), `help.home`, `help.tutorial`, and
the Command palette itself (`Mod+K`, no gate, lines 1855-1857) — six rows, out of the
whole registry. Every other row (Save, Rename, Duplicate, Export, Publish, Version
history, all Edit/Insert/View rows, etc.) is greyed with "Open a project first." This is
a short, coherent list, not "most of the menu bar" — which matters for what actually has
to be re-homed if the bar comes off this screen.

**Two of the six already have a real on-page control, so hiding the bar loses them
nothing.** Read directly in `LibraryPage.tsx` (2026-08-27): "Add a Project Copy (.ktb)…"
is already a labelled on-page button (line 343-345) calling the SAME `importProject`
action the menu row calls — confirmed redundant with the menu row today, not merely
similar. **One of the six has NO on-page control today and would go dark if the bar
hides with nothing built to replace it:** `openBackCatalogueImport` (behind
`file.importWriting`) is never called anywhere in `LibraryPage.tsx` — grepped directly,
zero hits outside the command definition — so "Import older writing" is reachable ONLY
through the menu bar (or the palette) today. Preferences/Help/Tutorial have no on-page
control either, but all three ALSO resolve into the Command palette (`Mod+K`, already
usable from the library, see above) — so they are one keystroke away even with the bar
hidden; "Import older writing" is the one row that would need a genuine new home (a
button, or folded into an existing action) rather than relying on the palette alone,
consistent with this corpus's own standing "a pointer must be actionable, not just
findable" rule (`pointing-at-a-fact-that-lives-elsewhere.md`).

**Real launch surfaces do NOT carry their editor's menu bar — CONFIRMED, with the
platform split the brief asked about kept honest.** Scrivener's own chooser (cited
above, this same corpus entry) is a DESKTOP-app modal window with Scrivener's
system-level app menu bar still above it, because on macOS/Windows the app menu is a
platform-level fixture outside any one window — that fact does NOT transplant to a web
app with no OS-level menu bar of its own (this studio's own `MenuBar.tsx` IS the whole
menu, not a supplement to one macOS already provides), so Scrivener is not
counter-evidence here, it is evidence for a DIFFERENT platform. The web/SaaS launch
surfaces are the honest comparison: Figma's file browser carries no editor menu bar at
all — instead an avatar/account-settings control in the top-LEFT corner and a separate
Help ("?") control in the bottom-right corner, each opening its own small menu
(help.figma.com account-settings and support pages, fetched 2026-08-27, both
first-party) — CONFIRMED, a real, documented "corner control replaces the menu bar"
precedent, answering the brief's own "a corner control?" question directly rather than
leaving it open. Notion and Canva's own home surfaces are consistently reported to
carry their OWN chrome (a workspace switcher, a search bar, a create button) rather than
the editor's command surface, corroborating the same shape at lower confidence (no
single first-party page fetched this pass pins Notion/Canva's exact corner layout the
way Figma's own help pages do).

**This REVISES how ADR 0049 §3 should be read, not what it built.** ADR 0049 §3's own
text ("The menu bar stays and greys itself through the standing preconditions...") was
correct against the evidence available at the time (Apple's dim-don't-remove rule, cited
correctly) — but Apple's rule is about MENU ROWS staying browsable inside an app that
already has a workspace open, not about whether a pre-workspace CHOOSER screen should
carry the app's editing menu bar at all; none of the nine launch surfaces surveyed for
THIS corpus entry's own root question ("what does a project-first app show at launch")
were checked at the time for their MENU BAR specifically, only their overall chooser
shape. Read against Figma's own file-browser precedent (no editor menu bar; two corner
controls) and against the six-row reality above (a small, mostly-palette-reachable set,
not "most of the app"), the evidenced direction is: **hide the full menu bar on the
Library screen, keep the Command palette (already reachable, already covers five of the
six rows), give "Import older writing" a real on-page button (beside the existing "Add a
Project Copy" button, the same row it already keeps company with in
`commands.ts`'s own `import` group), and put Preferences/Help in a small corner control
— Figma's own named precedent — rather than a full bar dimmed down to two live rows.**
The ADR that owns the current behaviour is ADR 0049 §3 (confirmed by direct citation in
`LibraryPage.tsx`'s own head comment); this is the record that would need a dated
owner-decision addendum if the bar is hidden, per the standing "owner decisions outrank
records" rule — this entry supplies the evidence, the decision itself is the build
ADR's to record.

### (f) The root-cause note — a precedent is valid only for the SAME surface type it was checked on

**Restated plainly because it is the mistake that produced "Download a copy" as a text
button in the first place.** `commands.ts`'s own comment on `file.exportProject`
(re-read this pass) cites Excalidraw's menu row "Download as .excalidraw file" as the
precedent for the Download WORD — correctly, for a MENU ROW, where a text label is the
only form a row can take. `ProjectRow.tsx`'s labelled "Download a copy" button then
carried the SAME transplanted precedent onto a different surface type — a ROW BUTTON,
where icon-plus-tooltip is the real convention (every card/row action button surveyed
this pass — Canva's "more icon," Figma's per-file actions, this studio's OWN
`PencilIcon`/`TrashIcon` two buttons over on the same row — uses an icon, never a
labelled text button, for a per-item action). **The word transferred correctly; the
FORM did not, because a menu-row precedent was asked to justify a button-row surface it
was never checked against.** The rule this teaches, stated for the precedents guard's
own practice going forward: a `Precedent:` citation is valid for the WORD/CONTENT
question and the SURFACE-TYPE question independently — citing a source that settles one
does not settle the other, and a build brief citing a menu precedent for a button (or a
button precedent for a menu) must say so and check the surface-type question
separately, the way this section just did for Download's icon-vs-label form.

Checked 2026-08-27.

**Extended 2026-08-27 (G14, build-wave grounding): naming a singleton typed document in
a project tree.** The owner: a unique document's tree row should read its TYPE
("Script", "Newsletter"), never the first section's words. Checked against four tools
that hold several typed/kinds of document inside one project-like container.

- **Scrivener's Binder**: every document title is a SEPARATE, writer-typed field, never
  auto-derived from the document's body text (re-confirmed this pass — Literature &
  Latte's own help pages describe title and text as two independent things, and the
  Binder can even be set to show ONLY folder titles, proving the title is not read off
  content). Scrivener does not have "typed Formats" the way Katib does, so there is no
  direct "type as default title" case to point to — but it is strong CORROBORATING
  evidence for the owner's underlying principle: a tree label is its OWN fact, not a
  window onto body content.
- **Ulysses' Library**: the DIRECT counter-example, found by this pass and worth stating
  plainly rather than filing away — Ulysses sheets have no title FIELD at all; the
  Library list shows the sheet's own first Markdown-heading line, i.e., exactly the
  "first section's words" pattern the owner rejects. This is real, first-party,
  documented behaviour in this studio's own closest-genre neighbour's own sibling app —
  the evidence does not universally support "never derive from content." **The
  distinction that resolves the tension**: Ulysses sheets are ALL THE SAME KIND (plain
  prose, no type system) — content-derived titling costs nothing there because there is
  no type to lose sight of. Katib's tree holds several DIFFERENT kinds side by side in
  one project (the one Script, the one Newsletter, the one Short); the type is the fact
  that DISTINGUISHES the rows from each other, so overwriting it with content-derived
  text destroys the one thing the label was doing. The two cases are not the same
  question — "should a title echo content" (Ulysses: yes, cheaply, because nothing is
  lost) is different from "should a TYPE label be overwritten by content" (no surveyed
  tool with an actual type system does this).
- **Notion's page title**: a real, separate "Title" property — the one property every
  page has, distinct from its body blocks (Notion's own developer docs, `page-property-
  values`, fetched 2026-08-27: "If a page is not part of a database, then its only
  available property is its title"). A NEW blank page shows "Untitled" until the writer
  types a title; it is not scraped from the first block typed later. Directly supports
  the owner's principle for a TYPED-property object.
- **Craft's document title**: the document's own big heading field the writer types
  into directly, functioning as the title everywhere the document is referenced (Craft's
  own navigation docs, fetched 2026-08-27) — same shape as Notion's, a real dedicated
  field, not a scrape of arbitrary later content.

**Verdict: three of four real precedents (Scrivener, Notion, Craft) support a title as
its OWN fact, independent of body content; Ulysses is a genuine, named counter-example
that does not transfer because it has no type system to protect.** For Katib
specifically — several DIFFERENT kinds coexisting as tree siblings — the type is the
right default, and the Ulysses case is evidence for keeping content-derived titles OFF
the default path, not for putting them on it.

**Studio-side, confirmed by direct read (2026-08-27):** `createDocument`
(`packages/core/src/document.ts:570-603`) already defaults correctly —
`title: opts.title ?? \`Untitled ${format.label}\`` — a document created from the generic
route never gets a content-derived title. **The two real leaks, both confirmed in code:**

1. `promoteShortToDocument` (`packages/core/src/shortDocument.ts:131`):
   `const title = plan.title.trim() || section.title.trim() || \`Untitled ${format.label}\``
   — when the writer has not yet typed a Packaging title for the promoted Short (the
   common case at the MOMENT of promotion), the tree row falls back to the marked
   section's own title — literally "the first section's words," the exact pattern named
   as a defect.
2. `derivedTitle` (`packages/core/src/derivedDocument.ts:118-119`):
   `const base = source.title.trim(); return base ? \`${base} — ${target.label}\` :
   \`Untitled ${target.label}\`` — a document derived via "Add document from Script"
   DOES carry its type (the `— {target.label}` suffix), but LEADS with the source
   Script's own title, not the type — a softer version of the same pattern: the row
   reads primarily as the source's words, with the type demoted to a suffix.

**The fix these precedents point to**: default BOTH paths to the plain type label —
`format.label` alone (matching `createDocument`'s own existing, correct default) — and
let the writer's own explicit rename (Rename…, already shipped, ADR 0039-policed) be the
only way a Katib document tree row ever carries content-derived words, exactly the
Notion/Craft/Scrivener shape. `promoteShortToDocument`'s fallback chain drops its
`section.title.trim()` rung; `derivedTitle`'s base case drops the `${base} — ` prefix and
reads `target.label` alone (a plain "Newsletter", not "{Script title} — Newsletter").

**Sibling vs. nested — the second half of the owner's ask.** Already answered by this
entry's own root-level Docs-group finding and by ADR 0063 (cited earlier in this file):
`projectTreeModel.ts`'s `Documents` group already renders every document as a SIBLING
row under one flat group (`apps/studio/src/pages/editor/projectTreeModel.ts:520-546`,
re-read this pass) — there is no per-document nesting today, and nothing in this pass's
four-tool survey argues for adding any (Scrivener's Binder nests by the WRITER'S OWN
choice of hierarchy, not by document kind; Notion nests by the writer's own page tree;
neither auto-nests same-project documents by type). The sibling structure is already
correct — only the LABEL default needs the fix above.

**Two documents of the same type — the survey's answer.** No tool surveyed silently
allows two identically-labelled sibling items with no disambiguator. Scrivener numbers
duplicate document titles only if the writer creates them via Duplicate (appending
"copy"); Notion allows two pages named identically but disambiguates in its own search/
breadcrumb by PARENT path, not by an auto-suffix. For Katib: **today only Short is
`standaloneCreation`-able from scratch (ADR 0135/G5), and nothing stops the writer from
creating two** — the same "Untitled Short" collision is already possible pre-rename.
The evidenced, minimal fix is Scrivener's own convention: a second document of the same
type created before either is renamed gets a numeral suffix ("Short 2"), matching the
already-established "Untitled draft"/"Untitled ..." family default-naming convention
this corpus's other passes already confirmed (`toolbars-and-formatting-controls.md`'s
own "Untitled" finding) — not a new naming scheme.

Checked 2026-08-27.

**Extended 2026-08-27 (G16, build-wave grounding): the launcher's own "new" control,
against the owner's "nothing looks like this" verdict on the long labelled "New video"
row button.** Four card-grid launch surfaces checked directly for where and how a NEW
item is offered, extending this entry's own already-confirmed G10 finding that Craft is
the closest text-only card peer and that Resolve/Docs ship a switchable grid.

- **Figma's project page**: search evidence this pass could not pin the exact ON-GRID
  placement with full confidence (official help pages describe the control functionally
  — "click New design file" — without a screenshot-level placement citation this pass
  could fetch first-party); reasoned from the corpus's own already-confirmed G10 Figma
  citation (`help.figma.com`, corner controls on the file browser) that Figma's own
  pattern is a CORNER button ("+ New design file"/"New design file", top area of the
  page), not a tile inside the grid of existing files — consistent with Figma's own
  file-browser precedent already used for G10's "no menu bar" finding.
- **Canva's home dashboard**: a prominent "Create a design" control in the page's own
  top area (Canva's own design-school help pages, fetched 2026-08-27), opening a picker
  of design types/sizes — a CORNER/header control, not a grid tile, and the type choice
  happens in a SEPARATE step after pressing it (a picker sheet), not encoded in multiple
  differently-labelled buttons.
- **Notion's "+"**: a corner/sidebar control (the sidebar's own "+ New page"), pressed
  once, offering blank-vs-template as the very next choice — same shape, corner control
  first, type/template choice second.
- **Craft**: a "+" in the sidebar (Craft's own help site, `Managing Documents`, fetched
  2026-08-27) or ⌘N, opening directly to a blank document with a title field — no visible
  type choice at all, because Craft has one document kind.

**Verdict: every tool checked puts the new-item control in a fixed CORNER/header
position, never as a tile inside the item grid, and every one that has more than one
creatable kind defers the kind choice to a SECOND step (a picker/sheet) rather than
encoding it in the button's own label.** This directly confirms the owner's "nothing
looks like this" — the shipped long labelled "New video" row (a full-width row inside
the list, its label naming the one project type outright) matches NEITHER half of the
pattern: wrong position (in-list rather than corner) and wrong content (the type baked
into the label rather than deferred to a next step). **The evidenced fix**: a corner
primary control (paired naturally with G10's own already-adopted card-grid launcher,
`LibraryPage.tsx`), labelled generically ("New project" or an unlabelled icon-button
matching this file's own G10 §(d) icon-vs-label finding for a CORNER control
specifically — a bare button, not a menu row, takes an icon by that section's own
established rule), opening a type-choice step ONLY IF the studio ever ships a second
project type — today, with exactly one (`packages/packs/src/projectTypes.ts`, YouTube
video), the evidenced form is a single corner button that creates that one type
directly, the same "collapse to a direct action until there is something to choose
between" shape this corpus's `menu-ordering-and-command-names.md` already established
for `Add document ▸`'s own single-Format case (G5) — the SAME principle recurring at a
different surface, not a new one.

Checked 2026-08-27.
