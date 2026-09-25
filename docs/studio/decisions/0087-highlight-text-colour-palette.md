# ADR 0087 — A familiar highlight/text-colour palette, with yellow

- Status: accepted. The 2026-09-25 addendum below, the owner's ruling of that day, reverses
  the 2026-08-27 addendum's `color: inherit` and its dark tints: a highlight is a fill that
  stands 3:1 off the page, with its own text ink.
- Date: 2026-08-23
- Phase: P9, Half 2 (roadmap item #8, adopted 2026-08-21). Built standalone in its own
  worktree, file-disjoint from P9 Half 1 (seed structure) per
  `reference/p9-grounding-2026-08-23.md`.
- Grounding: `reference/p9-grounding-2026-08-23.md` ("Half 2 — the familiar
  highlight/text-colour palette") and `research/toolbars-and-formatting-controls.md`
  (fourth pass, checked 2026-08-20 — "the set of colours picked for this is very weird
  and not familiar and not consistent for the highlight and text colour").
- Relates: ADR 0035 §2 (the original swatch decision this addendum revises), ADR 0004
  (name, not hex — kept, not relaxed), ADR 0048 addendum (the picker's grid FORM, kept
  unchanged — only the swatch DATA moves), ADR 0028 (the comment tint's amber, which this
  ADR deliberately does not touch or reuse).

## In plain terms

The studio's Highlight and Text colour tools used the same six muted colours the charts
use. That set had no yellow — the one colour every real highlighter starts with — and
Highlight and Text colour did not even offer the same colours as each other, which is why
it read as "weird" and "inconsistent" to the owner. This fix gives Highlight and Text
colour their own small palette, separate from the chart colours, with yellow added and
the exact same six names offered for both tools. Every existing colour keeps its name and
its id, so nothing already saved in a document changes what it looks like.

## What the corpus found (not re-litigated here)

`research/toolbars-and-formatting-controls.md`'s fourth pass, already on record, found
three specific, nameable divergences from what every real editor ships:

1. **No yellow** — the single most familiar highlighter colour, and every reference
   tool's first/default swatch (Word's `WdColorIndex` lists Yellow first).
2. **Muted, chart-style hues instead of bright "marker-pen" colour** — the studio drew
   both marks from the six-token categorical `--w-chart-*` data-viz palette.
3. **Highlight and Text colour offered different, overlapping subsets** of that same six
   hues (Highlight: green/blue/teal/purple; Text: red/teal/blue/green/purple) — neither
   Word's pattern (two complete, distinct sets) nor Google Docs' pattern (one identical
   set for both).

The corpus's own recommendation, adopted here: **Google Docs' pattern — one shared named
set for both marks** — as the simpler, more familiar choice for a writing tool (Fork 4 in
the grounding spec, presented as a fork and resolved here in the build).

## What was built

**One shared, six-colour named set, for both Highlight and Text colour:**

| id | Label | Role |
|---|---|---|
| `red` | Red | kept, unchanged id/value |
| `yellow` | Yellow | **new** — the corpus's #1 finding |
| `green` | Green | kept, unchanged id/value |
| `teal` | Teal | kept, unchanged id/value |
| `blue` | Blue | kept, unchanged id/value |
| `purple` | Purple | kept, unchanged id/value |

Order is Red → Yellow → Green → Teal → Blue → Purple — the warm-to-cool spectrum order
Word's own Standard Colors row uses (Dark Red…Purple). `HIGHLIGHT_SWATCHES` and
`COLOR_SWATCHES` (`packages/core/src/textMarks.ts`) are now the exact same list — the
Google Docs pattern — rather than two different subsets.

`DEFAULT_HIGHLIGHT` changes from `'green'` to `'yellow'` — Word's own default/first
highlighter swatch, and the corpus's single loudest finding. `DEFAULT_TEXT_COLOR` stays
`'red'`, unchanged: it was already a familiar, valid choice and moving it was no part of
what this fix needed to correct.

**Only ONE colour needed two roles instead of one — yellow, and here is why.** Every
other hue's peak chroma sits at a mid lightness, so a single ink value can serve as both a
translucent highlight wash (via `color-mix`) and legible full-strength text — which is
exactly the mechanism the studio already used for the other five, unchanged. True yellow's
peak chroma sits at HIGH lightness: a value bright enough to read as a marker-pen
highlight is, at full strength, nearly unreadable as text ink on the paper theme's cream
background (this is the same reason Word's own pure-yellow Standard Color is famously hard
to read as body text on white — a known, cited trade-off of the reference tool itself, not
a defect unique to this fix). So Yellow alone gets a token pair:

- `--w-mark-yellow` — the bright wash source (Highlight's `color-mix` input, and the
  Highlight picker chip).
- `--w-mark-yellow-ink` — a darker, still-clearly-yellow ink for Text colour and its
  picker chip.

In the dark/"ink" theme this split is unnecessary — the theme's own dark background gives
even a bright gold plenty of contrast at full strength — so `--w-mark-yellow-ink` simply
repeats `--w-mark-yellow`'s dark-theme value rather than needing a second one.

**A dedicated token family, not a `--w-chart-*` reuse.** `packages/ui/src/tokens/
warraq.css` gains `--w-mark-red`, `--w-mark-yellow`, `--w-mark-yellow-ink`,
`--w-mark-green`, `--w-mark-teal`, `--w-mark-blue`, `--w-mark-purple` in all four theme
blocks (`:root`, `[data-theme='paper']`, `[data-theme='ink']`, and the
`prefers-color-scheme: dark` `[data-theme='auto']` block) — the same discipline every
existing token in the file already follows. The five carried-over colours keep the exact
values `--w-chart-1/2/3/5/6` already had (zero visual change for existing marks); only
`--w-mark-yellow`/`-ink` are genuinely new values. This is not just cosmetic renaming: a
separate, independent grounding pass (the same-day pronunciation-reshaping grounding)
found the `--w-chart-*` budget already fully spent across rungs 1–5 of the marks ladder
(`marks.priority.test.ts`'s `LOWER_RUNGS`) — rung 6 (the writer's own formatting) was
stretching an unrelated, already-tight budget, and now has its own family instead.

**Exact values chosen, checked for contrast:**

| id | Light (paper) ink/wash-source | Dark (ink) ink/wash-source |
|---|---|---|
| red | `#A6342A` | `#E06A5C` |
| yellow (wash) | `#EACB00` | `#D9C750` |
| yellow (text ink) | `#6D6100` | `#D9C750` (same as wash) |
| green | `#2E6B3F` | `#66B27A` |
| teal | `#0E5F63` | `#4FB3B8` |
| blue | `#2E5AA8` | `#7DA2E8` |
| purple | `#6B5CA8` | `#A99BE0` |

Contrast, computed against WCAG's relative-luminance formula (not eyeballed):

- **Text colour, full strength vs. the page background** — every id, both themes, is
  comfortably above the existing bar the other five colours already set (light theme:
  4.5–6.7:1; dark theme: 5.5–7.3:1; AA normal text needs 4.5:1). Yellow's ink value
  (`#6D6100` light, `#D9C750` dark) lands at 6.04:1 / 8.24:1 respectively — squarely
  inside that same range, not an outlier.
- **Highlight wash, body ink read over a 26–30% wash** — the studio's own existing
  mechanism (`color-mix(in srgb, var(--w-mark-*) N%, transparent)`) composited over the
  card surface; every existing colour already reads well above 10:1 this way. Yellow's
  wash (`#EACB00` light, `#D9C750` dark) reads 13.98:1 (light) / 7.15:1 (dark) — both well
  above AA, so text sitting under a yellow highlight stays clearly readable in both
  themes.
- **Hue separated from the comment/warn amber (`--w-chart-4`, HSL hue ≈40–41°) on
  purpose**, not just by variable name: yellow's hue is tuned to ≈50–53° in both themes
  (a genuinely more "yellow," less "brown/amber" hue), so a highlight and an unresolved
  comment ping still read as two different kinds of thing at a glance, the way ADR 0028
  originally required — just achieved by choosing a visibly different hue rather than by
  leaving yellow out of the highlights altogether.

**Every literal-hex mirror updated to match, additively.** The two places a mark's colour
has to be written as a literal hex value, because the destination has no CSS custom
properties (`packages/core/src/deliverableExports.ts`'s `editorHandoffHtml()` inline
`<style>`, and `packages/core/src/export.ts`'s `EMAIL_HIGHLIGHT`/`EMAIL_COLOR` maps for the
Newsletter email-HTML export) both gain rows for `yellow` (and for `red`'s highlight wash,
which did not exist before since Highlight previously lacked `red`). Every existing row's
value is untouched. `emailMarkStyle()`'s last-resort fallback (for a foreign/corrupted
swatch id) moves from `.green` to `.yellow`, matching the new default — a cosmetic
consistency fix with no practical effect, since every currently-valid id already has its
own entry in the map.

**The picker control itself needed no code change.** `FormatMarkControls.tsx` (the split
button + swatch grid, ADR 0048 addendum) already reads its swatch list generically from
`swatchesFor(kind)`; the grid CSS (`canvas.css`'s `.pc-swatches { grid-template-columns:
repeat(3, 1.75rem) }`) already wraps to a new row for a 6th chip with no layout change
needed. This confirms the grounding spec's own claim: only the swatch DATA changed, not
the control.

## Guard-table outcomes

- **`vocabulary.test.ts` (one word, one thing).** No new reserved-word row. `RESERVED`
  today only lists `reel`, `thread`, `youtube` — no colour name has ever been reserved,
  and a colour NAME is a value, not a structural noun in the guard's sense. Confirmed by
  running the full guard after the change: green, unchanged pass count of assertions.
- **`patterns.test.ts` (one pattern, one implementation).** Untouched — the picker stays
  the same shared split-button + `role="menu"`/`menuitemradio` grid; no new hand-rolled
  control was added.
- **`precedents.test.ts` (one surface, one named precedent).** No new obligation.
  `FormatMarkControls.tsx` and `FormattingToolbar.tsx` do not match the guard's
  `SURFACE_SUFFIX` net (`View|Lens|Window|Page|Panel|Dock|Reader|Tab`), and neither file's
  code changed — only CSS/data files did, which the guard does not census.
- **`studio:a11y` (jsx-a11y strict + patterns).** Green on every touched file. No new
  interactive element was added; the swatch buttons' existing `aria-label`/`title` naming
  is unchanged in shape, only the underlying list of ids/labels grew.
- **`standingProse.test.ts`.** Not implicated — no user-facing sentence changed, only
  colour names (already-covered as labels, not prose) and CSS/token values.

## `PUBLISH_BUILDER_REVISION`

**Grep-confirmed: no such symbol exists anywhere in this codebase** (`packages/`,
`apps/`, `tools/`) — consistent with the same finding already recorded by two other
sessions this same day (ADR 0084, ADR 0085). There is nothing to bump.

Separately, and for the same practical question the brief asked about serialized-bytes
stability: this change is **additive only**. Every mark stored on disk (`TextMark.value`)
keeps reading exactly the colour it read before — `resolveSwatch()`
(`packages/core/src/textMarks.ts`) is the one place a stored id is validated on read, and
every id it validated before (`green`/`blue`/`teal`/`purple`/`red`) is still in the list,
unchanged. Nothing renamed or removed. The email/handoff exporters produce byte-identical
output for every existing document, because their existing rows (`green`/`blue`/`teal`/
`purple`/`red`-as-text-colour) are untouched; only new rows were added, which no existing
document's marks can reference. A document exported before this change and one exported
after will differ ONLY if the writer has, since this change shipped, actually applied one
of the two genuinely new choices (`yellow`, or `red` as a Highlight — previously
impossible since Highlight did not offer `red`).

## Feature Register

No `FR-U###` row moves. Roadmap item #8 ("a familiar highlight/text-colour palette") is a
plain design/data fix to an already-shipped capability (the five formatting marks, N7,
ADR 0035) — not a recovery, a disposition change, or a new registered capability.
`FR-U023` ("block kinds, statistics, and highlights," bucket D, `owner-decision`) is a
different, wider, untouched question about BLOCK-level format semantics — this ADR only
touches the INLINE Highlight/Text-colour swatch set ADR 0035 already shipped, exactly as
every prior N7-adjacent change has left `FR-U023` alone.

## Consequences

- Highlight and Text colour now offer the identical six named colours, in the identical
  order, matching Google Docs' own pattern rather than an invented partial overlap.
- Yellow — the archetypal highlighter colour, and the corpus's loudest finding — is
  available for the first time, as both a highlight wash and (in a legible, distinct ink)
  a text colour.
- The five previously-existing colours are visually unchanged for every already-saved
  document; only their token SOURCE moved, from the shared `--w-chart-*` data-viz palette
  to a dedicated `--w-mark-*` family.
- The `--w-chart-*` categorical palette is no longer read by any rung-6 (writer
  formatting) rule, freeing its already-tight budget for the anchored-record rungs that
  actually need it (an independent finding from the pronunciation-reshaping grounding
  pass, converging on the same fix).
- ADR 0035 §2's original text (`packages/core/src/textMarks.ts`'s own doc comment, which
  said "there is no yellow... amber is deliberately absent from the highlights") is
  superseded here — the doc comment is rewritten in place to describe the current design,
  per "owner decisions outrank records": the OWNER pushed back on §2's premise (a
  categorical palette with one no-yellow reason), and the evidence supported relaxing that
  constraint rather than the alternative.

