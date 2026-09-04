# 0121 — Dependency-update hygiene: Dependabot, dormant-but-ready, and a clean audit

**Status:** Accepted (2026-08-26). Unit 5 — the last — of the launch-hygiene phase
(ADR 0116). **§1 is superseded by ADR 0176** (2026-09-04): the `directories` list opened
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

1. **`.github/dependabot.yml`** — the researched minimal shape: the `npm` ecosystem over
   `/`, `/apps/*`, `/packages/*`; `weekly` (the real-example cadence; `daily` is
   demo-repo noise for a low-traffic repo); a `katib-workspace` group over `@katib/*` so
   the four workspace packages update as one PR, not four. Plus the `github-actions`
   ecosystem over the existing workflow's pinned actions — a standard, low-risk
   inclusion the spec flags honestly as reasonable-not-cited.
2. **No Renovate** — the corpus entry's own comparison: Dependabot is the
   lower-setup-cost choice at this scale; Dependabot's `groups` key already covers the
   grouped-PR need. Revisit if the workspace grows substantially.
3. **The audit, recorded honestly:** `pnpm audit` AND `pnpm audit --prod` both report
   **"No known vulnerabilities found"** (re-run fresh this unit, 2026-08-26). No
   advisories are being accepted or ignored, so no `audit.ignore` block exists; when one
   is ever accepted, the mechanism is `audit.ignore` in `pnpm-workspace.yaml` (corpus
   entry §6), to be recorded in HANDOFF's constraints at first use — not before.

**The honest caveat, stated in the file's own record:** this repository is local-only —
Dependabot runs only on a hosted GitHub remote, so the config is **dormant-but-ready**;
it costs nothing, and starts working the moment the repo is pushed. It is NOT a claim
that updates are being monitored today. (`.github/workflows/ci.yml`, the legacy app's
CI, is equally dormant for the same reason — noted, untouched, out of scope.)

**Guard:** none — a dormant YAML file has nothing to mechanically verify beyond syntax
(spec §5), and inventing a guard for it would be over-building.

## Consequences

- The phase's five units are complete; the phase-closing record is the ADR 0116 closing
  entry in `NOW.md` and the roadmap flip.
- When the repo is pushed to GitHub, weekly grouped dependency PRs begin with no further
  setup; until then the audit run in each gate-era session is the only live signal —
  and today's is clean.
