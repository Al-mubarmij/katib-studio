# 0116 — Launch hygiene & deployability: the phase, adopted and grounded

**Status:** Accepted (2026-08-26, owner directive — the owner set this phase as a session
goal and directed it be shipped end to end without further prompting). Executes the
deployment assessment's second "do next" item
([`../reference/deployment-and-potential-assessment-2026-08-23.md`](../reference/deployment-and-potential-assessment-2026-08-23.md)
§11 item 2: *"Clean the house: … LICENSE + OFL texts, zips out, Dependabot on"*, answering
§8 items 5 and 6). Grounded by ONE batched pass (per CLAUDE.md's
ground-a-phase-in-one-pass rule):
[`../reference/launch-hygiene-grounding-2026-08-26.md`](../reference/launch-hygiene-grounding-2026-08-26.md)
(the binding build spec) and five corpus entries
([`../research/source-available-licensing.md`](../research/source-available-licensing.md),
[`../research/font-license-compliance.md`](../research/font-license-compliance.md),
[`../research/static-hosting-vite-pwa.md`](../research/static-hosting-vite-pwa.md),
[`../research/repo-hygiene-and-readme.md`](../research/repo-hygiene-and-readme.md),
[`../research/dependency-update-hygiene.md`](../research/dependency-update-hygiene.md)). One line is superseded: **ADR 0160** (2026-09-04) did the repository split this ADR named as out of scope. Everything else here stands. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_

## Context

The product is done enough to show (P13 end-to-end acceptance; the data-safety phase, ADRs
0111–0115) — but the repository around it would fail a first diligence glance, and that
glance is what a hoster, buyer, or evaluator sees before any feature. Measured this
session: **no LICENSE anywhere** (and no `license` field in any workspace
`package.json`), which reads as an oversight rather than a position; **four self-hosted
font families under the SIL OFL with no license text shipped beside them**
(`apps/studio/public/fonts/` — Newsreader, Noto Naskh Arabic, IBM Plex Mono, IBM Plex Sans
Arabic; the OFL requires the text to accompany redistributed font software, and the
corpus entry confirms self-hosting is redistribution); **~98 MB of Playwright report/trace
junk tracked in git** (`app/e2e/.report/` + `app/e2e/.results/`, 62 files — the two root
recovery zips the assessment named are already untracked and `*.zip`-ignored, so the
remaining junk is these two accidentally-added directories); **a root README that
describes the wrong product** (the legacy Deewan Web app, untouched since the initial
commit — the studio has no README at all); **no deploy-time serving config** for the
already-working PWA build; and **no dependency-update automation**. None of this is the
product; all of it is the first thing an outsider reads.

## Decision

Five self-contained, gated, committed units, each with its own ADR, in the grounding
spec §0's order (license first — the one item with legal weight — then the mechanical
cleanups, then the outward surfaces):

1. **ADR 0117 — License + font compliance.** An explicit "All Rights Reserved" `LICENSE`
   at root (the choosealicense.com-recommended upgrade from silent default copyright) +
   `"license": "UNLICENSED"` (npm's own value for exactly this) in the five katib
   workspace `package.json` files + the four verbatim OFL texts shipped beside the fonts.
2. **ADR 0118 — Untrack committed junk.** `git rm -r --cached` on the two Playwright
   output directories + the matching `.gitignore` lines, one commit.
3. **ADR 0119 — The README.** The ROOT README becomes the studio's real README (the
   researched five-section skeleton: what it is, run/build/gate, docs map,
   contributions-closed, license); the legacy Deewan Web README moves VERBATIM to
   `app/README.md` so nothing is lost. This corrects the grounding spec §3, which
   inferred the root README was out of scope — the assessment's own diligence-glance
   concern (§8.6, *"what a buyer or interviewer sees first"*) is the repo root, and the
   root README was last touched in the initial commit (checked via `git log` — no owner
   edit is being overwritten).
4. **ADR 0120 — Static-hosting deploy config.** `apps/studio/public/_headers` +
   `_redirects` (the host-agnostic pair Netlify and Cloudflare Pages both read),
   transcribed from vite-plugin-pwa's own deployment docs: manifest content-type, `sw.js`
   and `index.html` never long-cached, hashed `assets/*` immutable, SPA fallback. Plus
   the live verification that the BUILT output loads and the service worker registers.
5. **ADR 0121 — Dependency-update hygiene.** `.github/dependabot.yml` (npm ecosystem
   covers `pnpm-lock.yaml`; `directories` globs mirror the workspace; weekly; grouped
   `@katib/*`) + a fresh `pnpm audit` recorded honestly. Dormant-but-ready while the repo
   is local-only — stated plainly, not hidden.

## Consequences

- Everything here is repo metadata and deploy posture — **no product behavior changes**,
  and the phase does not touch the PWA build config (ADR 0113/0115 own that; the
  grounding pass confirmed it complete).
- Out of scope, named so they are not silently attempted: splitting the studio into its
  own repository (assessment §11 item 2's first clause — a bigger, owner-scoped move);
  rewriting git history to purge the junk's old blobs (the untracking only stops
  carrying them forward; `git filter-repo` is recorded in the corpus entry for later);
  the product NAME/trademark question (assessment §11 item 3 — owner-only); and the
  legacy `app/` + `api/` tree itself, which stays on disk untouched.
- Decisions in this phase were taken from research without prompting the owner (the
  directive said to); each unit ADR marks what is **open to owner override** — most
  visibly the license posture and the copyright-holder name spelling (ADR 0117).
