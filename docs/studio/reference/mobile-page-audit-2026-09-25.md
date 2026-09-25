# Writing on the page, on a phone: the audit of today's shell (Pass B)

**Provenance:** Opus 5.5 · subagent (Pass B of three) · 2026-09-25, finished 2026-09-26. Read only.

**What it covers:** every element of today's shell that sits in Pass B's part, the page, marked **kept**, **changed** or **gone** against the records in `patterns/` and the journey file `mobile-page-journey-2026-09-25.md`.
- Pass A's part (the top bars, the tab bar's contents, the Menu sheet, the Navigator, the Inspector and the Shelf as areas, the library) is named only where the page meets it.
- Pass C's part (the prompter, Preview, Side by side, Cuts, version history) is named only where the page meets it.

**Evidence:**
- the code, at HEAD `4c9b4f10` plus the working tree, re-read 2026-09-26;
- the main session's walk, `reference/first-hand-phone-walk-2026-09-25.md` (375 by 812, touch), cited as [walk];
- its Arabic walk, `reference/first-hand-arabic-walk-2026-09-25.md`, cited as [ar-walk].

`EditorPage.tsx` is being edited by other sessions (C-4 landed between two reads of this pass), so its line numbers move. Each is given as read.

**The rule for every change:** behind the compact class (`useCompactShell`, `(max-width: 37.5rem)`, `shared/useCompactShell.ts`) or `pointer: coarse` / `hover: hover` (AC-0.1). The desk is untouched.

## 1. The frame around the page

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 1.1 | the viewport meta, `index.html:28`: `width=device-width, initial-scale=1, viewport-fit=cover` | the keyboard shrinks only the visual viewport on every engine; nothing reacts | **changed**: add `interactive-widget=resizes-content` (Chrome 108, Firefox 133, Samsung 21; ignored by Safari) | journey Part 10.2 step 2 |
| 1.2 | `.ed-root { block-size: 100dvh }`, `editor.css:18` | on iOS it keeps its height when the keyboard rises, so the page's lower part and anything at the bottom sit behind the keyboard | **changed** at compact width: the root follows `visualViewport` height and `offsetTop` | journey Part 10.2 step 1; `the-bar-above-the-keyboard.md` Placement |
| 1.3 | no `visualViewport`, VirtualKeyboard or `interactive-widget` code anywhere in `apps/studio/src` or `index.html` (searched 2026-09-26) | — | **changed**: `visualViewport` used once, for the frame; VirtualKeyboard stays unused | journey Part 10.2 step 3 |
| 1.4 | the recovery banner, `EditorPage.tsx:5315-5334` (`.ed-banner`, `editor.css:287`), rendered "below the formatting toolbar" | its sentence and two buttons wrap to 129px, and the page starts at y 326, 40% down the screen [walk] | **changed**: it must not stand above the first line at 129px. Its phone form is Pass A's (opening a project), and no source was found | journey Part 0.3 point 5; open point 14 |
| 1.5 | the desk formatting toolbar at the top of the manuscript, `canvas/ProseCanvas.tsx:1064` (`<FormattingToolbar`), `.pc-toolbar` `canvas.css:357` | a third bar, 37px, at y 112 to 149 under the Menu bar and the project bar [walk]; it has no compact branch | **changed**: not drawn at compact width; its controls move to the bar above the keyboard and its Format sheet | `the-bar-above-the-keyboard.md` |
| 1.6 | the tab bar, `EditorPage.tsx:6078` (`{isCompact && <MobileTabBar …/>}`), `MobileTabBar.tsx:31-35`, `mobileTabBar.css:13,25,37` | stays up while typing, 52px plus the safe area [walk] | **changed** for the page: hidden while the page has focus and the bar shows. Its contents are Pass A's | M3 toolbars; Obsidian; journey Part 0.3 point 3 |
| 1.7 | the body's reserve for the tab bar, `editor.css:480` (`padding-block-end: var(--w-mobile-tabbar-h)`) | reserved even while typing | **changed**: follows 1.6 | as 1.6 |
| 1.8 | the status bar hidden, `editor.css:506` (`.ed-statusbar { display: none }`), whose comment says its readouts "need a mobile home in a later phase" | the lens toggles, word count, runtime and save state have no home at compact width | **kept** hidden on the page. The lenses move to View options (row 10.1); the facts are Pass A's | journey Part 9.3 |
| 1.9 | the 600 to 768px naive stack, `editor.css:374-421`, and its 20rem to 50vh left dock, `editor.css:774-778` | a body scroll with the page's scroller inside it on tablets in portrait and in split windows; the Navigator a 406px box on the phone [walk] | **changed**, Pass A's (the tablet layouts; the Navigator). For the page: one vertical scroller | HIG scroll views, "Avoid putting a scroll view inside another scroll view with the same orientation" |
| 1.10 | `app/mobile.css:25` (`--w-touch-target: 44px`) and `:33-37` (`overscroll-behavior: contain` under `pointer: coarse`) | the token exists; no editor surface applies it (only `app/mobile.css` and `library.css` hold any `pointer: coarse` rule) | **kept**, and applied to every control in rows 2 to 9 | AC-5.1 |

