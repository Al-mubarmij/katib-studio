# Provenance — the Katib Studio identity package, release 1.2

Delivered by the owner on 2026-08-31 (closing OPEN-QUESTIONS §A14 — the identity mark
was always an owner decision, never a guess). The package was produced with ChatGPT at
the owner's direction; this copy mirrors the owner's own `brand/identity/` layout.

**Verified against the studio at HEAD before landing** — the full value-by-value check
is `docs/studio/reference/identity-application-grounding-2026-08-31.md` §1. Verdict:
every hex in every master SVG is one of the studio's four real shipped values
(`#F6F3EC` paper, `#1C1B1A` ink, `#101114` dark field, and the ADR 0148-addendum-3
terracotta pair `#A23B24`/`#E08A72`), and the prescribed type system is the studio's
own (IBM Plex Sans Arabic · Newsreader · Noto Naskh Arabic · Fraunces display-only ·
IBM Plex Mono, with the studio's real fallback chain).

What was copied: `masters/` (the artwork of record — symbol, wordmarks, lockups),
`templates/` (platform templates the apps rasterize from), `standards/` (the usage
standard), `source/`, `manifest.json`, the package README, and `tools/build-identity.cjs`
(the export rebuild script; needs sharp + fontkit).

What was deliberately NOT copied, and why:
- `fonts/` — an incomplete reference set (missing weights/subsets). Both apps keep
  their own complete vendored font sets; a second partial copy would only invite drift.
  The OFL license texts already ship with each app's fonts.
- `exports/png/` — platform rasters, regenerable from the templates; the ones the apps
  consume are committed at their consumption points (`apps/*/public/…`) instead.
- `Katib-Studio-Visual-Identity.pdf` and `guidelines/` — the identity book and its
  proof renders; review artifacts, not build inputs. The standard itself is
  `standards/KATIB-VISUAL-IDENTITY.md`.

One mechanical normalization on landing: trailing whitespace stripped repo-wide (the
repo's `git diff --check` gate rejects it). No path data, color, or wording changed —
the two markdown hard-breaks in the standard's header became plain lines.

The SVG masters are the artwork of record. Do not redraw the mark, retypeset either
wordmark, or edit artwork colors here without an ADR — the palette traces to
`packages/ui/src/tokens/warraq.css` and `packages/ui/src/base.css`, which remain the
source of truth.
