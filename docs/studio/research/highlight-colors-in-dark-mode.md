# Text-highlight backgrounds in dark mode — Word, Notion, Google Docs, and why this studio's Ink theme goes near-invisible

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** why the studio's translucent `color-mix(in srgb, …, transparent)` highlight washes go near-invisible on the Ink theme: the `--w-mark-*` token was correctly lightened for its OTHER job (text-colour legibility) and the SAME low-opacity formula, reused unmodified for the background wash, is dominated by the dark page underneath. Notion's own dark-mode swatches (fetched from a compiled colour reference) are independently AUTHORED per theme, not a percentage of the light-mode value — the real mechanism to copy; Word's own support forum documents "highlighted text becomes invisible" as a known dark-mode failure, and Google Docs' dark-mode extensions are documented inverting highlights into "muddy purple" — two more precedents that agree from the failure side. Names the `colorContrast.test.ts` gap (no pair for text-on-highlight; its resolver only understands `color-mix(in oklab, …)`, not `marks.css`'s own `in srgb` formula) and the new pairs plus positive control it needs. Checked 2026-08-27.

**Date checked: 2026-08-27 (second live-review batch, register row 48).**

**The question:** the owner reports the studio's text highlight "is not visible in dark
mode, it's so bad, who makes a highlighted color like that, use the common conventional
things." What do real editors actually do for a highlight in a dark UI, and what is the
studio's own mechanism doing wrong?

## Part 1 — the record: what the studio does today

`apps/studio/src/pages/editor/canvas/marks.css:389-417` paints each of the six named
highlight swatches as:

```
background-color: color-mix(in srgb, var(--w-mark-red) 30%, transparent);
```

— the SAME formula, the SAME percentage (26–30% depending on the colour), in BOTH
themes. The `--w-mark-*` value itself is tuned per theme
(`packages/ui/src/tokens/warraq.css:139-145` for Paper, `:253-259` for Ink) — Ink's
values are deliberately LIGHTENED (e.g. red `#A6342A` → `#E06A5C`) because that file's
own comment says these tokens are "read twice… a translucent wash here for Highlight,
full-strength ink for Text colour" (`marks.css:385-387`) — i.e. the SAME token doubles
as (a) the highlight wash colour and (b) the "Text colour" mark's actual text-ink
colour, and Ink's values were tuned for job (b): legible AS TEXT on a dark page.

**The exact mechanism of the bug.** `color-mix(in srgb, X 30%, transparent)` produces a
colour that is 30% `X` and 70% whatever sits underneath it — so the RESULT depends
almost entirely on the page surface colour, not on `X`. In Paper, a fairly dark,
saturated `X` (e.g. red `#A6342A`) at 30% over a light cream page still reads as a
visible warm wash. In Ink, `X` has been deliberately LIGHTENED for its OTHER job (text
legibility) — so the SAME 30% mix is now a pale, light-leaning colour laid at only 30%
strength over a near-black page. The page colour dominates the result (70% weight), and
a highlight that is supposed to look like a marker stroke instead reads as a faint,
barely-there tint. The token was tuned correctly for the job it was built for
(foreground text); the bug is reusing it, unmodified, for a second job (background
wash) that needs the opposite tuning.

## Part 2 — DISCOVERY: what real editors do

- **Notion** (hex values fetched 2026-08-27 from a third-party colour reference,
  `matthiasfrank.de/en/notion-colors/` — a compiled table, not Notion's own published
  page, so held at one confidence tick below a first-party source. Corroborated in
  direction, not in every digit, by Notion's own public statement that "Light Mode and
  Dark Mode… adjusts all color values — text, backgrounds, and icons" between the two
  themes, quoted from a design write-up on the same page). The load-bearing finding:
  **Notion's dark-mode highlight backgrounds are NOT the light-mode swatch at lower
  opacity — they are independently AUTHORED, DARK, near-opaque tints**, e.g. "Yellow"
  background: light mode `#FAF3DD` (a pale cream), dark mode `#372E20` (a dark, muted
  brown-gold) — a completely different colour, not a percentage of the same one. The
  default body text colour sitting on top (`#373530` light / `#D4D4D4` dark) is
  UNCHANGED by which background swatch is applied — Notion does not recolour the text
  to match the highlight; the swatch alone carries the colour, and it is tuned dark
  enough that the theme's ordinary body ink stays legible over it without adjustment.
- **Microsoft Word** — no first-party page states the mechanism directly (Microsoft's
  own "Dark Mode in Word" support page, fetched 2026-08-27, says nothing about
  highlighting). But a real, dated, documented FAILURE MODE exists: Microsoft Q&A
  (`learn.microsoft.com/en-ie/answers/questions/5641388`, fetched 2026-08-27) diagnoses
  "highlighted text becomes invisible," attributing it to "display or formatting
  settings… check that your highlight color is different from the text color, and if
  you're using dark mode, try switching to light mode" — Word's own support forum
  confirms this is a real, known, unresolved class of bug when a highlight's contrast
  against dark-mode text is not separately verified — i.e. Word is the CAUTIONARY
  precedent (what happens when a highlight isn't re-tuned for a dark surface), not a
  worked example to copy verbatim. Word's own advice (use "Theme Colors," which are
  "designed to work well with the chosen theme") independently agrees with Notion's
  mechanism: the FIX is theme-authored colour, not a computed opacity.
- **Google Docs** has no native dark mode as of this check (a 2026 beta exists under
  account-wide Appearance settings; the ordinary desktop editor still has none). What
  IS documented, from the same search pass, is the failure mode of layering a generic
  colour-inversion dark-mode extension over Docs: "yellow highlights get inverted to a
  muddy purple, and red text becomes cyan" — a second independent confirmation that
  MECHANICALLY INVERTING or uniformly-transforming a light-mode highlight colour (rather
  than authoring a dark-mode-specific value) breaks the highlight. Docs itself is not a
  worked example either; it corroborates the same lesson from the opposite direction.

## Verdict — the mechanism to build

**A highlight background must be an independently AUTHORED colour per theme, not a
formula (opacity percentage, or colour inversion) applied uniformly across themes.**
Every real precedent checked agrees on this in one direction or the other: Notion does
it correctly (separate dark swatch values); Word's own support forum and Docs'
extension ecosystem both document what breaks when a highlight is NOT re-tuned for a
dark surface.

**The concrete change.** Keep `--w-mark-*` exactly as it is for its EXISTING job (the
"Text colour" mark's foreground ink, already correctly lightened for Ink). Do not
compute the Ink-theme highlight background from that same token by opacity math. Either:

1. **Author six new tokens** for the Ink-theme highlight background specifically (the
   Notion-shaped fix: dark, muted, higher-opacity-reading tints, tuned by eye against
   Ink's own surface, the way `--w-mark-yellow` and `--w-mark-yellow-ink` are already
   two distinct authored values for two distinct jobs — this would be a THIRD reading of
   the same id, for a third job, and should be named as a deliberate departure from
   `marks.css`'s own "one token per id, read twice" line, not a silent addition); or
2. At minimum, raise the Ink-theme mix percentage sharply and mix toward the Ink PAGE
   SURFACE colour rather than literal `transparent` (`color-mix(in srgb, var(--w-mark-red)
   75%, var(--w-surface-page))` or similar) — closer to Notion's result without a new
   token family, but a compromise: it still derives the wash from a token tuned for a
   different job, whereas Notion's own model never tries to reuse one value for both.

Either way, **Paper's existing formula stays untouched** — the owner's complaint is
Ink-only, and Paper's translucent wash over a light page already reads correctly, matching
the shape of the bug (a formula tuned once, for light surfaces, silently reused on dark
ones without ever being re-checked against them).

**Text-ink handling on top of the highlight, answered:** per Notion's own model, the
answer is NO — the text sitting on a highlight does not need to flip or recolour. `color:
inherit` (marks.css:395) stays correct, PROVIDED the highlight background itself is dark
and saturated enough (per the fix above) that the theme's ordinary running-text ink
(`--w-ink-primary`) still clears contrast against it. That contrast is exactly what is
currently unverified — see the guard obligation below.

**2026-09-25:** `reference/contrast-audit-2026-09-25.md` (§2, §3.1) measured this model
against WCAG 2.2 and found no published example of it that meets 3:1 for the fill with
4.5:1 text on top. The studio now draws bright fills with their own text ink, and
`color: inherit` is gone (ADR 0087, 2026-09-25 addendum).

## The `colorContrast.test.ts` guard obligation

`apps/studio/src/shared/colorContrast.test.ts` does not see this bug at all today, for
two independent reasons, both worth fixing:

1. Its `TEXT_PAIRS` array (the real foreground/background pairs it actually checks) has
   no entry for `--w-ink-primary` painted on a resolved `.w-mark-highlight-*` background —
   the highlight washes were never added as a real pair.
2. Even if they were added, its `resolveValue()` function only understands
   `color-mix(in oklab, var(--w-X) P%, var(--w-Y))` (the `COLOR_MIX_OKLAB` regex,
   `colorContrast.test.ts:227-228`) — `marks.css`'s own highlight formula is written `in
   srgb`, against a literal `transparent` second argument, which the resolver cannot
   parse at all. **If the fix above is (1), authored tokens**, this gap does not need
   closing — a plain hex token needs no `color-mix` resolution. **If the fix is (2), a
   computed mix**, the resolver needs a second, `srgb`-space branch (a straight linear
   RGB mix, not the existing Oklab one) before this guard can see the value at all.

New pairs to add (both themes): `--w-ink-primary` (the text role that actually sits atop
a highlight via `color: inherit`) against each of the six resolved
`.w-mark-highlight-*` backgrounds, at the ordinary 4.5:1 text minimum — this is real
running text on a real background, not a decorative wash, so it earns the same minimum
every other `TEXT_PAIRS` row gets.

**Positive control (test obligation):** write the new pairs and confirm the test FAILS
against the CURRENT Ink-theme values first (this is exactly the shape that would have
caught the shipped bug), THEN apply the fix and confirm it passes — the same
prove-it-would-have-failed discipline `e2e/recoveryBanner.spec.ts` already used for the
G20 banner fix.

## Found along the way

- Word's own advice to use "Theme Colors" instead of the standalone colour picker for
  dark-mode safety is independent, first-party corroboration that a colour meant to
  survive a theme switch has to be AUTHORED per theme by the app/theme, not left as one
  raw value the surface happens to render differently.
- Both Docs' extension bug ("yellow → muddy purple") and Word's Q&A bug are evidence for
  a broader, reusable principle beyond this one fix: ANY colour mechanism that derives a
  dark-theme appearance from a light-theme value by a uniform TRANSFORM (invert, fixed
  opacity, fixed hue-rotate) is a repeatable failure shape across at least three
  unrelated products — worth remembering the next time a new coloured surface is themed.

Checked 2026-08-27.
