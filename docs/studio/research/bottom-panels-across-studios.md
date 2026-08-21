# What lives in the bottom panel, across studios, IDEs, and writing tools

_Checked 2026-08-21. Web research authorized: this topic was absent from the corpus (the
adjacent entries cover panel **depth** — ADR 0045 — and where panel **toggles** live —
`view-switchers-and-window-chrome.md` — but not what a bottom region **contains**)._

**Why this was bought.** ADR 0013 asserts the studio's "bottom shelf" convention by naming
three precedents — "Premiere's timeline, Logic's editors, VS Code's panel." The owner questioned
what the shelf holds and whether it should hold it at all. So the assertion needed checking against
the three families it named: professional video/audio editors, IDEs, and writing tools. Three
parallel surveys, ~5 tools each, official docs where reachable.

---

## Family 1 — Professional video / audio editors

**The bottom region is the TIMELINE — near-universal in video NLEs (4/4).** Premiere Pro (Timeline
under the Program Monitor), Final Cut Pro (the magnetic timeline), DaVinci Resolve (Edit/Cut pages),
and Avid Media Composer (the Timeline window, lower of the two edit windows) all put a positional,
multi-track, horizontally-scrolling timeline across the bottom of the **default** workspace (all
panels are dockable/resizable; "bottom" = the shipped default the convention rests on).

**DAWs put a detail EDITOR at the bottom instead.** Logic Pro's Piano Roll / Audio Track Editor
"open below the Tracks area"; Ableton's Clip/Device Detail View sits at the bottom under the
Arrangement. The tracks-with-ruler (the timeline equivalent) is in the **centre**; the drill-in
editor takes the bottom.

**The jumpable markers/index list is a recurring companion — but only Final Cut co-locates it at the
bottom.** FCP's **Timeline Index** docks inside the bottom timeline area (its left), is fully
searchable (clip name, marker, role, caption, note, scene, camera…), and clicking an entry jumps the
playhead, with a synced index playhead and filter buttons along its own bottom edge. This is the one
clean precedent for a text tool's bottom = "position + jump-to." Resolve's Edit Index / Fairlight
Index and Premiere's/Avid's marker navigation exist too, but dock **left/top-left or separate**, not
in the bottom region.

**The load-bearing cross-tool boundary:** the bottom region is for **navigating/positioning
*within*, or drilling *into*, the current piece** — never asset-browsing (that is the left/media
area) and never property inspection (that is the right inspector). Consistent and citable across the
family.

