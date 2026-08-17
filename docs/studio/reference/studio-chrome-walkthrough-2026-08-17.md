# N5 — Studio chrome: browser walkthrough (2026-08-17)

**evidence, not authority.** What was actually driven in a real browser for ADR 0033,
and what was measured. Numbers are `getComputedStyle` / `getBoundingClientRect` reads
taken through the live DOM, not estimates.

Run at `http://localhost:5180`, a Long-video project with a written Hook, in Chrome.

---

## Depth — the three levels, measured

Read at 1280×800 with all three docks open:

| | background | radius | shadow | margin |
|---|---|---|---|---|
| `.ed-menubar` | `--w-surface-bar` gradient | 0 | none | 0 |
| `.ed-topbar` | gradient | 0 | none | 0 |
| `.ed-statusbar` | gradient | 0 | none | 0 |
| `.ed-dock--left` | `#fdfbf6` | 10px | two-layer | 8px |
| `.ed-dock--right` | `#fdfbf6` | 10px | two-layer | 8px |
| `.ed-shelf` | `#fdfbf6` | 10px | two-layer | 8px |
| `.ed-manuscript` | `#fdfbf6` | **0** | **none** | **0** |

`.ed-root` = `#e7e1d5`, the ground. Every seam measured at exactly **8px**: left dock →
manuscript, manuscript → right dock, right dock → viewport, left dock → shelf,
manuscript → shelf, shelf → viewport. `.ed-dock-head` carries
`1px rgba(255,255,255,0.5)` and nothing else does.

The canvas is untouched on all four properties, which was §B's hard requirement.

## Right-click — option C

- **Caret only in the manuscript:** `defaultPrevented === false`, no studio menu. The
  browser's own menu appears, so spellcheck, "Add to dictionary" and "Look up" survive.
- **A real selection:** the Selection menu opens with all five D2 commands live —
  Add on-screen text · Add quote card · Mark "Hook" as a Short · Add comment (⌥⌘M) ·
  Link source passage.
- **A tree row:** every label named **the row that was right-clicked**, not the
  previously-selected one, and the Inspector moved with it. "Add take" greyed on an
  empty section; "Mark as the payoff" greyed with no open promise.
- **A panel header:** the three container toggles with ✓ marks and accelerators, then
  Default layout / Hide panels.
- **A deliverable row:** Hand off… plus the two creators.
- **Keyboard:** focus lands on the first row; ArrowDown moves to the second; dismissal
  returns focus off `<body>`.
- **A field inside the manuscript** (the find bar, which renders inside
  `.ed-manuscript`): `defaultPrevented === false`, no studio menu — the browser's Paste
  and spelling menu is kept.

## Scrollbars

Before: **four** classic 15px scrollbars drawn at once on the Script screen (two
Navigator section bodies, the manuscript, a dock tab panel), each also taking 15px out
of its pane's content width; six in Deliverables, one of them horizontal.

After, at rest: every one reads `scrollbar-color: rgba(0,0,0,0) rgba(0,0,0,0)` with an
11px gutter — invisible, no reflow. Traced through one scroll on the manuscript:

| t | `is-scrolling` | `scrollbar-color` |
|---|---|---|
| 0ms | on | transparent (fade starting) |
| 100ms | on | `rgba(28,27,26,0.28)` — visible |
| 300ms | off | still visible (fading out) |
| 700ms | off | transparent |
| 2500ms | off | transparent |

Hover holds it visible; `:has(:focus-visible)` holds it for keyboard users.

## English + Arabic, and width

Arabic typed into the Hook renders `direction: rtl` in the paragraph. With
`dir="rtl"` on the root the whole chrome mirrors: the Navigator moves to the
right, Properties to the left, the status-bar toggles to the mirrored trailing edge,
and every 8px inset is preserved on the mirrored edge. The right-click menu opens
**leftward** from the pointer in RTL and stays fully on screen (measured near the right
edge: left 778, right 997, viewport 1130).

Zero horizontal overflow — `documentElement.scrollWidth === window.innerWidth` — at:

| width | EN | AR |
|---|---|---|
| 1280px | ✅ | ✅ |
| 700px | ✅ | ✅ |
| 420px | ✅ | ✅ |

Also checked at 1280px across Brief, Packaging and Deliverables.

One element measures outside the viewport at 420px — the promise strip's hook text —
but it is clipped by its own `overflow-x: hidden` and adds nothing to `scrollWidth`.
Pre-existing, intentional truncation.

## Two defects this walkthrough found, which no test had

1. **The shelf's narrow-width inset was silently overridden.** The rule sat in the
   `max-width: 48rem` block, which is written *above* `.ed-shelf`'s own `margin-inline`
   shorthand at equal specificity — so at 700px the shelf touched the window frame.
   The same trap the Navigator's space budget documents a few hundred lines away. Moved
   below, and re-measured at 8px.
2. **The option-C test had to read ProseMirror's selection, not the DOM's.**
   `window.getSelection()` reports `isCollapsed: true` over visibly-selected words: the
   right mousedown collapses the DOM selection before `contextmenu` fires, and
   ProseMirror draws some selections from its own state with no DOM range at all.
   Gating on the DOM meant the menu never appeared for the gesture it exists for.
