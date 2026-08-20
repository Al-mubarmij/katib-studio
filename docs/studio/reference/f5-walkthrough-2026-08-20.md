# F5 walkthrough — the standard toolbar, in a real browser (2026-08-20)

**This is evidence, not authority.** It records what was checked live for F5 (ADR 0048),
what passed, and what was found on the way — including the findings that are NOT F5's.
Authority is [`NOW.md`](../NOW.md), the roadmap and the ADR.

## Method

- The already-running dev server on `http://localhost:5175`, driven through the in-app
  browser in a **fresh tab** at the native viewport, 1280×720. Every figure below is a
  computed value read live (`getBoundingClientRect` / `getComputedStyle` / attribute
  reads), never read off a screenshot.
- A **Long video** project made through `File ▸ New project ▸ Long video` — its seeded
  Script (Hook / Context / Payoff beat / CTA), real English prose typed into two
  sections, a third section given Arabic prose, one keyword added through the Inspector.
- Text entry used the harness's own `type` action into the focused canvas. **It reaches
  ProseMirror in this build** — see "What the harness did and did not do", below; that is
  narrower than HANDOFF constraint 7 (7) says.
- Shortcut paths (⌘S, ⌘B) were driven the only way that works here: a `KeyboardEvent`
  dispatched with the real `code` (`"KeyS"`, `"KeyB"`) plus `metaKey`, per constraint 7
  (3). Every other press was a real click or a real key at the native viewport.
- Narrow-width behaviour was **measured only** — the viewport was resized and then read
  with JavaScript, with no clicking afterwards (constraint 7 (1)).

## What passed

1. **The toolbar is there, in the stated order, with two separators.** First child of
   `.ed-manuscript`, spanning the PANE (x 232→958) not the reading column (253.5→925.5),
   `role="toolbar"` with `aria-label="Formatting"`, and exactly **one** `role="toolbar"`
   in the document. Reading the DOM in order: **Bold · Italic · Underline │ Highlight ▾ ·
   Text colour ▾ │ Link source passage · Add comment**, with `.pc-toolbar-sep` after
   Underline and after the colour caret.
2. **It hides where the ADR says it hides.** Skim on → `.pc-toolbar` absent; Shorts on →
   absent; Coverage on → absent; Teleprompter on → absent; Packaging showing → absent.
   It stays up under the **Focus** lens, which is right: Focus dims other sections, it
   does not stop you writing.
3. **Tooltips carry name + shortcut.** `Bold — ⌘B`, `Italic — ⌘I`, `Underline — ⌘U`,
   `Add comment — ⌥⌘M`. The two valued kinds carry the swatch instead of a key —
   `Highlight — Green` before any pick, `Highlight — Purple` after one, `Text colour —
   Red`. `aria-keyshortcuts` is set on the four that have keys and the `aria-label` stays
   the bare name.
4. **A greyed button carries its reason, and is not natively disabled.** With the caret in
   a section heading all five marks read `aria-disabled="true"`, `title="Put the cursor in
   the writing first."`, `disabled === false`. Hovering the greyed Link button puts it in
   `document.querySelectorAll(':hover')` with `pointer-events: auto`, so the reason is
   reachable. The Edit menu's own rows say the same sentence for the marks, and Link keeps
   its own, different one ("Select the words in the source's own text first…") exactly as
   ADR 0048 §1 says it should.
5. **Caret formatting works — press, then type.** Caret in Hook's body, no selection: all
   five marks live, Link and Comment greyed with "Select some words inside one section
   first." Clicking **Bold** left focus in the canvas (`ProseMirror-focused`), left the
   caret at offset 82, and set `aria-pressed="true"`. Typing then produced
   `<strong class="w-mark-bold"> This part is bold.</strong>` — **one** `<strong>`, so the
   run continued rather than restarting. Pressing Bold again and typing produced plain
   text in the same paragraph.
