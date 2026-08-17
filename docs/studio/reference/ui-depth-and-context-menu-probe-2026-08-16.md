# Probe — right-click chrome and real depth (2026-08-16)

**Status:** evidence, not authority. Nothing here is scheduled or decided. It records a
throwaway in-browser experiment run at the owner's request after Phase 3, so the
findings survive the test being deleted.

**Method:** both tests were injected into the running page from the console. **No source
file was touched**, so removal was a reload. Depth was applied to exactly ONE element —
the right Properties dock — with the left Navigator left untouched as the control.

---

## 1. The terminology, corrected first

**`z-index` is not depth.** It is paint order: which element covers which when two
overlap. It has no appearance of its own. An app can have a perfect stacking order and
look completely flat — which is roughly where the studio is.

What reads as depth is **elevation**: surfaces at different light levels, shadows that
imply height, and edges that behave like material. Those are different properties
entirely (`background`, `box-shadow`, `border-radius`, and the gaps between things).

## 2. Measured starting point

- Four surface tokens spanning ~7% lightness: page `#F6F3EC`, card `#FDFBF6`, sunken
  `#EFEAE0`, overlay `#FDFBF6`.
- Hairlines at 12% opacity (`--w-line-hairline`).
- Two shadow tokens exist (`--w-shadow-overlay`, `--w-shadow-popover`) and are used in
  **exactly one** rule in the whole app (`styles.css:69`, the popover).

So the flatness is not an oversight — it is the `warraq` (paper-maker) palette doing what
it was designed to do. The question is whether it is right for the *chrome*, which is a
different question from whether it is right for the *manuscript*.

## 3. Does it still read as a webpage? Yes — and these are the specific reasons

Observable, not impressionistic:

1. **Everything sits on one plane.** No panel reads as an object; they read as regions of
   one document.
2. **Panels are divided by 1px hairlines, not by gaps.** A hairline is a web convention.
   Desktop apps separate panels with a *gap that shows the ground through it*, which is
   what makes each panel a separate thing.
3. **There is no light model.** Nothing implies a light source, so nothing has a top edge
   or a bottom edge — and a top light edge is the single strongest "this is material" cue.
4. **Page and panel are ~3% apart in lightness.** There is almost nothing for a panel to
   be raised *above*.
5. **The layout is full-bleed** — docks touch the viewport edges. Desktop tools inset
   their panels from the window frame.

## 4. What the depth test changed (one element)

Applied to `.ed-dock--right` only:

- dropped the ground under it (`.ed-root` → `#E7E1D5`) so there is something to rise above;
- raised the panel: rounded corners, an 8px inset margin, and a **two-layer shadow** —
  a tight contact shadow plus a wide ambient one. One layer alone reads as a sticker;
  two read as an object with height;
- a **1px white top edge** on the dock header — the material cue;
- **inverted the cards inside**: `.ed-insp-card` became *sunken* rather than outlined.
  Depth is a hierarchy, not one effect sprayed on everything.

**Result:** the right dock reads as a physical panel; the left Navigator, untouched in the
same screenshot, reads as part of the page. The contrast was unambiguous, and it took
five declarations — no new dependency and no layout change.

## 5. The right-click test

A custom menu over the manuscript only: grouped items, right-aligned shortcuts, a
separator rhythm, one disabled row. It read immediately as an application menu rather
than a web page.

**Overriding the context menu is the established desktop pattern** — Premiere, Resolve,
Figma, VS Code, Scrivener and Finder all do it, and in each the menu is an *accelerator*
over commands that also exist in the menu bar.

### The one real objection, which is specific to a writing tool

Overriding right-click over prose **destroys the browser's own spellcheck menu**: the
suggestion list, "Add to dictionary", "Look up", and the macOS Services items. A page
cannot re-create those — the browser does not expose the suggestions to script. For a
tool whose main surface is text in two languages, that is a genuine loss, not a
theoretical one.

Options, none of them free:

- **A. Override everywhere.** Most studio-like; costs spellcheck on the one surface where
  it matters most.
- **B. Override on chrome only** (tree rows, panel headers, list items, deliverable rows)
  and leave the manuscript native. Keeps spellcheck; the writing surface stays a
  "webpage" on right-click, which is where the feeling matters most.
- **C. Override in the manuscript but only on a non-collapsed selection**, leaving a plain
  caret right-click native. A selection is when the studio has something better to offer
  ("On-screen text", "Quote card", "Mark for Short"); a caret in a misspelled word is when
  the browser does. This is the only option where each menu appears exactly when it is the
  more useful one.

### The rule that must hold either way

A context menu is never the ONLY route to a command. That is the comment discoverability
failure (NOW, 2026-08-15) restated: a right-click menu is invisible until you right-click.
Every item must run an existing registry command that is also in the menu bar and the
palette.

## 6. What this suggests, if anything is done

The tension is real: a *writing* studio wants a calm paper surface; a *production* studio
wants dense, deep chrome. Every serious tool resolves it the same way — **the canvas stays
paper, the chrome gains depth**. Premiere's monitor is flat while its panels are chrome;
Scrivener's page is paper while its binder is a panel.

That resolution costs nothing the studio has already decided. It touches no ADR: ADR 0013's
containers, ADR 0003's continuous page and ADR 0004's honest labels are all about behaviour
and truthfulness, not about surface treatment.

**Not decided here.** The depth direction, the context-menu option (A/B/C), and whether
either is worth a phase at all are owner calls. Nothing has been scheduled and no code
from this probe survives.
