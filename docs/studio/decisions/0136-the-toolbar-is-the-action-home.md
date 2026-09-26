# ADR 0136 — The toolbar is the action home, in the evidenced form

- **Status:** Accepted
- **Date:** 2026-08-27
- **Authority:** owner directive 2026-08-27 — "all actions should be in the toolbar"
  (verbatim in the build-wave grounding's owner-context head,
  [`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md)) —
  read together with the owner's own standing rules for the pass: no invention, no
  personalizing, "refine and extend the studio's core principles, do not discard them
  for the sake of agreeing with the literal wording of a directive."
- **Grounding:** the same spec's §G2, and
  [`research/toolbars-and-formatting-controls.md`](../research/toolbars-and-formatting-controls.md)
  (first pass: Docs' toolbar; sixth pass: where a low-frequency insert belongs;
  seventh pass, 2026-08-27: what real "action home" toolbars carry, and the
  PatternFly Toolbar/Overflow-menu convention).
- **Amends:** the F5 toolbar record (C-053, `FormattingToolbar.tsx`'s own head) by
  extension — nothing about the shipped formatting set moved. Builds on ADR 0013 (the
  one command registry), ADR 0046 (one pattern, one implementation), ADR 0047
  (greyed-says-why).

## Context

The owner directed that all actions belong in the toolbar. The manuscript toolbar at
HEAD carried formatting (seven marks) plus Google Docs' own insert pair — Link and
Comment — and nothing else; every other manuscript action lived in the menu bar, the
right-click menu, the ⌘K palette, or a shortcut.

## The evidenced form vs. the literal directive, stated plainly

The literal words read as "every registry command becomes a toolbar button." **No tool
surveyed across seven passes of the toolbars corpus ships that** (the spec's own
tension paragraph, §G2): Word tabs its ribbon into scoped bars rather than one bar
with everything; Google Docs, TipTap and Lexical each stop at formatting plus a small,
bounded insert cluster; Final Draft — the genre's own closest comparator — ships the
smallest action set of anything checked; and every toolbar wide enough to need one
uses an overflow control rather than an ever-growing row of buttons. The owner's own
no-personalizing rule says the evidence outranks the literal wording, so what ships is
the evidenced refinement that keeps the directive's real intent — **every
manuscript-scoped action reachable FROM the toolbar** — while keeping the bar the
width and shape every real comparator keeps it.

## Decision

1. **The visible bar is unchanged**: B I U Strikethrough Emphasis │ Highlight▾
   Colour▾ │ Link · Comment — the shipped F5 form, already exactly Docs' own
   "insert cluster beside formatting" arrangement (corpus, seventh pass).
2. **One overflow control joins the bar's end**, after its own divider: a "More
   actions" button wearing the kebab (`MoreIcon`, new in `shared/icons.tsx`) —
   PatternFly's own published Toolbar/Overflow-menu pattern (kebab or
   double-chevron; the kebab is also what Docs' own toolbar overflow wears). It is
   never greyed itself; `aria-haspopup="menu"` / `aria-expanded` say what it does. It
   joins the bar's existing APG Toolbar roving-tabindex order as one more button.
3. **Its menu is `ContextMenu` itself** — the same component the right-click and the
   stacked-marks chooser already open (ADR 0046: a hand-rolled second popup would
   fail `patterns.test.ts`) — anchored under the button (start-edge aligned,
   mirrored in RTL) instead of at a pointer.
4. **Its rows come from the one registry**, resolved by the shell:
   `TOOLBAR_OVERFLOW_ROWS` in `app/contextMenus.ts`, built by
   `buildToolbarOverflowMenu` through the same row-resolution loop
   (`buildRows`, extracted this unit) the right-click menus use. The rows are
   literally the manuscript selection menu's own five action ids — Add on-screen
   text · Add quote card · Add to shot list │ Keep as-is (do not translate) · Add
   pronunciation guide — creation group first, then the two that attach to the
   selection without changing it. Greyed rows keep the registry's own
   greyed-with-reason sentences (ADR 0047). The seam rides `ContextMenuSeam`
   (`buildToolbarOverflow`), handed AppShell → EditorPage → ProseCanvas →
   FormattingToolbar, because only the shell holds the command context.

## The IN/OUT mapping (§G2's, adopted in full)

| Action | Verdict | Why |
|---|---|---|
| The seven marks, Highlight, Colour | IN, visible (already shipped) | universal/near-universal core, every pass |
| Link source passage, Add comment | IN, visible (already shipped) | Docs' own toolbar carries both |
| Add on-screen text, Add quote card, Add to shot list | IN, overflow | object-creation stays out of an ever-visible bar almost everywhere (fifth pass); Notion's own ceiling is ONE such button and the studio has three |
| Keep as-is (do not translate), Add pronunciation guide | IN, overflow | real, useful, not reached for constantly — same shape as the row above |
| Add breath mark | OUT of the toolbar family | a POINT insert: menu row + shortcut (⌥⌘R, ADR 0091 addendum) is every surveyed tool's home for it (sixth pass); no toolbar in any pass carries one |
| Add/Remove section, Add take, Add Held Beat | OUT | they act on "the section you are in", not a selection — their homes (Insert menu, tree right-click) match their grain; no formatting toolbar anywhere carries section management |
| Mark as a Short, Make this a Short document, setup/payoff marks | OUT | Premiere's Markers menu / Final Draft's Production menu is the studio's own named precedent for keeping these in their own menu (`commands.ts`'s Markers group header) |

## Reachability

Every manuscript-scoped selection action is now reachable from the toolbar — directly
or one overflow click away. Nothing else moved: the menu bar, the right-click menus,
the shortcuts and the ⌘K palette all keep their rows, because the overflow is an
ACCELERATOR over the same registry rows, never a route of its own —
`contextMenus.test.ts` pins that every overflow id is also a manuscript right-click
row and keeps a menu-bar home.

## Guards and tests

- `precedents.test.ts`: `FormattingToolbar.tsx` joins the census; its head carries the
  `Precedent:` line (Docs for the visible set, PatternFly for the overflow, both in
  the toolbars corpus entry).
- `patterns.test.ts`: no new row — the overflow introduces no new pattern
  implementation (the menu IS `ContextMenu`; the icon lives in `shared/icons.tsx`
  under the existing `<svg>` row; the bar keeps its `toolbar` role home).
- `contextMenus.test.ts`: the overflow's exact contents and grouping; the
  never-a-route-of-its-own parity; greyed rows carry reasons.
- `FormattingToolbar.test.tsx`: the control's form (last, own divider,
  `aria-haspopup`/`aria-expanded`, never greyed itself), open/close (second press,
  Escape, outside-close latch), live rows run and close, greyed rows refuse and say
  why, and the roving arrow order includes the button while excluding the menu's rows.

## Stated limits

- The guard proves the precedent claim exists and the wiring holds; only a person
  looking at Docs/PatternFly beside the shipped bar proves the transcription true —
  that look is the owner walkthrough's job.
- §G2 named no responsive collapse (no surveyed persistent bar of this width ships
  one); the overflow control itself is the small-width answer. If the bar ever grows,
  PatternFly's responsive rule (visible set shrinks into the same overflow) is the
  recorded next step.
- The bottom-bar half of the same owner message ("all views on the bottom bar") is
  §G3's separate unit, not this one.

---

## Addendum (2026-08-27) — the five actions are ICON BUTTONS; the kebab is the collapse

**Owner decision (register row 30, outranking this record's original form):** "noooo
why you made the toolbar buttons as a threedoted menu, that's just for the library or
when it collapses due to view port... it actually needs to be icons just like the
other tools not this long labels." The original build above read "overflow" as an
always-present text menu — a considered, evidenced call at the time, but a narrower
reading than the corpus supports, and the owner has now ruled the literal form. The
seven-pass survey is not contradicted: it never claimed a text menu was the ONLY
evidenced shape — it under-specified the icon question, which the §G12 grounding pass
([`reference/build-wave-grounding-2026-08-27.md`](../reference/build-wave-grounding-2026-08-27.md))
answered.

### What ships now

1. **The five rows render as icon buttons on the bar itself**, appended to the same
   `role="toolbar"` after Link · Comment, joining the existing APG roving-tabindex
   order with no new keyboard mechanism. Each button IS its registry row: the row's
   label as `aria-label` (no writer-facing word moved), the registry's own
   greyed-with-reason state as `aria-disabled` + `title`, the row's own `run`.
   `TOOLBAR_OVERFLOW_ROWS` and `buildToolbarOverflowMenu` stay unchanged in shape —
   the resolver now feeds buttons instead of an always-menu.
2. **The glyphs are transcribed from Lucide** (`research/icon-systems.md`, G12
   section; `shared/icons.tsx`): `quote` → Add quote card (high confidence),
   `clapperboard` → Add to shot list (high), `lock` → Keep as-is / do not translate
   (high — reusing the studio's own `LockIcon`), `volume-2` → Add pronunciation guide
   (medium-high — context disambiguates). **The fifth is an honest reach, named as
   such:** no icon set anywhere draws a "lower third / on-screen text" glyph distinct
   from closed captioning, so `captions` (reusing `CaptionsIcon`) is the nearest real
   option, not a confirmed convention — which is why that button keeps its `title`
   tooltip carrying the words, and its doc comment says so.
3. **The kebab ("More actions") is now ONLY the responsive-collapse target** — the
   Fluent UI `CommandBar` dynamic-overflow shape (items move into the overflow as
   width shrinks, back out as it grows; priority order = declaration order, the
   trailing action first) plus PatternFly's Toolbar/Overflow pattern, both cited in
   the corpus entry. Mechanism, the studio's first responsive item-collapse (flagged
   new, not reused): a `ResizeObserver` on the bar plus a converging layout-effect
   loop — after any render, if `scrollWidth > clientWidth`, one more trailing action
   tucks away and the question is re-asked (at most one pass per action, before
   paint); any observed width change resets to zero and re-collapses. A
   `.pc-toolbar > * { flex: none }` rule makes overflow a measurable fact — nothing
   on the bar may squash toward min-content instead of overflowing. Collapsed rows
   appear in the same `ContextMenu` (ADR 0046 — no second popover), keeping their
   glyphs (the ADR 0138 menu-row icon form), labels and greyed reasons.

### Measured geometry, stated honestly

The full bar's content measures ~522px, and the compact-shell breakpoint is 600px
(ADR 0110) — so on today's layouts a window kept above 600px always fits the whole
bar, and the width that actually squeezes it sits below the breakpoint, where the
same toolbar still renders (measured in real Chromium: at 500px, the last two
actions tuck into the kebab, declaration order). The collapse equally serves any
future squeeze of the bar's own pane — a beside-split, a wider action set — width is
width, wherever it comes from.

### Tests

- `FormattingToolbar.test.tsx` rewritten for the new contract: the five as buttons
  with the registry's accessible names and glyphs, greyed-with-reason kept, roving
  order includes them; the collapse mechanism driven at its own seam (a stubbed
  `ResizeObserver` + mocked `scrollWidth`/`clientWidth` — the exact reads the
  component makes), converging to all-tucked and back. jsdom has no layout engine
  (HANDOFF constraint 7, blindness 6), so WHEN the bar overflows is deliberately not
  a jsdom claim.
- `e2e/toolbar.spec.ts` (new, three engines): wide — five buttons, no kebab; a
  greyed button arms on a real selection; narrow (500px) — trailing actions collapse
  in order into the kebab with names and reasons intact, and return when room does.
  Run 2026-08-27: 9/9 passed (Chromium, Firefox, WebKit); full suite 90 passed /
  1 known-skip.
- Guards: `precedents.test.ts` census comment + the file head's `Precedent:` line now
  cite the icon-systems G12 section and Fluent/PatternFly; `patterns.test.ts` holds
  with no new row (glyphs live in `shared/icons.tsx` under the `<svg>` rule; the
  collapse menu IS `ContextMenu`); `contextMenus.test.ts` parity unchanged.

### Stated limits of the addendum

- The `captions` glyph remains a reach — if a writer-facing confusion with the
  Preview player's CC toggle ever surfaces, the icon question reopens with that
  evidence; the tooltip and the unchanged label are the mitigation.
- Partial-tuck geometry (exactly which count collapses at which width) is
  font-metric-dependent and deliberately unpinned; the e2e asserts the invariant
  (trailing-first order, names and reasons kept, restoration) at two widths.

## Addendum (2026-08-28) — the kebab only while genuinely squeezed: the collapse learns to grow back (register row 66)

The owner, selecting the toolbar's ⋯ button: "they should be tucked in only when they
are squeezed by the viewport size and not when it's full and there's a space." They
were describing a real stuck state, reproduced live before touching anything: a
1327px window, `scrollWidth === clientWidth` (zero actual overflow), and four of the
five actions in the kebab anyway.

**The mechanism's gap.** `shared/overflowCollapse.ts` re-expanded on exactly one
signal: the root's own width changing (the `ResizeObserver` reset). Anything that
over-tucked at a width that never changes again — mount-time layout before fonts
settle, sibling content that appears then leaves — kept its inflated count forever,
because no resize ever fired. The narrow-width contract was always right; the
recovery contract was half-built.

**The fix, in the shared mechanism so both consumers heal.** The same per-render
layout effect now walks the other way too: room on the bar brings one tucked item
back per pass, synchronous before paint. A grow that immediately re-overflows tucks
back and records the failed count, so the boundary is tried once per epoch rather
than flip-flopped over; the record clears when the width really changes or a fresh
content-driven squeeze arrives. One conservative corner accepted deliberately and
documented in the file: after a failed grow, a content change that frees room without
any resize or overflow settles one item short of optimal until the next real width
change.

**Proof.** Red first at the mocked seam: `overflowCollapse.test.tsx`'s same-width
recovery case (tuck under a squeeze, relax the geometry with NO resize, only a
re-render) fails against the shipped code — the count stays at four — and passes
after; the boundary case (each item 100 wide in a 250 box) proves the back-off holds
still across further renders. Live in the pane: all sixteen toolbar controls on the
bar at 1327px, no kebab. Three engines: `e2e/toolbar.spec.ts` and
`e2e/statusBar.spec.ts` 15/15 — the narrow tuck-and-return contract intact for both
consumers, which inherit the fix through the one shared implementation (ADR 0046's
point, working as intended).

## Addendum, 2026-09-26 (ADR 0247, PH-1) — the collapse at a phone's width

At 375px the toolbar ran 99px past the window, so Link, Comment and its own ⋮ could not be reached. The collapse now goes further. After the five actions, Comment folds into the ⋮, then Link, then the two direction buttons. Each becomes a menu row with its icon and its greyed reason, and the direction rows show a tick. The formatting marks never fold, so the bar needs about 335px. PH-2 replaces the toolbar on a phone with the bar above the keyboard (ADR 0247 point 5). `e2e/phone-frames.spec.ts` checks that every control is reachable at 375 and 430, in both directions.
