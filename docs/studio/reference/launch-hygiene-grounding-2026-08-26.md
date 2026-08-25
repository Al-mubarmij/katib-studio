# Launch-hygiene & deployability — grounding and build spec (2026-08-26)

_The ONE batched grounding pass for the launch-hygiene phase: making the repo presentable to evaluators/hosts/buyers ("closed-but-showable" — source visible in a repo, not open-source/free-to-reuse) without changing any product behavior. Research is in five corpus entries — read them for sources, dates, and honest confidence levels; this file is the build spec derived from them: per unit, the real source, the exact pattern to copy (verbatim where short), the exact files to create/change in THIS repo, and the guard obligations. Build agents implement from this file with NO re-research. Nothing in this phase has been implemented; do not treat any line below as already shipped, EXCEPT where a line explicitly says a fact was already confirmed true on disk (those are facts, not proposals)._

**Corpus entries this spec draws from** (all checked 2026-08-26):
- [`../research/source-available-licensing.md`](../research/source-available-licensing.md) — §1 below.
- [`../research/font-license-compliance.md`](../research/font-license-compliance.md) — §1 below.
- [`../research/static-hosting-vite-pwa.md`](../research/static-hosting-vite-pwa.md) — §4 below.
- [`../research/repo-hygiene-and-readme.md`](../research/repo-hygiene-and-readme.md) — §2 and §3 below.
- [`../research/dependency-update-hygiene.md`](../research/dependency-update-hygiene.md) — §5 below.

**Repo facts confirmed this pass** (restated from the orchestrator's brief plus this pass's own checks, so a build agent doesn't need to re-derive them):
- No `LICENSE` file at repo root; no workspace `package.json` (`./package.json`, `apps/studio/package.json`, `packages/{core,packs,ui}/package.json`, and the legacy `./app/package.json`) sets a `"license"` field. All five katib-workspace `package.json` files already have `"private": true`; root `package.json` also has `"private": true`.
- Fonts: `apps/studio/public/fonts/` holds `newsreader-latin*.woff2`, `noto-naskh-arabic-*.woff2`, `plex-mono-*.woff2`, `plex-sans-arabic-*.woff2` (self-hosted). Fraunces loads live from `fonts.googleapis.com`/`fonts.gstatic.com` in `apps/studio/index.html:26-34` (`preconnect` + one stylesheet link), never downloaded into the repo.
- The PWA build itself (manifest, `generateSW`, `registerType: 'prompt'`, font precaching) is **already fully implemented** — `apps/studio/vite.config.ts:6,14-69`, `apps/studio/src/app/webManifest.ts` — landed in ADR 0113/0113-addendum/0115 (prior phases, confirmed by reading the live file this pass, not from memory). **This phase does not touch the PWA build config at all** — it only adds the deploy-time serving config (headers/caching) that sits ALONGSIDE the already-built `dist/`, which is a genuinely separate concern §4 below explains.
- `apps/studio/dist/` (build output, confirmed present) contains `index.html`, `sw.js`, `workbox-*.js`, `manifest.webmanifest`, `assets/`, `fonts/`, icon PNGs — matches what §4's hosting rules target.
- Tracked junk: `app/e2e/.report/` (40 files) + `app/e2e/.results/` (22 files), ~90–98MB combined (confirmed via `git ls-files` + `du -sh`). The repo's `.gitignore` already ignores `app/test-results/` and `app/playwright-report/` — a *different*, differently-named Playwright output pair — so `.report`/`.results` were simply missed, not a deliberate choice. `.github/workflows/ci.yml` itself uploads `app/e2e/.report` as a CI artifact on failure (`ci.yml`'s last step) — that upload is a GitHub Actions artifact mechanism (ephemeral, not a git commit), so it is NOT why these paths ended up tracked in git; the tracking is a separate, accidental `git add`.
- Root `README.md` (147 lines) describes the **legacy Deewan Web app** (`app/` + `api/`) — a different, out-of-scope product per this repo's own three-system split (see user memory: Deewan/Studio/clone). The studio itself has no README today.
- `.github/workflows/ci.yml` runs the **legacy app's** CI only (`npm ci`, `npm --workspace app`, Playwright, the Python `api/`) — it does not run any of the studio's own gates (`pnpm -r typecheck`, `pnpm --filter @katib/studio test/lint/build`, etc.). No `.github/dependabot.yml` exists. `pnpm audit --prod` is clean today (stated by the orchestrator, not independently re-run this pass — a build agent should re-run it once before landing §5, since state can drift).
- Studio dev server: `5175`. Full phase gate: `pnpm -r typecheck` · `pnpm --filter @katib/core test` · `pnpm --filter @katib/studio test` · `lint` · `build` · `pnpm run studio:feature-register` · `pnpm run studio:a11y` · `git diff --check`.

