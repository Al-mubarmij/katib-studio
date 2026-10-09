# Placing a floating surface by its anchor

**Provenance:** Claude Opus 5.5 · subagent · 2026-10-09

**The question.** How do a mature positioning library and a mature editor measure a menu,
a tooltip or a list and place it by the thing it hangs from? Asked for roadmap row D-B5,
before five separate positioners in the studio became one (`apps/studio/src/shared/floatingMenu.ts`).
A grounding pass on the mechanism, not on any screen. Two sources, both fetched 2026-10-09.

**Verdict: confirmed.** Both sources use the same shape: an anchor box, a preferred side,
and a small fixed set of corrections applied in order. Neither needs the anchor to be an
element.

## Floating UI (floating-ui.com/docs)

- **`computePosition(reference, floating, options)`** takes the anchor, the floating
  element, and `placement`, `strategy` and `middleware`. It returns `x`, `y`, the final
  `placement` and `middlewareData`. With no middleware the floating element is placed "at
  the bottom center of the reference element". It places once; staying in step with
  scrolling or resizing is a separate `autoUpdate` (`/docs/computePosition`).
- **Twelve placements:** `top`, `right`, `bottom`, `left`, each plain, `-start` or `-end`.
  The `-start` and `-end` alignments are logical and follow the writing direction.
- **Middleware run in order, each on the coordinates the one before returned.**
  `offset()` goes first; `arrow()` and `hide()` go last (`/docs/middleware`).
- **`offset`**: the distance between anchor and floating element, and a skid along the
  shared edge.
- **`flip`** (`/docs/flip`): changes the placement to the opposite side to keep the
  element in view. `fallbackPlacements` defaults to the opposite placement.
  `fallbackStrategy` decides what happens when no placement fits: `'bestFit'` (the
  default) takes the placement that fits best, `'initialPlacement'` returns to the first.
  With `shift`, `flip` goes before it for edge-aligned placements.
- **`shift`** (`/docs/shift`): shifts the element along its alignment axis to keep it in
  view, keeping its side. `mainAxis` is on by default (the x axis for `top` and `bottom`,
  the y axis for `left` and `right`), `crossAxis` is off, and `padding` (default 0) is
  the distance kept from the boundary's edges.
- **`size`** (`/docs/size`): gives `availableWidth` and `availableHeight`. The documented
  use is `maxHeight = availableHeight` on an element with `overflow: auto`, so the
  content scrolls inside it. It goes after `flip` with `bestFit`. Padding should be the
  same value in every middleware that takes one.
- **Virtual elements** (`/docs/virtual-elements`): the anchor may be a plain object with
  a `getBoundingClientRect` method. Listed uses: a context menu at the pointer, a range
  selection, following the cursor, any point.

## VS Code (`src/vs/base/common/layout.ts`)

- **`layout(viewportSize, viewSize, anchor)`** works on one axis and is called once for
  each. The anchor has an `offset`, a `size`, a preferred `position` (`Before` or
  `After`) and a `mode`: `AVOID` puts the view next to the anchor, `ALIGN` lines it up
  with the anchor's edge.
- **The rule on one axis:** take the preferred side if the view fits there; else the
  other side if it fits there; else overlap the anchor at a position kept inside the
  viewport.

## What the studio's positioner takes

| Floating UI | `floatingMenu.ts` |
|---|---|
| `placement` side and alignment | `side` (`below`, `beside`) and `align` (`start`, `center`, `end`) |
| `offset` distance and skid | `gap` and `inset` |
| `flip`, `fallbackStrategy: 'initialPlacement'` | `flip`; the first side is kept when neither fits |
| `flip` on the alignment | `flipAlign` (the menu at the pointer) |
| `shift`, `padding` | always along the aligned edge; along the side with `slide`; 8px |
| `size` → `maxHeight` | `fit` → `--fm-max-block` |
| a virtual element | an anchor box: the caret, the pointer |

VS Code's one-axis `layout` is the shape the menu at the pointer already had
(`placeAlong`), and the one positioner keeps it: each axis is worked on its own.

## Not taken

- **The library itself.** The desk's "all JS a writer loads" row stood at 344.92 of 345 kB.
  The mechanism was copied in about forty lines; the package was not added.
- **`autoUpdate`.** A menu at the pointer closes when the page moves under it; the others
  are placed once on opening, as before. No surface follows its anchor while open.
- **`bestFit`.** A menu at the caret with no room on either side stays under the caret
  and scrolls inside itself. Moving it to the roomier side would put it off the top of a
  phone's screen while the keyboard is up.
