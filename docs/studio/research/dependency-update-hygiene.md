# Dependency update hygiene — Dependabot/Renovate for a pnpm workspace, and `pnpm audit`

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** GitHub's own docs on whether the npm ecosystem entry understands `pnpm-lock.yaml` and workspace globbing, 2-3 real repos' minimal `.github/dependabot.yml` configs, an honest one-paragraph Renovate comparison, the caveat that both are dormant-but-ready in a local-only repo (no hosted platform to run them), and `pnpm audit` conventions for documenting accepted advisories. Checked 2026-08-26.

_IMPLEMENTATION grounding for the launch-hygiene phase (`../reference/launch-hygiene-grounding-2026-08-26.md` §5). This repo is a pnpm workspace (`pnpm-workspace.yaml` at root, `apps/studio` + other packages) with an existing `.github/workflows/ci.yml` but no `.github/dependabot.yml` yet, and is local-only today (not confirmed pushed to a hosted GitHub remote). Checked 2026-08-26, all primary claims fetched directly from GitHub's and Renovate's own docs._

## 1. Does Dependabot's "npm" ecosystem understand pnpm and `pnpm-lock.yaml`?

**Yes, confirmed, and dated.** GitHub's own changelog (`github.blog/changelog/2023-06-12-dependabot-version-updates-now-supports-pnpm/`, fetched directly): Dependabot version-update support for pnpm shipped **June 12, 2023**, configured the same way as any other `package-ecosystem: "npm"` entry — there is no separate `"pnpm"` ecosystem value; `npm` covers `package-lock.json`, `yarn.lock`, and `pnpm-lock.yaml` alike, and Dependabot auto-detects which one is present. **One limitation stated at launch, quoted verbatim**: *"At this time, Dependabot will not open security alerts against pnpm dependencies."* This is a 2023 statement — three years old as of this check — and may be stale; flagged honestly as **not re-verified for 2026 currency**, worth a live check before relying on it if pnpm-specific security alerts (as opposed to version-update PRs, which are confirmed current) ever matter to this repo.

**Known, currently-live parser gaps (worth recording, not necessarily blocking)**: multiple open `dependabot-core` GitHub issues (surfaced via search, titles/summaries only — not independently fetched verbatim) report real, unresolved pnpm-lock-format parsing failures: pnpm's newer `lockfileVersion: 9.0` format has caused `dependency_file_not_parseable` errors (issue #13920), pnpm v11's multi-document lockfile format has the same failure mode (issue #14919), and monorepos without a root `package.json` (pnpm doesn't require one; Dependabot apparently does) fail entirely (issue #7501). **This repo's own root `package.json` exists** (confirmed on disk), which sidesteps #7501 specifically; the lockfile-version issues are worth a quick pnpm-version check at implementation time rather than an unverified assumption that current output parses cleanly.

## 2. Monorepo/workspace coverage — the real mechanism is `directories` (plural) + globs, not automatic `pnpm-workspace.yaml` understanding

Dependabot does **not** read `pnpm-workspace.yaml` to discover packages automatically — confirmed by the absence of any such claim in GitHub's own options reference and corroborated by the mechanism GitHub actually ships instead: the **`directories`** key (plural — distinct from the older singular `directory` key), confirmed directly from GitHub's own options reference (`docs.github.com/.../dependabot-options-reference`, fetched 2026-08-26), quoted: *"The `directories` key supports globbing and the wildcard character `*`. These features are not supported by the `directory` key."* This shipped as a dedicated feature, dated: GitHub's own changelog (`github.blog/changelog/2024-06-25-...`, fetched directly), quoted: *"you can now specify multiple directories of dependency manifests using the `directories` key. Directories can be configured with wildcards or globbing to make targeting easier."*

So the real pattern for a pnpm workspace is to hand-write `directories` globs that mirror the workspace's own package locations — e.g. (own construction from the confirmed mechanism, matching this repo's actual `pnpm-workspace.yaml` package globs, not a transcribed example):
```yaml
- package-ecosystem: "npm"
  directories:
    - "/"
    - "/apps/*"
    - "/packages/*"
  schedule:
    interval: "weekly"
```
This is a manual mirror of the workspace shape, not a discovery mechanism — if a new workspace package directory pattern is ever added outside `apps/*`/`packages/*`, the `dependabot.yml` glob list needs updating too; the two are hand-synchronized, not linked.