Sources: Apple Final Cut Pro user guide ("View your project in the timeline index"; "Intro to the
interface"); Adobe Premiere Pro workspaces overview + Noble Desktop/ArhFoundation interface guides;
Blackmagic DaVinci Resolve (Fairlight) + CalArts/VFXpedia Resolve manual; Avid "What's New v2019.6"
+ Emerson College basic-editing guide; Apple Logic Pro (Piano Roll / Audio Track Editor overviews);
Ableton Reference Manual (Arrangement / Session View). Checked 2026-08-21.

## Family 2 — IDEs and code editors

**The bottom panel is for transient / results / process output** — things you generate, watch, act
on, then minimize — as opposed to persistent navigation, which lives on the left/side. **VS Code
states this in its own UX guideline verbatim:** the Panel is for supporting views that "users often
minimize," and *not* for "Views that are meant to be always visible." Strongest single citation for
the whole thesis.

Ranked by how universal each bottom occupant is:

- **Terminal / Console — near-universal (5/5).** VS Code, JetBrains (Alt+F12, confirmed bottom),
  Visual Studio, Zed (its documented default bottom-dock occupant), and Xcode's debug console.
- **Output / Build / Log — near-universal (4/5).** VS Code Output; JetBrains Run/Build/Messages;
  Visual Studio Output.
- **Problems / diagnostics as a jumpable, filterable, click-to-jump list — strong (3/5).** Bottom in
  VS Code (Problems: click a line to jump; filter by type and by text), JetBrains (Problems: F4 to
  jump; filter by severity), Visual Studio (Error List: double-click to open at the error; tabs
  Errors/Warnings/Messages; scope + source filters; search box). **Xcode is the outlier** — it puts
  diagnostics on the **left** (Issue navigator) and reserves the bottom for console + variables; Zed
  opens diagnostics as a centre tab. So "Problems lives at the bottom" is a VS-Code/JetBrains/Visual
  Studio convention, not an absolute law.
- **Common-but-tool-specific:** Test results (JetBrains Run, VS Test Explorer), Find/Search results
  (JetBrains, Visual Studio — **but VS Code routes Search to the left Side Bar**), Version-control /
  Changes (JetBrains bottom — **VS Code routes Source Control to the left**), Tasks/TODO (JetBrains,
  Visual Studio). These cluster in the "everything docks at the bottom" tools (JetBrains, Visual
  Studio); VS Code deliberately keeps Search and Source Control on the left.

Sources: VS Code docs (User Interface; UX Guidelines — Panel; Code Navigation); JetBrains IntelliJ
help (Tool windows; Problems; Terminal; Version Control); Microsoft Learn (Error List window); Apple
Xcode help (About the debug area; Testing with Xcode); Zed docs (new panel system; Terminal; All
Settings). Checked 2026-08-21.

## Family 3 — Writing, screenwriting, and creator-script tools

**Prose/writing tools have essentially NO bottom panel — only a thin STATUS BAR (or less). 5/5,
high confidence, zero exceptions found.** Scrivener (Footer view: word count + a target circle),
iA Writer (bottom Toolbar: counts / reading time / goal), Word (status bar: page, count, language,
zoom), Google Docs (an optional floating count box, lower-left), Ulysses (nothing at the bottom — a
single counter sits top-right).

**The equivalents of an IDE's bottom dock live on the SIDES here — and the split is exact:**

- **Checks / problems (spelling, grammar, style) dock RIGHT, never the bottom** — Word's Editor pane,
  Ulysses' "Suggestions" (in its side Dashboard), Google Docs' right margin. This is the precise
  **inverse of the IDE convention.**
- **Outline / navigation docks LEFT** — Word Navigation pane, Scrivener Binder, iA Library, Docs
  outline.
- **Comments / notes dock RIGHT** — Word/Docs margin, Scrivener Inspector, Ulysses Annotations.
- **"Positional" structural views (corkboard, index cards, beat board, scene view) are canvas VIEW
  MODES or split panes**, not a persistent bottom rail — Scrivener Corkboard/Outliner, Final Draft
  Beat Board / Index Cards.

**The dividing line is not "writing vs. video" — it is "does the tool own a TIME-BASED medium (a
real video/audio timeline)."** The moment a tool edits actual footage, a bottom positional dock (the
timeline) appears: **CapCut** ships a permanent bottom timeline; **Descript** carries a bottom
timeline but **collapsed by default**, because its primary surface is the script (the true hybrid).
Crucially, **Final Draft — a *screenwriting* tool with no footage — has no bottom timeline**: it
stays fully on the prose side (side/floating Navigator, canvas view modes, a thin bottom view bar).
So editing prose/script alone never earns a bottom panel; owning a timeline does.

