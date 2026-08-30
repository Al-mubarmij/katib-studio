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