---

## 0. Sequencing recommendation

Five units, largely independent (this is repo-hygiene, not a feature with internal dependencies — unlike a UI phase, these don't cross-reference each other's code). Recommended order, cheapest/most foundational first:

1. **License + font compliance** (§1) — no dependencies; touches the fewest files; blocks nothing else but is the one item with real (if narrow) legal weight, so do it first and carefully.
2. **Untrack committed junk** (§2) — no dependencies; mechanically simple; do early so the repo is smaller before any later `git diff --check`-sensitive work.
3. **README** (§3) — benefits from §1 being done first (the README's License section, per the researched skeleton, states the posture §1 just decided — don't write it twice).
4. **Static-hosting deploy config** (§4) — independent of 1–3; the only unit that touches build/deploy surface rather than repo metadata.
5. **Dependency-update hygiene** (§5) — independent; lowest urgency (dormant until the repo is hosted), do last.

---

## 1. License + font compliance

**Real pattern to copy** (per `source-available-licensing.md` and `font-license-compliance.md`): GitHub's own documented default ("no LICENSE file" = all rights reserved, with GitHub's ToS granting only on-platform view/fork) made EXPLICIT via a short "All Rights Reserved" `LICENSE` file (the community-standard shape, quoted in the corpus entry from `gist.github.com/Techcable/e7bbc22ecbc0050efbcc`) plus npm's own `"license": "UNLICENSED"` package.json value (`docs.npmjs.com`) — the narrowest real, named, documented combination found, matching "visible for evaluators, all commercial rights reserved, no obligation to accept contributions" exactly. This is a research finding, not yet an owner decision — an implementing agent should treat the LICENSE file's exact wording as needing one owner look before landing, since it is the one piece of this phase with real legal content.

