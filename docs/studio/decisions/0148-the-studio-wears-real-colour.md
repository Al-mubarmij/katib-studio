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

_Rewritten 2026-09-11 to the current state (ADR 0221 rule 3); the path here is in the addenda below._

The studio's accent is the original terracotta and its Ink surfaces are neutral-cool.

The research named the mechanism behind "pale" in measurable terms: the studio's neutrals
were nearly untinted, its surface layers sat almost on top of each other, and the accent ran
at low chroma. Restraint and dullness are different failures. Quiet neutrals with one accent
at real chroma read premium; quiet everything reads pale. That diagnosis is what this ADR
settled, and it still stands. The colours below are the fourth state of the accent: the owner
rejected three directions in two days, and the fourth is a restoration, not a pick.

**The accent, both themes, as `packages/ui/src/base.css` declares it.** Paper
`--w-accent-nile` `#a23b24`, hover `#8a3120`. Ink `#E08A72`, hover `#D76A4B`. These are the
studio's own pre-row-65 terracotta values, restored on the owner's live verdict of
2026-08-29 (addendum 3). They override the teal vendored in `warraq.css`. Tints and the focus
ring follow through `var()` and `color-mix`, as they always have.

**Ink (dark) is neutral-cool, not warm.** The warm near-black this ADR first shipped was
rejected the same day for reading brown, and the replacement family stands: ground `#08090B`,
page `#101114`, panel `#17181D`, card `#1D1F25`, overlay `#262933`, ink `#ECEDF0` and
`#A9ABB4`, `--w-ink-on-accent` `#0B1214`, hairlines pure-white based. Addendum 1 carries the
full table and the contrast measurements.

