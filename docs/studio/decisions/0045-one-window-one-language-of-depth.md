# ADR 0045 — One window, one language of depth

- **Status:** Accepted
- **Date:** 2026-08-19
- **Phase:** an owner-directed fix pass, in the N10 / Ink-theme / accessibility-audit sense —
  not a sequence row, not a feature phase, and not part of the separate F1–F11
  production-run fix sequence (whose F4 remains the next item there).
- **Revises:** **ADR 0033 §1**, "Depth is a hierarchy, and the hierarchy has three levels" —
  specifically the **Panels** row of its table. Everything else in ADR 0033 stands: the bar
  material, the canvas's zero elevation, the right-click decision, the lens changes and the
  Home surface are all untouched. Changes no data model, no persistence, no export shape and
  no container; it is a stylesheet decision and one token pair.
- **Evidence:** the owner, looking at the running studio, said the bars read as distinct and
  made of something while the side panels' shadow "feels off", and asked whether the panels
  could get their depth the way the bars do. `reference/panel-depth-mockup-2026-08-19.html`
  draws both treatments in the studio's own tokens, in both themes, and was the thing actually
  looked at before this was adopted.

## The finding

ADR 0033 gave the studio three levels and made each internally consistent. Two of them
separate from the writing in **different idioms**:

| | how it separates | |
|---|---|---|
| **Bars** — menu, project, status | the bar material (a gentle falloff, lit at the top) over a hairline | no shadow |
| **Panels** — Navigator, Properties, Shelf | a card surface, rounded corners, a two-layer cast shadow, an 8px gap showing the ground | a shadow |

Measured on the running app, the mismatch is not subtle: a panel sits ~9 points of L\* above
the ground it floats on **and** casts a shadow, while a bar states ~2.75 points of L\* against
the writing and draws a 1.27:1 line. One reads as an object lying on the app; the other reads
as the window itself. Both are internally right and they do not belong to the same window.

**ADR 0033 already contains the contradiction, in its own words.** Explaining the bar material
it writes: `reference/final-feel-mockup.html` "never casts a shadow on a persistent PANEL or
BAR inside its window — its floating pieces, the clip card and the takes badge, do carry one."
It then followed the design audit's §B recipe for the panels and gave them a shadow anyway. The
studio inherited half of each authority. That is the seam the owner felt.

## The decision

**A shadow in this studio means exactly one thing: this is floating over the window.** Menus,
the command palette, Help and Preferences, notices, a dragged thing. Nothing that is *part* of
the window casts one.

**A panel that is part of the window separates the way the bars do:** the bar's own material,
and one line on the edge it shares with the writing.

The revised table — the Bars and Canvas rows are ADR 0033's, unchanged:

| | background | corners | shadow | gap | line |
|---|---|---|---|---|---|
| **Bars** — menu, project, status | `--w-surface-bar` | none | none | none | hairline, at the frame edge |
| **Panels** — Navigator, Properties, Shelf | **`--w-surface-panel`** | **none** | **none** | **none** | **`--w-line-strong`, on the seam with the writing only** |
| **Canvas** — the manuscript | `--w-surface-card` | none | none | none | none |

### `--w-surface-panel`, and why it is not just `--w-surface-bar`

Same two colours, different height of surface. A bar is 28–40px, so the bar gradient completes
across it. A dock is 700px, and the same gradient spread down 700px is invisible — the panel
would arrive as one flat tone and the light would stop agreeing with the bars. So the falloff
is **pinned to the first 150px**: a panel's head and its first rows are lit exactly as a bar
is, and everything below settles at the tone a bar ends on. 150px is a distance, not a colour
decision — about four tree rows, so it reads as light falling on the top of the panel rather
than as a band.

Declared **twice**, once per theme, for the reason `--w-surface-bar` already documents beside
it: a custom property whose value references other properties resolves where it is *declared*,
so a value written only at `:root` would keep the paper theme's colours on a dark window.

### The seam is `--w-line-strong`, and what that does and does not buy

With the shadow and the gap gone, the line is the only edge marker, and the tone step behind it
is a gentle one (~2.75 L\*). It therefore takes `--w-line-strong` (0.28–0.30 alpha) rather than
`--w-line-hairline` (0.12) — roughly 1.8:1 against the paper instead of 1.27:1.

