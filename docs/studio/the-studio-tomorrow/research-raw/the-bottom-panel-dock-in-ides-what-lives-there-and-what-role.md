I have authoritative coverage across all five tools. Here is the structured research deliverable.

---

# The bottom panel/dock in IDEs — what lives there and what role it plays

**Date checked for all sources: 2026-08-21.** Web research was authorized (topic absent from the corpus). Where an official page did not confirm a detail, I say so rather than assert it.

## Role legend
PROBLEMS/DIAGNOSTICS (jumpable issue list) · SEARCH/FIND RESULTS (jumpable matches) · OUTPUT/BUILD/LOG · TERMINAL/CONSOLE · VERSION-CONTROL/CHANGES · TASKS/TODO · TEST RESULTS · OTHER

---

## 1. Visual Studio Code — "the Panel"

VS Code has a formally named **Panel** below the editor. Official definition: *"An additional space for views below the editor region. By default, it contains output, debug information, errors and warnings, and an integrated terminal."* It is repositionable: *"The Panel can also be moved to the left or right for more vertical space"* (and is resizable / can be minimized).

| Bottom-Panel view | Role | Notes |
|---|---|---|
| **Problems** | PROBLEMS/DIAGNOSTICS | Opens with ⇧⌘M / Ctrl+Shift+M. Click a line number to **jump to the code**; **filter by type** (info/errors/warnings) via filter buttons top-right, and **by matching text**. Errors also surface inline, in the ruler, and in the Status Bar. |
| **Output** | OUTPUT/BUILD/LOG | Read-only logs from tasks, language servers, extensions (channel dropdown). |
| **Debug Console** | TERMINAL/CONSOLE (eval) | REPL / debug expression evaluation during a debug session. |
| **Terminal** | TERMINAL/CONSOLE | Integrated shell. |
| **Ports** | OTHER (port forwarding) | Panel view for forwarded ports. *Not confirmed on the two pages I fetched this pass; stated from general VS Code knowledge.* |

**Extension-contributed panel views:** Test Results, Comments, and third-party views (SQL/DB result grids, GitLens, etc.) attach to the Panel via **View Container / View contribution points** — the UX guidelines page links these as the mechanism, though it does not enumerate the built-ins.

**Design guidance (VS Code UX Guidelines — "Panel"):** Do *"Render Views in the Panel that benefit from more horizontal space"* and *"Use for Views that provide supporting functionality."* Don't *"Use for Views that are meant to be always visible since users often minimize the Panel."* This is the load-bearing statement: **the Panel is for wide, supporting, frequently-minimized, transient views** — not for always-on primary navigation (that's the Side Bar).

Note the boundary: VS Code puts **Search** and **Source Control** in the **left Side Bar**, *not* the bottom Panel.

