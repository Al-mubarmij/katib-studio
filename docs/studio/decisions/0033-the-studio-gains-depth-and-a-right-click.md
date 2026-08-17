# ADR 0033 — The studio gains depth, and a right-click

- **Status:** Accepted
- **Date:** 2026-08-17
- **Phase:** N5 of the next build sequence (`roadmap.md`; `next-phases-proposal-2026-08-17.md` §N5, decisions **D2** and **D4**)
- **Builds on:** ADR 0003 (non-modal, one continuous page), ADR 0004 (honest labelled values, never a verdict), ADR 0013 (**the containers and their budgets — menus ≤6, status bar ≤6 slots, shelf ≤2 tabs**), ADR 0017 (Held Beats as declared silence), ADR 0024 (**the mock-frame drawing law, whose deferred list this revisits**), ADR 0030 (Shorts speak one language)
- **Supersedes:** nothing. It **revises two written rules deliberately**, both quoted below so each is a decision and not a drift: the status bar's in-code "No buttons" comment, and ADR 0024's deferral of a Home preview surface and neighbour tiles. No data model, no persistence, no undo route and no container changes.

The proposal said this phase needed no ADR. It gained one because three of its six pieces turned out to change a written rule rather than merely execute one, and this project's discipline is that a rule is revised in the open or not at all.

---

## 1. Depth is a hierarchy, and the hierarchy has three levels

### What was measured

The probe (`reference/ui-depth-and-context-menu-probe-2026-08-16.md`) and the design audit (`reference/design-audit-56watt-2026-08-17.md` §A) agreed, and the audit measured it exactly: the three persistent docks carried `--w-surface-page`, **the identical RGB value as the page behind them**, separated only by a 12%-opacity hairline. The cards inside them were worse — `.ed-insp-card` and `.ed-timeline-card` used the *page* token too, so a card had **zero** lightness lift from its own dock. Eleven `box-shadow` declarations existed and every one was on an overlay; not one had ever made a persistent panel read as an object.

The studio was not sloppy. It was flat.

### The recipe, and the one place it was not followed literally

§B's six steps ship as written: a new `--w-surface-ground` under `.ed-root`, the docks moved to `--w-surface-card`, a two-layer `--w-shadow-panel`, an 8px inset so the ground shows *through* the gap, a 1px top light edge on dock headers only, and sunken cards with their borders dropped.

§B also fixed a hard never-touch list — the canvas, the project bar and the menu bar — and named the failure it was written to prevent: an earlier attempt "implemented depth WRONG and looked terrible" by spraying one shadow value on everything.

**That list is honoured for elevation and revised for material, at the owner's direction, and the distinction is the whole of the decision.** Built literally, the result read as fake, and the reason was measurable: the menu bar, the project bar, the canvas *and* the status bar were all one flat `--w-surface-card`, so they fused into a single pale field and the ground survived only as thin strips in the dock gutters. Shadows with almost no visible ground to fall on read as painted on.

The fix is not a shadow on the bars — that is precisely the sprayed-depth mistake. It is the treatment this product's own endorsed feel target already uses. `reference/final-feel-mockup.html` never casts a shadow *inside* its window at all: its title bar is `linear-gradient(--surface, --paper)`, its toolbar the same idea, each over a hairline. That gentle vertical falloff is the classic toolbar material, and its whole job is to say "lit from above, and made of something". The mockup's step is #FCF8F0 → #F7F1E6, ~2.5 points; card → page here is ~3.3, the same order — so `--w-surface-bar` is a translation of the endorsed mockup into the Warraq tokens, not an invention.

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

That is the comment-discoverability failure (NOW, 2026-08-15) restated. Every row in `app/contextMenus.ts` is a command **id** resolved out of the one registry at render time — the file cannot express a row that is not already a command — and `contextMenus.test.ts` asserts for every id that it resolves *and* that its `menu` is non-empty, which is what puts it in the menu bar and (the palette lists exactly those) in the palette. A context-menu-only command fails the build.

