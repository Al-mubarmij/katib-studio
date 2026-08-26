# View switchers and window chrome

_Checked 2026-08-20 (refutation-seeking pass, F5). Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

## Where should a control that switches between views (e.g. edit/preview, outline/draft) live — and is there one universal home for it?
**Verdict: MIXED — there is no single universal home; the placements track the scope of what each switcher controls.**
Word's View Shortcuts sit at the right end of the status bar, next to the zoom control ([Microsoft Press Store excerpt](https://www.microsoftpressstore.com/articles/article.aspx?p=3178894&seqNum=3)); this was a deliberate placement by the Office UI team, who put window-frame-level commands there — recorded by Jensen Harris, who led the Office UI redesign ([Jensen Harris, "Status Bar Update"](https://learn.microsoft.com/en-us/archive/blogs/jensenh/status-bar-update)); the same view controls are also reachable from the View tab, though no first-party Microsoft page states the status-bar location as the primary or sole one. Google Docs puts its editing-mode switcher (Editing/Suggesting/Viewing) at the top right of the window ([Google Docs help](https://support.google.com/docs/answer/6033474)). Scrivener's Group Mode view switcher is a segmented control sitting in the main toolbar ([Literature & Latte blog, on Scrivener's Outliner](https://www.literatureandlatte.com/blog/plan-your-project-with-scriveners-outliner)). Obsidian's view switcher lives in the individual pane's view header, with a second, separate home in the status bar ([Obsidian help, "Edit and read modes"](https://obsidian.md/help/edit-and-read)). Counter-evidence against any one fixed home: Nielsen Norman Group's guidance for tabs is to place a tab list directly above the panel it controls ([NN/g, "Tabs, Used Right"](https://www.nngroup.com/articles/tabs-used-right/)); Notion's database view tabs sit inline with the database itself, not in any window chrome ([Notion help, views/filters/sorts](https://www.notion.com/help/views-filters-and-sorts)); GitHub's Write/Preview switcher lives inside the editor box itself; and Apple's HIG explicitly allows a segmented control inside a toolbar or an inspector for view switching ([Apple HIG, segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls)) — the older "avoid segmented controls in a toolbar" advice is legacy iOS guidance, not current HIG.
**For this studio:** the rule that survives all of this evidence, and the one to actually build against, is that a view switcher's home should match the scope of what it switches — a window-scope view control belongs in window chrome (status bar or main toolbar), a pane-scope view control belongs in that pane's own header, and a view control for one object belongs with that object. The earlier claim that a view switcher should "never be aligned to a text column" does not hold as a universal rule — Apple's HIG and Scrivener's toolbar placement both put one in a toolbar directly above content. Recorded for F5's ADR.

---

## Where dock and panel toggles live — checked 2026-08-21

Prompted by the owner's report that the Prompter and Materials toggles are "down" (low on screen, or inside panels) and the question of a single consistent home for such buttons, plus two specific suggestions: a Navigator toggle at the status bar's other end (like Shelf), and a Properties toggle where Findings sits today.

**Verdict: MIXED, and it specifically REFUTES the "mirror the two window edges" reading of the owner's suggestion, while confirming a narrower, real pattern.** Every additional tool checked confirms panel toggles cluster into ONE group at ONE end of the chrome — they do not split across the window's two edges to match each panel's own side. The one place a real mirror shows up is the ORDER of buttons *within* that one cluster, not their placement at opposite ends.

- **VS Code** puts every layout toggle — Primary Side Bar, Panel, Secondary Side Bar, plus a "Customize Layout" dropdown — in ONE cluster of title-bar buttons ([VS Code docs, Custom Layout](https://code.visualstudio.com/docs/configure/custom-layout), checked 2026-08-21). The same toggles are duplicated in `View > Appearance` — one fact, two entry points, the pattern already established in `pointing-at-a-fact-that-lives-elsewhere.md`.
- **Xcode** looks the most "mirrored" candidate and turns out not to be, once checked against Apple's own page rather than a search paraphrase: the Navigator/Debug/Inspector toggles are three buttons in ONE cluster **on the right of the toolbar** — "show the navigator area by clicking the left button ... and show the debug area by clicking the middle button ... on the right of the toolbar" ([Apple, About the debug area](https://help.apple.com/xcode/mac/current/en.lproj/devda5478599.html), checked 2026-08-21); the inspector is "the right button" of that same cluster — "To open the inspector area, click the right button ... in the toolbar of the main window" ([Apple, Inspector area](https://help.apple.com/xcode/mac/current/en.lproj/dev63ccb4d06.html), checked 2026-08-21). So the Navigator toggle is NOT at the left edge of the window — it is the leftmost of three buttons that are ALL at the right edge. **What does mirror is the internal ORDER**: left-panel control first, bottom-panel control in the middle, right-panel control last — the cluster's own order tracks each panel's screen position even though the cluster itself sits at one end.
- **Scrivener** keeps its two toggles apart, each at its own natural end: the Binder toggle is the View button at the toolbar's far LEFT (Scrivener 3) or `View > Hide Binder` / ⌥⌘B; the Inspector toggle is the blue "i" button at the toolbar's far RIGHT ([Scrivener Classes, "Show/Hide Binder Button"](https://scrivenerclasses.com/lesson/showhide-binder-button/), checked 2026-08-21). This is the one tool surveyed that genuinely mirrors panel side to toggle side across two ends, not just within one cluster.
- **Ulysses** goes the other way entirely: ONE toggle, at the toolbar's leftmost position, opens all four of its overlay panels (library, sheet list, editor, dashboard) — "you can toggle them using the leftmost button in the toolbar," plus ⌘1–⌘4 ([Ulysses blog, "Manage Your Sheets and Attachments Better With the New Sidebars"](https://blog.ulysses.app/manage-your-sheets-and-attachments-better-with-the-new-sidebars/), checked 2026-08-21) — a single cluster again, not mirrored sides.
- **Final Cut Pro** mirrors for its LEFT-side sidebars specifically: the Libraries / Photos-Videos-Audio / Titles-and-Generators sidebar buttons sit "in the top-left corner of the Final Cut Pro window" (matching the sidebar's own left position), while the Inspector has its own separate toolbar button plus `Window > Show in Workspace > Inspector` ([Apple, Arrange the main window in Final Cut Pro](https://support.apple.com/guide/final-cut-pro/arrange-the-main-window-ver2a27194eb/mac), checked 2026-08-21) — again, one fact (Inspector visibility), two entry points.
- **Premiere Pro** has no persistent per-panel toggle row at all: every panel opens or closes from the `Window` menu's own checklist, or by closing its tab; `Window > Workspaces` is a saved-layout mechanism, not a toggle ([Adobe, Premiere workspaces and home screen overview](https://helpx.adobe.com/premiere-pro/using/workspaces.html), checked 2026-08-21).
- **Word's** status-bar View Shortcuts sit at the right end of the status bar, next to Zoom — already on record above in this entry (Jensen Harris; Microsoft Press Store), reused rather than re-checked, and directly answers the "what belongs in a status bar's right cluster" half of the question: view/mode controls plus zoom, a window-frame-level readout-and-toggle group.

**So there is no published rule that a toggle's side must mirror its panel's side.** The one real precedent for full side-mirroring (Scrivener, and Final Cut for its own left sidebars) coexists with three tools that cluster everything at one end regardless of which side the panel opens on (VS Code, Xcode, Ulysses). What is closer to an actual rule, because every multi-toggle tool checked does it, is: **toggles for panels that swap in and out of the SAME chrome level belong in ONE group, and that group's internal order — where there is one — tracks each panel's position.**

**For this studio (file:line):** the eight-toggle trailing cluster in the status bar footer (`apps/studio/src/pages/editor/EditorPage.tsx:3592-3656`) already IS this pattern — Focus, Skim, Shorts, Coverage, Teleprompter (the five read lenses, `EditorPage.tsx:3594-3598`), Materials (`:3615-3624`), Shelf (`:3625-3633`), Findings (`:3634-3655`, the cluster's last/rightmost button) — "read as one thing, counted as one" per ADR 0033 §3's own words. Navigator and Properties are the two panels genuinely missing from it. Today each has:
  - a View-menu checkbox row — `view.toggleSections` "Show navigator" ⌥⌘B, `view.toggleProperties` "Show properties" ⌥⌘I (`apps/studio/src/app/commands.ts:1356-1372`), and
  - an in-panel COLLAPSE-only button in its own header — `NavigatorDock.tsx:212-219` ("Hide navigator", a `ChevronLeftIcon` — the dock's own close direction, matching Xcode/Final Cut's left-side convention for a left panel) and `PropertiesPanel.tsx:127-134` ("Hide properties", a `ChevronRightIcon`, matching the same convention for a right panel),

but NEITHER has a status-bar toggle to REOPEN it once collapsed — the owner's "down / inside panels" report is accurate for what exists, though for a more specific reason than placement alone: Prompter's own lens (`TeleprompterLens.tsx`) carries Play/Back-to-top/size controls but has no exit control of its own at all (`TeleprompterLens.tsx:243-330` checked in full — nothing closes the lens except the status-bar toggle, which the owner correctly reads as "low"), and Materials DOES carry its own in-panel "Close" button in its pane header (`materials/MaterialReader.tsx:887-894`, `aria-label="Close the materials pane"`) in addition to its status-bar toggle — genuinely two different close routes, the owner's "inside panels" half. Navigator and Properties, by contrast, have an in-panel CLOSE but no persistent, always-visible way to REOPEN outside the View menu — the asymmetry Materials/Shelf/Findings/the five lenses do not share.

Against the confirmed pattern (one cluster, internal order tracking panel position — Xcode's own left/middle/right, Final Cut's own left-sidebar/right-inspector split): the owner's two suggestions land on the correct side of the precedent even though no surveyed tool spreads one cluster across the two far edges of the window the way "the bar's other end" might first suggest. **Properties replacing Findings** — taking the cluster's existing right-most slot — matches Xcode's right-button-for-the-right-panel order exactly, and Findings does not lose reachability: `View ▸ Review writing` already opens the same shelf tab (ADR 0033 §3), so it keeps a second entry point, the same "one fact, several entries" shape as everything else surveyed above. **A Navigator toggle joining the SAME cluster at its LEFT-most slot** (before Focus) reads as "added to the existing one-slot cluster, ordered to match Navigator's own left position" — the Xcode/Final Cut precedent — rather than as a second cluster at the status bar's opposite end, which no surveyed tool does and which would also collide with ADR 0013's six-slot cap a second way (the format/save-state/clocks/length/target group already owns that end).

---

## Third addendum, 2026-08-27 — "go there from anywhere": does a real view-switcher ever
## grey itself based on the CURRENT view, and is a view-switch the same kind of control
## as a panel-toggle?

Grounds `reference/build-wave-grounding-2026-08-27.md` §G3, on the owner's "the view
buttons need to be accessed from everywhere, not only when the script is the view."
Checked directly against the two real bottom/header view-rail precedents this corpus
already cites for a different reason (`export-destinations-and-primary-actions.md`).

**CONFIRMED, and unanimous across both re-checked precedents: a persistent view rail's
own buttons are never greyed by the view currently showing — pressing one always GOES
there.** DaVinci Resolve's bottom page bar (Media/Cut/Edit/Fusion/Color/Fairlight/
Deliver) is, by construction, the thing that IS each page's entry point — there is no
state in which "Deliver" is unavailable because you happen to be on "Edit"; clicking it
always switches. Premiere's header tabs (Import·Edit·Export) behave identically — Export
is "a full-screen MODE, not a dialog," reached by clicking its tab from Edit and left by
clicking Edit's tab back, with neither tab ever disabled by the other being active
(`export-destinations-and-primary-actions.md`, already in this corpus, re-read for this
question rather than re-fetched). **No source in either entry, or found newly this pass,
documents a persistent view-rail button that greys itself because its own view is not
the one currently showing** — that would be a contradiction in terms for a control whose
entire job is switching TO that view.

**This is a genuinely different behavioural CONTRACT from a panel toggle**, and the
studio's own code already draws the line correctly in one place and not in another
(cross-checked against `EditorPage.tsx`, 2026-08-27): the Materials toggle
(`toggleBesidePane`) and the Navigator/Properties toggles never grey while a project
view (Brief/Packaging/Deliverables) is showing — the code's own comment states why:
"MATERIALS DOES NOT GREY... `toggleBesidePane` clears the project view on its way, so
asking for the pane from inside Packaging takes you back to the script and opens it
beside the writing. It always does what it says." That IS the go-there contract, already
correctly built for three of the status bar's ten controls. The SIX read lenses (Focus,
Skim, Shorts, Coverage, Teleprompter, Preview), by contrast, grey with
`NEEDS_MANUSCRIPT_WHY` the instant a project view is up — the code's own comment gives
the reason ("each one changes how the MANUSCRIPT is drawn... here they would sit live
over a Brief, flipping state with nothing visible happening") — which is a real, honest
reason for the CURRENT implementation (a lens is wired as a property of the manuscript's
rendering, not as a place to go), but it is not the shape a real view-switcher takes,
and it is the literal, reproducible mechanism behind the owner's complaint.

**The evidenced fix is not "remove the grey" in isolation — it is making the six lenses
behave like `toggleBesidePane` already does**: pressing a lens button while a project
view is showing should CLEAR the project view (return to the manuscript) and then apply
the lens, the same two-step "go there" the Materials toggle already performs. This needs
no new external precedent — the correct shape is already shipped, once, on a sibling
control in the exact same cluster; the fix is extending an already-correct pattern to
five/six more buttons, not inventing one.

**The second half of the owner's ask — Brief/Packaging/Deliverables/Hand off
"on the bottom bar" too — surfaces a real, separate, architectural gap, not a design
question.** Checked directly against the registry (`commands.ts`, 2026-08-27): the six
lenses are real commands (`view.lens.*`), each reachable from the View menu, the status
bar AND the command palette — ADR 0013's one-wiring-seam rule, working as designed. The
three project views (`brief` / `packaging` / `deliverables`) are **not commands at
all** — `setProjectView` is local `EditorPage` state, set only from `onClick` handlers
inside the Navigator tree (`grep`, 2026-08-27: zero `menu:`-bearing commands set it).
Hand off is the one project-adjacent surface that IS already a registry command
(`file.publish`, reachable from the File menu and the project bar's own trailing
control) — so it already satisfies "from everywhere" in the sense the six lenses do not.
**Putting Brief/Packaging/Deliverables on a bottom bar is therefore gated on giving each
one a real registry command first** (`view.brief`, `view.packaging`,
`view.deliverables` or equivalent, each gated on the same per-project-type data that
already decides whether the Navigator tree shows the row at all — `briefProfile`,
`deliverablesProfile`) — the same "one fact, one wiring seam" move ADR 0013 already
requires, applied to a surface that skipped it. Once each is a command, it is eligible
for the SAME never-greyed, go-there cluster the six lenses are being fixed to join,
because by the evidence above a project-view command and a lens command are the SAME
kind of thing (both are "switch what the centre pane shows"), which is the case for
folding them into one undifferentiated view-switching group rather than two separately-
designed mechanisms.

Checked 2026-08-27.
