# 0152 — The identity mark: delivered by the owner, verified against the studio, applied as one unit

**Status:** Accepted, 2026-08-31. Closes OPEN-QUESTIONS §A14 (open since 2026-08-26). Supersedes the provisional Fraunces-"K" letterform icons of ADR 0113, which were always labelled a stand-in. The stacked Library identity composition here is live. **ADR 0199** (2026-09-05) declared this superseded, and **ADR 0201** reverted ADR 0199 the same day without the code ever reaching `main`, so this record stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_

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

## Part d — 2026-08-31: the identity inside the app

**The research verdict binds this part.** The measured corpus entry
(`research/in-app-identity-placement.md`, committed with this part) surveyed twelve
real applications and found the working UI near-universally mark-free — the one
confirmed counter-example is Figma's logo-as-menu-button, a mark doing a job — while
the platforms build every desktop app exactly ONE dedicated identity surface: the
standard About panel (macOS's `orderFrontStandardAboutPanel`, Electron's
`setAboutPanelOptions` — icon, name, version, credits), reached as Help ▸ About in
VS Code and the Electron family. So the mark goes where the platform put it, and
nowhere else.

**What shipped, one gated commit:**

- **Help ▸ About Katib Studio** (`commands.ts`, id `help.about`): the Help menu's
  last row, its own separator group — VS Code's shipped Help menu closes with About
  after a separator, and macOS's app menu isolates About the same way; this app has
  no app menu, so Help-last is the applicable convention. No ellipsis (the
  menu-ordering corpus records Microsoft's own rule: About opens a window and takes
  none), no shortcut, enabled in the library as well as the editor.
- **The About window** (`pages/about/AboutWindow.tsx`) reuses the shipped
  `StudioWindow` shell as its third variant — no new dialog machinery. Its content
  is already-real facts only: the identity symbol (the delivered master's path via
  `shared/icons.tsx`'s new `KatibSymbolIcon` — the one place glyphs are drawn, per
  the patterns guard — in `var(--w-accent)`, the approved colorway per theme); the
  two names in the delivered bilingual stacked lockup's own order (symbol, English
  name, Arabic name — sizes and gaps measured from that master by the cap-height
  method chrome.css banked, derivation in `studioWindow.css`); and the LICENSE's
  own rights line. The English name wears the §8 wordmark treatment (Newsreader
  600, −0.022em), the Arabic name the §8 UI face at the same size.
- **The small-screen wall wears the lockup** (`SmallScreenGate.tsx`): the owner's
  one ruled line stands verbatim — the name inside it now carries the symbol with
  the site's exact pairing mechanism and em ratios (symbol 1.025em, gap 0.217em,
  ADR 0151 addendum 11e's one-name-treatment ruling; derivation note in
  `smallScreenGate.css`). Symbol-first markup under the gate's own RTL direction
  yields the standard's §9 Arabic order with no new markup.

**What was deliberately NOT done.** No mark in the editor chrome, the menu bar, the
library, or any working surface — that is the corpus entry's measured verdict, not
restraint for its own sake. No splash or launch branding: Apple's HIG states it
directly — "The launch screen isn't a branding opportunity. Avoid creating a screen
that looks like a splash screen or an 'About' window, and don't include logos or
other branding elements unless they're a fixed part of your app's first screen."
The empty states stay unbranded too (NN/g's empty-state guidance names status text,
help and actions as the pattern's parts — no mark).

**Omission flags, stated rather than filled:**

- **No version is shown, because none exists.** `apps/studio/package.json` carries
  the placeholder `0.0.0` and no build stamps a real version constant, so the About
  panel shows no version line at all (ADR 0004: no invented values). When a release
  process mints a real version, the panel gains the line and this part gains a note.
- **Equal type height is by shared font-size, not by the masters' optical scaling.**
  The delivered bilingual masters scale the Arabic outline differently from the
  English for optical equality; live text reproduces the faces and the size, not
  that finer ratio — the same standing limitation the site's `:lang(ar)` wordmark
  override already carries. A measured pass with the real vendored fonts could
  close it; nothing was guessed in its place.

## Part c addendum — 2026-08-31: the tab icon the inventory called a no-op

The owner opened the live app and saw no identity anywhere — and in the place a browser
user actually looks, the tab, they were right: the app had NEVER linked a favicon. Part
c's inventory recorded "no favicon.svg or .ico exists... the favicon step was a
legitimate no-op" — the wrong conclusion from a true fact. A missing icon link was the
gap itself, not an absence of work to do: the manifest's icons cover install surfaces
and never the tab. Fixed at the root: `apps/studio/public/favicon.svg` is the package's
own favicon template verbatim, linked from index.html with the 192 PNG fallback — the
same SVG+PNG pair the site's Base.astro ships. Where the identity now actually shows in
the app, for the record: the browser tab (this fix), the install icons (part c), Help ▸
About (part d), and the small-screen wall's lockup (part d); the working chrome stays
mark-free by the twelve-app measurement.

## Part d addendum — 2026-08-31: the launch surface wears the lockup; the ico that Safari needed

Two owner-driven closures. **The library** now opens with the lockup as its heading — the
symbol at the master's cap-height ratio beside the name, the exact treatment every other
surface wears — grounded twice: the HIG's launch-screen rule carves out branding that is
"a fixed part of your app's first screen" (the corpus entry), and the one-name-treatment
rule. The owner proposed a large mark under the name; the horizontal form won because the
delivered masters contain no name-over-symbol form and the standard says use the supplied
masters. The "Your projects" h1 fell to the owner's own no-redundant-explainers rule (the
PROJECTS label below it already names the list); the Trash page's back control now says
Library, the name the rest of the app always used. **The disappearing favicon** was
Safari: it auto-requests /favicon.ico, and the app's single-page fallback answered with
index.html at HTTP 200 — a fake icon Safari cached as broken. Both apps now ship a real
favicon.ico (PNG-in-ICO at 16/32/48, rendered from the package's own template by
tools/build-favicon-ico.mjs), so the fallback can never masquerade as an icon again.

**Correction, same day — the owner overruled the form.** The addendum above records the
horizontal lockup "winning" on the library; the owner saw it live and ruled their
original direction, in their own words: the symbol BELOW the name, at the name's width.
That is what ships — the launch surface's composition is the owner's, and the earlier
paragraph stands only as the record of a recommendation that was wrongly implemented
ahead of the owner's answer. The cap-height horizontal lockup remains the treatment on
every OTHER surface.
