# 0117 — The license, stated explicitly, and the fonts' own licenses shipped

**Status:** Accepted (2026-08-26). Unit 1 of the launch-hygiene phase (ADR 0116).
Grounded by [`../research/source-available-licensing.md`](../research/source-available-licensing.md)
and [`../research/font-license-compliance.md`](../research/font-license-compliance.md);
build spec [`../reference/launch-hygiene-grounding-2026-08-26.md`](../reference/launch-hygiene-grounding-2026-08-26.md) §1.

## Context

The repo had no LICENSE file and no `license` field in any `package.json`. Under GitHub's
own documented default that already means all rights reserved — but choosealicense.com
(GitHub's own picker site) recommends stating the position explicitly so the absence does
not read as an oversight. Separately, the studio self-hosts four font families under the
SIL Open Font License 1.1 (`apps/studio/public/fonts/`: Newsreader, Noto Naskh Arabic,
IBM Plex Mono, IBM Plex Sans Arabic) with no license text anywhere in the repo. The OFL
FAQ's own current text confirms self-hosting webfonts is redistribution and the license
text must accompany the font software — the link-only exception covers fonts *embedded in
a document or bundled inside a program*, which a served woff2 is not. That made the repo
technically out of compliance (assessment §8 item 5).

## Decision

**The studio's posture is "closed-but-showable": source visible for evaluation, all
commercial rights reserved.** The grounding pass surveyed the source-available landscape
(BUSL, SSPL, Elastic, RSAL, PolyForm) and REFUTED that group as the fit — those licenses
exist to grant real usage/self-hosting rights while blocking one commercial threat; the
studio grants nothing yet. The narrowest real, documented pattern for this exact posture
is the one shipped:

1. **`LICENSE` at the repo root** — the community-standard explicit "All Rights Reserved"
   shape (the widely-reused Techcable template, cited in the corpus entry), with a
   plain-language middle paragraph stating no license is granted, and a carve-out
   paragraph naming the fonts' own OFL licensing so the two statements can never read as
   contradicting each other. Copyright line: **"Copyright (c) 2026 Monzir Bashir"** — the
   owner's name as derived from their account identity; **the spelling and the whole
   posture are open to owner override** (swapping this file for any other license is a
   one-commit change and no code depends on it). **Owner decision, 2026-08-26 (same
   day):** the line now reads "Copyright (c) 2026 Monzir Zaroug (Monzir Bashir)" — the
   owner's formal name for the legal notice, with the known-as name (their public
   identity and handle) in parentheses; the legal notice anchors on the formal name,
   attribution surfaces stay free to use the known-as name.
2. **`"license": "UNLICENSED"`** in the five workspace manifests (root,
   `apps/studio`, `packages/core`, `packages/packs`, `packages/ui`) — npm's own
   documented value for "no rights granted", machine-readable by tooling and license
   scanners, paired with the already-present `"private": true`. (`UNLICENSED` is the
   opposite of `UNLICENSE`, the public-domain license — the corpus entry flags the
   trap.) The legacy `app/package.json` is left untouched on purpose: a different
   product's manifest, the owner's separate call (ADR 0116 consequences).
3. **`apps/studio/public/fonts/LICENSES/`** — the five families' verbatim upstream
   OFL.txt texts (each with its own copyright line: Newsreader Project Authors, Noto
   Project Authors, IBM Corp. ×2, Fraunces Project Authors), copied byte-identical from
   the canonical `google/fonts` per-family sources. Living under `public/` means Vite
   copies them into `dist/` verbatim, so the DEPLOYED bundle carries the texts beside
   the woff2 files — compliance in the artifact, not just the repo. Fraunces is the
   fifth since 2026-10-09: it loaded from Google's CDN until then, which sent every
   writer's address to Google while the privacy page said Google takes no part, so it
   is self-hosted like the others (`packages/ui/src/fonts-display.css`). No page of the
   app or the site asks a font CDN for anything.

**Guard:** `apps/studio/src/app/licensing.test.ts` (records-guard idiom) — the
LICENSE exists and states both positions; the five manifests carry `UNLICENSED` +
`private`; each of the five license files exists and contains its family's copyright
line and the OFL header; and **no woff2 ships outside a licensed family** — a new
family added to `public/fonts/` fails the build until its license text and table row
ship with it. `tools/check-outside-origins.mjs` fails the app's build and the site's
gate on a host the privacy page does not name.

## Consequences

- An evaluator now reads an explicit position instead of silence; license scanners read
  the same position mechanically; the OFL obligation is met in both the repo and the
  built output.
- Nothing is granted: no contribution process is implied, no usage rights exist off-repo.
  If the owner ever wants a source-available grant (evaluation-use, or a commercial
  blocker), that is a new ADR replacing the LICENSE file — the corpus entry already maps
  that landscape.
- Studio tests 1707 → 1718 (+11 `licensing.test.ts`); core unchanged at 1101.