## What was NOT changed

- **The picker's visual form.** Still the Word-style split button + swatch grid (ADR
  0048 addendum) — confirmed unchanged, not merely left alone, by reading
  `FormatMarkControls.tsx` and its CSS before and after this change.
- **`marks.priority.test.ts`'s rung 1–5 rules.** Untouched; re-run as a regression check
  only, per the grounding spec, and still green.
- **Orange and pink/magenta**, named as optional in the grounding spec for "fuller parity
  with Word's reference set." Left out of this pass on purpose: the corpus's single
  loudest, most-confirmed finding was yellow's absence specifically, and the fix as
  built already closes all three of the corpus's named divergences (no yellow, muted
  hues, inconsistent sets) without them. Adding two more hues would mean four more
  theme-safe, contrast-checked token pairs for a want the corpus did not independently
  confirm as missing the way it confirmed yellow — a later, separate ADR is the right
  place to revisit this if the owner wants fuller Word parity.

---

## Addendum (2026-08-27) — the dark theme's highlight wash is authored, not computed (register row 48)

**Owner report (register row 48):** "highlight of text is not visible in dark mode,
it's so bad, who makes a highlighted color like that, use the common conventional
things." Grounded in `reference/second-batch-grounding-2026-08-27.md` §P1 and the
corpus entry `research/highlight-colors-in-dark-mode.md` (checked 2026-08-27).

