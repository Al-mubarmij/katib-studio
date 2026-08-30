# 0152 — The identity mark: delivered by the owner, verified against the studio, applied as one unit

**Status:** Accepted, 2026-08-31. Closes OPEN-QUESTIONS §A14 (open since 2026-08-26). Supersedes the provisional Fraunces-"K" letterform icons of ADR 0113, which were always labelled a stand-in.

## Context

§A14's whole arc was owner-led, on purpose: the concept (2026-08-28, the Arabic ك and Latin K fused in one form — "one form, two scripts"), the Arabic name استديو الكاتب (confirmed 2026-08-29), and now the EXECUTION — the owner delivered the finished identity package (release 1.2, produced with ChatGPT at their direction) with the instruction *"see where they should be used and don't patch."* The 2026-08-31 session directive adds the frame: **the studio app is the source of truth for colors and fonts; verify the package against it before applying anything.**

## Decision

**1. The package is verified, and it passes.** The full value-by-value check is
`reference/identity-application-grounding-2026-08-31.md` §1. Every hex in all 24 master
SVGs is one of the studio's four real shipped values — paper `#F6F3EC`, ink `#1C1B1A`,
dark field `#101114`, and the ADR 0148-addendum-3 terracotta pair `#A23B24`/`#E08A72`
(`packages/ui/src/base.css:50,294`) — and the prescribed type system is the studio's own,
including the wordmark spec (Newsreader 600, title case, `-0.022em`) and the
Fraunces-display-with-Newsreader-fallback subtlety. The package's font FILES are an
incomplete reference set and are NOT used; both apps keep their own vendored fonts.

**2. The masters live in the repo: `brand/identity/`** — mirroring the owner's own
folder layout, with `PROVENANCE.md` recording what landed, what deliberately did not
(fonts, rasters, the PDF book), and why. The SVG masters are the artwork of record;
artwork colors trace to `warraq.css`/`base.css` and change only with them.

**3. The identity is applied as ONE designed unit, recorded as lettered parts of this
ADR (one per gated commit),** to these surfaces and no others without a new part:
the app's icon set (`apps/studio/public/` icons + maskable + apple-touch — the
identity standard §13: terracotta symbol on an opaque Ink field, safe-zone maskable);
the site's favicon and icon set (same artwork); the site's OG cards (the package's OG
template geometry); the Organization schema's `logo`; and the site nav/footer treatment
— which is decided by the fourth research pass's measured verdict on symbol-vs-wordmark
placement, never by taste (the earlier reverted mark-beside-wordmark carries a standing
"no measured site pairs them" finding; its other objection — Fraunces mark beside
Newsreader name — is moot now that the mark is the kaf+K symbol, not a letterform).

## Honest limits

- At this base entry only the masters + verification have landed; each application
  surface lands as its own lettered part with its own gate run.
- The social/platform templates (LinkedIn, YouTube banner, avatars) are the owner's to
  deploy on those platforms; nothing in the repo consumes them yet.
- The identity book PDF and proof renders stay outside the repo; the usage standard
  (`brand/identity/standards/KATIB-VISUAL-IDENTITY.md`) is the reference copy.

## Part b — 2026-08-31: the identity applied to the public site

One gated commit, every surface from the delivered artwork, nothing redrawn:

- **Favicon + icon set** (`apps/web/public/`): the package's favicon template and
  platform exports verbatim — terracotta symbol on the opaque Ink tile (§13 of the
  standard; pixel-verified `#e08a72` on `#101114` before landing). The provisional
  letterform SVG's dark-aware pair is gone because an opaque tile needs none.
- **The nav wears the horizontal lockup**: the symbol master's path inline (fill
  `var(--site-accent)` — exactly the two approved terracotta colorways per theme)
  beside the live-text wordmark, whose treatment the standard itself transcribed from
  this element. Geometry is the lockup master's ratios against a MEASURED cap height
  (14.87px at 22px, canvas measurement): symbol 1.025em, gap 0.217em — derivation in
  chrome.css. Grounding: the fourth research pass found icon+wordmark pairing is a
  real convention (4 of 13; Obsidian's brand page prescribes the lockup for most
  applications), superseding the six-site "never paired" finding that reverted the
  earlier guessed mark; the old typographic objection is moot (the mark is a symbol,
  not a Fraunces letterform). Symbol-first markup under RTL yields the standard's §9
  Arabic order; the §8 Arabic wordmark face rule ships as a `:lang(ar)` override,
  inert until the Arabic release. The measured nav-collapse arithmetic still clears
  (~529px needed vs 592px available at the sm rung).
- **OG cards rebuilt on the delivered OG template's colorway and geometry**: Ink
  field, the template's own diagonal-line texture (transcribed by its numbers, stated
  in the script), the symbol read from the repo master as a data URI — never
  redrawn — beside the name in the standard's wordmark faces; title in paper
  Newsreader, secondary text in the product's dark ink-secondary. Per-page titles
  stay: they are the pages' own shipped, published wording (§14 allows approved
  wording), and the card source of truth remains the built HTML.
- **Organization schema gains `logo`** (the square identity export), and the light
  `theme-color` follows the inherited paper `#f6f3ec`.

Site gate green end to end (palette · type-scale · fonts · lint · breakpoints ·
precedents · evidence · typecheck · build · parity · links · budget · headers · csp).

## Part c — 2026-08-31: the identity applied to the app's own icons

One gated commit, artwork only. The four PNGs in `apps/studio/public/` —
`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`
(from the package's `apple-touch-icon-180.png`) — are now the delivered exports
verbatim, byte-identical to the package (checksummed, not re-rendered). Pixel-verified
before landing: every icon samples terracotta `#e08a72` at the symbol and Ink
`#101114` at the field edge, and the maskable variant is opaque full-bleed Ink to the
corner (§13 of the standard). Dimensions match what the app already declared
(192/512/512/180), so `webManifest.ts` changes only its comment — the manifest's
`background_color`/`theme_color` stay the owner-accepted paper token, untouched; the
identity standard governs icon artwork only. The app ships and links no favicon, so
none was added. ADR 0113's provisional Fraunces-"K" letterform (its Decision §3) is
superseded on this surface; a dated note there points here.