## 2. The page itself

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 2.1 | the page's scroller, `.ed-ms-scroll`, `editor.css:1090-1095` (`overflow-y: auto`) | the one vertical scroller at compact width | **kept**, pending K8 and K11. Whether the document itself should scroll at phone width is open | journey Part 10.2 step 5; open point 7 |
| 2.2 | the column, `.ed-column`, `editor.css:1099-1105` (`padding-inline: var(--w-space-8)`, 32px each side) | with the comment lane, 263px of text on a 375px screen [walk] | **changed** at compact width: the column's inline padding comes down to 16px | journey Part 0.3 point 2 (M3's 16dp, the one number on file) |
| 2.3 | the comment icon lane, `comments/comments.css:15-24` (`--ed-comment-icon-lane: 48px`; `padding-inline-end` on `.ed-ms-scroll[data-comment-lane='minimize']`) and `.ed-comment-margin[data-view='minimize']` `:34-36` | 48px of the page's end edge given to icons | **gone** at compact width: highlight only | `a-comment-on-a-phone.md` |
| 2.4 | the page's hints, `CANVAS_EDITOR_ATTRIBUTES`, `canvas/useProseCanvas.ts:676-692` (`autocapitalize: 'sentences'`, `enterkeyhint: 'enter'`; spell-check and autocorrect left to the browser "DELIBERATELY") | right for a long-form page | **kept**; AC-4.5's "autocorrect/spellcheck on" is updated to the build | journey Part 10.4 |
| 2.5 | each paragraph's `dir`, `packages/core/src/canvasSchema.ts:148-159` (`'' → dir="auto"`); the title `:80`; the heading's text span `:123` | right | **kept** | `the-caret-and-selection-handles.md` |
| 2.6 | the bold and italic parse rules, `canvasSchema.ts:222-240` (`markSpec` with `parseDOM: [{ tag }]`; `strong`, `em`, `u`, `s`) | the iOS edit menu's own bold may write `<b>`, which no rule reads | **changed** if K2 shows `<b>` or `<i>`: a parse rule for each | `the-edit-menu-on-a-selection.md` row 7 |
| 2.7 | the Focus lens, `canvas/focus.ts` (the caret's paragraph lit) | reachable only through the Menu sheet | **kept**; reached from View options | journey Part 9.3 |
| 2.8 | the "@" and "/" menus, `app/contextMenus.ts:426` ("Sources and actions") and `:495` ("Commands"), `canvas/AtMenu.tsx` | typing "@" or "/" on a phone keyboard opens them at the caret; where they stand with the keyboard up is not verified | **kept**, as typed doors. Notion drops "/" on mobile [NOT-EDIT]; the studio's "+" on the bar is the touch door to the same acts. Their placement is checked with K1 | `the-bar-above-the-keyboard.md` row 6 |

## 3. Formatting and the studio's acts

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 3.1 | the toolbar's buttons, `.pc-toolbar-btn`, `canvas.css:383` (1.75rem, 28px) | 28px under touch | **changed**: the phone's bar at 44px; on a tablet the same toolbar at 44px under `pointer: coarse` | AC-5.1 |
| 3.2 | B, I, U, S, the emphasis mark (`shared/commandFacts.ts:200-212`), Highlight and Text colour with their swatch menus (`canvas/FormatMarkControls.tsx:91-94`, `:205`) | at the top of the screen | **changed** in place: B and I on the bar; all in the Format sheet in the desk's order and words | `the-bar-above-the-keyboard.md` rows 2 to 4 |
| 3.3 | the direction pair, `FormattingToolbar.tsx:153-154` ("Right-to-left text direction", "Left-to-right text direction") | 1 tap at the top | **changed** in place: in the Format sheet, 2 taps at the bar (owner's open point 3) | same, Differences row 2 |
| 3.4 | "Link source passage" (`FormattingToolbar.tsx:383`), "Add comment" (`:398-405`) and the five act icons (`ACTION_ICONS`, `:132`), folded into "More actions" (`:463`, `shared/overflowCollapse.ts`) at 375px | 3 taps from the top, behind a kebab | **changed**: "Add comment" on the bar; the rest in the "+" sheet with their command labels | same, rows 5 and 6 |
| 3.5 | the toolbar's focus keeping, `onMouseDown` preventDefault, `FormattingToolbar.tsx:365` and on | on desk it keeps the selection; on touch unverified | **kept**, verified by K3 on the bar | same, Focus |
| 3.6 | the APG toolbar role and name, `FormattingToolbar.tsx` `aria-label="Formatting"` | — | **kept** for the bar | same, Differences row 1 |

## 4. Selecting and the menus over it

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 4.1 | the editor's one `contextmenu` handler, `EditorPage.tsx:4632-4722` (opens 'manuscript' when `hasSelection && preferences.rightClick === 'selection'`, `:4722`), bound at `:5368` | never fires on iOS; on Android a long press may open the studio's menu beside the system's toolbar (K4) | **changed**: the manuscript menu does not open when the event comes from a touch; a mouse or trackpad secondary click opens it as on the desk | `the-edit-menu-on-a-selection.md` Differences row 2 |
| 4.2 | the system's edit menu and handles | the system's | **kept**, untouched | `the-edit-menu-on-a-selection.md`; `the-caret-and-selection-handles.md` |
| 4.3 | the Menu sheet's Edit group, `MobileMenu.tsx` (Pass A), with Cut, Copy, Paste and the desk's greyed Paste reason (`the-edit-menu.md`) | its reason points at a keyboard shortcut | **changed** (Pass A's surface): Paste stays greyed with a phone reason, whose words wait on the record | `the-edit-menu-on-a-selection.md` Differences row 4 |

## 5. Undo and redo

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 5.1 | Undo and Redo in the Menu sheet only (`commands.ts:1270`, `:1281`) | 2 taps and a scroll from the top | **changed**: on the bar (1 tap); in the page's overflow with the keyboard down (Pass A) | `undo-and-redo-on-a-phone.md` |
| 5.2 | the native history route, `useProseCanvas.ts:221-236` (`routeNativeHistoryInput`), wired at `canvas/ProseCanvas.tsx:861-862` | reaches the studio's stack if Safari sends `historyUndo` | **kept**, verified by K7 | HIG undo and redo |

## 6. Moving through the document

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 6.1 | no position cue while writing (the status bar hidden, row 1.8) | none | **changed**: the position control at the page's foot, reading the scroll-spy the tree already has (`EditorPage.tsx:3080-3084`, `visibleSectionId`) | `jumping-through-a-long-document.md` |
| 6.2 | the jump to a section, `EditorPage.tsx:2137` (`scrollIntoView({ behavior: 'smooth', block: 'start' })`) | used from the tree | **kept**, used from the outline sheet | same |
| 6.3 | a tree row on the phone sends the phone back to the page, `EditorPage.tsx:5445-5447` (`'reveal'` goes to the Inspector) | 2 taps and a screen change to reach a section; the tree a half-height box with 32px rows [walk] | **changed** for the page: the outline sheet holds this document's sections; the Navigator (Pass A) holds the project | same |

## 7. Find

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 7.1 | the find bar, `FindReplaceBar.tsx:108` (`role="search"`, "Find and replace"), placed above the manuscript (`EditorPage.tsx:5339`) | at the top of the screen, under the three bars | **changed** at compact width: docked above the keyboard in the bar's place; on a tablet it stays at the top | `find-on-a-phone.md` |
| 7.2 | the field, `FindReplaceBar.tsx:129-132` (`type="text"`, "Find in document") | a plain Return key | **changed**: `inputmode="search"`, `enterkeyhint="search"` | AC-4.5; HIG virtual keyboards |
| 7.3 | the buttons, `.ed-find-btn`, `editor.css:1218-1226` (24px) | 24px under touch | **changed**: 44px under `pointer: coarse` | AC-5.1 |
| 7.4 | "Match case" (`:143-147`) and "Show replace" / "Hide replace" (`:117`) as two buttons | fit on the desk's row | **changed** at compact width: one "Find options" control holds both (vocabulary check) | `find-on-a-phone.md` row 6 |
| 7.5 | "Previous match", "Next match", "Close find and replace" (`:156-182`), "Replace with" (`:195-198`), "Replace all" (`:219`) | — | **kept** words | same |
| 7.6 | no ⌘G or ⇧⌘G on any width | — | open point 12 (a desk change, outside this pass's gate) | UIKit `UIFindInteraction` |

## 8. Sections

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 8.1 | the heading's end padding, `canvas.css:82` (`padding-inline-end: 10rem` on `.pc-heading`, `:69`) | 103px left for a title on a 375px screen; "Payoff beat" wraps [walk]; an Arabic title stands in from its edge [ar-walk] | **gone**, on every width (ADR 0242 §1) | `a-section-heading-on-the-page.md`; `a-section-heading-on-a-phone.md` |
| 8.2 | the heading's `<h2>` with no `dir`, `canvasSchema.ts:122-143` | the line laid out left to right under an Arabic title | **changed** (ADR 0242 §1) | same |
| 8.3 | the rule mark, `.pc-heading::before`, `canvas.css:98` and `:109` | drawn before every heading | **gone** (ADR 0242 §3) | same |
| 8.4 | the tool row, `.ed-section-tools`, `editor.css:1300-1320` (absolute at the top inline-end, `opacity: 0`), revealed by `canvas/marks.css:303-304` (`.pc-section:hover` and `.pc-section.is-caret`) | drawn on touch beside the Hook heading [walk], because `:hover` sticks after a tap | **changed**: `:hover` reveal behind `(hover: hover)`; at compact width one "•••" in flow, revealed by the caret, 44px | `a-section-heading-on-a-phone.md` |
| 8.5 | the tool row's buttons, `.ed-section-tool`, `editor.css:1321` (24px): "Short", "[n] sources", "[n] takes", "+", "×" | 24px, with "×" beside "+" | **changed**: at compact width all move into the section sheet; on a tablet they stay in flow at 44px | same, Differences rows 3, 4, 7 |
| 8.6 | the role's word, the `pc-marker` button, `canvasSchema.ts:126-138` ("[role] — change this section's role") | opens the Inspector's Role select, which on the phone is a full-screen area | **kept** on the page; it opens the role list as a sheet | same |
| 8.7 | the tree's drag, `ProjectTree.tsx:301-319` (HTML5 `draggable`, `dataTransfer`) | whether a touch starts it is unverified (K9) | **kept** on the desk; the phone's outline and the touch tree use pointer events with a hold and a handle | `reordering-in-a-list-by-touch.md` |
| 8.8 | the tree's move pair, `ProjectTree.tsx:446-461` (`.pt-move`), revealed on `:hover` and `:focus-within`, `projectTree.css:384-389` | a hover overlay over the title, with no hover on a phone | **changed**: in the row's "•••" on a phone; always shown under `pointer: coarse` on a tablet; it takes room from the label (ADR 0242 §5) | same |
| 8.9 | Split, Insert, Join in the Menu sheet only (`commands.ts:1698`, `:1724`, `:1740`) | 2 taps and a scroll from the top | **changed**: Split and Insert on the bar's "+"; Join in the section sheet | `sections-on-a-phone.md` |

## 9. Comments

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 9.1 | the margin's own minimize, `comments/CommentMargin.tsx:53` (`EXPANDED_MIN_WIDTH = 960`) and `:354` | icons at the page's end edge | **changed** at compact width: no lane (row 2.3); on a tablet, **kept** | `a-comment-on-a-phone.md` |
| 9.2 | the card and the new-comment box, standing over the page's end edge, `comments.css:66` (`calc(300px - 2 * space-2)`, about 284px), rendered through `EditorPage.tsx:5520` (`<CommentMargin`) | a 284px card over a 375px page; with the keyboard up, possibly hidden (K5) | **changed** at compact width: the thread in a sheet; the box docked on the keyboard | same |
| 9.3 | the Comments tab of the Properties dock (C-4, `PropertiesPanel.tsx`) | the Inspector area full screen, with the desk's header [walk] | **changed** (with Pass A): reached from the page's overflow as a full-height sheet, the same list | same, Differences row 16 |
| 9.4 | "Expand comments" (`commands.ts`, `view.comments.expand`) | can be chosen below 960px | **changed**: greyed with one line of reason on a phone | same |
| 9.5 | names, faces, times, roles' greyed words (C-4; `roleLimits.ts`) | — | **kept** | `comments-in-a-document.md` |

## 10. Views

| # | Element (file:line) | Today on a phone | Verdict | Against |
|---|---|---|---|---|
| 10.1 | the status bar's lens toggles, `EditorPage.tsx:6312` (`.ed-statusbar-toggles`), hidden with the bar | lenses only through the Menu sheet | **changed**: View options from the page's overflow, one choice | `the-page-views-and-focus-on-a-phone.md` |
| 10.2 | View ▸ Editor width, "Standard", "Wide", "Full" (`commands.ts` `view.width.*`) | meaningless at 375px | **changed**: greyed with one line of reason on a phone | same |
| 10.3 | View ▸ Text size, "Standard", "Large", "Largest" (`view.textSize.*`), `data-text-size` on `.ed-root` (`EditorPage.tsx:5368`) | through the Menu sheet | **kept**; in View options | same |

## Where the built shell rescales the desk instead of doing what phone apps do (Pass B's part)

1. The desk formatting toolbar is kept at the top as a third bar, with 28px buttons and a kebab (1.5, 3.1, 3.4). Every phone app read puts it on the keyboard.
2. The tab bar stays while typing (1.6). M3 and Obsidian put the editing toolbar there instead.
3. The column keeps its desk padding and the comment lane (2.2, 2.3), leaving 263px of 375.
4. The heading keeps the desk's 160px end padding (8.1).
5. The section tool row is the desk's hover row, drawn on touch at 24px (8.4, 8.5).
6. The tree's reorder is the desk's HTML5 drag and hover pair (8.7, 8.8).
7. Find is the desk's bar at the top with 24px buttons and a text keyboard (7.1 to 7.3).
8. Comments are the desk's minimized margin with a floating 284px card (9.1, 9.2).
9. The lenses live only in the desk's Menu, now a sheet (10.1).
10. The recovery banner is the desk's row, wrapped to 129px (1.4).
11. The frame is sized to `100dvh`, as on the desk, so the keyboard covers its foot (1.2).

## Dead ends found

1. **Nothing sits above the keyboard.** With the keyboard up, formatting is at the top, and on iOS it may pan out of view (1.5; K1).
2. **The studio's menu over a selection cannot open on iOS** (4.1). "Add comment" and "Link source passage" are then only behind the toolbar's kebab.
3. **Reordering sections on a phone** has no reliable path: HTML5 drag from a touch is unverified, and the move pair is hover-only (8.7, 8.8).
4. **The section tool row's "×" sits 4px from "+", at 24px.** A mis-tap removes a section. Undo exists, but the target is a trap (8.5).
5. **The comment box may sit under the keyboard** (9.2; K5).
6. **No where-am-I cue while writing,** and the tree is a half-height nested box (6.1, 6.3; [walk]).
7. **A tap on the iOS status bar may not reach the page's scroller** (2.1; K8).
8. **The iOS edit menu's bold may be lost** if Safari writes `<b>` (2.6; K2).
9. **"Expand comments" and the column widths can be chosen and do nothing visible** at 375px (9.4, 10.2).
10. **The recovery banner pushes the first line 40% down the screen** (1.4).
