# 0178 — Dependency updates arrive from the root, grouped

**Status:** Accepted (2026-09-04). Supersedes **ADR 0121 §1** — the `directories` list and
the lone `@katib/*` group. ADR 0121 §2 (no Renovate) stands unchanged; §3 (the audit
posture) stands, with its finding refreshed below.

**Numbering:** the first scan, `git ls-tree` over every remote ref, found `0001`–`0175`
taken with no gap anywhere in the range, so this record was written as 0176. Between that
scan and the push, two other branches pushed their own `0176` — the findings-fix unit and
the Ideate-methods unit — and both reached `origin` first, so this one moved, per the
convention that the later claimant renumbers. The re-scan before the push found `0177` and
`0178` free below `0179`; this takes `0178`. Six branches were scanning at once.

## Context — nineteen pull requests in one minute

ADR 0160 put `.github/dependabot.yml` somewhere Dependabot could finally read it. At 03:01
on 2026-09-04, one minute after that merge, Dependabot opened **nineteen** pull requests:
three for the workflow actions (#18–#20) and sixteen for npm (#21–#32, #34–#37).

Five of the sixteen are real. They come from the `/` directory entry, and each updates
every workspace manifest that declares the dependency **and** `pnpm-lock.yaml`:

| PR | update | files changed |
|---|---|---|
| #21 | `@astrojs/sitemap` 3.7.3 → 3.7.4 | manifest + lockfile |
| #22 | `typescript` 5.9.3 → 7.0.2 | 5 manifests + lockfile |
| #23 | `@types/react-dom` 19.2.4 → 19.2.5 | manifests + lockfile |
| #24 | `@types/node` 22.20.1 → 26.4.0 | 2 manifests + lockfile |
| #25 | `eslint-plugin-react-hooks` 5.2.0 → 7.1.1 | manifest + lockfile |

The other eleven (#26–#32, #34–#37) come from `/apps/*` and `/packages/*`. Each changes
**one** `package.json` and nothing else — no lockfile. They cannot pass the gate:
`.github/workflows/gate.yml` installs with `pnpm install --frozen-lockfile`, and PR #29
died on that exact step, before a single check ran.

Two checked facts explain the shape:

1. **This workspace has one lockfile, at the root.** So the `/` entry alone already
   resolves and updates every package under `apps/*` and `packages/*`. PR #22's diff is
   the proof: five manifests plus `pnpm-lock.yaml`, from the root entry.
2. **Dependabot opens one pull request per directory.** GitHub's options reference states
   it while documenting the opt-out: *"When set to `dependency-name`, Dependabot will
   create a single pull request for each dependency update across all specified
   directories, rather than separate pull requests per directory."*

ADR 0121 took `directories: ["/", "/apps/*", "/packages/*"]` from its corpus entry, which
had correctly established `directories` as the way to cover a monorepo. That is right
where each package carries its own lockfile. Here it duplicates the root's work and the
duplicates are unmergeable by construction.

Nothing was grouped either, beyond `@katib/*`. So five outdated npm packages meant five
pull requests, and three outdated actions meant three.

## Decision

1. **One npm entry, `directory: "/"` (singular).** The root already covers the workspace.
   The `/apps/*` and `/packages/*` entries go.
2. **Two groups on it.** `katib-workspace` over `@katib/*` is kept verbatim from ADR 0121.
   `npm-patch-and-minor` over `patterns: ["*"]` with `update-types: [minor, patch]`
   collects everything routine into one pull request a week.
3. **Majors stay individual, deliberately.** A dependency that matches no group is raised
   on its own — that is the documented behaviour, and it is the behaviour wanted here. A
   major is a judgement, and this same day proved it: all three majors on the table are
   held, each for a different reason, and one of them is green on the gate and held anyway
   ([`../reference/dependency-majors-2026-09-04.md`](../reference/dependency-majors-2026-09-04.md)).
   A judgement needs its own pull request and its own gate run; bundled into a weekly
   batch, none of those three reasons would have been found.
4. **The actions ecosystem gets one group** over `patterns: ["*"]`. `directory: "/"` is
   the documented value for that ecosystem and already covers `.github/workflows`.
5. **A guard**, because ADR 0121's "nothing to mechanically verify" stopped being true the
   moment the file went live. `apps/studio/src/app/dependencyUpdates.test.ts` fails if the
   npm entry grows a `directories` list again, if either ecosystem loses its group, or if
   `major` is added to the routine group's `update-types`. Same posture as
   `vocabulary.test.ts` and `patterns.test.ts`: the config's rules are data, and breaking
   one means changing the table first.

**The same morning under this config: five pull requests instead of nineteen.** One
grouped patch/minor npm pull request (`@astrojs/sitemap`, `@types/react-dom`), three
majors one apiece, one grouped actions pull request.

### Considered and not taken

- **`cooldown`.** A real key, with a documented default of three days and per-semver
  settings. It would not have prevented this: `typescript@7.0.2` published 2026-07-08 and
  `eslint-plugin-react-hooks@7.1.1` on 2026-04-17, both months old. The flood was the
  directory duplication, not freshness, and the section of GitHub's reference describing
  `cooldown` is flag-gated, so its behaviour here is unverified. Left out rather than
  added on a guess.
- **`ignore` with `update-types: ["version-update:semver-major"]`.** This silences majors
  instead of deciding them. All three of today's holds have conditions that will expire —
  when typescript-eslint admits TypeScript 7, when this app runs a newer Node, and when the
  React hooks findings have been read — and a config that hides the offer is a config that
  never revisits it.
- **`open-pull-requests-limit`.** The default of five is now the right shape rather than a
  cap being hit, so it stays unstated.

### The audit, re-run

ADR 0121 §3 recorded `pnpm audit` and `pnpm audit --prod` both clean on 2026-08-26. Re-run
on 2026-09-04, `pnpm audit` reports **15 advisories (7 high, 5 moderate, 3 low)** across
the whole tree. The `--prod` half of that check could not be completed from this session:
the registry request failed on the network three times running, so **the production split
is unknown and is not asserted here**. Nothing is being added to an ignore list either
way. Which advisories reach the shipped bundle, and what each needs, is a unit of its own;
this one changes how updates arrive, not which are taken.

## Consequences

- Dependency pull requests become readable: one routine batch, plus a separate pull
  request for anything that needs thought.
- The eleven duplicate pull requests are superseded and can be closed unmerged. They were
  never mergeable.
- `dependabot.yml` and `pnpm-workspace.yaml` are no longer hand-synchronised. A new
  workspace directory needs no config change now, because the root entry follows the
  lockfile rather than a glob list — one fewer thing to remember, and the failure mode
  ADR 0121's corpus entry warned about is gone.
- If this repository ever splits into separate lockfiles, `directories` plus
  `group-by: dependency-name` becomes the right shape again, and the guard test is where
  that change gets recorded.

## Grounded in

- [`../research/dependency-update-hygiene.md`](../research/dependency-update-hygiene.md) —
  ADR 0121's corpus entry, still accurate on the pnpm and `directories` mechanisms.
- GitHub's Dependabot options reference (`github/docs`, `content/code-security/reference/
  supply-chain-security/dependabot-options-reference.md`), checked 2026-09-04: the `groups`
  schema, `group-by: dependency-name`, the `github-actions` `directory: "/"` rule, and the
  default `open-pull-requests-limit` of five.
- This repository's own pull requests #21–#37 and their check runs, read 2026-09-04.