6. **`inclusive: false` really is gone.** Typing at the END of an existing bold run merged
   into it: a paragraph that read `<strong>bold words here</strong>` became
   `<strong>bold words here and a plain sentence typed by the harness.</strong>` — one
   node, not two.
7. **A pending mark clears on a caret move.** Bold armed (`aria-pressed="true"`), then a
   click into another section's paragraph → `aria-pressed="false"`, and the next typed
   words landed plain.
8. **The split buttons' wide half applies the right swatch.** On a selection: Highlight →
   `<mark class="w-mark-highlight-green">`, computed
   `background-color: color(srgb 0.180392 0.419608 0.247059 / 0.3)` — a real paint, not
   the browser's yellow. At a caret: pressing Highlight then typing produced
   `<mark class="w-mark-highlight-green"> Green at the caret.</mark>`. Over words that
   already carry the swatch, a press **removes** it rather than swapping.
9. **The ▾ menu, and its three dismissals.** The caret half opens `.pc-swatches`
   (`role="menu"`, `aria-label="Highlight"`) with four `menuitemradio` rows — Green (aria-
   checked), Blue, Teal, Purple — each painted by its own class, no clipping
   (`clientWidth === scrollWidth === 36`). **Escape** closed it and returned focus to the
   ▾ half (`document.activeElement` = "Choose a highlight colour", `aria-expanded="false"`).
   An **outside click** closed it. A **selection change with no click at all** — a `Range`
   set by script — closed it too, which isolates the studio's own third rule from the
   other two.
10. **One swatch memory, four routes.** Purple picked from the toolbar's ▾ menu →
    `w-mark-highlight-purple` on the words and the wide half's tooltip became
    `Highlight — Purple`. Then, on a different word, **Edit ▸ Highlight** produced
    `w-mark-highlight-purple` as well. The two surfaces are reading one memory.
11. **Edit ▸ Text colour paints the studio's red.** On a selection it produced
    `<span class="w-mark-color-red">` computing `color: rgb(166, 52, 42)` — not the "no
    rule behind the class" nothing the ADR says it used to do.
12. **Right-click parity.** Right-clicking a selection opened the "Selection" menu with the
    five mark rows **at the top** — Bold ⌘B, Italic ⌘I, Underline ⌘U, Highlight, Text
    colour — above Add on-screen text / Add quote card / Mark as a Short / Add comment /
    Link source passage. Clicking Italic produced `<em class="w-mark-italic">room</em>`.
13. **The floating bar is the same row.** Over a one-section selection it draws B · I · U ·
    Highlight ▾ · Text colour ▾ in the same order with the same tooltips and the **same**
    swatch memory (`Highlight — Purple` in both bars at once).
14. **Cross-section selection.** Over a selection crossing a break, the toolbar's Link and
    Comment grey with "These need words inside one section — this selection crosses a
    section break." and the five marks stay live — which is correct, a mark is not
    anchored. The floating bar prints the same sentence as a note.
15. **The toolbar's keyboard contract.** Focus on the control before it, one **Tab** →
    Bold. **ArrowRight ×9** walked Italic → Underline → Highlight → Choose a highlight
    colour → Text colour → Choose a text colour → **Link source passage → Add comment** →
    back to Bold, so the two greyed buttons stay in the order. **ArrowLeft** wrapped the
    other way, **Home** → Bold, **End** → Add comment. Exactly one button carried
    `tabIndex 0` at every point, and one more **Tab** left the bar for the Manuscript.
16. **The status-bar cluster is eight, and each works first click.** Focus · Skim · Shorts
    · Coverage · Teleprompter · Materials (icon-only, `aria-label` + `title`) then Shelf and
    Findings (labelled). Every one flipped on the first click; the read lenses are mutually
    exclusive as before.
17. **Pressed state is loud.** `aria-pressed="true"` computes
    `color: rgb(162, 59, 36)` + `border-color: rgb(162, 59, 36)` + an accent tint, against
    `rgb(109, 104, 95)` / transparent / transparent when off. Accent, border and fill —
    three signals, as §8 promises.
