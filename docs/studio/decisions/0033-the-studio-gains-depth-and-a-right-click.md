# ADR 0033 — The studio gains depth, and a right-click

- **Status:** Accepted. Its last Consequence rewritten 2026-09-25 for ADR 0237's C-4: a right-click row that cannot act is left out.
- **Date:** 2026-08-17
- **Phase:** N5 of the next build sequence (`roadmap.md`; `docs/_archive/2026-09-11/next-phases-proposal-2026-08-17.md`, archived 2026-09-11 §N5, decisions **D2** and **D4**)
- **Builds on:** ADR 0003 (non-modal, one continuous page), ADR 0004 (honest labelled values, never a verdict), ADR 0013 (**the containers and their budgets — menus ≤6, status bar ≤6 slots, shelf ≤2 tabs**), ADR 0017 (Held Beats as declared silence), ADR 0024 (**the mock-frame drawing law, whose deferred list this revisits**), ADR 0030 (Shorts speak one language)
- **Supersedes:** nothing. It **revises three written rules deliberately**, each named below so it is a decision and not a drift: the status bar's in-code "No buttons" comment, ADR 0024's deferral of a Home preview surface and neighbour tiles, and design audit §B's never-touch list (honoured for elevation, revised for material). No data model, no persistence, no undo route and no container changes.

The proposal said this phase needed no ADR. It gained one because three of its six pieces turned out to change a written rule rather than merely execute one, and this project's discipline is that a rule is revised in the open or not at all.

---

## 1. Depth is a hierarchy, and the hierarchy has three levels

### What was measured

The probe (`reference/ui-depth-and-context-menu-probe-2026-08-16.md`) and the design audit (`reference/design-audit-56watt-2026-08-17.md` §A) agreed, and the audit measured it exactly: the three persistent docks carried `--w-surface-page`, **the identical RGB value as the page behind them**, separated only by a 12%-opacity hairline. The cards inside them were worse — `.ed-insp-card` and `.ed-timeline-card` used the *page* token too, so a card had **zero** lightness lift from its own dock. Eleven `box-shadow` declarations existed and every one was on an overlay; not one had ever made a persistent panel read as an object.

The studio was not sloppy. It was flat.

### The recipe, and the three places it was not followed literally

§B's six steps ship substantially as written: a new `--w-surface-ground` under `.ed-root`, the docks moved to `--w-surface-card`, a two-layer `--w-shadow-panel`, an 8px inset so the ground shows *through* the gap, a 1px top light edge on dock headers only, and sunken cards with their borders dropped.

There are **three deliberate departures**, each recorded in its own section below: the bar material, against the never-touch list (§1); the shadow values, tuned as §B itself instructed (§1); and Findings rows, which §B step 6 names among the cards to sink and which are deliberately left flat (Consequences).

§B also fixed a hard never-touch list — the canvas, the project bar and the menu bar — written against an earlier attempt that "implemented depth WRONG and looked terrible". §B does not say which of its five "what must NOT happen" rules that attempt broke; spraying one shadow value on everything is the second of the five, and naming it as the cause is this ADR's inference, not the audit's finding.

**That list is honoured for elevation and revised for material, at the owner's direction, and the distinction is the whole of the decision.** Built literally, the result read as fake, and the reason was measurable: the menu bar, the project bar, the canvas *and* the status bar were all one flat `--w-surface-card`, so they fused into a single pale field and the ground survived only as thin strips in the dock gutters. Shadows with almost no visible ground to fall on read as painted on.