**Stated plainly: that does not meet WCAG 1.4.11's 3:1 non-text contrast.** A line that did
would read as a hard rule on cream — around a mid grey — which is not what any of the surveyed
tools draw and not what this studio's own signed-off mockup draws (its line measures 1.31:1).
The separation is carried by the line **and** the tone step **and** the layout together, not by
the line alone, which is the belt-and-braces the guidance actually asks for. If a future
accessibility pass wants the 3:1 line, that is its decision to take with the whole palette in
view, not one to smuggle in here.

### Both raised-panel tokens are removed, not left unused

`--w-shadow-panel` and `--w-edge-top-light` existed to say "this panel is an object with a lit
top edge". Nothing says that any more, so both are deleted from `base.css` in both themes. A
token naming a treatment nothing uses is a false lead for the next reader, and the one thing
that would let a future panel quietly go back to floating. `--w-shadow-tint` stays: the overlay
and popover shadows are cast in it, and those are exactly the floating things a shadow now
means.

### Three consequences that follow, and are deliberate

1. **The dock header loses its top light edge and its own background.** The light is in the
   panel's material now; a white line under the bar above it would read as a drawn stroke. The
   material runs unbroken from the panel's top edge down through its rows.
2. **The splitter highlights the seam itself.** The grab strip's line moved from the middle of
   the 7px strip to the strip's inner edge, because that edge is now the panel's own seam —
   a highlight 3px inboard would light a second line beside the one being dragged.
3. **`--w-surface-ground` stops being visible in the editor.** Nothing shows through, because
   there is no gap left. `.ed-root` keeps it as its honest background; it is what is behind
   everything, not a thing anyone sees.

### Where the seam goes when the layout stacks

Below 48rem the four containers recompose into one column in DOM order — Navigator, writing,
Properties, Shelf — so the edge each dock shares with the writing becomes a horizontal one and
the seams move with it. Left on their inline edges they would be drawn against the window
frame, the one place this rule says never to draw them. The override is written **after** the
rules it overrides, not in the main responsive block, because equal-specificity rules declared
later in this stylesheet win — a trap this file has now recorded three times.

## What the change is NOT

- **Not the bars.** They are the reference, and not one of their values moved.
- **Not the canvas.** Zero shadow, zero radius, zero border, zero margin — every elevation rule
  ADR 0033 set for the writing surface is intact, and it is still the lit plane everything else
  sits back from.
- **Not "flat design".** The window still has one light source and three tones; what changed is
  that the panels state it in the same way the frame does instead of by hovering.
- **Not a container change.** ADR 0013's five containers, their budgets and their contents are
  untouched. Nothing moved, nothing was added, nothing was hidden.

## Standards this follows, cited

- **Microsoft Fluent 2 / Windows 11:** Windows "uses strokes instead of key shadows to outline
  an object"; shadows are scoped to command bars, tooltips and dropdowns — the transient tier.
- **Material Design 3:** prefers tonal elevation (a surface tint step) and reserves shadow for
  elements needing focus or at risk of blending, not for permanent regions.
- **VS Code:** separates its side bar from the editor with a background-tone step; the border
  theme keys exist but the shipped dark theme leaves them off, and `widget.shadow` is reserved
  for floating widgets such as Find/Replace.
- **Apple HIG:** strip decoration from toolbars; a dividing line belongs to the scroll edge
  effect — a bar earns its line when content passes under it. (Noted rather than adopted: a
  docked panel never has the writing scroll beneath it, so its seam is always-on, as VS Code's
  and Fluent's equivalents are.)

None of the systems surveyed shadows a static docked panel while lining its bars. The
asymmetry ADR 0033 shipped is not a pattern anywhere.

## Acceptance

`apps/studio/src/pages/editor/panelDepth.test.ts` pins the RULE rather than the instances: the
dock and shelf wear `--w-surface-panel` and carry no shadow, radius or margin; each draws
exactly one seam, on the edge that meets the writing, and moves it when the layout stacks; the
panel surface is declared for both themes with a pinned falloff; **every cast shadow in every
stylesheet the app ships is an overlay or a popover**; and neither removed token survives
anywhere. A future panel that reaches for a shadow fails the build rather than a walkthrough.