18. **With Packaging showing, the five lenses grey and Materials does not.** All five carry
    `aria-disabled="true"` and `title="Go back to the script first."`, none natively
    disabled; clicking one changed nothing. **Materials** stayed live, and pressing it from
    inside Packaging left Packaging, brought the manuscript and its toolbar back, and
    opened the pane — it does what it says. (Where the pane LANDS is a separate finding;
    see 2 below.)
19. **The masthead does not draw an empty band.** On the freshly seeded Script, with no
    keywords, `document.querySelector('.ed-ms-head')` is **null** — no element, not a
    zero-height one. Adding a keyword through the Inspector made it appear as
    `.ed-ms-head.is-bare` with the Keywords control at **x = 285.5**, the same x as the
    document title (285.5) and the same x as the body text (285.5). Aligned to the text
    edge, no rule, no stray band.
20. **Library icons are all sane sizes.** Twelve SVGs on the home screen, measured:
    search 16×16, New project 20×20, every card and project-header button 15×15, the search
    clear button 14×14. Nothing 300×150, nothing inflated. Every icon-bearing control has a
    name (`Rename Script`, `Duplicate Script`, `Delete Script`, `Clear search`, …).
21. **`<svg>` literals live in one file.** `grep -rl "<svg" apps/studio/src` returns
    `shared/icons.tsx`, `app/patterns.test.ts` and `app/accessibleNames.test.tsx` — the one
    icon file plus the two guards' own negative controls. No product file draws its own.
22. **Nothing on the editor screen is nameless.** A walk over 93 controls (buttons, links,
    inputs, menu items, tree rows) found zero without an accessible name once native
    `<label>` association is counted — the four that a naive checker flags are the
    visually-hidden status radios and the target-minutes field, each wrapped in a real
    `<label>`.
23. **Save, reload, reopen — everything survived.** ⌘S (dispatched with `code: "KeyS"`)
    took the status bar to "Saved 8:18 AM". After a full reload and reopening the document:
    `w-mark-highlight-purple` ×2, `w-mark-highlight-green`, `w-mark-color-red`,
    `w-mark-italic` and `w-mark-bold` all still on the same words, and the Keywords control
    still in the masthead.
24. **Arabic.** Arabic prose typed into the Payoff beat computes `direction: rtl` while the
    toolbar computes `direction: ltr` (UI language, as intended). **Caret bold on Arabic**:
    click Bold, type Arabic → `<strong class="w-mark-bold"> هذا النص عريض.</strong>` at
    `font-weight: 650`. **Highlight through the ▾ menu on an RTL run** → Teal applied,
    `w-mark-highlight-teal`, computed teal tint, `direction: rtl` preserved. **The floating
    bar anchors correctly over an RTL selection**: selection centre 852.94, bar centre
    852.94 — identical to two decimal places. Status-bar toggles worked unchanged. A second
    save + reload in a brand-new tab brought back the Arabic teal highlight and the Arabic
    bold run intact.
25. **No horizontal overflow, at any width measured.** `documentElement.scrollWidth ===
    clientWidth` at **1280** (1280/1280), **700** (700/700), **600** (600/600) and **420**
    (420/420). At 700 the toolbar's nine buttons occupy x 16→272.8 and the status bar's
    eight toggles x 362.6→684, both inside the viewport with no internal scroll
    (`scrollWidth === clientWidth` on each). At 420 the toggles still fit (82.6→404); it is
    the readouts that truncate. The one element whose box extends past the viewport is the
    pinned promise strip's text, inside a 114px parent with `overflow: hidden` — clipped by
    design, and it adds no page scroll.
26. **A fresh tab: zero console errors.** After the whole Arabic + English pass in a
    brand-new tab, the console holds three lines: two Vite connection debugs and React's
    DevTools notice. No errors, no warnings.