The fix is not a shadow on the bars — that is precisely the sprayed-depth mistake. It is the treatment this product's own endorsed feel target already uses. `reference/final-feel-mockup.html` never casts a shadow on a persistent PANEL or BAR inside its window — its floating pieces, the clip card and the takes badge, do carry one: its title bar is `linear-gradient(--surface, --paper)` and its toolbar the same idea inverted, each over a hairline. That gentle vertical falloff is the classic toolbar material, and its whole job is to say "lit from above, and made of something". Measured consistently in CIE L*, the mockup's step (#FCF8F0 → #F7F1E6) is ~2.4 points and card → page here is ~2.8 — the same order (the audit's own §A table states the latter as 3.3, which is HSL; the two scales must not be mixed) — so `--w-surface-bar` is a translation of the endorsed mockup into the Warraq tokens, not an invention.

So the studio now has **three levels, and each is internally identical**:

| | background | corners | shadow | gap |
|---|---|---|---|---|
| **Frame** — menu bar, project bar, status bar | `--w-surface-bar` gradient | square | none | none |
| **Panels** — Navigator, Properties, Shelf | `--w-surface-card` | `--w-radius-card` | `--w-shadow-panel` | `--w-space-2` |
| **Paper** — the manuscript | `--w-surface-card` | square | none | none |

The canvas keeps **zero** shadow, **zero** radius change, **zero** border and **zero** margin — every elevation rule §B set for it, intact. It is the reference plane the panels rise above, and it is still paper.

### The shadow was tuned, because the audit said to and the first pass did not

§B gave starting numbers and said in the same breath that they were "a starting point… not a pixel-perfect spec; tune against the ground color chosen in step 1, not in isolation." The first pass copied them verbatim. Measured afterwards: the existing shadow tokens are cast in `rgb(28 27 26)` — 4% saturation, effectively neutral — while the endorsed mockup's shadow is `rgba(53,38,20,…)` at 45%. A neutral-grey shadow over a warm cream ground reads as dirt on the paper rather than as an absence of light. `--w-shadow-tint` names that brown once, and both layers gained the mockup's negative spread, which keeps a large blur soft without washing a grey halo across the gap.

### What this does not touch

No ADR is implicated by the surface work itself: ADR 0013's containers, ADR 0003's continuous page and ADR 0004's honest labels are about behaviour and truthfulness. The recipe changes zero data, zero interaction and zero copy. New tokens live in `packages/ui/src/base.css` beside `--w-line-control`, never in the generated token file.

---

## 2. Right-click: the studio menu where it is better, the browser's where it is not

**Option C of the probe, unchanged.** In the manuscript the studio menu appears only on a real selection; a caret right-click stays native.

The objection the probe raised is the reason, and it is specific to a writing tool: overriding right-click over prose destroys the browser's spellcheck menu — the suggestion list, "Add to dictionary", "Look up" — and a page cannot re-create them. For a studio whose main surface is prose in two languages that is a real loss. A selection is when the studio has something better to offer; a caret in a misspelled word is when the browser does. C is the only option where each menu appears exactly when it is the more useful one.

Four surfaces get a menu — a manuscript selection, a section row in the tree, a panel header, a deliverable row — and there is deliberately **no catch-all**, because a menu that appeared everywhere would swallow the native one on fields and research text, where the browser's is better.

### The rule that must hold, and how it is enforced rather than intended

> A context menu is never the ONLY route to a command.

That is the comment-discoverability failure (NOW, 2026-08-15) restated. Every row in `app/contextMenus.ts` is a command **id** resolved out of the one registry at render time, and an id with no command is silently dropped rather than drawn — so nothing enforces the rule at the type level. What enforces it is the test: `contextMenus.test.ts` asserts for every id that it resolves *and* that its `menu` is non-empty, which is what puts it in the menu bar and (the palette lists exactly those) in the palette. A context-menu-only command fails the build.

Two implementation findings worth keeping, because both were invisible until a real browser was driven:

- **The option-C test reads ProseMirror's selection, not the DOM's.** `window.getSelection()` reports `isCollapsed: true` on visibly-selected words: the right mousedown collapses the DOM selection before `contextmenu` fires, and ProseMirror draws some selections from its own state with no DOM range at all. Gating on the DOM meant the studio menu never appeared for the exact gesture it exists for.
- **The menu must not listen for `contextmenu` to close.** React flushes the mount effect before the real browser event finishes bubbling to `document`, so the listener heard its own opening right-click and shut the menu in the same gesture. `mousedown` already covers dismissal: a right-click elsewhere fires it first, closing this menu, and the `contextmenu` that follows opens the next.

A tree-row menu **picks the row first**, so the labels name what was right-clicked; it is held back for the one commit it takes the shell to see that selection, because a menu whose entire job is naming what you clicked must never name the previous thing.

---

## 3. The status bar gains two toggles — and the "No buttons" rule is revised, not ignored

The comment in `EditorPage.tsx` read:

> The bottom status bar — passive readouts only (the mockup's `.statusbar`): format · save-state · both clocks · length. **No buttons; the Save action stays in the toolbar** (explicit-save model, ADR 0011).

It was doing two jobs. **The half about Save stands, unchanged:** saving is an explicit act with a menu row and ⌘S, and it is not getting a button here. The half that banned buttons outright was never written in any ADR, and it cost something measurable — interaction QA finding 14: Findings has no menu item, no shortcut and no button of its own, so a whole class of writing checks is reachable only by knowing that "Shelf", a word that appears nowhere in the feature's own name, is the container and that Findings is a tab inside it. Design audit §C found the matching gap for the Shelf: collapse it and the app looks exactly as if it never existed.

A status-bar panel toggle is the convention that answers both — VS Code keeps a permanent panel-toggle icon in its status bar at all times, which is the comparator design audit §C actually cites.

**ADR 0013 caps this bar at six slots**, and it holds five (format · save-state · clocks · length · target — save-state and target are the conditional ones). Two more rows would break the budget, so they are **one slot**: a single trailing cluster of panel toggles, which is also how VS Code groups its own — one idea ("what is open"), read as one thing, counted as one. Six stands.

The Findings toggle raises the shelf on Findings and does **not** run the checks: running is its own act with its own Run button, and `View ▸ Review writing` is the row that does both. A reveal affordance that also started work would be doing something its label did not say.

---

## 4. The menu bar goes to convention: six menus

Per the menu audit (`reference/menus-terminology-research-2026-08-17.md` Task 1), measured against macOS HIG, Word, Google Docs, Scrivener, Final Draft, Ulysses, Premiere and Final Cut.

**File · Edit · Insert · Markers · View · Help.**

- **Edit was the junk drawer** — six section-scoped "mark this" rows flat beside Undo/Redo/Find. They split into **Insert** (things that put something into the piece) and **Markers** (things that mark something already in it), which fills the genuinely-missing Insert menu and decongests Edit in one move rather than adding an empty box.
- **File interleaved four promises** — keep it here / one file out / a folder for someone else / the whole project in and out — as near-adjacent rows distinguished only by their labels. Each promise now has its own separator group, so the menu draws the distinction the labels were carrying alone.
- **Tools held one row.** None of the eight ships a one-row menu. `tools.review` folds into View, where `view.toggleShelf` already raises the shelf — and folding it is what frees the sixth slot for **Help**, since ADR 0013 caps the bar at six.
- **Help** appears, holding the command palette (moved from View: a palette is an accelerator *over* the menus, which is why VS Code, Figma, Notion and Linear put it under Help or leave it out) and one honestly-labelled disabled row for N6's Help home.
- **No Window menu.** Not an oversight: there is no multi-window state to manage, and a menu with nothing behind it would break the registry's own disabled-never-hidden law.

**Ids do not move with rows.** `edit.addSection` lives on Insert and `tools.review` on View, both keeping their ids — the same label-only discipline ADR 0023 used for the Video script Format and ADR 0030 for "Short".

**Three of Task 1's recommendations are deliberately not taken**, each because it is a different kind of decision than this phase's brief:
- nesting Version history and Compare under a submenu — a navigation question about whether that second entrance to the History tab should exist at all;
- relabelling `edit.linkSourcePassage` to "Link exact passage…" — a terminology change, the research's own Task 2;
- removing `edit.saveLine` — a product call about a shipped feature's reachability.

One is taken **against** the skeleton: Add and Remove section sit together in Insert, rather than Remove moving to Markers. Removing a section is not a marking action, nothing else in Markers is about sections, and a row's nearest neighbour should be its own opposite.

---

## 5. The shelf: two lanes off, one on, and every card as wide as it is long

Pack data (`packages/packs/src/formats.ts`), per design audit §C (labelled DA-C in the phase proposal, not in the audit itself).

**Dropped, because each was a third rendering of data with two homes already:** `sections` duplicated the Navigator tree *and* the Skim lens (its card even derived the same opening line); `reels` duplicated the Shorts lens *and* the Inspector's own mark.

**Added:** `takes`. The mirror-image case, and interaction QA finding 12's one true gap — every other per-section instrument had a document-wide view and takes had none, being Inspector-only, one section at a time. It reads the same store the Inspector does, counts **kept** takes only (a cut take is still restorable but is not an alternate in play), and lists only the sections that have any.

Threads, promises and held beats stay: the Inspector shows only the *current* section's, so these lanes are the only way to see them across the script. Curves stays as the one genuinely positional strip.

Applied to **all three first-party Formats**, not just the video one: Video script six lanes to five, Short four to three, Newsletter four to three (a newsletter is not cut into Shorts, so `reels` was declaring a mark its writer never makes). None of the remaining lanes is a duplicate. **The sentence Rhythm strip is untouched and still the first row of the tab.** ADR 0013's two-tab budget is not at risk — this is what a tab *holds*.

**Card width is now duration.** Every card was a fixed 13rem, so a forty-second section and a four-second one drew identically. Held Beats already sized by duration and was the one lane that behaved; `--lane-width` is that precedent generalised — one property, one ramp, one clamp. Nothing new is computed or stored: the seconds come from the speaking clock the status bar already shows, at the Format's own tempo, so a card's width and the document's runtime cannot disagree. It is a **proportion, not a measurement**, clamped at both ends; the honest figure stays the labelled clock (ADR 0004).

Synced horizontal scroll across lanes — §C's other "underpowered" item — is **not** built. It is new interaction logic, and §C itself classes it STRUCTURAL.

---

## 6. Packaging gains a Home feed, and ADR 0024's deferred list is revisited

ADR 0024's Not-included section listed **"fake neighbour tiles"** and **"a Home preview surface"**, and the reason was sound: a home feed is mostly other people's videos, and drawing invented titles and view counts around the writer's own would be exactly the fabrication ADR 0004 forbids.

**What changed is the drawing, not the rule.** The neighbours are drawn as plainly empty grey tiles — an empty 16:9 plate and two grey bars where a title and a channel would be, no titles, no channels, no counts, `aria-hidden` because they say nothing — and the frame states in words that they stand for other videos the studio knows nothing about. Every one of ADR 0024's four preview rules holds: truncation still shows itself, nothing false is drawn, the frame says it is a drawing, and a frame is data that never becomes a file.

It answers the one question the other four surfaces cannot: a title that reads well alone reads differently in a grid, competing for the same glance. The writer's tile sits **second of three** for that reason — a tile at the start of a grid is read in isolation, which is the reading the other four already give.

The surface is declared in pack data (`packagingProfiles.ts`); the frame itself is one new branch and one new tile component in `PackagingPreview.tsx`, built on the same shared `TitleSlot` and `ThumbnailFrame` pieces as the other four. ADR 0024's other exclusions — thumbnail images, A/B testing, safe-area guides, hashtags, playlists, publishing, project-level packaging, and **anything that would score, rank, generate or judge the writer's lines** — are **untouched and still refused**.

---

## 7. Scrollbars are quiet at rest and appear on approach

Design audit §D concluded that native scrollbars everywhere is correct and that "a custom-styled scrollbar on every pane is itself a common 'trying too hard' tell". That conclusion is **narrowed, not overturned**, and the distinction is the justification.

§D sits inside a slop/consistency sweep, beside radius counts and focus-ring uniformity. It was arguing against **decoration** — coloured, rounded, branded thumbs — and that argument is accepted in full: nothing here adds a colour that is not `--w-line-strong`, a radius, or a brand. What §D did not examine is **visibility and occupied width**, because it only inspected styling, and it implicitly assumed the discreet macOS overlay scroller. Measured on the running studio, this runtime draws the legacy classic one: **four opaque 15px tracks at once on the default screen and six in Deliverables**, each also taking 15px out of its pane's content width. That is a different defect from decoration, and the fix is subtractive where §D was warning against something additive.

`scrollbar-width: thin` plus `scrollbar-color: transparent transparent`, resolving to `--w-line-strong` on `:hover`, on `:has(:focus-visible)`, and on a JS-set `.is-scrolling`, with a `--w-motion-overlay` transition that `prefers-reduced-motion` already zeroes.

Four decisions inside that, each with a reason:

- **Standard properties only, no `::-webkit-scrollbar` anywhere.** Per css-scrollbars-1, setting `scrollbar-width` or `scrollbar-color` means the UA "must ignore any alternative non-standard means" — the two cannot be combined. The standard side wins because **`scrollbar-color` transitions and `::-webkit-scrollbar-thumb`'s `background-color` does not** (verified live: the standard property interpolated to a real mid-colour; the pseudo-element snapped and created no transition). A fade is worth more than a rounded thumb. It also dissolves the logical-properties tension rather than arguing with it — `::-webkit-scrollbar` is inherently physical, and none is used.
- **`transparent`, not `scrollbar-width: none`.** `none` collapses the gutter, so revealing the bar reflows the content and a mouse-only user loses the drag target permanently. `transparent` keeps both in layout and only stops painting. MDN, the spec and W3C APA all warn against `none` by name.
- **JS for the scroll trigger, and only that.** The spec explicitly declines to define "any animation thereof, such as fading or sliding in/out of view"; the `::scrollbar` pseudo-element that would have allowed it was proposed and rejected (csswg-drafts#4547), and the shipped `scroll-state()` query latches on a direction with no idle reset. So one delegated capture listener sets a class and removes it 700ms later. Hover and focus reveal are pure CSS.
- **`:has(:focus-visible)`, not `:focus-within`.** `:focus-within` is sticky: a pane merely clicked once would hold its scrollbar open indefinitely, re-creating the complaint for whichever pane was touched last.

The **manuscript is included**, against the researched recommendation to exclude it as "paper is never chromed". The depth doctrine's never-touch rule is about *elevation* — shadow, radius, border — and quieting a scrollbar adds none of those; it removes chrome from the writing surface rather than adding it, which is the same direction the doctrine points. It was also the single most prominent of the four permanent tracks, on the surface the writer looks at all day.

**§D's own cited exception is retired as dead code.** `properties.css` set `scrollbar-width: thin` **and** a `::-webkit-scrollbar` block asking for a 4px track — and Chrome has ignored the latter since v121, for the normative reason above. Measured before removal: the strip rendered a plain 12px native scrollbar, not the 4px its comment described. The shared rule gives it, for the first time, the near-invisible-at-rest behaviour that comment always intended.

**Accessibility, honestly.** The one arguable criterion is WCAG 1.4.11: styling a scrollbar forfeits the "appearance determined by the user agent" exception, and the question is unsettled upstream (w3c/wcag#4413). Mitigations: the gutter and drag target never leave the layout, keyboard scrolling is untouched, and the reveal fires on `:has(:focus-visible)` so a keyboard user keeps the thumb visible. **Not done:** auto-hide while the pointer rests over a pane (hover deliberately holds it), reclaiming the gutter entirely, and reading the OS "always show scrollbars" preference — all named rather than silently skipped.

---

## Consequences

- **A card sunk rather than raised.** `.ed-insp-card` and `.ed-timeline-card` become recessed wells rather than raised cards, because the dock is already the raised object and stacking a second raised thing inside it would flatten the hierarchy again. This is not a new idiom — it is the "flat field, no resting edge" rule the studio already applies to every text input, applied to a second family.
- **§B's list names "Findings rows" among the cards to sink; they are deliberately left flat.** `properties.css` says in its own comment that they are "a flat row, hairline-separated — a list you scan, not a stack of cards", and sinking a scan-list would be §B rule 2's sprayed-effect mistake. One real bug surfaced there and is fixed: their hover was `--w-surface-page`, which *was* the shelf's own background, so the hover tinted a surface with its own colour and showed nothing.
- **`.no-shelf` joins `.no-navigator` and `.no-properties`.** The right dock leaves its block-end gap to the shelf, so with no shelf it must take that edge back or touch the window frame. Stated as a class rather than inferred from the DOM, so the rule says what it depends on.
- **`ContextMenuKind` lives beside the renderer, not beside the specs.** The editor page must name a kind when it reports a right-click, and ADR 0002's layering forbids it importing from `app/` — the same direction `commands.ts` already reaches for `MenuBarMenu`.
- **`TimelineLane` gains `'takes'`; `'sections'` and `'reels'` stay in the union.** A Format may still declare them and a document on disk may carry them; no first-party Format asks for them any more.
- **A right-click menu leaves out a row that cannot act, as Apple's and Microsoft's context-menu rules say; Cut, Copy and Paste, a standard Delete or Rename, and a control a role cannot use stay greyed with their reason** (ADR 0237's C-4 and ADR 0236 §2a). The page's menu follows it since 2026-09-25; the project tree's, the panel headers', the deliverables' and the library cards' menus follow their records in `reference/patterns/` when they are rebuilt, and until then keep the old rule, greyed and never hidden.

## Evidence

- 710 core tests and 706 Studio tests, all workspace typechecks, Studio ESLint and Stylelint, the production build, the Feature Register guard, and `git diff --check`.
- New guards: `contextMenus.test.ts` (five, including the parity rule and D2's exact five-command order), the Takes-lane and duration-width groups in `TimelineLanes.test.tsx`, and the empty-neighbour guard in `PackagingView.test.tsx`.
- A fresh-browser walkthrough in English and Arabic at **1280px, 700px and 420px**, with zero horizontal overflow measured at each (`documentElement.scrollWidth === innerWidth`) and every panel seam confirmed at 8px. Recorded in `reference/studio-chrome-walkthrough-2026-08-17.md`.

## §3 addendum — 2026-08-21: the Navigator and Properties docks join the toggle cluster

The owner's test pass asked why the panel controls are scattered ("why don't we have all
the buttons in one place"). The research
(`research/view-switchers-and-window-chrome.md`, "Where dock and panel toggles live")
found the convention: VS Code, Xcode and Ulysses cluster EVERY panel toggle in ONE group
at ONE chrome end, internal order tracking each panel's position — Xcode's three are one
row ordered left-panel/bottom/right-panel. The studio's status-bar cluster already
followed the pattern for six lenses + Shelf + Findings; the two docks were the odd ones
out, reachable only through the View menu and their own collapse chevrons — no way back
short of the menu once hidden.

**Shipped:** a Navigator toggle at the cluster's leftmost slot and a Properties toggle
at its rightmost (position-tracking order: left panel | lenses | bottom | right panel),
icon-only like their siblings, running the SAME state the registry rows
`view.toggleSections`/`view.toggleProperties` run — one fact, one home. Labels follow
the cluster's own precedent (static noun + `aria-pressed`; the brief's assumed dynamic
Show/Hide wording exists nowhere in the codebase and was correctly refused by the build
agent). Two icons joined `shared/icons.tsx` — the near-universal panel glyph (a
rectangle with its leading/trailing third filled), cited to VS Code's side-bar buttons
and Xcode's Navigator/Inspector cluster. Neither toggle ever greys (the docks exist on
every view — the Materials toggle's own recorded posture). The owner's "put Properties
where Findings is" was weighed and answered by the evidence: one cluster holds ALL, in
position order — nothing is swapped out.

Ten toggles now, order pinned by test with the research cited. No `FR-U###` row moved.

**Owner decision, same day (2026-08-21):** the Navigator toggle moved from the cluster's
leftmost slot to the status bar's LEADING corner — the owner's call, made with the
evidence in hand and over the one-cluster majority (VS Code/Xcode/Ulysses). The minority
family it follows is real and citable: Scrivener's binder toggle and Final Cut's sidebar
control both put a left panel's control at the left edge, beside the thing it controls.
Properties keeps the cluster's trailing slot, so the bar's two corners mirror the two
docks. The cluster holds the remaining eight. Verified live: Navigator is the bar's
first child at its leading edge, Properties at its trailing edge, both 16px in.

## §2 addendum — 2026-08-27: the menu's focus restore yields to a command's own focus move (register row 46)

**The report (owner, second live-review batch):** right-click a selection to annotate
it and "the page jumps and the cursor goes back to the top of the page; when you try
again it works."

**What was suspected, checked, and cleared.** The register's own guess was the
hidden-until-measured-frame family (ADR 0044's addendum): a menu mounting unmeasured at
the viewport's top-left and taking focus there. Measured in real Chromium, that whole
path HELD: the menu renders `visibility: hidden` until placed, the first-row focus is
gated on `placed`, and the first open never scrolled at all (manuscript scroller
1483 → 1483, menu at the pointer). The placement discipline was not the defect.

**The measured mechanism.** The jump happens one step later, on the first ANNOTATE.
A focus timeline in real Chromium pinned the order: activating **Add comment** closes
the menu and mounts the comment composer in ONE React commit — `onClose()` only queues
the state update while `item.run()` executes synchronously, so unmount and mount
share the commit. In that commit the composer textarea's `autoFocus` fires during the
commit phase; the menu's close-time focus RESTORE was an unconditional passive-effect
cleanup, which React runs AFTER — so it stole the keyboard straight back out of the
field the writer had just asked for. With the document selection then living in the
textarea, Chromium answers the contenteditable's re-focus by placing the caret at its
START and scrolling the manuscript to the top (measured: scrollTop 1483 → 48, the
caret on the document title; ProseMirror then reads that caret and collapses its own
selection to the start). The second try never jumped because the composer was already
mounted and `autoFocus` fires only on mount — which is exactly why the defect read as
intermittent. The comment the old code carried — "activate() closes BEFORE it runs, so
the restore happens first and the command's own focus lands after it" — was a claim
about React's commit order, and it was false.

**The fix, at the seam.** In `ContextMenu.tsx` (the ONE implementation every consumer
uses — the right-click menu, the stacked-marks chooser, the toolbar kebab), the
close-time restore now:

1. **runs only when the keyboard would otherwise be stranded** — if focus already sits
   on a real, connected element when the cleanup runs, a command put it there on
   purpose and the restore stands down;
2. **never scrolls** — the restore focuses with `preventScroll` and drops the reveal
   call, because a menu closes on any scroll, so its restore target cannot have left
   the screen, and "closing a menu never moves the page" is now a guarantee.

The dismissal rules in §2's findings list are unchanged (mousedown-close, no
`contextmenu` listener, Escape); the stranded case still restores exactly as before.

**Proof.** Red first on the pre-fix bundle in `e2e/selectionContextMenu.spec.ts`, all
three engines: Chromium 1750 → 48, WebKit 1750 → 48, Firefox 1751 → 1684 (Firefox's
gentler flavour of the same steal). Green on all three after. jsdom cannot prove any
of this (no layout, no real focusability — HANDOFF constraint 7, blindness 6), so the
component test pins the invariant instead: `ContextMenu.test.tsx` asserts both
directions of the restore by `document.activeElement` identity, and its yield case
fails against the pre-fix component. The first-open placement contract (scroller
still, menu at the pointer) rides in the same e2e test as its own positive control.

**F9 closed by measurement (2026-08-28).** The register's found-item F9 — with a menu
open, a second right-click elsewhere nudged the manuscript ~90px and the new menu
dismissed itself on that scroll — was sighted by probe V3 DURING this addendum's own
diagnosis, before the fix above took its final shape (the conditional, `preventScroll`,
no-reveal restore). Reproduced faithfully at HEAD — a menu open on a selection below
the fold, a second right-click on a different visible paragraph — the page holds still
and exactly one menu (the new one) is on screen, in Chromium, Firefox AND WebKit. The
mechanism the fix closed (a focus restore that could scroll) was F9's too. The gesture
is now PINNED so it cannot quietly return: `e2e/selectionContextMenu.spec.ts`'s
second-right-click test, kept green as a regression guard rather than deleted with the
sighting.