**Grouping**, confirmed from the same options-reference fetch, verbatim example structure:
```yaml
groups:
  infrastructure:
    patterns: ["nginx", "redis"]
    schedule:
      interval: "weekly"
```
`groups` supports `patterns` (dependency-name matching), `update-types` (major/minor/patch), and `dependency-type` (production/development) as its grouping keys — the standard way real monorepo configs cut down PR-per-dependency noise into fewer, batched PRs.

**Full confirmed `schedule.interval` value set**: `daily`, `weekly`, `monthly`, `quarterly`, `semiannually`, `yearly`, `cron`.

## 3. Real repos' minimal `dependabot.yml` shape

A minimal, real, fetched-directly example (`LucasHillDex/pnpm-dependabot-example`, a small demo repo built specifically to show pnpm+Dependabot working) — quoted verbatim:
```yaml
version: 2
updates:
- package-ecosystem: npm
  directory: "/project-a"
  schedule:
    interval: daily
    time: "16:50"
    timezone: "America/New_York"
  versioning-strategy: auto
- package-ecosystem: npm
  directory: "/project-b"
  schedule:
    interval: daily
    time: "16:50"
    timezone: "America/New_York"
  versioning-strategy: auto
```
This is the OLDER per-directory-entry shape (predates the 2024 `directories`-glob feature in §2) — real, working, but not the most current pattern for a workspace with many packages. **Honest gap**: this pass could not find and fetch a large, well-known real OSS pnpm monorepo's own live `dependabot.yml` (Vite, Vitest, and Astro's repos were checked directly and none currently ships a `.github/dependabot.yml` — each 404'd; several major JS-tooling monorepos are known, per search-indexed secondary sources, to use Renovate instead, which is itself a relevant data point for §4 below, not a research gap to keep chasing this pass).

## 4. Renovate — the honest one-paragraph comparison, from Renovate's own docs

Renovate's own official comparison page (`docs.renovatebot.com/bot-comparison/`, fetched directly) states its own case plainly rather than the studio inventing a comparison: on monorepos specifically, quoted, *"Renovate has a `group:monorepos` preset, that upgrades common monorepo packages in a single PR"* against, quoted, *"Dependabot does not update common monorepo packages in a single PR"* — a real, stated, current (not dated, but the live docs page) difference in favor of Renovate for exactly this repo's shape (a pnpm workspace with several internal packages that often bump together). On platform reach: Renovate, quoted, *"works on multiple platforms, including GitHub"* (Azure, Bitbucket, Forgejo, Gitea, GitHub, GitLab, SCM-Manager all officially listed) versus Dependabot, quoted, *"The official Dependabot program only works on GitHub"* — irrelevant to this repo today (no non-GitHub host in play) but a real structural difference. Renovate is also self-hostable several ways (npm package, Docker image, GitHub Action, GitLab Runner) where community Dependabot self-hosting scripts are, per Renovate's own docs, effectively unmaintained (*"the repository has included a message warning that the scripts are broken since March 2023"*). **Honest verdict for THIS repo**: Dependabot is the lower-setup-cost choice (native GitHub integration, no separate app/workflow to configure, `.github/dependabot.yml` alone is enough once the repo is hosted on GitHub) and is fully capable of pnpm version updates per §1; Renovate's edge (grouped monorepo PRs, more config power) is real but matters more at a scale bigger than this repo's current handful of workspace packages — a reasonable call either way, not researched further into a recommendation because that is an implementation/owner decision, not a research finding.

## 5. Both tools are dormant-but-ready in a repo that isn't hosted yet

