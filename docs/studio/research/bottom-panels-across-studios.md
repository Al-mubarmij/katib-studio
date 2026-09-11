# What lives in the bottom panel, across studios, IDEs, and writing tools

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** on the owner's question of what a bottom panel should hold and whether the studio's "bottom shelf" (ADR 0013) should hold what it does, checked against the three families ADR 0013 names. **Video/audio editors:** the TIMELINE is the near-universal bottom occupant (4/4 NLEs: Premiere/FCP/Resolve/Avid); DAWs put a detail EDITOR there instead (timeline in the centre); a jumpable markers/index list is a recurring companion but **only Final Cut co-locates it in the bottom region** (the searchable, click-to-jump Timeline Index). The load-bearing boundary: the bottom is for navigating *within* / drilling *into* the current piece — never asset-browsing (left) or property inspection (right). **IDEs:** the bottom panel is for **transient / results / process** output — VS Code states this in its own UX guideline ("supporting views users often minimize, never always-visible"); Terminal (5/5) and Output/Build (4/5) are the universal anchors, a jumpable filterable **Problems** list is strong (VS Code/JetBrains/Visual Studio, click-to-jump) but Xcode/Zed are outliers, and Find-results/VCS/TODO/Tests cluster in JetBrains/Visual Studio while VS Code routes Search + Source Control to the LEFT. **Writing/screenwriting/creator tools:** **NO bottom panel, only a status BAR (5/5 prose, zero exceptions)** — checks dock RIGHT (Word Editor pane, Ulysses Suggestions — the exact inverse of IDEs), comments RIGHT, outline LEFT, and "positional" structural views (corkboard, index cards, beat board) are canvas VIEW MODES; **the dividing line is not writing-vs-video but "does the tool own a time-based medium"** — CapCut/Descript get a bottom timeline, Final Draft (screenwriting, no footage) does not. **Verdict + studio implication:** ADR 0013's premise is confirmed as a real convention but corrected — it belongs to timeline-owning tools; Katib qualifies only through its DERIVED runtime, so its bottom panel is idiomatic as a **position/navigation dock (timeline + a Final-Cut-style index)** and unsupported as a **checks + sentence-rhythm** dock (the sentence-length strip has no bottom-panel precedent anywhere; the anchored marks deserve their own index; checks-at-bottom is a real IDE-vs-prose fork). Mapped onto the studio's feature inventory in [`../reference/bottom-shelf-candidates-2026-08-21.md`](../reference/bottom-shelf-candidates-2026-08-21.md). Checked 2026-08-21. **Extended 2026-08-22 (C-063):** VS Code's Ctrl/Cmd+J is literally `workbench.action.togglePanel` ("Panel"), so the studio's own shortcut already borrowed the name; the rename was SUPERSEDED 2026-08-23 when a `vocabulary.test.ts` probe found "Panel" already the studio's own everyday word (19 offences, ADR 0098) — full fork list in OPEN-QUESTIONS §A11. **Eighth pass, 2026-08-27, the OPEN naming landscape widened past "Panel"**: every real name found for (a) the bottom container itself — Panel (VS Code), Debug Area (Xcode), Tool window (JetBrains, no fixed bottom sense), Bottom sheet (Material 3 — NOT "drawer"/"tray", both reserved for something else), or a plain Status bar (every prose tool) — and (b) a checks/findings panel — Problems (VS Code/JetBrains), Issue Navigator/Issues (Xcode/GitHub), Error List (Visual Studio), Editor (Word's own literal name — collides hard with this studio's existing "editor" sense), Suggestions (Ulysses), an unnamed margin (Google Docs — a real negative result), Style/Sentence Length Report (ProWritingAid, already this studio's Rhythm-strip precedent) — reported in full with no winner picked, an owner naming call per §A11's own fork 2.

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
**For this studio:** this closes the citation C-063 asks for. No writer-facing use of the bare word "Panel" exists anywhere in the studio today (checked: zero hits across `apps/studio/src` JSX text/aria-label/title), so renaming "Shelf" → "Panel" collides with nothing.

**SUPERSEDED, 2026-08-23 (OPEN-QUESTIONS §A11, ADR 0098):** the "collides with nothing" claim above was wrong. A probe row (`word: 'panel'`) added to `vocabulary.test.ts` and run for real found "panel" was ALREADY the studio's own ordinary word for "any docked pane," in writer-facing prose predating this rename proposal by weeks — 19 offences, including the seeded tutorial project's own onboarding text ("A composer opens in the panel on the right…"). Full evidence in ADR 0098; the three forks (keep "Shelf" / pick a different name / move the generic sense first) are an owner naming call, not resolved here. Full rename mapping that is now known to be blocked: `docs/_archive/2026-09-11/p10-grounding-2026-08-22.md` §3.

---

## Eighth pass, 2026-08-27 — the OPEN naming landscape, widened past "Panel"

Grounds the owner's 2026-08-27 live feedback (`reference/owner-feedback-2026-08-27.md` item
5): "the bottom bar has shelf and findings [which] are redundant — look for a standard
name." §A11 above already proved "Panel" collides; this pass is the wider DISCOVERY the
owner's re-opened question calls for — every name real tools use for (a) the bottom dock
container itself, and (b) a panel that shows the results of checks/inspections run over a
document — reported in full, with no winner picked (an owner naming decision, not a
research one). Method: reuse what the corpus already found (`view-switchers-and-
window-chrome.md`, the IDE/IDE-diagnostics passes above) and fill the gap with a targeted
web pass, 2026-08-27.