Sources: Literature & Latte (Scrivener word counts / targets); iA Writer support (Stats / Stats
Windows); Microsoft Learn + Office-Watch (Word status bar; Navigation vs Editor pane); Google Docs
editors help (word count); Ulysses help + 9to5Mac (the side Dashboard); Final Draft KB (Navigator
2.0; split view; View Mini-Bar — pages 403'd to the fetcher, characterization from titles/snippets);
Descript help (editor interface; timeline overview — "collapsed on open"); CapCut tutorials
(Primal Video / Filmora). Checked 2026-08-21.

---

## Synthesis — the standard, and what it means for this studio

**The role taxonomy of a bottom region, across all three families:**

| Role | Where it's a bottom occupant | Where it goes instead |
|------|------------------------------|-----------------------|
| **Timeline** (positional, along the piece) | Video NLEs (bottom, 4/4); Descript/CapCut | — (centre in DAWs) |
| **Markers / index** (jumpable list, click-to-position) | Final Cut (bottom, with the timeline); the concept recurs | Left/top-left (Resolve, Premiere) |
| **Detail editor** (drill into the selected element) | DAWs (bottom, under the tracks) | — |
| **Problems / diagnostics** (jumpable, filterable) | IDEs: VS Code / JetBrains / Visual Studio (bottom) | **Prose tools: RIGHT**; Xcode: left |
| **Terminal · Output / build / log** | IDEs (near-universal bottom) | — (no writing-tool analogue) |
| **Find / search results**, **VCS / changes**, **Tasks / TODO**, **Test results** | JetBrains / Visual Studio (bottom) | VS Code: left; prose tools: side/none |
| **Outline / navigation** | — | **LEFT**, everywhere |
| **Comments / notes** | — | **RIGHT**, in prose tools |

**Two boundaries hold across every family and are the useful output:**

1. **The bottom is for "the current piece": position within it, drill into it, or the transient
   results of working on it.** It is never for browsing assets (left) or inspecting a selection's
   properties (right). (Video + IDE families agree explicitly; VS Code states it.)
2. **A tool earns a bottom *panel* only if it owns something genuinely positional/time-based or
   process-like to put there.** A pure text/script tool does not, and every prose tool surveyed —
   including the screenwriting one — ships only a status *bar* at the bottom, pushing checks and
   comments RIGHT and outline LEFT.

**What this means for Katib Studio (pre-production, script-only, ends at Hand off, no shot video).**
By medium it is on the **prose side of the dividing line** — which by the strict standard argues for
a status bar, not a panel. **The one thing that pulls it back toward the video family is that it
derives a runtime** (words → estimated minutes) and already models a timeline of the script along
that runtime. **That derived-runtime spine is the single legitimate claim the studio has to a bottom
panel** — and by the video family's own pattern, the idiomatic bottom-panel content for it is exactly
what Final Cut co-locates there: **a Timeline plus a jumpable markers/index**, i.e. *navigating the
piece*, not writing-checks. Writing-checks (the studio's Findings) are, by the prose standard, a
**right-dock** citizen; by the IDE standard, a bottom one — a genuine, sourced fork rather than a
settled answer. And a sentence-length "rhythm" strip has **no bottom-panel precedent in any of the
three families**.

**Verdict:** confirmed with a sharp correction to ADR 0013's premise. The bottom-panel idea is a real
convention, but it belongs to **timeline-owning** tools; the studio qualifies only through its
**derived runtime**, so its bottom panel is idiomatic as a **position/navigation dock (timeline +
index)** and questionable as a **checks + sentence-rhythm** dock. Confidence: **high** on the
prose-vs-timeline dividing line (5/5 prose tools, zero exceptions) and on the bottom-is-transient/
positional boundary (VS Code states it; video family agrees); **medium** on the checks-at-bottom
fork, which is a real convention split (IDE bottom vs prose right), not a thing one source settles.
The mapping of these roles onto the studio's own feature inventory — which features are candidates
for each — is worked out in [`../reference/bottom-shelf-candidates-2026-08-21.md`](../reference/bottom-shelf-candidates-2026-08-21.md).

---

_Extended 2026-08-22 (P10 grounding, C-063 — the "Shelf" rename)._

## What does VS Code actually call this region, by its own command id, not just its docs?
**Verdict: CONFIRMED — "Panel," and the studio's own ⌘J shortcut is already VS Code's Panel-toggle command, not a coincidental key match.** This entry already quoted VS Code's UX guideline naming the region "the Panel" verbatim (above). Checked further for C-063 (the studio's "Shelf" holds Findings/Rhythm but is named for storage, not for what it holds): VS Code's Ctrl+J/Cmd+J keybinding is bound to the command `workbench.action.togglePanel` — labelled "Toggle Panel (Output/Terminal)" in VS Code's own command palette and keybinding docs (confirmed via GitHub issue references to the command id, e.g. [microsoft/vscode#281772](https://github.com/microsoft/vscode/issues/281772), [microsoft/vscode#142493](https://github.com/microsoft/vscode/issues/142493); search-aggregated, no single doc page fetched directly). `Shelf.tsx`'s own header comment already says "View ▸ Show shelf, ⌘J — VS Code's own panel key" — the studio copied the SHORTCUT already; the name it belongs to is "Panel," not "Shelf."
**For this studio:** this closes the citation C-063 asks for. No writer-facing use of the bare word "Panel" exists anywhere in the studio today (checked: zero hits across `apps/studio/src` JSX text/aria-label/title), so renaming "Shelf" → "Panel" collides with nothing. Full rename mapping (every file:line, and what stays unchanged under ADR 0039's label-only rule) is in `docs/studio/reference/p10-grounding-2026-08-22.md` §3.