**The mechanism of the bug, measured.** This ADR's original design read each mark
token twice: full strength for Text colour, and `color-mix(in srgb, var(--w-mark-*)
26–30%, transparent)` for Highlight's wash — the same formula in both themes. The Ink
values of `--w-mark-*` are deliberately LIGHTENED for their text job, so on Ink the
wash resolved to 26–30% of a light colour over a near-black manuscript: the ground
dominated the result. This ADR's own contrast table only ever checked TEXT legibility
("body ink read over a 26–30% wash… 7.15:1 dark") — a number that stays excellent
precisely because the wash is barely different from the dark page. Nobody checked the
wash against its GROUND, and that is where the highlight lives or dies on a dark
surface.

**The red run (positive control), against the shipped values.** The wash formulas were
first moved verbatim into six new tokens (`--w-mark-*-wash`) so the guard could see
them — rendering byte-identical to the shipped app — and the new
`colorContrast.test.ts` assertions were run BEFORE any value changed:

- The new distinctness floor (wash vs `--w-surface-card`, Ink, minimum 2.4:1)
  **failed on all six**, with the shipped values' own numbers: red `#573535` 1.56:1 ·
  yellow `#555131` 2.07:1 · green `#324A3E` 1.73:1 · teal `#29454A` 1.62:1 · blue
  `#37435B` 1.68:1 · purple `#413F55` 1.64:1.