## Defects found — F5's own

**1. A greyed lens toggle looks exactly like a live one.**

- **What:** in the status bar, `.ed-statusbar-toggle[aria-disabled='true']` is
  indistinguishable from an ordinary un-pressed toggle at rest.
- **Measured:** with Packaging showing, all five greyed lens toggles compute
  `color: rgb(109, 104, 95)`, `background-color: rgba(0,0,0,0)`,
  `border-color: rgba(0,0,0,0)`, `opacity: 1`. The live **Materials** toggle beside them
  computes **the same four values**. The only computed difference in the whole rule is
  `cursor: default` vs `cursor: pointer`.
- **Root:** `editor.css` — the base `.ed-statusbar-toggle` rule already sets
  `color: var(--w-ink-faint)`, and the new `[aria-disabled='true']` block sets
  `color: var(--w-ink-faint)` again. The block's real effect is to cancel the hover
  treatment. The greyed convention was copied from surfaces whose base ink is
  `--w-ink-primary` (`.pc-toolbar-btn`, `.pc-format-btn`, `.ed-menuitem`), where the same
  token genuinely reads as greyed — measured on the toolbar: live `rgb(28, 27, 26)`,
  greyed `rgb(109, 104, 95)`.
- **Why it matters here:** ADR 0048 §8 makes "a toggle that can do nothing says so" one of
  its three honesty rules. The saying is done by `aria-disabled` and the tooltip; the
  showing is not done at all until you hover.

**2. The two ▾ split-button halves are below the studio's own touch-target floor.**

- **Measured:** "Choose a highlight colour" and "Choose a text colour" render **14.4 × 28**
  CSS px (`.pc-format-caret { inline-size: 0.9rem }`). The wide halves are 24 × 28 —
  exactly at the line. Everything else in the bar is 28 × 28.
- **Why it counts:** WCAG 2.2 SC 2.5.8 asks for 24 × 24, and the spacing exception does
  not apply because the wide half is directly adjacent. The studio already applies this
  rule by name — `.ed-statusbar-toggle` carries a comment citing SC 2.5.8 and claims
  `min-block-size: 24px` for exactly this reason — so the new control misses a bar the
  codebase had already set for itself.
- **Same shape, lower confidence:** the `.pc-swatch` menu rows measure 36 × **19.2** px
  each, also under 24 in one dimension.

**3. Three source comments still carry the two claims F5's own research overturned.**

ADR 0048 §1 and §5 say the research pass refuted "the common core toolbar order" and
"a floating bar is a strict subset in the same order", and §3 says the split-button
attribution to Google Docs was corrected (Docs ships plain dropdowns —
`research/toolbars-and-formatting-controls.md` says so in terms). The code still says the
old thing in four places:

- `canvas/FormattingToolbar.tsx:7` — "Order is the cited common core across Docs, Word,
  Pages, Scrivener, Notion and Craft".