**Exact files to create/change:**
- **New: `LICENSE`** at repo root. Body, adapted from the Techcable template quoted in `source-available-licensing.md` (fill in the owner's real name/year — do not invent a placeholder and ship it):
  ```
  All Rights Reserved

  Copyright (c) 2026 <owner name>

  This repository and its contents are made available for viewing purposes
  only. No license, express or implied, is granted to use, copy, modify,
  merge, publish, distribute, sublicense, or sell copies of this software,
  in whole or in part, without prior written permission from the copyright
  holder.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
  ```
  (The middle paragraph is this pass's own plain-language expansion of "all rights reserved" into an explicit statement, per choosealicense.com's own recommendation to state the position rather than rely on silence — not itself quoted from a single source; the opening/closing lines ARE the quoted template shape.)
- **Change: `package.json` (root), `apps/studio/package.json`, `packages/core/package.json`, `packages/packs/package.json`, `packages/ui/package.json`** — add `"license": "UNLICENSED"` to each (all five already have `"private": true`; add the license field alongside it, matching npm's own documented pairing). Leave `./app/package.json` (the legacy Deewan Web workspace) to the owner's separate call — it's a different product per the three-system split; do not fold it into this phase without asking.
- **Font compliance — new: `apps/studio/public/fonts/LICENSES/` directory** (or `apps/studio/public/fonts/OFL/` — either is fine; the researched real precedent, Fontsource, puts one license file per family, so a subdirectory of four files is the closest match) holding the four verbatim OFL.txt files already fetched and saved this pass to the scratchpad at `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/004355cb-92c5-4b01-9cce-08c2b3fd3bde/scratchpad/ofl/` (`OFL-newsreader.txt`, `OFL-noto-naskh-arabic.txt`, `OFL-ibm-plex-mono.txt`, `OFL-ibm-plex-sans-arabic.txt`) — copy them in VERBATIM, do not re-fetch or retype (re-fetching risks a silent diff from the exact text this pass verified). Per `font-license-compliance.md` §2's confirmed finding, a self-hosted webfont is neither "embedded in a document" nor "bundled within a program," so the OFL's link-only exception does not apply — the actual text must ship, not a pointer.
- **No change needed for Fraunces** — confirmed in `font-license-compliance.md` §4 that a live-CDN-loaded font (never downloaded into this repo) carries no confirmed OFL obligation on the site; leave `index.html`'s existing Google Fonts `<link>` block untouched.
- **Optional, cheap, recommended**: one sentence in the future `apps/studio/README.md` (§3) pointing at `LICENSE` and `public/fonts/LICENSES/` — the README skeleton research (`repo-hygiene-and-readme.md`) found this is exactly the kind of thing a non-default license earns its own README section for.

**Guard obligations:**
- A test asserting `LICENSE` exists at repo root and that all six relevant `package.json` files (five katib-workspace + a decision on `app/`) have a `license` field would be a cheap, real guard — not built this pass (research only), but named here so an implementing agent can add it as part of landing this unit rather than treating it as a future nice-to-have.
- A test asserting the four `public/fonts/LICENSES/*.txt` files exist and each contains its family's correct copyright line (the four distinct lines this pass confirmed) would catch an accidental font-family swap or deletion — same status: named, not built.

**Open decisions (recommended answer + confidence):**
- *Exact owner name/year in the LICENSE copyright line* — needs the owner's own name as they want it to appear; not researchable. Confidence: n/a.
- *Subdirectory name for the font licenses* (`LICENSES/` vs `OFL/` vs per-family folders like Fontsource's) — recommend a single flat `public/fonts/LICENSES/` folder with four files (simpler than Fontsource's per-family-folder shape, which exists because Fontsource ships each family as a separate installable package — this repo ships one bundle, so one folder is the right-sized copy of the pattern, not a mechanical transcription of it). Confidence: moderate — a reasonable adaptation, not itself a cited convention.

---

## 2. Untrack already-committed build/report junk

**Real pattern to copy** (per `repo-hygiene-and-readme.md` Part (b), quoting Git's own docs verbatim): `git rm -r --cached <path>` to remove from the index, THEN add the path to `.gitignore`, in one commit.

**Exact commands / files to change:**
```
git rm -r --cached app/e2e/.report app/e2e/.results
```
Then add to `.gitignore` (the file already has a "Build / test artifacts" section listing `app/test-results/` and `app/playwright-report/` — add the two missed siblings there, matching the existing section rather than creating a new one):
```
app/e2e/.report/
app/e2e/.results/
```
Commit both the removal and the `.gitignore` addition together (per the researched pattern — splitting them defeats the point, since an un-ignored removal would just get re-added on the next `playwright test` run).

**The honest caveat, restated for whoever lands this**: this does NOT remove the ~90MB from git history — only from the tracked working-tree set going forward. Per `repo-hygiene-and-readme.md`, GitHub's own docs name `git filter-repo` (not BFG, not `filter-branch`) as the current recommended tool for a full history rewrite, but that is explicitly **out of scope this phase** — record it here so it isn't silently attempted or silently forgotten.

**Guard obligations:** none needed beyond the existing `git diff --check` gate step, which will naturally reflect the smaller tracked set. No test should assert these paths are ABSENT from git history (that's the explicitly out-of-scope full-rewrite question) — only that they're gitignored going forward, which `.gitignore` itself already guarantees mechanically.

**Open decisions:** none — this is a mechanical, fully-specified fix with no judgment call left.

---

## 3. README

**Real pattern to copy** (per `repo-hygiene-and-readme.md` Part (a) — five real READMEs surveyed, common core extracted): a short one-line "what this is" statement before anything else; a run/build section; a pointer to fuller docs rather than reproducing them; a Contributing section (following tldraw's precedent of stating plainly that contributions aren't currently accepted, since that matches this repo's actual posture); and — because this repo's license is non-default, per the research finding that only the two non-default-license repos surveyed (tldraw, Zed) gave License its own section — an explicit License section rather than a buried aside.

**Exact files to create/change:**
- **New: `apps/studio/README.md`** (the studio has none today). Skeleton, adapted from the researched common core to this repo's own real facts (dev server port, doc map, gate commands — all already stated in `CLAUDE.md`/`HANDOFF.md`, reused verbatim rather than re-described):
  ```markdown
  # Katib Studio

  A local-first writing studio for pre-production video scripting — English and
  Arabic, one continuous ProseMirror canvas, no cloud dependency.

  ## Run it

  pnpm --filter @katib/studio dev   # http://localhost:5175
  pnpm --filter @katib/studio build

  ## Docs

  Start at [`docs/studio/HANDOFF.md`](../../docs/studio/HANDOFF.md), then
  [`docs/studio/NOW.md`](../../docs/studio/NOW.md) for current state. Full map
  in [`docs/README.md`](../../docs/README.md).

  ## Contributing

  This is a closed, evaluation-visible repository — see [`LICENSE`](../../LICENSE).
  Not currently open to outside contributions.

  ## License

  All rights reserved — see [`LICENSE`](../../LICENSE). Self-hosted fonts carry
  their own SIL Open Font License texts in
  [`public/fonts/LICENSES/`](public/fonts/LICENSES/).
  ```
  (This is a draft for an implementing agent to refine, not final copy — CLAUDE.md's plain-English rule and the "no marketing" register finding both apply; keep it this plain, don't embellish.)
- **Root `README.md`** — out of scope for THIS phase per the orchestrator's brief (it describes the legacy Deewan Web app, a separate in-scope-elsewhere product); do not touch it here. If the repo ever needs a root-level pointer distinguishing the two products, that's a separate, owner-scoped decision, not implied by this phase.

**Guard obligations:** none identified — a README's content isn't the kind of thing this repo's existing guard suite (vocabulary/patterns/precedents/records tests) covers, and inventing a new guard for prose content would be over-building for what this unit needs.

**Open decisions:**
- *Whether to add a screenshot/GIF* — three of five surveyed READMEs (Excalidraw via its hosted site, Logseq with an animated demo) lead with visual proof; two (tldraw, Zed) don't. Per CLAUDE.md's "visuals are static template frames" rule (which governs in-PRODUCT visuals, not marketing collateral) this doesn't directly bind a README screenshot, but per the same file's "verify before designing" discipline, a build agent should not generate or stage a screenshot without the owner's own capture — recommend leaving it out this phase, addable later. Confidence: high that "don't invent one" is right; low on whether one gets added eventually — that's an owner call.

---

## 4. Static-hosting deploy config

**Real pattern to copy** (per `static-hosting-vite-pwa.md`, transcribed from vite-plugin-pwa's own Deployment docs and Cloudflare Pages' own docs): (a) `manifest.webmanifest` served with `Content-Type: application/manifest+json`; (b) `sw.js`/`index.html`/`/` never long-cached; (c) `assets/*` (Vite's hashed output) cached forever with `immutable`; (d) a wildcard SPA-fallback rewrite to `index.html`, kept even though this app has no client-side router (per §5 of that entry — every official example checked ships it unconditionally). A single `_headers` file (read by both Netlify and Cloudflare Pages, per that entry's §6) is the smallest genuinely host-agnostic artifact.

**Exact files to create:**
- **New: `apps/studio/public/_headers`** (so it lands at `dist/_headers` after build, exactly where Netlify/Cloudflare Pages look for it):
  ```
  /manifest.webmanifest
    Content-Type: application/manifest+json

  /sw.js
    Cache-Control: public, max-age=0, must-revalidate

  /index.html
    Cache-Control: public, max-age=0, must-revalidate

  /assets/*
    Cache-Control: public, max-age=31536000, immutable
  ```
  (Syntax confirmed directly from Cloudflare Pages' own docs — `[url]` line then indented `[name]: [value]` pairs — and cross-checked against the Cache-Control VALUES the Vercel/Netlify examples in the corpus entry use.)
- **New: `apps/studio/public/_redirects`** (Netlify's own convention, read by Cloudflare Pages too per the corpus entry, though with one unresolved 200-status nuance flagged there — test live before trusting on Cloudflare specifically):
  ```
  /*  /index.html  200
  ```
- **Do NOT add a `vercel.json`** this phase unless Vercel is the actually-chosen host — it's a different, non-`_headers`-reading mechanism (§3/§6 of the corpus entry); adding a config file for a host that isn't chosen is speculative work outside this phase's stated scope (the brief names deploy CONFIG, not a specific host commitment).
- **No change to `apps/studio/vite.config.ts`** — confirmed this phase's own repo-facts check: the PWA build itself is already fully implemented (ADR 0113/0115); this unit only adds files that sit beside the build output, never touching the build config.

**Guard obligations:** a build-output check that `dist/_headers` and `dist/_redirects` exist after `pnpm --filter @katib/studio build` (i.e. that `public/_headers`/`public/_redirects` actually get copied through by Vite's static-public-dir passthrough, which they will by default — Vite copies everything in `public/` verbatim) would be a cheap regression guard; not built this pass, named for an implementing agent to add if it fits the existing test suite's shape.

**Open decisions:**
- *Which host is actually chosen* — out of scope for this research pass entirely (a business/deployment decision, not researched here); the `_headers`/`_redirects` pair is deliberately the host-agnostic subset that works regardless of that later choice.
- *The Cloudflare-Pages-specific 200-status redirect nuance* flagged unresolved in `static-hosting-vite-pwa.md` §6 — if Cloudflare Pages IS the eventual host, verify the `_redirects` rule actually serves `index.html` (not a raw 404) with a real deploy before trusting this spec's `_redirects` content blindly.

---

## 5. Dependency-update hygiene

**Real pattern to copy** (per `dependency-update-hygiene.md`): Dependabot's `package-ecosystem: "npm"` covers `pnpm-lock.yaml` automatically (confirmed, shipped 2023-06-12); monorepo coverage is via the `directories` (plural) key with globs (shipped 2024-06-25), hand-mirroring this repo's own `pnpm-workspace.yaml` package globs (`apps/*`, `packages/*`) rather than any automatic workspace discovery.

**Exact files to create:**
- **New: `.github/dependabot.yml`**:
  ```yaml
  version: 2
  updates:
    - package-ecosystem: "npm"
      directories:
        - "/"
        - "/apps/*"
        - "/packages/*"
      schedule:
        interval: "weekly"
      groups:
        katib-workspace:
          patterns: ["@katib/*"]
    - package-ecosystem: "github-actions"
      directory: "/"
      schedule:
        interval: "weekly"
  ```
  (The `github-actions` entry is a small, standard addition — `.github/workflows/ci.yml` pins `actions/checkout@v4`, `actions/setup-node@v4`, etc.; Dependabot's own `github-actions` ecosystem keeps those current too. Not researched in depth this pass since it's a one-line, low-risk addition to the same file, not a separate research question — flagged honestly as a reasonable inclusion rather than a specifically-cited one.)
- **No `renovate.json`** this phase — the research entry's own honest comparison (§4) found Dependabot the lower-setup-cost choice for this repo's current scale, with Renovate's edge (grouped monorepo PRs) mattering more at a bigger scale than this workspace's four packages; Dependabot's own `groups` key (used above) covers the immediate "don't spam four separate `@katib/*` PRs" need well enough. Revisit if the workspace grows substantially.
- **No change needed to document accepted `pnpm audit` advisories** — none exist today (confirmed clean `pnpm audit --prod`, per the orchestrator's brief). When one is ever accepted, the mechanism is `audit.ignore` in `pnpm-workspace.yaml` (confirmed real syntax, `dependency-update-hygiene.md` §6) — record that pointer in `HANDOFF.md`'s constraints list if/when it's first used, not before.

**Guard obligations:** none — a dormant config file has nothing to mechanically verify beyond YAML validity, which `git diff --check`-adjacent tooling doesn't specifically cover and isn't worth adding a bespoke guard for.

**Open decisions:**
- *`schedule.interval` value* — recommend `weekly` (matches the real minimal examples found; `daily` is the demo-repo default in `LucasHillDex/pnpm-dependabot-example` but produces more noise than a low-traffic, largely-solo repo needs). Confidence: moderate — a reasonable default, not a researched requirement.
- *Whether/when to actually push this repo to a hosted GitHub remote* — out of scope; per §5 of the research entry, the config is correctly dormant-but-ready until then. Not a decision this phase needs to make.
