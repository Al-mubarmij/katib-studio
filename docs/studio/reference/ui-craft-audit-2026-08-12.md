# Katib Studio — UI craft audit (2026-08-12)

_Owner-commissioned. Posture: **nothing is sacred** — every existing choice (fonts, accent, palette, mockup included) was made by a model, not the owner, and is judged against one bar only: would this pass in a professional studio instrument (Final Cut, Logic, Scrivener, iA Writer, InDesign, VS Code)? Audit only — nothing was changed. Method: five subagents (architecture/density · tokens/typography · vibecoding-tell hunt with web research · forward placement map + rules · mockup diff) plus a live driven session of the running app at 1400px and 1100px with screenshots and interaction testing. Every claim is cited (file:line or an observed live state)._

_Prompt used: `ui-audit-prompt-v2.md` (the enhanced version; v1's gaps are folded into it)._

---

## Executive summary (plain English)

**The good news is real:** the code contains **zero** of the classic "AI-built app" visual tells (no gradients, no emoji icons, no card soup, no cutesy copy — a 31-item checklist came back clean), the design tokens are 98.6% disciplined, the reading column is typographically correct (64ch · 1.6 · 18px serif), the app has zero modals, and the docked three-pane skeleton is genuinely the right architecture. The paper-and-terracotta look is *not* the amateur part.

**The amateurism lives one level down, in behavior and structure, not in colors:**

1. **The page is a pile of form boxes wearing a document costume.** Click into a paragraph and a rounded input outline draws around it — the app openly admits each section is a separate HTML text box. iA Writer/Ulysses never show a field edge; the caret *is* the focus. This is the single loudest "not a real writing tool" signal, and the deep fix (a real editor engine) is already on the roadmap.
2. **The keyboard is a facade.** The entire app binds two shortcuts (⌘S, ⌘F). There is **no ⌘Z undo at all** — in a writing tool. Menus show zero shortcut hints, so nothing teaches the keyboard. A writer notices this in the first ten minutes.
3. **The menu bar is scenery, not structure.** It exists only inside the editor (the Library has no menus at all — 10 library actions have no menu home; you can't even back up your library without first opening a document). Tools has one item. Edit lacks Undo/Cut/Copy/Paste. Clicking a second menu while one is open closes everything instead of switching. It's a *picture* of a menu bar.
4. **The right dock is already a junk drawer — and it's broken.** Six tabs need ~500px in a dock capped at 460px; at normal window sizes the whole panel horizontally scrolls and **clips its own content** (observed live: headers cut off, half-visible tabs, truncated text). Root cause: features that belong *along the piece* (rhythm, promises, reels, threads) or *in a findings list* (all the checks) have no home, so everything becomes another tab. The missing piece is the **bottom shelf** (timeline lanes + a findings strip) — the one structural region the mockup had that was never built.
5. **Failure states can permanently kill the UI.** 7 of 8 async actions have no error handling: a failed save leaves the Save button dead ("Saving…") forever with your work unsaved; a failed library load spins forever. And the same action has opposite safety in two places: deleting from the Library gives a 6-second undo; File ▸ Delete destroys the document **plus all versions and cuts** instantly, no confirm, no undo.
6. **Dangerous target confusion:** the Inspector and Edit-menu actions follow the *scroll position*, not your caret — so "Remove section" can delete a section you weren't editing.
7. **The same fact is said 2–3 times at once** (format badge on the canvas + Inspector + status bar; word count in three places; "HOOK / Hook" doubled heading on every section; save state twice), while real information (shortcuts, error states) is missing. Studio calm = each fact has exactly one home.
8. **Names collide:** "Focus" is two different features; the menu says "binder", the panel says "Sections"; "Restore" means three things; chips say "thread", the menu says "Lanes"; the Inspector leaks the raw internal value `hook`.
9. **Two accents by accident:** focus rings are still teal while the accent is terracotta (a token never overridden) — every keyboard user sees an off-brand color on every control. Control borders also fail the 3:1 contrast rule.
10. **The Library reads consumer, not studio:** a centered marketing-style page with big cards, always-visible pencil/copy/trash icons on every row (the editor correctly hides them until hover), no context menus anywhere in the app, and no menu bar.

**Root cause of almost everything:** the design law is written down but enforced *by hand* in every file. There is no command registry (so menus/shortcuts/buttons drift apart), no panel primitive (so the dock can't manage overflow), no undo model, no async-state primitive, no shared Field/Toast/EmptyState/RowActions components. The fix is not a restyle — it's a thin primitive layer that makes the law impossible to break, plus one structural addition (the bottom shelf) that gives the next 20 roadmap features a home other than "another tab."

---

## 1. What is already right — keep, do not regress

| # | Strength | Evidence |
|---|---|---|
| G1 | Docked grid survives all collapse combinations; centre column can't blow out | `editor.css:157-171` |
| G2 | **Zero modals** anywhere; destructive = reversible or inline | grep clean; `EditorPage.tsx:706-729` |
| G3 | Menu bar **keyboard** model (roving tabindex, arrows, Home/End, submenu keys, focus return before action) is better than most shipping apps | `MenuBar.tsx:120-127, 298-352, 454-469` |
| G4 | Status is a labeled value everywhere — no dots, no scores (the house law, obeyed) | `InspectorTab.tsx:90-105`, `DocumentCard.tsx:114` |
| G5 | Rhythm strip resists fake-score temptation (one color, length-only, text alternative) | `RhythmTab.tsx:59-79` |
| G6 | Flat-field law obeyed by 12 of 13 fields; borders live on panels | editor.css/properties.css/library.css (full list in §11 below) |
| G7 | Systematic bidi discipline: 23 `dir="auto"` + `<Bidi>` in chrome | grep count; `SectionBlock.tsx:205,268` |
| G8 | Auto-grow textareas refit on late webfont load | `SectionBlock.tsx:104-106` |
| G9 | Save reconciles against mid-flight edits (monotonic edit counter) | `StudioProvider.tsx:554-582` |
| G10 | Token discipline **98.6%**: zero raw colors, zero raw font families, full 4px spacing grid except one recurring 2px | token audit, all 5 CSS files |
| G11 | Reading measure is textbook: 64ch · 1.6 leading · 18px serif (Butterick-conform) | `base.css:51-52`, `editor.css:406,765-770` |
| G12 | **Vibecoding tell count: 0 of 31** — no gradients/glassmorphism/emoji/card-nesting/chip-soup/cutesy copy/sparkle icons/jargon leaks; both previously fixed tells (field borders, doubled labels) show no regression | tell-hunt agent, full checklist |
| G13 | Empty states exist on all 11 list surfaces, written plainly | state matrix §13 |
| G14 | Import project error handling is the correct pattern (typed error → calm notice) — it exists exactly once | `StudioProvider.tsx:392-408` |

The conclusion from G-list + findings: **the hands were disciplined; the system is missing.** Everything below is about installing the system.

---

## 2. Systemic findings, ranked

### F1 — The manuscript is N form fields, not one document
**Severity S1 · the defining credibility gap.**
Observed live: clicking into a section body draws a rounded focus outline around the whole block — a form input on the writing stage. Each section is a `<textarea>` (`SectionBlock.tsx:202-271`); cross-section selection, inline find-highlighting, and true mixed-direction runs are impossible by construction. Focus mode dims at *section* granularity (useless in a long section) and has a dead state: with no caret, the **entire page dims** and nothing stays at ink (observed live). Real apps: iA Writer/Ulysses — the caret is the focus indicator; the page never shows a field edge.
**Root cause:** textarea-stack editing model. **Fix:** the roadmap's model-backed editor (ProseMirror/TipTap/Lexical; schema = title/heading/paragraph) is the deep fix — treat it as the #1 structural investment. **Interim (cheap):** remove the focus ring from canvas fields only (keep it on chrome fields — accessibility), single "Write…" placeholder only on the first empty section, paragraph-level focus dim keyed to the caret with a lit fallback.
**Governs future:** no new feature may add per-block chrome that a single-document editor couldn't render (comments, takes, highlights all attach to ranges, not boxes).

### F2 — No app shell: the menu bar is an editor widget, and the Library is a different app
**Severity S1.**
`App.tsx:12` is a ternary; `MenuBar` mounts only inside `EditorPage` (`EditorPage.tsx:557`). The Library renders **no menu bar** — 10 of its actions (New ×3, search, sort, filter ×4, open/rename/duplicate/delete, undo) have zero menu representation, and **Export/Import project (.ktb) are unreachable from the home screen** (`MenuBar.tsx:182-193` — you must open a document to back up your library). Two chrome grammars: Library = centered 960px page (`library.css:7-12`), Editor = docked workspace. Real apps (FCP, Scrivener, VS Code): the menu bar belongs to the *application*; items grey out, never disappear.
**Root cause:** no `AppShell`; `MenuBar` takes 14 page-local props. **Fix:** `AppShell` above the view switch + a **command registry** (`{id, label, group, shortcut?, enabled(ctx), run(ctx)}`); MenuBar becomes a renderer. Inapplicable items disable, not vanish.
**Governs:** every future action registers once → appears in menu + keyboard map + (later) palette automatically. No button-only orphans possible.

### F3 — The keyboard is a facade: 2 shortcuts bound, 0 shown, no undo at all
**Severity S1.**
Complete inventory: ⌘S, ⌘F (`EditorPage.tsx:492-505`). That is the entire global map. Zero of 27 menu actions display an accelerator (`MenuBar.tsx:471-499` renders `[check][label]` only). Missing staples: **⌘Z/⌘⇧Z (no undo model exists — see F6)**, ⌘N, ⌘W, ⌘G/⌘⇧G, ⌘1/2/3 panel toggles, ⌘B binder, ⌘K palette. Two live contradictions: `File ▸ Save` disables when clean while ⌘S fires unconditionally; Escape closes the Lanes menu from anywhere but only closes the find bar when focus is inside it (`FindReplaceBar.tsx:85,92`) — the bar strands open.
**Fix:** shortcut field on the command record; accelerator column in menu rows (mono, faint ink, right-aligned — the universal teaching surface); one `useCommandKeys()` at shell level; one `useDismiss()` primitive (already correctly written once in `Manuscript.tsx:141-155` — promote it).
**Governs:** impossible to add an undocumented key or a menu row whose key disagrees.

### F4 — The right dock is a junk drawer and it clips its own content
**Severity S1 (has a live rendering defect) · the anti-roadmap risk.**
Observed live at 1400px and 1100px: with 6 tabs (Inspector · Materials · Rhythm · Review · Versions · Cuts) the tab strip overflows and the **whole dock horizontally scrolls, cutting off the panel header, half of tab labels, and content** ("…RTIES", "…ence yet.", "…sections are kept here"). Arithmetic: tabs need ~497px against `RIGHT_MAX = 460` (`EditorPage.tsx:44-46`, `properties.css:9-31` — no nowrap, no overflow strategy). Only 1 of 6 tabs is actually an inspector; 3 of 6 tabs are unreachable from any menu. 28 props flow into the panel (`PropertiesPanel.tsx:40-81`).
**Root cause (two layers):** (a) no panel primitive — "where does a new tool go?" has exactly one answer, append a tab; (b) **the bottom shelf was never built** — the mockup's fourth region (timeline lanes + findings/passes strip, `final-feel-mockup.html:328-373`). A third of planned features are *positional along the piece* (rhythm, promises, reels, threads, curves) and another third produce *jumpable findings* (all checks, coverage, re-pin, stale guards); with no shelf, all of them will become tabs. Linear extrapolation: ~25 tabs by roadmap end.
**Fix:** (1) `Dock`/`PanelGroup`/panel-registry primitive with real overflow (nowrap + scroll + ≡ panel menu) and a `View ▸ Panels` listing; (2) build the **bottom shelf** (Timeline + Findings) and re-home Rhythm and Review there; (3) relocate Materials and Cuts to the left dock (they are browsable lists you drag *from*, not properties — this also unlocks drag-to-link); (4) adopt the **container budgets** (§5): right dock ≤ 3 tabs, left ≤ 4, shelf ≤ 2, lanes ≤ 7, lenses ≤ 10.
**Governs:** the placement map (§5) pre-assigns every roadmap feature a home; over budget = retire something or write an ADR.

### F5 — Async failure permanently strands the UI
**Severity S1 (data-risk).**
One `try/catch` exists in the entire provider (`importProject`). Unguarded: save (`saving` sticks true → Save button dead forever, work unsaved, `StudioProvider.tsx:551-585` + `EditorToolbar.tsx:35`), refreshLibrary (permanent "Loading…"), searchLibrary (permanent "Searching…", no `.catch()` at `LibraryPage.tsx:110-115`), openDocument (missing record = silent dead click, `:274`; no loading state at all), create/duplicate/delete/exportProject (silent). Error-state coverage: **1 of 9**.
**Fix:** one `useAsyncAction()` primitive (`idle|running|error`, settle in `finally`) for all 8; `notice` becomes `{kind, text, action?}` rendered in AppShell (the Library currently can't report anything); save failure = **sticky** notice with Retry (never a 6s auto-clear); an `AsyncBoundary` supplying empty/loading/error/content so no list can ship with two of four states.
**Governs:** states stop being per-surface judgment calls.

### F6 — "Undo" means five things and none is ⌘Z; delete safety is contradictory
**Severity S1 (data-risk).**
Five reversal mechanisms (undo toast ×2, Cuts tray, version restore, crash restore), zero shared model, no text-edit undo, no `Edit ▸ Undo` (Edit has 3 items). **`File ▸ Delete` is instant and irreversible and wipes versions + cuts** (`MenuBar.tsx:208-215` → `StudioProvider.tsx:305-321`) while the Library's delete of the same object is a 6s undo toast — same noun, opposite safety. Undo toasts stack unbounded; 6s timed controls fail WCAG 2.2.1.
**Fix:** all 12 mutations already funnel through pure core functions → wrap in one `useUndoableDocument()` past/future reducer with coalescing; register ⌘Z/⌘⇧Z; toasts become *announcements* of undoable ops, not the only route back; File ▸ Delete routes through the reversible path; cap toast stack at 3.
**Governs:** new mutations are reversible by default; a sixth bespoke undo can't exist.

### F7 — Selection is scroll-driven; destructive actions can hit the wrong target
**Severity S1 (data-risk), small fix.**
`activeSectionId` comes from an IntersectionObserver (top 32% of viewport), not the caret (`EditorPage.tsx:510-527`). `Edit ▸ Remove section` acts on it (`MenuBar.tsx:230-237`): caret in section 4, section 3 topmost → section 3 is removed. The Inspector follows scroll, not selection; there is no selection model (no multi-select, no context for material/version/cut). Real apps: inspectors follow *selection*; selection follows your last deliberate act, never the scrollbar.
**Fix:** split `visibleSectionId` (scroll-spy → binder highlight only) from `selectedSectionId` (caret/click → Inspector + command targets, via the existing `data-section-id`); destructive labels name their target ("Remove ‘Cold open’"); Inspector becomes a `context → renderer` map.
**Governs:** "what does this command act on" has one answer app-wide; every new selectable type must declare its inspector face.

### F8 — One fact, many homes (redundancy as chrome)
**Severity S2.**
Observed live simultaneously: **format** in 3 places in the editor (canvas badge + Inspector + status bar) and 3 in each library row (title + colored pill + filter chips); **word count/runtime** in 3 (Inspector section card + document card + status bar) with two different formats ("≈ 0 min" vs "0 min run"); **save state** twice (toolbar button + status bar); **section role doubled on every heading** ("— HOOK Hook", "— CTA CTA") — the eyebrow repeats the title whenever the writer hasn't renamed it, which is the default; **"Write…"** placeholder repeated per empty section.
**Root cause:** no "one fact, one home" rule. **Fix:** status bar owns format/length/save-state; Inspector owns editable properties; the canvas owns *only the writing* (kill the canvas badge; render the role eyebrow only when it differs from the title; placeholder only on first empty section). Toolbar shows title + dirty marker (the macOS convention), not a second save readout.
**Governs:** every new readout must name its single home before merging (rule R-D2).

### F9 — Borrowed idioms miss their defining micro-behaviors
**Severity S2.**
The difference between a pattern and a picture of one, observed live: menus don't switch while open (clicking Edit with File open closes everything; real menu bars slide); the find bar's replace row is permanently expanded (VS Code tucks it behind a toggle) and strands open via the Escape gap (F3); lenses stack without rules (Focus + Skim + Find simultaneously active — observed); tab strip has no overflow affordance (F4); disabled items mostly lack reasons (captions does it right — "needs timing" — the pattern exists once).
**Fix:** an "idiom fidelity checklist" per borrowed pattern in the surface brief (menu bar: hover-switch, Escape, arrows ✓ already; tabs: nowrap+overflow; find: collapsed replace, document-level Escape; lenses: declared composition rules — Skim excludes Focus, find works in both).
**Governs:** R-P3 (research-first) requires naming the defining behaviors, not just the look.

### F10 — Names collide and internals leak
**Severity S2, cheap.**
"Focus" = two unrelated features (View ▸ "Focus (hide panels)" vs the canvas dim lens) (`MenuBar.tsx:262-267` vs `Manuscript.tsx:253-261`); menu says "binder", panel says "Sections" (`MenuBar.tsx:247` vs `EditorPage.tsx:605`); "Restore" ×3 meanings; "thread" chips vs "Lanes" control; **Inspector shows the raw internal value `hook`** in the Role row (observed; internal ids are not writer language); `Lock draft` menu item only navigates (`MenuBar.tsx:200-206` — a menu item that lies); `File ▸ Close` vs "← Documents" for the same action; two "Export…" siblings ("Export ▸" and "Export project (.ktb)…").
**Fix:** the command registry's `label` field becomes the single vocabulary (one concept = one noun); rename: Hide panels / Focus; Sections everywhere; Restore this version / Return to draft / Recover unsaved changes; pick thread OR lane; Role renders the pack's display label.
**Governs:** R-D7 — a synonym now collides visibly in one file.

### F11 — Token seams: a second accent on every focus ring; separators doing a control-border job
**Severity S2, one-line fixes.**
`--w-focus-ring` still teal `#0E5F63` while the accent moved to terracotta (`warraq.css:89` vs `base.css:22`) — **43 focus-ring declarations** paint an off-brand color for every keyboard user. The accent token is named `--w-accent-nile` but holds terracotta (the name lies; nile still exists in chart tokens → palette silently contains both hues). Control borders use `--w-line-hairline` (composites to ≈1.24:1 — fails WCAG 1.4.11 3:1) in 8+ interactive contexts. One field still has a border: `.library-search` (`library.css:70-79`) — the 13th field violating the flat-field law, and the app has three different search treatments. Toast CSS duplicated in two files. Missing 2px spacing token (8 raw uses). 4 dead tokens. Fraunces loads from Google CDN (sole network dependency in an otherwise self-hosted stack). `DocumentCard`'s rename input lacks `dir="auto"` (the one bidi gap of nine fields).
**Fix:** `--w-focus-ring: var(--w-accent)` beside the override; rename accent to role-name `--w-accent` (alias one release); add `--w-line-control` ≥3:1 and sweep; `Field`/`SearchField` primitives (flat, `dir="auto"` by default); one `Toast` in `@katib/ui`; add `--w-space-0-5: 2px`; prune dead tokens; vendor Fraunces; **add stylelint enforcement** — today's 98.6% is habit, not law.
**Governs:** ring/contrast/flat/bidi become properties of primitives + lint, not per-file discipline.

### F12 — Density is unmanaged and disclosure is inconsistent; the Library reads consumer
**Severity S2.**
Editor default: ~52 always-visible interactive elements (correctly tucks 40 more behind hover). Library: ~59 with **zero tucked** — 5 always-visible controls per row × N (pencil/copy/trash on every card, observed), no context menu anywhere in the app (`onContextMenu`: 0 hits), centered hero-ish page. The two screens apply opposite disclosure policies and the denser one is the untucked one. File menu: 11 rows, two of which run the identical handler. Canvas carries 3 lens toggles + a format badge on the stage (iA keeps the stage empty).
**Fix:** one `RowActions` primitive (hover-reveal + ⋯ overflow + context menu bound to the same commands) for DocumentCard/Binder/Versions/Cuts/Materials; density budgets (chrome ≤5 always-visible; list row ≤1 + overflow); Library becomes a project browser (rows under the app menu bar, not a centered page); lenses move to View ▸ Lenses with chips as mirrors.
**Governs:** new row types inherit disclosure; "one more button" becomes a visible budget cost.

### F13 — Nothing has an at-scale strategy
**Severity S2 (S1 on a real manuscript).**
Every section installs its own ResizeObserver + **its own window-resize listener** (50 sections = 50 listeners, 50 forced reflows per resize, `SectionBlock.tsx:86-113`); Rhythm re-analyzes the whole manuscript **on every keystroke** unmemoized (`RhythmTab.tsx:34`); versions never pruned, fully rendered (200 saves = 200 rows); library search **loads every document in full** per query pause (`StudioProvider.tsx:366-374`); no list is virtualized.
**Fix:** one shared observer + one resize fan-out (the single highest-leverage perf fix); memoize + per-section rhythm; `content-visibility: auto` first, `VirtualList` later; search index behind the existing repository port; version/cut prune policy stated honestly in the panel.
**Governs:** new lists inherit virtualization; O(sections) listeners can't recur.

### F14 — Layout persistence is half-done; resizers are mouse-only
**Severity S3.**
Widths persist; visibility and active tab don't (reload = both docks reopen at your custom widths). One unnamed saved layout. Resizers have `role="separator"` but no keyboard path (WCAG 2.1.1; the binder's drag *does* have a keyboard alternative — the care exists, inconsistently).
**Fix:** one auto-persisted `LayoutState`; named workspaces under View ▸ Workspace (Default/Focus built-in + Save as…); keyboard splitter (arrows ±8px, Shift ±32, Home/End) in the Dock primitive.

### F15 — The instrument layer simply doesn't exist yet
**Severity: strategic, not a defect.**
The mockup diff quantifies the owner's "still a simple text editor" feeling: the build realizes ~25–30% of the endorsed feel — entirely the calm document-editor skeleton — and **0% of the instrument layer** (toolbar instrument rack, bottom timeline/passes shelf, ⌘K omni-bar, reel/take/promise affordances). This is expected sequencing (skeleton first), but it means the *studio* feeling arrives only with the shelf + the roadmap features placed per §5. The mockup is not law; but its shelf and rack map directly onto FCP/Logic conventions and should be built as the placement map prescribes.

---

## 3. Vibecoding & regression checklist — verdict

**0 genuine hits across 31 tells** (research-grounded: gradients, glassmorphism, emoji-as-icons/in-copy, oversized cards + heavy shadows, one-sided accent borders, card nesting, helper-text spam, chip soup, centered heroes, unedited defaults, over-explanation, tooltip-crutch, gradient buttons, sparkle icons, ordinal/internal leaks, Inter-sameness, forced dark, confetti/toast excess, bounce easing, cutesy copy, exclamation marks, marketing grids). Both previously fixed tells verified no-regression: field borders (12/13 flat; the 13th is `.library-search`, F11) and doubled labels (clean in code; the **live** double is the section-heading eyebrow, F8 — a data-state double the code-level check can't see).
**Standing regression suite for future audits:** field borders · doubled labels · role-eyebrow duplication · focus-ring hue · dock overflow clipping · always-visible row actions.

---

## 4. Governing rules

### A. Design-system rules (pass/fail; enforce in review, lint where mechanical)

- **R-D1 Containers and budgets.** Homes: browsable list you drag from → left Navigator (≤4 tabs) · property of the selection → Inspector group (uncapped, collapsible) · positioned along the piece → Timeline lane (≤7 lane types) · jumpable findings list → Findings panel (shelf, ≤2 shelf tabs) · artifact that leaves the app → Deliverables full view · way of seeing the same text → a Lens (≤10, under View ▸ Lenses) · menus ≤6 top-level · status bar ≤6 slots. Over budget = retire something in the same commit or ADR.
- **R-D2 One fact, one home.** No fact renders in two places at once unless one is a status-bar echo defined in the surface brief. New readouts name their single home before merge.
- **R-D3 The stage stays clean.** Nothing floats over the manuscript except menu dropdowns, transient toasts, and the pinned find bar. No canvas badges, no permanent toggles on the paper. Test: open surface → click into the manuscript → you can type.
- **R-D4 Fields are flat; panels carry edges; control borders ≥3:1.** No border on input/textarea/select/contenteditable (lintable). Focus ring = `var(--w-accent)` derived, everywhere.
- **R-D5 Menu completeness with real accelerators.** Every action in exactly one menu; frequent actions show a working accelerator; no decorative or missing keys (menu row and key handler read the same command record). Panel-header controls are shortcuts *to* menu items, never the only way in.
- **R-D6 Token-first.** No raw color/spacing/radius/type values; a new visual need = a new token in the same commit; stylelint enforces. A token's name states its role, not its hue.
- **R-D7 One word, one thing; writer language only.** The command registry's labels are the vocabulary. Internal names (anchor, matcher, pack, comping, role ids) never render. Test: read every new string to someone who's never seen the repo; "what's a…?" = fail.
- **R-D8 Honest readouts only** (existing law, kept): every number can be explained in one plain sentence of what was counted; no 0-100 scores, no grades, no color-as-only-carrier.
- **R-D9 Undoable by default.** Every document mutation goes through the undo reducer; destructive commands name their target in their label; irreversible-and-unconfirmed may not exist.
- **R-D10 All four states.** Every async surface ships empty/loading/error/content; error is sticky with an action when data is at stake.
- **R-D11 Idiom fidelity.** A borrowed pattern ships with its defining micro-behaviors (listed in the brief), or isn't claimed.
- **R-D12 Studio-familiarity acceptance test** (run before merge, result written): (a) a professional names the analog in ~5s unprompted; (b) finds it in ≤2 clicks from the menu bar; (c) their first interaction guess works (double-click renames, drag moves, Esc closes, ⌘Z undoes); (d) one action returns them to a clean writing page; (e) closing it leaves no residue. Anti-test: you can state the analog in one sentence without hedging.

### B. Development-process rules (so building continues from principles and research, never improvisation)

- **R-P1 Brief before code.** `docs/studio/surfaces/NNN-<name>.md` exists before the first commit, with six fields: pro analog (product + the specific feature in it) · home (from the placement map, named to tab/lane/group/slot) · primitives reused · complement (ADR 0008 pair) and whether it ships together · the visible label (and the internal name that must not leak) · zero-state footprint. No brief → no merge.
- **R-P2 Research-first with checkable citations.** Any pattern new to the app cites a shipping product with the behavior described, or a published guideline (HIG, WAI-ARIA APG, NN/g, Butterick). "Like Figma" fails; "Figma's right panel swaps property groups by selection type and shows nothing when nothing is selected" passes.
- **R-P3 Registry, not wiring.** New actions register as commands; new panels register in the panel registry; new mutations go through the undo reducer; new async through `useAsyncAction`. Building around the registries is the reviewable smell.
- **R-P4 Complements ship together** (ADR 0008, kept): anchors↔matcher, Takes↔comping, Cuts↔restore, markers↔playback, lineage↔paste-with-provenance, read-aloud↔typeset lenses, repurposing↔stale guard, translation↔voice-flag.
- **R-P5 Budgets checked in review.** Tab/lane/lens/menu/slot counts are counted in the diff, not remembered.
- **R-P6 Rules break only in writing.** An ADR in or before the breaking commit names the rule, the reason, and updates the placement map. No "temporary", no TODO-revisit.
- **R-P7 Mechanical wherever possible.** grep/stylelint/lint-boundaries checks accompany any rule that permits one (raw values, field borders, menu-action parity, FSD layering — the roadmap's pending lint guardrail).
- **R-P8 AI surfaces carry the trust pattern** (Charter, kept): visible context list before run, labeled outputs, per-item accept/reject, dismissed items stay dismissed.

### C. Surface placement map (the anti-junk-drawer instrument)

The full map — every Phase 2–4 surface → home → analog → invocation → drift risk, with the four merges (Materials & Cuts → left Navigator; Rhythm → shelf lane; Review → Findings; everything selection-scoped → Inspector *groups*, never tabs) and the long-term architecture (Navigator: Sections·Clips·Materials·Cuts | Lenses ×10 | Shelf: Timeline·Findings | Right: Inspector·Craft·History | Deliverables view | 6 menus | 6 status slots ≈ **9 tabs at full build-out vs ~25 by drift**) — is in the forward-audit companion. Key sequencing consequence: **build the shelf skeleton and do the three relocations before Takes**, or tab #7 will look reasonable.

---

## 5. Sequenced fix plan (severity × effort, dependency-aware)

**Phase A — defects & data-risk (small, do first):**
1. `useAsyncAction` on all 8 provider actions + sticky error notice in a shell-level surface (F5) — S
2. Fix dock overflow: nowrap + real overflow strategy; stop the content clipping (F4 defect half) — S
3. `--w-focus-ring: var(--w-accent)`; add `--w-line-control` ≥3:1; sweep (F11) — S
4. Split visible/selected section id; destructive labels name targets (F7) — S
5. Route `File ▸ Delete` through the reversible path; stop wiping versions synchronously (F6 part) — S
6. Shared ResizeObserver + single resize fan-out; memoize Rhythm (F13 part) — S

**Phase B — the system (medium; this is the real fix):**
7. `AppShell` + **command registry**; menu bar app-wide, Library gains its menus; disabled-not-absent (F2) — M
8. Accelerator column + `useCommandKeys` + `useDismiss`; ⌘N/W/G/1-3/B (F3) — M (trivial after 7)
9. `useUndoableDocument` + ⌘Z/⌘⇧Z + Edit ▸ Undo/Redo (F6) — M
10. Primitives: `Field`/`SearchField` (flat, dir-auto), `Toast`, `EmptyState`, `RowActions` + context menus; library de-borders search, tucks row actions (F11, F12) — M
11. Naming pass via registry labels: Focus split, Sections, Restore ×3, thread/lane, Role display label, Lock draft honesty (F10) — S after 7

**Phase C — structure (large; ties to roadmap):**
12. `Dock`/`PanelGroup`/panel registry + View ▸ Panels + keyboard splitters (F4, F14) — L
13. **Bottom shelf** (Timeline + Findings) + the three relocations (Rhythm→shelf, Materials/Cuts→Navigator); then Takes lands as an Inspector group per the placement map (F4, F15) — L
14. Model-backed editor (F1 deep fix; roadmap already names it) — XL, staged
15. Virtualization + search index + prune policy (F13) — L
16. One `LayoutState` + named workspaces (F14) — S
17. Owner look pass on the calm result: canvas de-chroming (badge off stage, eyebrow dedupe, single placeholder), Library-as-project-browser, find bar proportions (F8, F12, F9) — owner-led

---

## 6. Before / after sketches

**Sketch 1 — the section heading (F8):**
Before: `— HOOK  Hook` + `[+ thread]` chip + hover `[+][×]` pill + "Write…" placeholder — five pieces of chrome around an empty paragraph.
After: `HOOK` (one small-caps marker, shown only until renamed; becomes `COLD OPEN` after) · bare paragraph with caret · add/remove/thread in the context menu + Insert menu · one placeholder on the first empty section only. The stage holds: marker, text, nothing else.

**Sketch 2 — the right dock at 1400px (F4):**
Before: `[…tor | Materials | Rhythm | Review | Vers…]` horizontally clipped, header scrolled away, content cut mid-word.
After: right dock = `Inspector · Craft · History` (three tabs that always fit); bottom shelf = `[Timeline ▾ lanes: Sections · Threads · Promises · Reels] [Findings: 12 · Filler 4 · Echoes 3 …]`; left Navigator = `Sections · Clips · Materials · Cuts`. Rhythm is a lane under the manuscript, where a rhythm strip belongs.

**Sketch 3 — the File menu (F3/F10):**
Before: 11 rows, no shortcuts, two rows running one handler, project backup unreachable from home.
After: `New ▸ ⌘N · Open recent ▸ · Save ⌘S · Duplicate · Rename… · Export ▸ · Back up library… · Restore library… · Version history ⌘⌥V · Delete… · Close ⌘W` — accelerator column in faint mono, every row does what it says, present (greyed where inapplicable) on every screen.

---

_Companion artifacts: `ui-audit-prompt-v2.md` (the reusable enhanced audit prompt) · the five subagent reports informed every table above. Nothing in the app was modified by this audit._
