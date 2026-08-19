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

> **⚠ The Panels row below is the FIRST pass and is superseded in part.** The second pass, the same day
> (["Second pass: the panel is flat, and the numbers came from somewhere"](#second-pass-the-panel-is-flat-and-the-numbers-came-from-somewhere)),
> replaced its seam token: **`--w-line-strong` → `--w-line-seam`**, a new dedicated token, because ten
> measured systems put the seam in a 1.26–1.66:1 band and `--w-line-strong` drew it at 1.83:1 — heavier than
> every reference. Everything else in the row still stands, and `--w-surface-panel` shipped with the flat
> per-theme values the second pass measured. The row is left as written rather than quietly rewritten, so the
> record shows what was decided first and what changed it.

| | background | corners | shadow | gap | line |
|---|---|---|---|---|---|
| **Bars** — menu, project, status | `--w-surface-bar` | none | none | none | hairline, at the frame edge |
| **Panels** — Navigator, Properties, Shelf | **`--w-surface-panel`** | **none** | **none** | **none** | **~~`--w-line-strong`~~ → `--w-line-seam`** (second pass), on the seam with the writing only |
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

> **⚠ Superseded in part by the second pass.** The token named throughout this section is now
> **`--w-line-seam`**, not `--w-line-strong` — see ["What shipped"](#what-shipped) below for the values that
> actually ship. The reasoning here is kept because the second pass did not overturn it: the argument that the
> line deliberately does NOT meet WCAG 1.4.11's 3:1, and why, is still the studio's position. Only the number
> moved, and it moved DOWN — the measured band said 1.83:1 was heavier than any surveyed tool draws, so the
> shipped seam is lighter still (1.52:1 paper, 1.72:1 ink), which makes the paragraph below more true, not less.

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

## Second pass: the panel is flat, and the numbers came from somewhere

**Date:** 2026-08-19, the same day as the pass above. **This section revises HOW the panel
states the decision the first pass made; it does not revise the decision.** A shadow still means
exactly one thing in this studio — this is floating — and a docked panel is still part of the
window, not an object on it. Everything in the first pass stands: no radius, no shadow, no gap,
one seam. What changes below is only what material the panel is made of and what draws its seam.

### The finding

The owner looked at the studio running with the first pass's change in and said the panels still
read as "a divider line and a different colour," not as one frame — the same complaint the first
pass was written to answer, still standing. The owner then told the session, plainly, to stop
improvising a look by trying things in the browser and go find how this is actually solved,
because people have solved this exact problem a million times before.

### The false start, recorded rather than hidden

Before the research below was done, one attempt answered the owner's complaint directly: an
inset shading at the seam, described at the time as "the paper's raised edge shades the panel
beside it," with a 40px falloff and a new token, all chosen by trying variants in the browser and
picking the one that looked right. It was reverted before any of it was committed. It is
recorded here rather than erased, because this project's discipline is that a wrong turn gets
written down. The ten systems measured afterward, below, confirm it was invented rather than
found: an inset shade at a panel's seam is in none of them, and Atlassian's own guidance says the
opposite — this boundary is made with whitespace or a border, not shading. It was dropped for
that reason, not tuned.

### What ten published systems actually do

Two groups of sources were measured, not estimated, and they agree.

**Shipped application themes**, read from their own theme files, panel tone against content tone
in CIE L\*, plus the boundary stroke's own contrast:

| Source | Content vs panel | Step (L\*) | Border | Contrast |
|---|---|---|---|---|
| VS Code Light Modern (`light_modern.json`) | #FFFFFF vs #F8F8F8 | 2.42 | #E5E5E5 | 1.26:1 |
| VS Code Light+ (`theme.ts` registry defaults) | #FFFFFF vs #F3F3F3 | 4.16 | `sideBar.border` | null — no border drawn |
| IntelliJ Light (`intellijlaf.theme.json`) | #FFFFFF vs #F2F2F2 | 4.51 | #D1D1D1 | 1.53:1 |
| GitHub Primer light (`bgColor.json5`/`borderColor.json5`) | #FFFFFF vs #F6F8FA | 2.52 | #D1D9E0 | 1.43:1 |
| Zed One Light (`one.json`) | #FAFAFA vs #EBEBEC | 5.20 | #C9C9CA | 1.59:1 |

The five dark theme pairs measured (VS Code `dark_modern.json`, JetBrains Darcula, Primer, Zed)
ran 3.45–8.91 L\* in magnitude, and in four of the five the panel is LIGHTER than the content —
VS Code Dark Modern is the one exception.

**Design systems**, read from their own token files — Fluent 2 (`colors.ts` and the Web Alias
tokens), Material 3 (`color_spec_2021.ts`), Adobe Spectrum (the tokens-studio data), IBM Carbon
(the DTCG white/g100 sets plus `colors.ts`), Atlassian (its elevation tokens):

| Source | Light step (L\*) | Dark step (L\*) | Named boundary role / rule |
|---|---|---|---|
| Fluent 2 | 100.0 → 98.3 = 1.7 | 16.6 → 11.8 = 4.8 | `NeutralStroke1` #D1D1D1 |
| Material 3 | tone 98 → surfaceContainer 94 = 4 | tone 6 → 12 = 6 | tone IS L\* by HCT definition |
| Adobe Spectrum | 100.0 → 97.6 = 2.4 | 5.1 → 9.8 = 4.7 | — |
| IBM Carbon | 100.0 → layer-01 96.2 = 3.8 | 7.3 → 15.2 = 7.9 | `border-subtle-01` #C6C6C6; "alternate White/Gray-10" in light, "one step lighter per layer" in dark |
| Atlassian | 100.0 → sunken 97.5 = 2.5 | 12.5 → 20.8 = 8.3 | "Only use sunken surfaces on the default surface level… use whitespace or borders instead" |

Together, the two groups gave three conclusions and a fourth, negative one, and these are what
decided the change:

1. A docked panel is a FLAT tone step plus a thin stroke, in all ten. No gradient, no bevel, no
   inner shading, anywhere.
2. The combined published light-theme band for the tone step is 1.7–5.2 L\* (median 3.2). The
   studio's own step, from the first pass, was 2.75 — inside the band, but low in it — while its
   seam stroke measured 1.83:1, heavier than every one of the ten references, whose published
   band is 1.26–1.66:1. The studio had the two backwards: a strong line carrying a weak tone
   step, which is exactly what "a divider line and a different colour" describes.
3. Dark-mode panels step LIGHTER than the content across all five design systems measured,
   because the content surface sits at the extreme of the ramp and the frame steps back toward
   mid-grey. The studio's ink theme had been stepping darker — the minority direction, and, by
   this evidence, the wrong one.
4. **An inset shade at this boundary is explicitly not found in any of the ten.** That is what
   confirmed the reverted attempt above was an invention, and it is why it was dropped rather
   than tuned.

### What shipped

`--w-surface-panel` is now a FLAT colour, not a gradient. On paper it is `#F3EFE6`, L\* 94.53, a
4.12 step below the canvas `#FDFBF6` at L\* 98.64 — inside the published band, close to Material
3's surfaceContainer (4), IBM Carbon's layer-01 (3.8) and VS Code Light+ (4.16). On ink it is
`#232630`, L\* 15.26, +3.96 ABOVE the ink canvas `#1C1E24` at L\* 11.30 — the direction flipped
from the first pass, to match the convention every dark system measured takes.

A new token, `--w-line-seam`, carries the boundary stroke, one value per theme: `rgb(28 27 26 /
0.20)` on paper, rendering `#D0CECA` at 1.52:1 against the canvas (Fluent's own `#D1D1D1` reads
1.53:1 against white), and `rgb(255 255 255 / 0.14)` on ink, reading 1.72:1, inside the measured
dark range of 1.16–1.92:1. Every one of the ten systems publishes this boundary as its own named
role rather than reusing a general-purpose line — Fluent's `NeutralStroke1`, Carbon's
`border-subtle-01`, Primer's `borderColor.default` — so `--w-line-seam` is that same kind of
named role here, not a new idea, and it replaces the heavier `--w-line-strong` the first pass
had used at the seam.

The dock and the shelf take `background-color: var(--w-surface-panel)`, and all five seams — the
Navigator's, the Properties dock's, the Shelf's, and the two stacked-layout overrides inside the
48rem media query — take `--w-line-seam`.

The bars are untouched and keep their own gradient. It comes from this studio's own signed-off
feel mockup, and that same mockup gives its right-hand craft panel a flat, deeper tone — 5.09
L\* below its manuscript, near the top of the published band — so the mockup itself already
draws a bar as a gradient and a panel as flat. This pass brings the panel into line with what the
mockup always said about panels, not only with what it said about bars.

Nothing else changed: no inset shading, no bevel, no lit edge, no layout change.

### One consequence named, not fixed

At a 4-point step, the Inspector's cards (`--w-surface-sunken`, `#EFEAE0`) now sit only 1.7 L\*
below the panel on paper, and read mushy against it. Carbon's own layering rule says a card
nested inside a panel should step back TOWARD the content tone (White → Gray-10 → White, not
White → Gray-10 → Gray-20), which would fix this. That is a separate change, with its own
citation, and it is left here for the owner to take or refuse — named so it cannot be lost by
omission.


### Correction (2026-08-20): the consequence above was measured wrongly, and the cards are fine

**The paragraph above is not true, and it is left standing with this correction under it rather than
deleted, because the mistake it records is worth keeping.** It compares `--w-surface-panel` against
`--w-surface-sunken` — two tokens that **never touch**. The Inspector's cards do not sit on the
panel. The real paint stack, read off the running app rather than off the stylesheets, is:

`.ed-dock--right` `--w-surface-panel` → **`.ed-tabpanel` `--w-surface-card`, opaque** → `.ed-insp`
(transparent) → `.ed-insp-card` `--w-surface-sunken`

`.ed-tabpanel` fully covers every card (verified by rect containment), and no ancestor carries an
`opacity`, `filter`, `mix-blend-mode` or `backdrop-filter` that could let the panel through
(verified by walking the whole chain). So the separation a reader actually sees is card against
**canvas** tone, not against panel tone:

| theme | card | its REAL ground | separation | what the paragraph above claimed |
|---|---|---|---|---|
| paper | `#EFEAE0` (92.83 L\*) | `#FDFBF6` (98.64 L\*) | **5.81 L\*** | 1.70 L\* |
| ink | `#121317` (5.93 L\*) | `#1C1E24` (11.30 L\*) | **5.37 L\*** | 9.33 L\* |

Both themes land within 0.44 L\* of each other on the number that matters, and both sit at the top
of the 1.7–5.2 L\* band this ADR measured across ten published systems for one layer step. **The
cards are not mushy, and they need no change.** Applying Carbon's "step back toward the content
tone" as the paragraph above proposed would have set the paper card to `#FDFBF6` — which is its own
ground — and erased it.

### What IS wrong here, named and not fixed

The measurement did find something, and it is a bigger thing than the cards. **The Properties dock
does not wear the panel material this ADR gave it.** `.ed-tabpanel` paints `--w-surface-card` over
**161,079 px² of the dock's 189,852 px² — about 85%** — so below its tab strip the right dock reads
as canvas, not as a panel. The Navigator dock, measured the same way, paints `--w-surface-panel` and
has **no** large opaque child at all. Two docks, two materials, in a window whose stated law is that
a docked panel wears its own.

**Deliberately not fixed here**, for three reasons worth writing down. (1) It changes a container's
material, which is this ADR's own subject and the owner's call, not a passing tidy-up. (2) It is
**coupled to the correction above**: the moment `.ed-tabpanel` becomes panel-toned, the cards really
do land on the panel at 1.7 L\* and the mushiness this ADR predicted becomes real — so the two must
be decided together, and the card fix is only correct *after* the tabpanel one, never before it.
(3) This ADR's own Gate recorded a fresh-browser check of "paper panels `#F3EFE6` against a
`#FDFBF6` canvas", which is consistent with what is on screen, so the shipped result was looked at
and not objected to. Named here so it cannot be lost by omission (ADR 0008).

### Gate

`pnpm -r typecheck` clean; 870 core tests; 1088 Studio tests; ESLint and Stylelint clean;
production build; the Feature Register guard; `git diff --check` clean. Verified fresh-browser in
both themes: paper panels `#F3EFE6` against a `#FDFBF6` canvas with a 0.20 seam; ink panels
`#232630` lighter than a `#1C1E24` canvas with a 0.14 seam; no horizontal overflow; zero console
errors.