- The grounding spec's six text pairs (`--w-ink-primary` on each resolved wash)
  **passed against the same shipped values** (6.6–8.7:1) — a stated divergence from
  §P1(e), which expected them to be the red control. A too-faint dark wash has
  excellent text contrast BECAUSE it is nearly the page; the pairs are kept as the
  forward guard against the opposite failure (Word's documented "highlighted text
  becomes invisible" class), but the assertion that actually catches row 48's shape is
  the distinctness floor.

**What shipped.** Per the corpus verdict (Notion authors a different dark swatch per
colour; Word's forum and Docs' extension bugs both document what breaks when a dark
highlight is derived from a light value by a uniform transform):

- Six new tokens, `--w-mark-red/yellow/green/blue/teal/purple-wash`, in all four theme
  blocks of `warraq.css`. In `:root` and `[data-theme='paper']` the value is the exact
  formula `marks.css` always computed (Paper's rendering is unchanged to the byte). In
  `[data-theme='ink']` and the auto-dark block the values are independently authored
  dark tints: red `#924C46` · yellow `#686236` · green `#41684F` · teal `#36696E` ·
  blue `#4D6086` · purple `#635D82` — each the mark's own hue held at a uniform
  presence over the manuscript card, so the family reads as one system: body ink
  (`--w-ink-primary`) 5.0–5.2:1 on every wash, and every wash 2.63–2.71:1 off the
  ground (up from 1.56–2.07:1). Deliberately a notch more present than Notion's own
  swatches (~1.3:1 off its page): the complaint being fixed is invisibility.
- `marks.css`'s six `.w-mark-highlight-*` rules now read the tokens; classes, ids and
  `color: inherit` unmoved (Notion's model — the body ink is never recoloured over a
  highlight, so the swatch alone had to carry the visibility).
- A second stated divergence from §P1(c)1: the spec said "Ink-only" tokens. The tokens
  exist in all four blocks, with Paper's value being the original formula — the theme
  fork belongs at the token seam, where every other themed colour in this file already
  forks, rather than in a class-level `[data-theme]` override duplicated for the auto
  block. This is also where the spec's "third reading of the same id" concern lands:
  the wash is now its own token, not a third reading of the ink token.
- `colorContrast.test.ts` grew the srgb branch §P1(d) asked for (translucent washes
  resolve composited over `--w-surface-card`, the manuscript ground — a gamma-space
  per-channel blend, which is what both `in srgb` interpolation and browser alpha
  compositing do), the six ink-primary text pairs, and the Ink-only distinctness floor
  at 2.4:1. The floor is a pinned regression budget in the bundle-budget's sense (ADR
  0129), not a claimed WCAG number: WCAG's 3:1 non-text bar is arithmetically out of
  reach (a wash light enough for 3:1 against Ink's card leaves body ink under ~4.7:1
  on top — too thin a window to pin), and Paper is exempt by mechanism, not oversight
  (its owner-accepted washes measure 1.15–1.64:1 by luminance yet read plainly as
  marker strokes — chroma carries a highlight on a light ground; real highlighter
  yellow on white is 1.07:1).

**Untouched on purpose:** Paper's rendered wash (the owner's complaint is Ink-only);
the picker chips (`canvas.css` — they read the full-strength mark tokens, correct for
a chip standing for the colour); the literal-hex export mirrors
(`deliverableExports.ts`, `export.ts` — light-ground documents baking Paper's tints
onto white); `--w-mark-*` themselves (their text job was always tuned correctly).
No e2e test: every claim here is token arithmetic the jsdom-free guard computes
itself; nothing rests on real-browser layout, timing or keys.