Sources: [User Interface](https://code.visualstudio.com/docs/getstarted/userinterface), [UX Guidelines — Panel](https://code.visualstudio.com/api/ux-guidelines/panel), [Code Navigation / editingevolved](https://code.visualstudio.com/docs/editing/editingevolved), [Tips and Tricks](https://code.visualstudio.com/docs/getstarted/tips-and-tricks).

---

## 2. JetBrains IntelliJ IDEA / WebStorm — bottom "tool windows"

Official: *"By default, tool windows are attached to the bottom and sides of the main window."* A tool window can hold several tabbed views; tabs can be grouped or shown as a dropdown; windows are resizable (incl. Ctrl+Alt+Shift+arrows). Position is per-window and user-movable.

Tool windows that occupy the **bottom** in the default layout:

| Bottom tool window | Role | Notes |
|---|---|---|
| **Problems** | PROBLEMS/DIAGNOSTICS | Tabs: Current File, Project Errors, Qodana, Vulnerable Dependencies, Inspection Results. **Double-click or F4 to jump** to the line; **filter by severity** and sort via View Options; Alt+Enter shows quick-fixes. |
| **Version Control / Git** | VERSION-CONTROL/CHANGES | Tabs: Local Changes, Log, Console, History, Repository. (Standard shortcut Alt+9; the VC page I fetched did not restate the default position, but the general rule places it at the bottom.) |
| **Terminal** | TERMINAL/CONSOLE | **Confirmed bottom by default**, Alt+F12; opens at the project root. |
| **Run** / **Debug** | OUTPUT/BUILD/LOG + TEST RESULTS | Program output; Run also hosts the **test runner tree** (jumpable failures). |
| **Build** / **Messages** | OUTPUT/BUILD/LOG | Build output and grouped messages. |
| **Find / Usages** | SEARCH/FIND RESULTS | Jumpable match tree from Find in Files / Find Usages. |
| **TODO** | TASKS/TODO | Aggregated TODO/FIXME comments, click-to-jump. |
| **Services** | OTHER | Run configs, Docker, **Database consoles/query results**, etc. |
| **Profiler** | OTHER | Profiling results. |

I directly verified: the general "attached to the bottom and sides" statement, Terminal (bottom, Alt+F12), and the Problems window's behavior. The **specific default position of each remaining window** was not enumerated on a single official page in this pass; the bottom grouping above reflects IntelliJ's standard default layout. (Structure, Project, Bookmarks default to the **left/side**, not the bottom.)

Sources: [Tool windows](https://www.jetbrains.com/help/idea/tool-windows.html), [Problems tool window](https://www.jetbrains.com/help/idea/problems-tool-window.html), [Terminal](https://www.jetbrains.com/help/idea/terminal-emulator.html), [Version Control tool window](https://www.jetbrains.com/help/idea/version-control-tool-window.html).

---

## 3. Microsoft Visual Studio — bottom tool windows

| Tool window | Role | Notes |
|---|---|---|
| **Error List** | PROBLEMS/DIAGNOSTICS | Bottom-docked tool window (View ▸ Error List, Ctrl+\,E). **Double-click an entry to open the file at the error location.** Tabs **Errors / Warnings / Messages**; **filter by scope** (Entire Solution / Open Documents / Current Project / Current Document) and **by source** (Build / IntelliSense); has a **Search Error List** box; sortable columns (Severity, Code, Description, Project, File, Line…). |
| **Output** | OUTPUT/BUILD/LOG | Build and tool output (Ctrl+Alt+O). |
| **Find Results** (1 & 2) | SEARCH/FIND RESULTS | Jumpable Find-in-Files matches. |
| **Task List** | TASKS/TODO | TODO/HACK tokens and user tasks, click-to-jump. |
| **Immediate / Watch / Locals / Autos / Call Stack** | TERMINAL/CONSOLE (eval) + debug data | Debug-session evaluation and state. |
| **Test Explorer** | TEST RESULTS | Run/inspect tests, jump to failures (a movable tool window, commonly docked bottom or side). |

Verified in depth: **Error List** and **Output** (official Microsoft Learn page, doc dated 2025-08-27, page updated 2026-08-13). Find Results / Task List / Immediate / Test Explorer are standard VS tool windows that are commonly bottom-docked but were not each re-verified for default placement this pass — placement is user-configurable in VS.

Source: [How to view errors and warnings — Error List window](https://learn.microsoft.com/en-us/visualstudio/ide/reference/error-list-window) (references the Output window, Ctrl+Alt+O).

---

## 4. Xcode — the bottom "Debug area"

Official ("About the debug area"): the **debug area is at the bottom of the window** and appears when you build and run. It contains three parts:

| Component | Role |
|---|---|
| **Debug bar** | OTHER (execution controls: breakpoints, step, view/memory debugging, stack-frame jump) |
| **Variables view** | OTHER (inspect in-scope variables as a disclosable hierarchy) |
| **Console** | TERMINAL/CONSOLE — *"an interactive Terminal-like text area"* for LLDB and program stdout/stdin |

**Important boundary — diagnostics and tests are NOT in the bottom in Xcode.** The **Issue navigator** (errors/warnings) and the **Test navigator** live in the **left Navigator area** (the navigator selector bar), and test results appear in the **Report navigator**, also on the left. So Xcode places its jumpable-diagnostics list on the *left*, and reserves the *bottom* for console + variable inspection. Confirmed via Apple's testing docs and the navigator-area description.

Sources: [About the debug area](https://help.apple.com/xcode/mac/current/en.lproj/devda5478599.html), [Testing with Xcode — Quick Start](https://developer.apple.com/library/archive/documentation/DeveloperTools/Conceptual/testing_with_xcode/chapters/02-quick_start.html).

---

## 5. Zed — dock model

Since **v0.88.0**, Zed has **three docks: left, right, and bottom.** Panels are movable between docks (right-click / `settings.json`, e.g. `"terminal": { "dock": "bottom" }`, `"agent": { "dock": "right" }`).

| Panel | Typical dock | Role |
|---|---|---|
| **Terminal panel** | **Bottom (default)**, can move to any dock | TERMINAL/CONSOLE — the canonical bottom-dock occupant |
| **Project panel** | Left/right | OTHER (file tree) |
| **Agent / Assistant panel** | Right (configurable) | OTHER (AI) |

**Diagnostics** in Zed is reachable via a keybinding (cmd-shift-m) that *"reveals and focuses"* its dock, but Zed's **Project Diagnostics** conventionally opens as a **center multibuffer tab**, not a fixed bottom panel. So the bottom dock's clear, documented occupant is the **Terminal panel**. The panel-system blog explicitly names only Project panel and Terminal panel; other named panels come from settings references.

Sources: [Zed blog — Introducing Zed's new panel system](https://zed.dev/blog/new-panel-system), [Zed docs — Terminal](https://zed.dev/docs/terminal), [Zed docs — All Settings](https://zed.dev/docs/reference/all-settings).

---

# Synthesis — the standard occupant-set of the bottom panel

**Your hypothesis is largely CONFIRMED, with two precise refinements.** Everything that lives in the bottom region across these tools is **transient / results / process output** — output you generate, watch, act on, then dismiss — as opposed to persistent navigation (file tree, structure, outline), which lives on the **left/side**. VS Code states this design rule explicitly: the Panel is for *supporting* views that *"users often minimize,"* never for *"Views that are meant to be always visible."* That is the strongest single citation for the whole thesis.

**Ranked by how universal each occupant is:**

- **TERMINAL / CONSOLE — near-universal (5/5).** Bottom in VS Code, JetBrains, Visual Studio (integrated terminal + Immediate), Zed; and Xcode's debug console is the bottom's core. This is the strongest anchor — stronger than Problems.
- **OUTPUT / BUILD / LOG — near-universal (4/5).** VS Code Output, JetBrains Build/Run/Messages, VS Output. (Xcode folds program stdout into the console.)
- **PROBLEMS / DIAGNOSTICS (jumpable, click-to-jump + filter) — strong but NOT universal (3/5).** Bottom in **VS Code (Problems), JetBrains (Problems), Visual Studio (Error List)** — all three support click-to-jump *and* filtering. **Refinement 1:** **Xcode puts diagnostics on the LEFT** (Issue navigator), and **Zed** opens diagnostics as a center tab. So "Problems is a bottom-panel anchor" is true for the VS-Code-family and JetBrains/VS, but is *not* a cross-IDE law.
- **TEST RESULTS — common (~3/5).** JetBrains Run window, VS Test Explorer, VS Code (extension). Xcode puts them on the left (Report navigator).
- **SEARCH / FIND RESULTS — split.** Bottom in **JetBrains (Find/Usages)** and **Visual Studio (Find Results)**; but **VS Code puts Search in the left Side Bar**, not the bottom. **Refinement 2:** find-results-in-the-bottom is a JetBrains/Visual-Studio convention, not a VS Code one.
- **VERSION-CONTROL / CHANGES — mostly one family.** Bottom in **JetBrains** (VC tool window). **VS Code's Source Control is in the left Side Bar**; VS's Git Changes is a movable tool window. So VCS-in-the-bottom is largely a JetBrains trait.
- **TASKS / TODO — JetBrains + VS.** Bottom in JetBrains (TODO) and VS (Task List); VS Code only via extensions.

**The defensible "standard bottom-panel set":** the two universal anchors are **Terminal/Console** and **Output/Build/Log**; the strong third is **Problems/diagnostics as a jumpable, filterable list** (universal within the VS Code / JetBrains / Visual Studio world, the products most like a writing-studio's "results dock"). Beyond that core, Find-results, VCS, TODO and Test-results are **common-but-tool-specific** — they cluster in JetBrains and Visual Studio, which run the "everything docks at the bottom" model, whereas VS Code deliberately routes Search and Source Control to the left instead.

**Confidence:** High on the overarching characterization (bottom = transient / results / process output; left/side = persistent navigation), which VS Code's own UX guideline states outright. High on Terminal + Output/Build as the universal anchors. High on Problems being bottom in VS Code / JetBrains / VS with click-to-jump + filtering (directly cited for each). The one caveat to carry forward: **Xcode is the outlier** — it reserves the bottom strictly for console + variable inspection and places its jumpable diagnostics and test results on the left, so "diagnostics always live in the bottom" is a VS-Code/JetBrains/VS convention, not an absolute law.

*Not verified this pass (flagged honestly): VS Code's Ports view placement on an official page; per-window default positions for JetBrains beyond Terminal/Problems; default-dock placement of VS's Find Results / Task List / Test Explorer (all user-movable); and whether Zed's diagnostics is ever a true bottom-dock panel rather than a center tab.*