**Paper (light) is as this ADR shipped it.** The identity holds (page `#F6F3EC`, card
`#FDFBF6`, panel `#F3EFE6`, N5's measured pair untouched); the two lower layers widened,
`--w-surface-sunken` `#EFEAE0` to `#EBE4D5` and `--w-surface-ground` `#e7e1d5` to `#DFD7C6`,
because the 56watt audit had measured them as sitting too close.

**What the three rejections settled.** An accent is not a colour Claude picks. The scorecard
for register row 65 reads: warm-deep terracotta rejected, Nile teal rejected, derived indigo
rejected live on sight, the original terracotta restored as the standing accent. Any later
colour pass starts from owner direction and a named reference; the full palette pass is still
deferred.

_History — the decision as it shipped on 2026-08-28, kept verbatim. Addenda 1, 2 and 3 below
are the path from it to the state above (rewritten 2026-09-11, ADR 0221 rule 3):_

> **The decision, as it shipped on 2026-08-28**
>
> The research named the mechanism behind "pale" in measurable terms: the studio's
> neutrals were nearly untinted, its surface layers sat almost on top of each other,
> and the accent ran at low chroma — and **restraint and dullness are different
> failures**: quiet neutrals with one accent at real chroma read premium; quiet
> everything reads pale. The owner delegated the pick. The shipped direction is the
> mockup's **2 — warm near-black, same identity, done properly** — applied to BOTH
> themes on their own terms:
>
> **Ink (dark).** The cool blue-grey family becomes a warm near-black one, tinted
> toward the paper-and-terracotta identity (tinted-not-pure neutrals: Radix, Material
> HCT and Spectrum all converge on it; never pure black — Superhuman's own first-party
> rule):
>
> | Token | Was | Now |
> |---|---|---|
> | `--w-surface-ground` | `#0d0e11` | `#0B0A09` |
> | `--w-surface-page` | `#15161A` | `#131110` |
> | `--w-surface-panel` | `#232630` | `#1B1815` |
> | `--w-surface-card` | `#1C1E24` | `#201C18` |
> | `--w-surface-overlay` | `#232630` | `#292420` |
> | `--w-ink-primary` / `-secondary` / `-faint` | `#ECE8DE` / `#A8A398` / `#99958E` | `#F1EBDF` / `#B3A996` / `#A29786` |
> | `--w-accent-nile` / `-hover` | `#E08A72` / `#D76A4B` | `#E2603B` / `#EA7550` |
> | `--w-ink-on-accent` | `#0B1214` | `#140C08` |
> | hairline/strong lines | white-based | warm-white (`255 244 230`) based |
>
> The accent applies Superhuman's stated dark-theme move — reduce lightness AND raise
> saturation together — instead of the faded salmon. The hover steps LIGHTER, the Ink
> theme's own native pattern (its original teal did the same). The `data-theme='auto'`
> dark block moves in lockstep with the `ink` block, as it always has.
>
> **Paper (light).** The identity holds (page `#F6F3EC`, card `#FDFBF6`, panel
> `#F3EFE6` — N5's measured pair untouched); the change is the two lower layers, which
> the 56watt audit had already measured as sitting too close: `--w-surface-sunken`
> `#EFEAE0` → `#EBE4D5`, `--w-surface-ground` `#e7e1d5` → `#DFD7C6`. The accent
> deepens one step for both themes' shared base: `#a23b24` → `#9C3620` (hover
> `#832C19`) — more chroma, not less, against the cream.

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

## Addendum, 2026-08-28 — the owner rejected the warm rework the same day

**Status:** Accepted (owner directive, 2026-08-28, same day as the ship above).

**The rejection, verbatim:** "the dark theme is basically claude with its orange,
this doesn't feel good, and the dark is more like brown than grey or black, i don't
feel good about it, return to your research and see if you can get something
better, maybe we have this red orange thing based on an old decision that we don't
have to stick to, we can see what studios do and relevant software regarding the
colors." Recorded in full at `reference/owner-feedback-2026-08-27.md`, register row
65.

**Why the rework answers it.** The owner named two separate faults, and the fix
answers each on its own terms rather than as one blended tweak:

- **"basically claude with its orange."** The terracotta accent (`#E2603B` ink /
  `#9C3620` paper) was never chosen against Anthropic's own brand colour — it is
  this studio's own pre-existing 2026-08-12 override, described at the top of this
  ADR as "a recorded owner-era identity choice." But an accent that lands in the
  same warm-orange family as this assistant's own brand reads, to the owner, as
  borrowed rather than authored — an accidental collision, not a deliberate choice.
  Underneath that override, `warraq.css`'s own VENDORED accent was never orange: it
  is the Nile teal (`#0E5F63` / `#0B4E51` Paper, `#4FB3B8` / `#6BC4C8` Ink) — the
  studio's original identity, present in the token file the whole time
  (`packages/ui/src/tokens/warraq.css`, both theme blocks). Dropping the terracotta
  override restores that identity; it does not invent a new one.
- **"the dark is more like brown than grey or black."** `research/color-palettes-for-professional-creative-tools.md`
  found this studio's own dark neutrals warm-tinted toward the paper/terracotta
  family (its §0 baseline table, and §2e's GitHub Primer finding that real systems
  tint their neutrals — but toward a BLUE-tinted grey, not brown). The genre-closest
  comparison the same pass could confirm (§2's DaVinci Resolve / Premiere Pro entry)
  could not pin exact hex values, but every professional creative tool the pass
  could confirm first-party numbers for — Linear/Vercel Geist's near-monochrome
  dark UI, GitHub Primer's blue-tinted grey — runs neutral-to-cool, never warm
  toward brown. The rework moves Ink's whole surface family from a warm base (hue
  drifting toward `#131110`) to a neutral-cool one (`#101114`, `#1D1F25`,
  `#0C0D10`, `#262933`) — the family the video-editing/creative-tool genre and the
  cited systems actually wear, which is what "grey or black" names.

This is a **restoration**, not a new invention: the owner's own words license it
("an old decision that we don't have to stick to") — the terracotta and its warm
undertone were the 2026-08-12 override, not the studio's ground truth, and the
studio's own vendored teal was sitting underneath the whole time. Paper is
untouched by this addendum beyond the same accent restoration — its widened N5
layer steps (`--w-surface-sunken` / `--w-surface-ground`) from the ship above
stand.

**The value table — old ADR-0148-warm → new neutral-cool** (Ink theme; each row is
`packages/ui/src/tokens/warraq.css` unless noted):

| Token | ADR 0148 (warm, this ADR's ship) | Now (neutral, this addendum) |
|---|---|---|
| `--w-surface-page` | `#131110` | `#101114` |
| `--w-surface-card` | `#201C18` | `#1D1F25` |
| `--w-surface-sunken` | `#0F0E0C` | `#0C0D10` |
| `--w-surface-overlay` | `#292420` | `#262933` |
| `--w-surface-scrim` | `rgb(8 7 6 / 0.60)` | `rgb(8 9 11 / 0.60)` |
| `--w-ink-primary` | `#F1EBDF` | `#ECEDF0` |
| `--w-ink-secondary` | `#B3A996` | `#A9ABB4` |
| `--w-ink-on-accent` | `#140C08` | `#0B1214` |
| `--w-line-hairline` / `-strong` | warm-white based (`255 244 230`) | pure white based (`255 255 255`) |
| `--w-ink-faint` (`base.css`, ink block) | `#A29786` | `#9DA0A9` |
| `--w-surface-ground` (`base.css`, ink block) | `#0B0A09` | `#08090B` |
| `--w-surface-panel` (`base.css`, ink block) | `#1B1815` | `#17181D` |
| `--w-accent-nile` / `-hover` (Ink; `warraq.css`'s own vendored value — `base.css`'s override deleted) | `#E2603B` / `#EA7550` (`base.css` override) | `#4FB3B8` / `#6BC4C8` (vendored, un-overridden) |
| `--w-accent-nile` / `-hover` (Paper; same override deleted) | `#9C3620` / `#832C19` (`base.css` override) | `#0E5F63` / `#0B4E51` (vendored, un-overridden) |

**Verified against the guards before committing** (`colorContrast.test.ts`'s full
pair set, computed against these exact values): zero failing pairs in either theme;
ink washes (ADR 0087, register row 48) vs. the new card read 2.60–2.68:1 (floor
2.4:1); `--w-ink-on-accent` on the vendored teal accent reads 7.63:1, on its hover
9.32:1 — both far past every prior terracotta-era number in this ADR; the focus
ring (now the vendored teal too, via `--w-focus-ring: var(--w-accent-nile)`) reads
5.85–7.84:1 on Ink's surfaces and 5.85–7.16:1 on Paper's; the new Ink layer steps
read ground→page 1.06, page→panel 1.07, panel→card 1.08 — a real, if gentle,
ascending stack, not a flat repeat.

**Not included, deliberately, this pass either:** no new accent hue was
introduced — the vendored teal is the studio's own pre-terracotta identity, not a
fresh pick; the status/chart/mark families are untouched, same as the ship above;
the teleprompter's own fixed reading-stage tokens (`--w-tp-*`) and the app icon
(ADR 0113) are unaffected, since neither referenced the deleted override.

## Addendum 2, 2026-08-28 — the accent is derived, not defaulted: indigo replaces the teal stopgap

**Status:** Accepted (owner directive, 2026-08-28).

**The owner's method correction, verbatim:** "why does ai default to specific
colors, you don't choose based on your preference, you choose based on grounded
reserach for the most suitable palette and not a 'color'." The addendum above
had left the vendored Nile teal standing as an explicit **stopgap** — its own
words: "no new accent hue was introduced... not a fresh pick." This addendum is
the pass that closes that gap, in
[`research/accent-derivation-for-katib.md`](../research/accent-derivation-for-katib.md).

**The constraint map, in two sentences.** Five of the studio's own six
60°-wide hue families are already load-bearing status or chart meanings (red =
error, amber = warning, green = success, teal = the accent itself — and
simultaneously `--w-chart-1`, blue = info, purple = hold), and orange is closed
by the owner's own earlier verdict ("basically claude with its orange") — which
leaves exactly one open lane on the wheel, roughly 225°–245°, wedged between
info-blue (218°) and hold-purple (252°).

**Why indigo.** It is the only evidenced candidate that both sits in that one
open lane and carries real, first-party-grade precedent as a genuine *product
interaction accent* in premium, restraint-branded software: Stripe's own
dashboard accent (`#635BFF`) and Linear's own primary (`#5E6AD2`), not marketing
flourishes. It closes the accent/chart collision outright (the current teal and
`--w-chart-1` are the literal same hex), and it answers the owner's "basically
Claude" verdict on a different axis than merely "not orange": it is a shared
convention across several unrelated respected tools (Linear, Stripe, Discord's
own "blurple"), not one company's whole identity the way the terracotta was.

**Runners-up, each with its recorded flaw:**
- Refined cyan-blue (iA Writer `#15BDEC`, Superhuman `#45B1E8`, GitHub
  `#0969DA`) — the strongest genre precedent and the best contrast margins, but
  its hue sits immediately adjacent to the studio's own current accent/chart-1
  hue; it narrows the collision rather than closing it.
- MENA green (Careem's own first-party product green `#00E784`) — the
  strongest cultural grounding, but its hue (154°) sits seventeen degrees from
  the studio's own success-status green (137°): a "click here" button and a
  "this passed" status pill would read as the same colour family.
- Cooled oxblood (a cooler cut of the rejected terracotta) — evidenced for
  completeness only; the owner already delivered a verdict on this hue family
  the same day, and it still sits near the error-status hue (11° vs 5°).

**The final values, applied in `packages/ui/src/base.css`:**

| Token | Paper | Ink |
|---|---|---|
| `--w-accent-nile` | `#4A46B0` | `#8B8BF0` |
| `--w-accent-nile-hover` | `#3E3B9E` | `#A5A5F4` |

The ink hover steps LIGHTER than its base, the ink theme's own native pattern
(its teal and terracotta predecessors both did the same); the paper hover steps
darker, matching every prior accent generation in this file.

**Measured against the guards** (`colorContrast.test.ts`'s own WCAG arithmetic,
run over these exact values before committing): `--w-ink-on-accent` (`#FDFBF6`)
on Paper's `--w-accent-nile` reads 7.27:1, on its hover 8.74:1. `--w-ink-on-
accent` (`#0B1214`) on Ink's `--w-accent-nile` reads 6.35:1, on its hover
8.36:1. `--w-focus-ring` (aliased to the accent) clears 3:1 on every real
surface both themes: Paper 5.94–7.27:1 (worst case the sunken surface), Ink
4.87–6.52:1 (worst case the overlay surface). Full suite green, zero entries
added to `KNOWN_UNFIXED_TEXT_FAILURES`.

**The teal stopgap is retired.** `--w-accent-nile` / `-hover` no longer resolve
to `warraq.css`'s vendored teal (`#0E5F63` / `#0B4E51` Paper, `#4FB3B8` /
`#6BC4C8` Ink) in either theme — `base.css` now carries the override again, this
time for a derived hue rather than an inherited one. The vendored values stay
in `warraq.css` untouched (ADR 0010's own rule against hand-editing the
generated file); the studio's actual accent is the override, same seam this
file has used since the terracotta era.

## Addendum — the whole direction rejected (owner, 2026-08-29)

Shown the shipped look live on 2026-08-29 (the derived-indigo accent on the Library
and the editor, light theme), the owner rejected this colour direction outright — the
**third** full rejection of a studio palette (warm near-black + terracotta → neutral-
cool + restored teal → this neutral-cool + derived indigo). The rejection is
comprehensive, on four axes at once: too light / low-contrast, the indigo accent is
wrong, the cream/paper base is wrong, and the whole thing does not read serious/premium
enough.

The owner ruled **keep building, settle colour later** — a deferred, owner-directed
pass, not a reversion made now. Nothing in `base.css` changes on this note; the shipped
values stand until the grounded pass replaces them. What this addendum records is that
ADR 0148's RESULT is not accepted, so no later session reads the shipped tokens as the
owner's settled look. The method for the next pass is fixed by the owner's own repeated
correction (addendum 2 above; register row 65): start from concrete owner direction
(references / admired apps / tones) and grounded research, present swatches from the
user's seat, and only then move any token value — never a fourth Claude-picked colour.
Tracked at register row 65; durable in Claude's memory (`owner-color-thrice-rejected`).

## Addendum 3 (2026-08-29) — the owner's live verdict: indigo rejected, the terracotta restored

The pending owner verdict arrived, from the live deployed app: the derived indigo
read as purple and was rejected on sight — "i don't like this purple... for the other
color we had before switching to this indigo, make that." Scope was explicit: the
accent only ("only of the buttons and highlights"); the addendum-1 neutrals stay.

Restored, exact pre-row-65 values (`git show 51ed7db~1:packages/ui/src/base.css`):
Paper `--w-accent-nile` `#4A46B0` → `#a23b24` (terracotta), `-hover` `#3E3B9E` →
`#8a3120`; Ink `#8B8BF0` → `#E08A72`, `-hover` `#A5A5F4` → `#D76A4B`. Tints and the
focus ring follow through `var()`/`color-mix` as always; `--w-ink-on-accent` was
never moved by the final row-65 state, so nothing to restore there. The full studio
suite including `colorContrast.test.ts` is green against the kept neutrals — the
terracotta sits on the new surfaces without a failed pair.

The scorecard row 65 now stands at: warm-deep terracotta REJECTED · Nile teal
REJECTED · derived indigo REJECTED (live, on sight) · the original terracotta
RESTORED as the standing accent. The derivation research entry stays as evidence;
any future accent pass starts from owner direction, not a picked hue — the same
rule the rejections have taught three times.