---

## Addendum (2026-09-25): the highlight stands 3:1 off the page, with its own text ink

**The owner, 2026-09-25:** "the highlight color for dark mode is pretty messed up, its
highly not visibly especially for people who have vision issues". Grounded in
`reference/contrast-audit-2026-09-25.md` (§2, §3.1, §3.2, §4, Appendix A1 and A2).

**This reverses the 2026-08-27 addendum's `color: inherit`, and why.** That addendum kept
the body ink on every highlight, Notion's model, so the fill alone had to show that the
words are highlighted. WCAG 2.2 asks two things of that fill. It is the only sign of the
highlight, so it must stand 3:1 against the page it marks (SC 1.4.11). The words on it
must read 4.5:1 (SC 1.4.3). With Ink's body ink `#ECEDF0` on top, a fill does both only
inside a band of relative luminance 0.1412 to 0.1493 over Ink's manuscript, and no
published six-colour set sits in that band. The 2026-08-27 tints stood 2.60–2.68:1 off
the manuscript; the guard passed them with a 2.4:1 budget written for that purpose.
Paper's pale mixes stood 1.15–1.64:1, and the guard exempted Paper. The audit found no
product in Notion's model, on either theme, that meets 3:1 with 4.5:1 text (§2).

**The owner's ruling, 2026-09-25.** Option B on Ink, and option A on Paper and the
hand-off page, the audit's recommendation (§3.1, §3.2), in the owner's words: "go with
what you recommend".