Two implementation findings worth keeping, because both were invisible until a real browser was driven:

- **The option-C test reads ProseMirror's selection, not the DOM's.** `window.getSelection()` reports `isCollapsed: true` on visibly-selected words: the right mousedown collapses the DOM selection before `contextmenu` fires, and ProseMirror draws some selections from its own state with no DOM range at all. Gating on the DOM meant the studio menu never appeared for the exact gesture it exists for.
- **The menu must not listen for `contextmenu` to close.** React flushes the mount effect before the real browser event finishes bubbling to `document`, so the listener heard its own opening right-click and shut the menu in the same gesture. `mousedown` already covers dismissal: a right-click elsewhere fires it first, closing this menu, and the `contextmenu` that follows opens the next.

A tree-row menu **picks the row first**, so the labels name what was right-clicked; it is held back for the one commit it takes the shell to see that selection, because a menu whose entire job is naming what you clicked must never name the previous thing.

---

## 3. The status bar gains two toggles — and the "No buttons" rule is revised, not ignored

The comment in `EditorPage.tsx` read:

> The bottom status bar — passive readouts only (the mockup's `.statusbar`): format · save-state · both clocks · length. **No buttons; the Save action stays in the toolbar** (explicit-save model, ADR 0011).

It was doing two jobs. **The half about Save stands, unchanged:** saving is an explicit act with a menu row and ⌘S, and it is not getting a button here. The half that banned buttons outright was never written in any ADR, and it cost something measurable — interaction QA finding 14: Findings has no menu item, no shortcut and no button of its own, so a whole class of writing checks is reachable only by knowing that "Shelf", a word that appears nowhere in the feature's own name, is the container and that Findings is a tab inside it. Design audit §C found the matching gap for the Shelf: collapse it and the app looks exactly as if it never existed.

A status-bar panel toggle is the convention that answers both — VS Code keeps one permanently, Word's status bar carries its own view controls.

**ADR 0013 caps this bar at six slots**, and it holds five (format · save-state · clocks · length · target, the last two conditional). Two more rows would break the budget, so they are **one slot**: a single trailing cluster of panel toggles, which is also how VS Code groups its own — one idea ("what is open"), read as one thing, counted as one. Six stands.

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
- nesting Version history / Compare / Lock draft under a submenu — a navigation question about whether that second entrance to the History tab should exist at all;
- relabelling `edit.linkSourcePassage` to "Link exact passage…" — a terminology change, the research's own Task 2;
- removing `edit.saveLine` — a product call about a shipped feature's reachability.

One is taken **against** the skeleton: Add and Remove section sit together in Insert, rather than Remove moving to Markers. Removing a section is not a marking action, nothing else in Markers is about sections, and a row's nearest neighbour should be its own opposite.

---

## 5. The shelf: two lanes off, one on, and every card as wide as it is long

Pack data (`packages/packs/src/formats.ts`), per design audit §C (cited there as DA-C).

**Dropped, because each was a third rendering of data with two homes already:** `sections` duplicated the Navigator tree *and* the Skim lens (its card even derived the same opening line); `reels` duplicated the Shorts lens *and* the Inspector's own mark.

**Added:** `takes`. The mirror-image case, and interaction QA finding 12's one true gap — every other per-section instrument had a document-wide view and takes had none, being Inspector-only, one section at a time. It reads the same store the Inspector does, counts **kept** takes only (a cut take is still restorable but is not an alternate in play), and lists only the sections that have any.

Threads, promises and held beats stay: the Inspector shows only the *current* section's, so these lanes are the only way to see them across the script. Curves stays as the one genuinely positional strip. Six lanes to five, none a duplicate. **The sentence Rhythm strip is untouched and still the first row of the tab.** ADR 0013's two-tab budget is not at risk — this is what a tab *holds*.

**Card width is now duration.** Every card was a fixed 13rem, so a forty-second section and a four-second one drew identically. Held Beats already sized by duration and was the one lane that behaved; `--lane-width` is that precedent generalised — one property, one ramp, one clamp. Nothing new is computed or stored: the seconds come from the speaking clock the status bar already shows, at the Format's own tempo, so a card's width and the document's runtime cannot disagree. It is a **proportion, not a measurement**, clamped at both ends; the honest figure stays the labelled clock (ADR 0004).

Synced horizontal scroll across lanes — §C's other "underpowered" item — is **not** built. It is new interaction logic, and §C itself classes it STRUCTURAL.

---

## 6. Packaging gains a Home feed, and ADR 0024's deferred list is revisited

ADR 0024's Not-included section listed **"fake neighbour tiles"** and **"a Home preview surface"**, and the reason was sound: a home feed is mostly other people's videos, and drawing invented titles and view counts around the writer's own would be exactly the fabrication ADR 0004 forbids.

**What changed is the drawing, not the rule.** The neighbours are drawn as plainly empty grey tiles — an empty 16:9 plate and two grey bars where a title and a channel would be, no titles, no channels, no counts, `aria-hidden` because they say nothing — and the frame states in words that they stand for other videos the studio knows nothing about. Every one of ADR 0024's four preview rules holds: truncation still shows itself, nothing false is drawn, the frame says it is a drawing, and a frame is data that never becomes a file.

It answers the one question the other four surfaces cannot: a title that reads well alone reads differently in a grid, competing for the same glance. The writer's tile sits **second of three** for that reason — a tile at the start of a grid is read in isolation, which is the reading the other four already give.

The surface is pack data (`packagingProfiles.ts`), so this is a record change, not a component one. ADR 0024's other exclusions — thumbnail images, A/B testing, safe-area guides, hashtags, playlists, publishing — are **untouched and still refused**.

---

## Consequences

- **A card sunk rather than raised.** `.ed-insp-card` and `.ed-timeline-card` become recessed wells rather than raised cards, because the dock is already the raised object and stacking a second raised thing inside it would flatten the hierarchy again. This is not a new idiom — it is the "flat field, no resting edge" rule the studio already applies to every text input, applied to a second family.
- **§B's list names "Findings rows" among the cards to sink; they are deliberately left flat.** `properties.css` says in its own comment that they are "a flat row, hairline-separated — a list you scan, not a stack of cards", and sinking a scan-list would be §B rule 2's sprayed-effect mistake. One real bug surfaced there and is fixed: their hover was `--w-surface-page`, which *was* the shelf's own background, so the hover tinted a surface with its own colour and showed nothing.
- **`.no-shelf` joins `.no-navigator` and `.no-properties`.** The right dock leaves its block-end gap to the shelf, so with no shelf it must take that edge back or touch the window frame. Stated as a class rather than inferred from the DOM, so the rule says what it depends on.
- **`ContextMenuKind` lives beside the renderer, not beside the specs.** The editor page must name a kind when it reports a right-click, and ADR 0002's layering forbids it importing from `app/` — the same direction `commands.ts` already reaches for `MenuBarMenu`.
- **`TimelineLane` gains `'takes'`; `'sections'` and `'reels'` stay in the union.** A Format may still declare them and a document on disk may carry them; no first-party Format asks for them any more.
- **Every context-menu row is greyed, never hidden, on the same rule as its menu-bar row** — including "Add quote card" on a deliverable row with nothing selected, which is how a writer learns where quote cards come from.

## Evidence

- 710 core tests and 706 Studio tests, all workspace typechecks, Studio ESLint and Stylelint, the production build, the Feature Register guard, and `git diff --check`.
- New guards: `contextMenus.test.ts` (five, including the parity rule and D2's exact five-command order), the Takes-lane and duration-width groups in `TimelineLanes.test.tsx`, and the empty-neighbour guard in `PackagingView.test.tsx`.
- A fresh-browser walkthrough in English and Arabic at 1440px and at narrow width — see the phase record in `NOW.md` for what was read and measured.