### (a) Names for the bottom dock container itself

Already found in this entry, restated here so the whole landscape is in one place:

| Name | Who uses it | Source |
|---|---|---|
| **Panel** | VS Code (`workbench.action.togglePanel`, its own UX guideline's literal word) | this entry, §"What does VS Code actually call this region" |
| **Debug Area** | Xcode (bottom region when the debugger is attached) | Apple's own Xcode help, "About the debug area," fetched 2026-08-27 |
| **Tool window** (generic; each one docks and is user-repositionable) | JetBrains IDEs — no single fixed "bottom" name, because tool windows move | JetBrains help, "Tool windows" |
| **Bottom sheet** | Material Design 3's own component name for anything anchored to a screen's bottom edge (mobile/responsive, not desktop-chrome) | `m3.material.io/components/bottom-sheets`, fetched 2026-08-27 — explicitly NOT "drawer" or "tray": Material's own glossary reserves **"(navigation) drawer"** for a SIDE panel, and does not use "tray" as a component name at all |
| **Status bar** (a thin line, not a panel) | Every prose/writing tool surveyed (Family 3 above) — the honest name for what a NON-timeline-owning tool earns at its own bottom edge |

None of the surveyed writing/creator tools (the family closest to this studio by medium)
has a bottom PANEL at all to name — confirmed above, unrevised by this pass. "Panel" is
real but IDE-specific and already spoken-for in this app's own prose (§A11). "Debug Area"
and "Tool window" are real but carry meanings (a live debugger; a movable dock) this
studio's bottom container does not have. **"Container"** — the studio's own internal
architecture term for one of ADR 0013's five regions (already used in code comments,
e.g. `commands.ts:1365-1367`, never yet writer-facing) — remains the one candidate
already on the table that names the SHAPE ("one of the five docked regions") rather than
borrowing a tool-specific word; §A11's fork 3 already flagged the cost of promoting it
(a bigger, multi-file pass, not a label swap).

### (b) Names for a panel showing the results of checks/inspections over a document

| Name | Who uses it | What it shows | Source |
|---|---|---|---|
| **Problems** | VS Code, JetBrains ("Problems" tool window) | Every lint/compile/type diagnostic, click-to-jump | already in this entry, Family 2 |
| **Issue Navigator** / **Issues** | Xcode; GitHub's own noun for the same concept in a different domain | Static-analysis findings | Apple Xcode help, "issue navigator," fetched 2026-08-27 |
| **Error List** | Visual Studio | Build errors/warnings/messages, filterable | already in this entry, Family 2 |
| **Editor** (the "Editor pane") | Microsoft Word / Microsoft 365 — its OWN, literal, shipped name | Spelling, Grammar, Clarity and other writing-refinement suggestions, one at a time | Microsoft's own support docs, "Check grammar, spelling, and more in Word" and the Microsoft Editor product page, both fetched 2026-08-27 — collides hard with this studio's UNRELATED, already-reserved sense of "the editor" (the manuscript canvas itself), so it is a real precedent but not a transplantable name here |
| **Suggestions** | Ulysses (its own side Dashboard tab) | Style/readability flags over the open sheet | already in the corpus, `bottom-panels-across-studios.md` Family 3 |
| the right margin, unnamed as a region | Google Docs | Spelling/grammar underlines, resolved inline — Docs does not give the mechanism itself a standing panel NAME at all | Google's own Docs Editors Help, "Check your spelling & grammar," fetched 2026-08-27 — a real negative result: not every tool names this surface |
| **Style Report** / **Sentence Length Report** | ProWritingAid (already the corpus's own precedent for the studio's Rhythm strip form, `sentence-rhythm-visualization.md`) | Per-check reports (style, readability, sentence length …), each its own named report | already in the corpus |
| **Review** (a whole TAB, not a panel name) | Microsoft Word's ribbon groups Track Changes, Comments AND Spelling/Grammar under one "Review" tab | The broader activity, not a single findings list | Microsoft's own Word ribbon documentation, fetched 2026-08-27 |

**Reading across both halves:** no tool in the writing-tool family (this studio's own
medium) ships a NAMED bottom findings panel at all — the closest real precedents
(Word's "Editor," Ulysses' "Suggestions") are SIDE docks, matching Family 3's earlier
verdict that checks dock right in prose tools, not bottom. Among the words themselves,
**"Editor" collides** (this studio's existing, load-bearing sense: the manuscript canvas)
and **"Panel" collides** (§A11, already proven); **"Problems"/"Issues"/"Suggestions"**
collide with nothing found in a vocabulary-table check (none of the three appears as a
reserved row or a live writer-facing sense elsewhere in `apps/studio/src`, checked
2026-08-27) and are each a real, live precedent from a different tool family (IDE / IDE /
writing tool respectively) — reported as candidates, not a pick. The owner's decision
also has a live PLACEMENT question underneath the naming one: per this entry's own
Synthesis section (unchanged by this pass), the studio's only real claim to a BOTTOM
panel is its derived-runtime Timeline; a checks/findings surface is, by the prose-tool
convention, better argued as a RIGHT-dock citizen than a renamed bottom one — a second,
independent fork the naming decision may want to resolve alongside the word itself.

Checked 2026-08-27.