**What ships.** The words on a highlight take their own token, `--w-ink-on-mark`. A Text
colour word inside a highlight takes it too, the way VS Code's High Contrast theme lets
the selection's text colour (`editor.selectionForeground`) win over the code's own
colours; a word in its own swatch colour on the new fills would read 1.04–2.67:1. The
fills are Apple's system colours (HIG Color, data JSON updated 2025-06-09, read
2026-09-25):

| Ground | Fills (red, yellow, green, teal, blue, purple) | Text | Fill vs page | Text on fill |
|---|---|---|---|---|
| Ink | Default (dark): `#FF4245` `#FFD600` `#30D158` `#00D2E0` `#0091FF` `#DB34F2` | `#0B1214` (`--w-ink-on-accent`) | 4.54–11.66:1 | 5.21–13.39:1 |
| Paper | Increased contrast (light): `#E9152D` `#A16A00` `#008932` `#008198` `#1E6EF4` `#B02FC2` | `#FFFFFF` | 4.39–5.04:1 | 4.54–5.21:1 |
| The hand-off page | Paper's six | `#FFFFFF` | 4.54–5.21:1 on white | 4.54–5.21:1 |

On Ink a highlight is a bright fill with dark words, as in VS Code's High Contrast Dark,
Material's primary role and Apple's dark appearance. On Paper and the hand-off page it
is a strong fill with white words; before, it was a pale wash.

**Each value has one home, a set named for its ground.** `packages/ui/src/tokens/warraq.css`
names the light set (`--w-mark-light-*`, `--w-mark-light-*-wash`, `--w-ink-on-mark-light`:
Paper's Text colour inks and the fills above) and the dark set (`--w-mark-dark-*`, Ink's).
Paper's blocks read the light set and Ink's blocks the dark set. The prompter's stage keeps
its own light or dark ground whatever the app theme, so it reads the set for its ground
(`teleprompter.css`). Drawn on the other ground's set, Paper's Text colours read 2.66–3.49:1
on the dark stage (the default one), Ink's 1.60–3.07:1 on the light stage, and Ink's
yellow, green and teal fills stood 1.32–1.88:1 off it; with each stage on its own set,
every pair clears its floor.

**Carried with it.** The picker's highlight chips show the fill the mark paints, and the
picker's buttons no longer take a mark's paint. Another person's selection and name
flag, and version history's author-coloured additions, take `--w-ink-on-mark`. The
email, print, hand-off page and Word exports read one pair of maps in `export.ts`, and
the hand-off page's CSS is drawn from them. A Word file writes white on a highlighted run
and reads it back as no text colour; a file written before today reads its pale fills
back to the same swatch. Word keeps one colour per run, so a writer's own text colour
inside a highlight is not carried into a Word file. `--w-mark-edge-width` and
`--w-mark-*-edge` can draw a bar along a highlight's foot in its own ink; the width is
0px, so no bar shows.

**The guard.** `colorContrast.test.ts` holds all six fills against the manuscript in both
themes at 3:1 and the text on them at 4.5:1, and each stage's set against its stage. The
2.4:1 budget and Paper's exemption are gone, a test pins the floors at 4.5 and 3, and the
retired tints are its positive control.
