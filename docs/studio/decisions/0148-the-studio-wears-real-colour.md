# 0148 — The studio wears real colour: warm near-black Ink, deeper Paper steps, a living accent

- **Status:** Accepted (owner directive, 2026-08-28 — "you recommend the colors based
  on what was discovered, and also not only for dark also for light"; register row 65,
  the owner's verdict that the whole studio "looks pale or dull").
- **Evidence:** `research/color-palettes-for-professional-creative-tools.md` (the
  discovery pass, first-party sources), the owner-reviewed side-by-side mockup
  `reference/color-directions-mockup-2026-08-28.html` (direction 2 recommended there),
  and the in-repo measurements it cross-referenced (the 56watt audit's ~7-point
  lightness span; N5's ten-system layer-step citations in `base.css`).
- **Changes token VALUES only.** No token name, class, id or component moves; every
  consumer follows through `var()`. `.ktb`, exports and the light-ground export
  mirrors are untouched.

## The decision

The research named the mechanism behind "pale" in measurable terms: the studio's
neutrals were nearly untinted, its surface layers sat almost on top of each other,
and the accent ran at low chroma — and **restraint and dullness are different
failures**: quiet neutrals with one accent at real chroma read premium; quiet
everything reads pale. The owner delegated the pick. The shipped direction is the
mockup's **2 — warm near-black, same identity, done properly** — applied to BOTH
themes on their own terms:

**Ink (dark).** The cool blue-grey family becomes a warm near-black one, tinted
toward the paper-and-terracotta identity (tinted-not-pure neutrals: Radix, Material
HCT and Spectrum all converge on it; never pure black — Superhuman's own first-party
rule):

| Token | Was | Now |
|---|---|---|
| `--w-surface-ground` | `#0d0e11` | `#0B0A09` |
| `--w-surface-page` | `#15161A` | `#131110` |
| `--w-surface-panel` | `#232630` | `#1B1815` |
| `--w-surface-card` | `#1C1E24` | `#201C18` |
| `--w-surface-overlay` | `#232630` | `#292420` |
| `--w-ink-primary` / `-secondary` / `-faint` | `#ECE8DE` / `#A8A398` / `#99958E` | `#F1EBDF` / `#B3A996` / `#A29786` |
| `--w-accent-nile` / `-hover` | `#E08A72` / `#D76A4B` | `#E2603B` / `#EA7550` |
| `--w-ink-on-accent` | `#0B1214` | `#140C08` |
| hairline/strong lines | white-based | warm-white (`255 244 230`) based |

The accent applies Superhuman's stated dark-theme move — reduce lightness AND raise
saturation together — instead of the faded salmon. The hover steps LIGHTER, the Ink
theme's own native pattern (its original teal did the same). The `data-theme='auto'`
dark block moves in lockstep with the `ink` block, as it always has.

**Paper (light).** The identity holds (page `#F6F3EC`, card `#FDFBF6`, panel
`#F3EFE6` — N5's measured pair untouched); the change is the two lower layers, which
the 56watt audit had already measured as sitting too close: `--w-surface-sunken`
`#EFEAE0` → `#EBE4D5`, `--w-surface-ground` `#e7e1d5` → `#DFD7C6`. The accent
deepens one step for both themes' shared base: `#a23b24` → `#9C3620` (hover
`#832C19`) — more chroma, not less, against the cream.

## Authored against the guards, not hoped

Every value was computed against `colorContrast.test.ts`'s full pair set BEFORE the
files changed (the same WCAG arithmetic and oklab mix the test implements, run over
the candidates): three ink roles × four surfaces + three tints, the on-accent pairs,
`--w-chart-2`'s badge pairs, the focus ring's 3:1 on every surface, body ink on all
six highlight washes, and row 48's 2.4:1 wash-distinctness floor. One candidate
failed in the first pass — on-accent on a darker hover, 4.30:1 — which is what
flipped the hover to the lighter step (6.59:1). The six authored Ink wash values
(ADR 0087) hold unchanged: against the new warm card they measure 2.67–2.76:1,
slightly BETTER distinctness than against the old card. Full suite green first run;
the comment blocks in `base.css` that quote old measured ratios carry a dated note
pointing here rather than silently rewritten history.

## Looked at, both themes

Verified live in a fresh tab before committing (owner's standing rule): Ink — the
manuscript sits on warm near-black, the docks read as their own stacked material,
the accent carries the marker, the selected row, the primary button; Paper — the
chrome ground recedes properly behind the cream page, the accent reads deeper. The
side-by-side mockup stays on disk as the decision aid; the shipped values diverge
from its sketch in small amounts (e.g. card `#201C18`, not the sketched `#232019`)
because the guards, not the sketch, had the last word.

## Not included, deliberately

- No 12-step scale rework (mockup direction B) — a real token-authoring project,
  possible later; this pass answers "pale" on the axes the evidence named.
- No new accent hue (direction E): the terracotta is a recorded owner-era identity
  choice tied to the reading faces; it was deepened, not replaced.
- The teleprompter's own fixed reading-stage tokens (`--w-tp-*`) are a separate
  instrument and unchanged. The app icon's colours (ADR 0113) reference Paper values
  that did not move.
- The status and chart families are untouched except as backgrounds recompute
  through their `color-mix` tints; a future pass may retune them to the warm family.