Repo fact, confirmed by the CLAUDE.md brief and this session's own check: this repository is local-only. Both Dependabot version updates and Renovate require the repo to be hosted on a supported platform with the corresponding integration actually turned on — Dependabot needs the repo on GitHub with Dependabot enabled (automatic for public repos, a repo setting for private ones); Renovate needs either the Renovate GitHub App installed or a self-hosted runner actually executing. **A committed config file alone does nothing until then** — it is correctly "dormant but ready": present in the repo so the moment it IS pushed and hosted, dependency updates start flowing without a second implementation pass, matching this phase's own stated goal (make the repo presentable and launch-ready, not necessarily launched yet).

## 6. `pnpm audit` conventions

Confirmed directly from `pnpm.io/cli/audit` (fetched 2026-08-26):
- **What it does**: *"Checks for known security issues with the installed packages."*
- **`--audit-level <severity>`**: `low` | `moderate` | `high` | `critical`, default `low` — *"Only print advisories with severity greater than or equal to `<severity>`."* A configurable default lives in `audit.level` in `pnpm-workspace.yaml` instead of the CLI flag.
- **Ignoring a specific, accepted advisory** — the real, tooling-native way to "document an accepted advisory" for a pnpm project: a GHSA-ID list under `audit.ignore` in `pnpm-workspace.yaml`, e.g.:
  ```yaml
  audit:
    ignore:
      - GHSA-42xw-2xvc-qx8m
  ```
  This is both the enforcement mechanism AND the documentation — the list itself, ideally with a one-line comment per entry explaining why it's accepted, IS how a real pnpm project records "we know about this one and it's not applicable/fixed yet," rather than a separate prose document going stale next to the tool that actually runs.
- **`--ignore-unfixable`**: skips advisories with no available resolution (useful for CI gating without drowning in transitive advisories nobody can act on yet).
- **`--ignore <GHSA-id>`**: the one-off CLI equivalent of the config-file list, for a single ad hoc run.

**This repo's own current state** (per the phase brief, restated here for the record): `pnpm audit --prod` is clean today — no `audit.ignore` entries exist yet, so there is nothing to document; the mechanism above is the one to reach for the first time a real advisory needs a recorded, deliberate exception rather than an immediate bump.

## Sources (fetched 2026-08-26 unless noted)

- [GitHub Changelog — Dependabot version updates now supports pnpm (2023-06-12)](https://github.blog/changelog/2023-06-12-dependabot-version-updates-now-supports-pnpm/) — fetched directly.
- [GitHub Changelog — Simplified dependabot.yml configuration with the `directories` key (2024-06-25)](https://github.blog/changelog/2024-06-25-simplified-dependabot-yml-configuration-with-multi-directory-key-directories-and-wildcard-glob-support/) — fetched directly.
- [GitHub Docs — Dependabot options reference](https://docs.github.com/en/code-security/reference/supply-chain-security/dependabot-options-reference) — fetched directly, `directories`/`groups`/`schedule.interval` quoted verbatim.
- [GitHub Docs — Dependabot supported ecosystems and repositories](https://docs.github.com/en/code-security/reference/supply-chain-security/supported-ecosystems-and-repositories) — fetched directly; the specific lock-file list per ecosystem was not retrievable from this table's rendered form (a gap, not a negative finding).
- [`LucasHillDex/pnpm-dependabot-example` — dependabot.yml](https://raw.githubusercontent.com/LucasHillDex/pnpm-dependabot-example/main/.github/dependabot.yml) — fetched directly, quoted verbatim.
- `vitejs/vite`, `vitest-dev/vitest`, `withastro/astro` `.github/dependabot.yml` — each confirmed 404 (checked directly); consistent with these projects using Renovate instead per secondary sources, not independently confirmed.
- dependabot-core pnpm-parsing issues (#7501, #13920, #14919) — search-indexed titles/summaries, not fetched verbatim.
- [Renovate Docs — Bot comparison](https://docs.renovatebot.com/bot-comparison/) — fetched directly, quoted verbatim.
- [pnpm Docs — `pnpm audit`](https://pnpm.io/cli/audit) — fetched directly, quoted verbatim.
- Repo facts (workspace layout, existing CI workflow, local-only status, clean `pnpm audit --prod`) — from the phase brief and this session's own `ls`/`cat` checks, not external.
