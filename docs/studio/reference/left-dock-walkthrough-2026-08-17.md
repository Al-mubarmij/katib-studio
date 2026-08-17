# The left dock, finished — fresh-browser walkthrough (N2, 2026-08-17)

**Status: evidence, not authority.** This records what was checked in a running browser for
**N2 — The left dock, finished** (ADR 0023's addendum). The decisions live in the addendum;
the sequence lives in [`roadmap.md`](../roadmap.md); the stop boundary lives in
[`NOW.md`](../NOW.md).

**Build:** working tree at N2, dev server on port 5177 (`studio-n2`), fresh tab, viewport
1440×900 and 700×900. Existing local library reused: one "Long video" project holding a
62-word script with an Arabic section title (`الدعوة إلى العمل`), an Arabic body
paragraph, one comment, one Material with an exact source link, and no cuts.

## What passed

| # | Checked | Result |
|---|---|---|
| 1 | The dock opens as the tree alone | One section, "Project", expanded, holding the `role="tree"` |
| 2 | APG Accordion semantics | Header is a `button` inside `<h3>`, `aria-expanded="true"`, `aria-controls` → a `role="region"` body with `aria-labelledby` back to the button |
| 3 | Materials opens from its tree row | Second section appears, with its own header, chevron and a 24×24 `Close Materials` button |
| 4 | **A section can be closed** | The × removed Materials and left the tree — the act QA 2 found no path to anywhere in the code |
| 5 | Both auxiliary sections open at once | Tree + Materials + Cuts, three `.ed-nav-section` elements; before N2 the second click replaced the first panel |
| 6 | Declared order, not click order | Opened Cuts first, then Materials; the dock still stacked Project · Materials · Cuts |
| 7 | Collapse is not close | The chevron folded Cuts to a 35px header, `aria-expanded="false"`, its region `hidden`, **zero focusable elements inside it**, and the height it gave up went to the other two |
| 8 | Re-open from the tree | A closed section came back from the same row; a *collapsed* one unfolded rather than staying folded |
| 9 | The tree cannot be closed | No `Close Project` control exists; the tree still collapses to its header |
| 10 | Proportional sharing with floors | Desktop, three open: Project 285px · Materials 410px · Cuts 96px, each above its floor, each with its own scrolling body |
| 11 | The stack scrolls rather than clipping | With three floors over the dock height the section column scrolls; no section is squeezed out of existence |
| 12 | **700px stacked layout** | Dock 320px (20rem floor, 50vh cap): tree + Materials share it 131/148px; three open sit at 96px each and the stack scrolls 9px. Previously a hard 12rem for tree *and* panel |
| 13 | Keyboard reach and order | Tab order runs Hide navigator → Project header → tree (one tab stop) → Materials header → Close Materials → the section's own controls → Cuts header. Focus ring visible on every one (2px `--w-focus-ring`) |
| 14 | Enter/Space are not intercepted | The keydown reaches the header button with `defaultPrevented=false`; nothing in the app swallows it (see the harness note below) |
| 15 | RTL | With the chrome mirrored (`dir="rtl"`), the dock moves to the inline start, each header's label sits at the start and its × at the inline end, the Arabic tree label and Arabic Materials text render correctly, and horizontal document overflow is **0** |
| 16 | No horizontal overflow | 0 at 1440px and at 700px, in both directions |
| 17 | Saved layout round-trip | View ▸ Save current layout stored `navigatorPanels:["materials"]`, `navigatorCollapsed:["tree"]`; after a full reload the session opened tree-only (the deliberate default) and Restore saved layout brought back Materials open with the tree folded |
| 18 | Library front door | "New project" leads as one filled primary action; the three format tiles sit on a quieter row reading "Or start one document on its own. It is kept in “Writing”." Both wired to what they called before; the row wraps cleanly at 700px |
| 19 | Console | Zero errors in a fresh tab across the whole pass (only Vite/React dev notices) |

## Two things found while walking it, both fixed here

1. **A third open section rendered as its header plus 12px of body** — expanded, and showing
   nothing. The tree had a floor and a panel did not. An open panel section now has its own
   floor (header plus about two rows), and the stack scrolls when the floors together
   outgrow the dock. Guarded by `projectTreeLayout.test.ts`.
2. **The 700px dock floor was silently overridden.** The responsive rule was written in the
   `max-width: 48rem` media query near the top of `editor.css`, while `.ed-dock`'s own
   `min-block-size: 0` is written *below* it at the same specificity — so the floor lost,
   and the dock measured 66px with three sections open. The rule now sits after the dock
   frame, with the reason written beside it.

## Harness note — not a product finding

The browser tool's synthetic `Enter`/`Space` do **not** activate a focused native `<button>`.
Verified as the harness rather than the app: the same key press does nothing on the shipped
`Hide navigator` button, which a real keyboard certainly operates; instrumenting the target
shows the keydown arriving with the right `key` and `defaultPrevented=false`, and no click
following. Synthetic `Tab` *does* move focus, which is what made checks 13 and 15 possible.
This is the same family as the Return-key artifact closed on 2026-08-15 and the
`execCommand` observation in the N1 walkthrough — recorded so nobody re-diagnoses it as a
keyboard bug. Activation itself is covered by
`NavigatorSections.integration.test.tsx`, which drives the same handlers the browser's own
Enter/Space would.

## Not checked

- Screen-reader announcement with a real assistive technology (the semantics are asserted
  structurally, not heard).
- Drag-reordering the sections, and hiding a section permanently: neither exists, both are
  named as "Not included" in the addendum.
- Anything inside the Materials and Cuts panels themselves, which N2 does not touch.
