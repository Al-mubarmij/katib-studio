# 0121 — Dependency-update hygiene: Dependabot, dormant-but-ready, and a clean audit

**Status:** Accepted (2026-08-26). Unit 5 — the last — of the launch-hygiene phase
(ADR 0116). **§1 is superseded by ADR 0178** (2026-09-04): the `directories` list opened
one unmergeable pull request per workspace package, and only `@katib/*` was grouped. The
"dormant-but-ready while the repo is local-only" caveat below was superseded by ADR 0160
the same day — the file was never dormant by choice, it simply never reached GitHub. §2
and §3 stand. Grounded by
[`../research/dependency-update-hygiene.md`](../research/dependency-update-hygiene.md);
build spec
[`../reference/launch-hygiene-grounding-2026-08-26.md`](../reference/launch-hygiene-grounding-2026-08-26.md) §5.

## Context

The repo had no dependency-update automation and no recorded audit posture. The corpus
entry confirmed the two facts the config depends on: Dependabot's `npm` ecosystem reads
`pnpm-lock.yaml` (shipped by GitHub 2023-06-12), and monorepo coverage uses the
`directories` (plural) key with globs (shipped 2024-06-25) — hand-mirroring
`pnpm-workspace.yaml`'s own `apps/*` / `packages/*`, since Dependabot does not read the
workspace file itself.

## Decision

_Rewritten 2026-09-11 to the current state (ADR 0221 rule 3). This file has no addenda; the path here is ADR 0160 and ADR 0178, both named in the Status line above, and the replaced text is kept at the foot of this section._

1. **`.github/dependabot.yml`** — one `npm` entry over `/` (singular), `weekly` (the real
   example cadence; `daily` is demo-repo noise for a low-traffic repo), carrying two
   groups: `katib-workspace` over `@katib/*`, so the workspace packages update as one pull
   request rather than four, and `npm-patch-and-minor` over everything routine. Majors
   match no group and arrive one apiece, because a major is a judgement. Plus the
   `github-actions` ecosystem over the existing workflow's pinned actions, in one group. The
   `directories` list this unit shipped (`/`, `/apps/*`, `/packages/*`) is gone: with a
   single lockfile at the root, the per-package entries only duplicated the root entry, and
   on 2026-09-04 they opened eleven unmergeable pull requests. That shape and the guard that
   now holds it are **ADR 0178** (2026-09-04).
2. **No Renovate** — the corpus entry's own comparison: Dependabot is the
   lower-setup-cost choice at this scale; Dependabot's `groups` key already covers the
   grouped-PR need. Revisit if the workspace grows substantially.
3. **The audit, recorded honestly:** `pnpm audit` AND `pnpm audit --prod` both report
   **"No known vulnerabilities found"** (re-run fresh this unit, 2026-08-26). No
   advisories are being accepted or ignored, so no `audit.ignore` block exists; when one
   is ever accepted, the mechanism is `audit.ignore` in `pnpm-workspace.yaml` (corpus
   entry §6), to be recorded in HANDOFF's constraints at first use — not before.

**The dormant-but-ready caveat is gone.** This unit recorded the config as dormant because
the repository was local-only. **ADR 0160** (2026-09-04) pushed the repository to GitHub and
Dependabot has run since; the file was never dormant by choice. It ran, and that is how the
`directories` defect above was found.

**Guard:** `apps/studio/src/app/dependencyUpdates.test.ts` (ADR 0178). This unit shipped no
guard, on the reasoning that a dormant YAML file has nothing to verify beyond syntax. That
reasoning ended the moment the file went live.

_History — §1, the caveat and the guard line as this unit shipped them on 2026-08-26, kept verbatim (rewritten 2026-09-11, ADR 0221 rule 3):_

> 1. **`.github/dependabot.yml`** — the researched minimal shape: the `npm` ecosystem over
>    `/`, `/apps/*`, `/packages/*`; `weekly` (the real-example cadence; `daily` is
>    demo-repo noise for a low-traffic repo); a `katib-workspace` group over `@katib/*` so
>    the four workspace packages update as one PR, not four. Plus the `github-actions`
>    ecosystem over the existing workflow's pinned actions — a standard, low-risk
>    inclusion the spec flags honestly as reasonable-not-cited.
>
> **The honest caveat, stated in the file's own record:** this repository is local-only —
> Dependabot runs only on a hosted GitHub remote, so the config is **dormant-but-ready**;
> it costs nothing, and starts working the moment the repo is pushed. It is NOT a claim
> that updates are being monitored today. (`.github/workflows/ci.yml`, the legacy app's
> CI, is equally dormant for the same reason — noted, untouched, out of scope.)
>
> **Guard:** none — a dormant YAML file has nothing to mechanically verify beyond syntax
> (spec §5), and inventing a guard for it would be over-building.
>
> - When the repo is pushed to GitHub, weekly grouped dependency PRs begin with no further
>   setup; until then the audit run in each gate-era session is the only live signal —
>   and today's is clean.

## Consequences


- The phase's five units are complete; the phase-closing record is the ADR 0116 closing
  entry in `NOW.md` and the roadmap flip.
- Weekly grouped dependency pull requests run on GitHub from ADR 0160 on. The audit posture
  in §3 is the part of this record that has not moved; ADR 0178 notes fifteen unresolved
  advisories found on 2026-09-04, which is a real open item against §3's clean run.