- `canvas/FormatMarkControls.tsx:23–25` — "a strict subset of the fixed one, IN THE SAME
  ORDER … (the research base's own 'floating bar is always a strict subset' finding)".
- `canvas/FormatMarkControls.tsx:10` — "SPLIT BUTTONS, which is what Word and Docs both
  ship".
- `canvas/canvas.css:445` — "Word and Docs both give these two a wide half…".

This is the same class of thing §9 records fixing ("two source comments citing a guard
file that did not exist … the comments now say so"). Four more of it survived.

**4. ADR 0048 §7's icon claim does not match the file.**

- §7: "twenty icons, one stroke voice (1.8)".
- Counted: **23** exported icon components. Stroke widths: **1.8** on eighteen, **1.7** on
  `PencilIcon`, `TrashIcon`, `DuplicateIcon`, `SearchIcon`, and **2** on `CheckIcon`.
- The other half of the claim holds: no `<svg` literal outside `icons.tsx` in product code
  (see passed-21), and every icon emits concrete `width`/`height`.

## Findings that are NOT F5's

**5. ⌘B is claimed by two commands, and the Navigator's claim is dead.**

`edit.mark.bold` carries `shortcut: 'Mod+B'` (`commands.ts`, via
`shared/commandFacts.ts`) and `view.toggleSections` carries `shortcut: 'Mod+B'` too.
`commandForEvent` returns the FIRST registry match, and `FORMAT_COMMANDS` is spread in at
line 689 while `view.toggleSections` sits at 1065 — so ⌘B always means Bold. Verified
live: a keydown with `code: "KeyB"` + `metaKey` toggled Bold's `aria-pressed` and left the
body grid at `232px 726px 322px`, unchanged. Meanwhile **View ▸ Show navigator** prints
"⌘B" beside itself. Both bindings exist on `HEAD` (`git show HEAD:…/commands.ts` → line
347 and line 1058), so F5 did not introduce it.

**6. The Materials companion pane can render off-screen.**

- **Measured at 1280×720 with both docks open:** `.ed-stage` is 726px wide;
  `.ed-manuscript` has `min-width: min(100%, 544px)` and `.mr-pane` has
  `min-width: 288px` with `flex-basis: 100%`; `.ed-stage` is `flex-wrap: wrap`. 544 + 288
  does not fit in 726, so the pane wraps below the manuscript and lands at **y 687 → 882**
  with the viewport ending at 720 and `.ed-root` set to `overflow: hidden`. What you see is
  a 33px sliver of a panel behind the status bar.
- **It is a width problem, not a broken pane:** closing the Properties dock takes the stage
  to 1048px and the pane snaps beside the writing at x 864 → 1280, full height.
- **Pre-existing, with an F5 increment:** the layout rules are untouched by this phase.
  What F5 changed is how many ways you can get there — the status-bar Materials toggle
  stays live under a read lens, where the old masthead chip vanished with the masthead, so
  "Teleprompter on, then Materials" is a newly reachable route into the clipped state.

**7. The floating bar's three action buttons use the native `disabled` attribute.**

`SelectionCommentBar.tsx:189, 202, 213` pass `disabled={disabled}` to Add comment,
On-screen text and Quote card. Measured over a cross-section selection: `disabled === true`,
`aria-disabled === null`. That is the construction ADR 0047 §2 and ADR 0048 §4 forbid —
though here the reason is not lost, because the bar prints it as a visible
`role="note"` sentence underneath. Shipped in N1; F5 rebuilt this file and left the action
row as it was. Worth a decision rather than a silent divergence, since the mark row
directly above it in the same component does use `aria-disabled`.

**8. The session-recovery banner covers the new toolbar.**

`.ed-banner` is `position: absolute; z-index: 20; inset-block-start: var(--w-topbar-height)`
— measured y 97.4 → 146.8, exactly over the toolbar's y 97.4 → 134.4. While an "Unsaved
changes from a previous session were found" banner is up, the formatting toolbar is
completely hidden and unreachable by pointer. The banner's CSS is untouched by F5; what is
new is that there is now something important underneath it.

## Smaller things noticed, and not acted on

- **The same command, two tooltips.** The toolbar's Add comment says "Add comment — ⌥⌘M";
  the floating bar's Add comment has `title=""`. On-screen text and Quote card likewise
  carry no tooltip. They are labelled buttons, so nothing is nameless — but the key is
  advertised on one surface and not the other.
- **The two bars hold different action sets.** Fixed toolbar: Link source passage + Add
  comment. Floating bar: Add comment + On-screen text + Quote card, and no Link. NN/g's
  rule ("nothing exists only in the floating bar") holds — both extras also sit in the
  right-click menu — but "strict subset" is not what is on screen, which is the same thing
  defect 3 is about.
- **The Inspector and the toolbar disagree about whether a section is current.** Straight
  after opening a document the caret lands in Hook's body and all five marks are live off
  that caret, while the Inspector reads "No section selected. Scroll to or click a
  section." Two panels, two answers to the same question.
- **After Materials brings you back from Packaging**, the Navigator keeps `is-selected` on
  the Packaging row while Script carries `is-current` + `aria-current="page"`. Correct —
  two different highlights for two different ideas — but easy to misread.
- **Last-used swatch memory is session-only, by design** (`canvas/swatches.ts` says so).
  After a reload the wide half offered `Highlight — Green` again while the purple, teal and
  green marks in the document were all intact. Worth stating plainly, because "swatch
  choices survive a reload" could be read as a promise about the memory.
- **The library search's clear button sits outside the input's focus ring.** Wrapper
  192 → 1088, input 228 → 1044, clear button 1052 → 1076. The ring is on `.library-search__input`
  alone, so it stops short of the ×. Pre-existing; F5 only swapped the inline SVG for
  `CloseIcon`.
- **Getting to a Long video project is not obvious from the home screen.** "New project"
  makes a Blank project with no documents; opening it says "That project has no documents
  yet. Add one to start writing." and the Library row offers no way to add one. The route
  is `File ▸ New project ▸ Long video`. Not a defect — but it cost this walkthrough a
  detour, and it will cost a writer one.
- **Swatch menu rows are readable.** 36 × 19.2px each, 12px type, the colour NAME inside
  the chip, `clientWidth === scrollWidth` so nothing is clipped.
- **The status bar's readouts truncate gracefully** as width drops (Video…, Saved…,
  Reading…, 53 words · …) while all eight toggles stay whole.

## What the harness did and did not do

Recorded so the next session does not re-learn it, and so nothing above is claimed on a
surface that could not support it.

- **`computer.type` DOES reach ProseMirror in this build.** Every sentence in this
  walkthrough — English and Arabic — was typed with the tool's `type` action into the
  focused canvas and landed correctly, carrying stored marks. HANDOFF constraint 7 (7)
  says "synthetic keydowns do not reach ProseMirror"; that is still true of
  `new KeyboardEvent(...)` dispatched from `javascript_tool`, but not of the `type`
  action. No `execCommand` workaround was needed.
- **The DOM is stale inside the turn that changed it.** Reading `aria-pressed` in the same
  `javascript_tool` call that dispatched ⌘B reports the value from BEFORE the React
  re-render. This produced one false "⌘B did nothing" reading, which was only caught by
  re-reading in the next call. **Always read state in a separate call from the action.**
  This belongs on constraint 7's list.
- **Resizing the viewport left the app in a state nobody asked for.** After
  `resize_window`, the project-name rename input was open and focused and a status-bar
  toggle was stuck in its hover colour — a stray click at a rescaled coordinate. Escape
  cancelled the rename with the name intact. Another face of constraint 7 (1): after a
  resize, do not trust pointer state either, not just coordinates.
- **Screenshots are scaled 0.625 from the 1280px viewport** (an 800×450 frame). Click
  coordinates are given in the screenshot frame and multiplied by 1.6 on the way in —
  verified once at the start with a probe listener: a click asked for at (396, 217)
  arrived at (634, 347). Every outcome below was still confirmed from the DOM, never from
  the tool's reported coordinate.
- **Native `title` tooltips cannot be screenshotted here.** "The reason is reachable" is
  claimed on two measurements — the `title` attribute's text, and the greyed button
  appearing in `document.querySelectorAll(':hover')` with `pointer-events: auto` — not on
  a picture of a tooltip.

## Leftovers in the local library

Two, both made or touched by this pass, both harmless and both still there:

- An empty **"F5 walkthrough"** Blank project, created before the Long video route was
  found. Nothing in it.
- The pre-existing **"Untitled Video script"** in the Writing project: its
  unsaved-from-a-previous-session backup was **dismissed** at the start of this pass so the
  banner would stop covering the toolbar. The saved document itself was not changed except
  by the two sentences typed into it before the Long video project existed.
