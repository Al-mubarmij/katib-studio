# 0043 — The Ink theme earns its contrast

- **Status:** Accepted (owner-directed fix pass, 2026-08-19 — a fix pass in the N10 sense:
  not a feature phase, not part of the F1–F11 production-run sequence in
  [`reference/production-run-2026-08-18-review/FIX-PHASES.md`](../reference/production-run-2026-08-18-review/FIX-PHASES.md)).
- **Evidence:** an accessibility audit (2026-08-19) of the design tokens, verified
  independently against `packages/ui/src/tokens/warraq.css` and `packages/ui/src/base.css`
  before any change was made — see "Verification" below.
- **Changes no data model, no persistence shape, no export, no component.** Two token
  values in one file, plus a test.

## The findings, precisely

`base.css` overrides the vendored `--w-accent-nile` with a warm terracotta
(`#a23b24`) **for both themes at once**, tuned by eye against Paper's cream surfaces
(owner decision, 2026-08-12). Nobody re-checked it against Ink's dark ones. It fails
there, badly and in more than one place:

- `--w-ink-on-accent` (#0B1214, near-black) on the terracotta reads **2.87:1** — the
  colour of every accent button's label in the Ink theme, on the button's own
  background.
- The same terracotta is also `--w-focus-ring` (`base.css` points it at
  `--w-accent-nile` directly), so every keyboard focus outline in Ink reads
  **2.29–2.82:1** against the theme's four surfaces.
- `--w-accent-nile-tint` (`color-mix(in oklab, var(--w-accent-nile) 12%, var(--w-surface-card))`)
  is derived from the same accent, so the toggle-pressed state that pairs
  `--w-accent-nile` as text against its own tint reads **2.32:1** in Ink too.

WCAG 2.1's minimums are 4.5:1 for text and 3:1 for a non-text UI indicator like a focus
ring (§1.4.3, §1.4.11). All of the above are well under both.

Separately, the vendored `--w-ink-faint` (#8A8680, untouched by `base.css`) reads
**4.17:1** against `--w-surface-overlay` (#232630) — the lightest of Ink's four
surfaces, and so its hardest case. `--w-surface-overlay` is not a rare background: it is
menus, the command palette, and both Help and Preferences windows (ADR 0034).

## Verification

Both headline numbers in the fix brief were independently re-derived by hand
(WCAG's own relative-luminance formula, not a tool) before anything was changed:

- Near-black `#0B1214` on the proposed accent `#E08A72` → **7.25:1** (matches the "does
  not need to move" claim).
- The same near-black swapped for a light/cream on-accent colour on `#E08A72` →
  **2.52:1** — confirms `--w-ink-on-accent` must stay near-black, not move toward
  cream, because the accent itself got lighter and a lighter label would close the gap
  rather than open it.
- Current `--w-ink-faint` (#8A8680) on `--w-surface-overlay` (#232630) → **4.17:1**
  (matches the failure claim exactly).

A broader pass (enumerating every real foreground/background pairing actually used in
the app, cross-checked by an independent agent and spot-verified by hand) found **eight
real failing pairs in Ink today**, all traced to these same two tokens — not three
findings, two. No third latent failure survives once both are fixed; see
`colorContrast.test.ts`'s header for the pairs this now guards.

## The decision

1. **Ink gets its own lightened accent**, in a `:root[data-theme='ink']` override in
   `base.css` beside Ink's other per-theme corrections: `--w-accent-nile: #E08A72`.
   `--w-ink-on-accent` is untouched — the verification above is why. `--w-focus-ring`
   needs no separate override: `base.css` declares it as `var(--w-accent-nile)`, a live
   reference, so it inherits Ink's lightened value automatically once the accent itself
   is overridden.
2. **`--w-accent-nile-hover` gets a matching darker step**, `#D76A4B` — the terracotta
   override's own darkening pattern (`#a23b24` → `#8a3120` is ~14% relative lightness
   at constant hue/saturation) applied to the new value, so Ink's hover state follows
   the same rule Paper's does rather than inventing a new one. `#D76A4B` clears the same
   near-black text at 5.45:1.
3. **`--w-ink-faint` gets its own Ink override**, `#97938C` — clears all four Ink
   surfaces (4.94:1 on `--w-surface-overlay`, the narrowest).
4. **One contrast test, not eleven pinned regression cases.** `colorContrast.test.ts`
   parses the real cascade — `warraq.css` then `base.css`, resolving `var()` references
   against the final per-theme map exactly as a browser would — and asserts 4.5:1 for
   every real text/background pair and 3:1 for `--w-focus-ring` against every surface,
   for both themes. It fails today if either fix above is reverted (verified by
   stashing the `base.css` change and re-running: two of five tests fail, naming the
   exact reverted pairs and their ratios). It also holds Paper to the same bar going
   forward, which currently passes with no changes needed.

## Refused, and named

- **No change to `--w-ink-on-accent`.** The obvious-looking "lighter text reads more
  legible" instinct is backwards here — verified, not assumed (see above).
- **No `stylelint` rule.** `katib/no-raw-color-literal` already exempts `base.css` and
  `warraq.css` because they are the token SOURCE — correct, and unrelated to this gap.
  A lint rule sees one file and one declaration at a time; whether two DIFFERENT
  declarations clear a ratio against each other is a whole-cascade question, the same
  reasoning `designTokens.test.ts` gives for why its own guard is a test.
  Only a test that reads the resolved token set can answer it.
- **No touching `--w-accent-nile-tint`, `--w-status-*-tint`, or any other `color-mix()`
  derived token directly.** They recompute automatically from the tokens fixed here —
  `--w-accent-nile-tint`'s own failure (2.32:1 → 5.37:1) is a side effect of fix #1, not
  a third thing to fix.
- **No change to Paper.** The audit and the independent re-check both found Paper
  passing every real pair already; the new test enforces that rather than assuming it.

## Addendum 2026-08-27 — `::selection` reuses the accent-tint this ADR fixed (G23/E1, owner register row 44)

The interaction-craft audit (`docs/studio/research/interaction-craft-and-polish.md`, E1)
found no `::selection` rule anywhere in the app: text selection, one of the single most
frequent interactions in a writing app, rendered in the browser's OS-default blue against
this studio's own warm paper / dark ink in both themes. The fix
(`packages/ui/src/base.css`) is `::selection { background-color: var(--w-accent-nile-tint); }`
— no new colour decision, no new token. `--w-accent-nile-tint` is already the accent-tint
wash this app reaches for everywhere else, already per-theme (a live `color-mix()` over the
`--w-accent-nile` this ADR itself fixed for Ink), and its contrast against the ink roles
(`--w-ink-primary`/`-secondary`/`-faint`) is already the exact pair `colorContrast.test.ts`
computes under this ADR's own §4 mechanism — 9.5:1 or better in both themes, real headroom
above the 4.5:1 floor this ADR established. `color` is left untouched: the same ink tokens
already clear that headroom, so a text-colour override would fix nothing real, and MDN/
CSS-Tricks both warn against restyling selected text for aesthetic reasons alone.

The teleprompter's own reading stage carries a separate carve-out from this default —
its own two fixed reading-theme tokens, independent of `data-theme` — recorded as ADR
0083's own 2026-08-27 addendum rather than here, since the reading theme is that ADR's
subject, not this one's.
