# 0160 — GitHub is the working repository, and the gate runs in CI

**Status:** Accepted (2026-09-04, owner directive). The owner rejected the patch-relay
landing process outright — *"you just doing fixes and bandages, i want a solution for
this... do you think this is feasible or really professional work"* — and then directed
that the fix be built without waiting: *"don't wait for me, use maximum resources... when
you do something do it well and to the last."*
This ADR is that solution.
**Decision 1 is superseded by ADR 0220** (2026-09-05, owner directive), along with step 5
of the runbook below: the local repository is the working repository again, and GitHub is
the backup and the deploy source. The rest of this ADR stands. The gate still runs in CI on
every push and pull request, Dependabot stays, and a unit may still land as a branch and a
pull request when a parallel thread needs one. _(Supersession written back 2026-09-11,
ADR 0221 rule 2.)_

Supersedes two lines: **ADR 0116**'s "out of scope, named so they are not silently
attempted: splitting the studio into its own repository", and **ADR 0121**'s
"dormant-but-ready while the repo is local-only". Both were true when written; the first
is now done, and the second was never true for the reason it gave.

## Context — what was actually wrong

`github.com/al-mubarmij/katib-studio` was a MIRROR. CLAUDE.md's deploy section rebuilt
its `main` on every refresh by running `git filter-repo` over a keep-list, from a scratch
clone of a local repository, and pushing. filter-repo rewrites every commit, so the
mirror's hashes were never the local repository's hashes for the same content. Two
consequences, both load-bearing, both measured on 2026-09-03 and 2026-09-04:

1. **Nothing could come back the way it came.** A merge on GitHub is orphaned by the next
   refresh, or blocks its fast-forward. So work done by sessions returned to the owner as
   hand-applied `git format-patch` files. On 2026-09-03 five branches were open at once
   (PRs #1–#5); that is five patches, five `git am`, five pull requests to close instead
   of merge, five branches to delete, by hand, for one day of work.
2. **The owner was the CI server.** Each patch cost one full gate run on their machine:
   `pnpm -r typecheck`, 1,217 core tests, 2,103 studio tests, lint, build, size,
   feature-register.

### The finding that decided it

**The keep-list had no `.github`.** It kept `apps packages docs tools .claude CLAUDE.md
LICENSE README.md .gitignore pnpm-workspace.yaml package.json pnpm-lock.yaml
tsconfig.base.json wrangler.jsonc brand`, and nothing else. So `.github/` had never
reached GitHub and could not while the mirror existed — `git log --oneline origin/main --
.github` returns empty over the whole history.

Therefore **no CI could ever run on this repository**, whoever wrote it, because the
directory a workflow lives in was filtered out of every commit. The owner running the
gate by hand was not a habit; it was a constraint built into the transport.

The same deletion made ADR 0121's record false. That ADR shipped `.github/dependabot.yml`
and called it "dormant-but-ready... it starts working the moment the repo is pushed". The
repo WAS pushed, on 2026-08-31. The file still never arrived, and never could.

### What the mirror was protecting: nothing still in use

Measured at `990970d`, after `git fetch --unshallow` (sessions clone shallow, so a naive
`git rev-list --count` reads ~55 and is wrong):

- The GitHub repository carries the **full history** — 534 commits back to
  `7898089 Initial commit`. It is not a recent slice.
- It has **never carried `app/` or `api/`** (`git log origin/main -- app api` is empty) —
  the legacy Deewan Web tree the keep-list existed to exclude, which ADR 0116 already
  records as legacy and out of scope, and which ADR 0001's separate show repository
  superseded in spirit.
- It is **self-sufficient**: the entire gate was run from a clone of GitHub alone, with no
  access to the local repository — typecheck clean, core 1,217 passed, studio 2,103
  passed, lint clean, build clean, every size budget met, feature-register verified.
- **Cloudflare already deploys `app.katibstudio.com` from it**, not from the local
  repository. GitHub was already the deploy source of truth; only the history flowed the
  wrong way.

So the mirror protected a legacy tree the studio does not use, at the cost of the entire
contribution path and all automation.

## Decision

1. **GitHub is the working repository.** The filter-repo block and its keep-list are
   deleted from CLAUDE.md. The local repository becomes a frozen archive of the
   unfiltered history and the legacy `app/` and `api/` trees; nothing is pushed from it
   again. Nothing is deleted anywhere — the archive keeps every file it had.
2. **A unit lands as a branch and a pull request**, never a patch and never a direct push
   to `main`. CLAUDE.md's rule 1 ("one commit per phase, on `main`") is reworded
   accordingly: the pre-2026-09-04 history is direct-to-`main` because the repository was
   local-only, and that is history, not the rule.
3. **The gate runs in CI.** `.github/workflows/gate.yml` runs the same eight commands in
   CLAUDE.md's own order — typecheck, core tests, studio tests, lint, build, size,
   feature-register, `git diff --check` — on every pull request and on `main`. `build`
   precedes `size` because the budget reads the fresh `dist/` (ADR 0129).
4. **`main` is protected on that check.** This is the line that turns "the gate is green"
   from a claim into a fact. It is a repository setting, not a file, so it is a step in
   the migration runbook rather than part of this commit.
5. **`.github/dependabot.yml` is restored** to ADR 0121's recorded shape, so that ADR's
   record becomes true. It is written from ADR 0121 Decision §1, not copied from the
   local repository, and the file says so in its own header.

The migration runbook — what must run on the owner's machine, in order, with the
acceptance test — is
[`docs/_archive/2026-09-11/github-working-repo-migration-2026-09-04.md`](../../_archive/2026-09-11/github-working-repo-migration-2026-09-04.md), archived 2026-09-11.

## Consequences

- **No product behavior changes.** This is repository topology and automation only.
- CLAUDE.md's "work ends with a commit" discipline is not weakened but moved: the gate
  becomes something a machine proves per pull request rather than a list a person is
  trusted to have run. The Stop hook and the local gate commands are untouched and stay
  useful.
- The five pull requests open on 2026-09-03 (#1–#5) merge normally once the migration
  lands, and the patches cut for them become unnecessary.
- **Stated limit, and it is real: this does not fix parallel-thread collisions.** Threads
  still contend for `docs/studio/decisions/README.md`, `roadmap.md`, `NOW.md`, and the ADR
  number itself — 0155 was claimed twice on 2026-09-03, and 0159 was already taken on an
  unmerged branch when this ADR was numbered. What changes is who resolves them: the
  thread, on its branch, as an ordinary merge conflict, instead of the owner. Making those
  records structurally collision-free (one file per entry rather than one shared list) is
  a separate unit, named here so it is not lost.
- **Also unfixed, and named:** the root `package.json` is still the legacy Deewan
  manifest, declaring `"workspaces": ["app"]` for a directory that does not exist in this
  repository. Harmless today because CLAUDE.md forbids a root `npm install` and the studio
  uses pnpm, but it is a leftover of the split and should get its own unit.
- Two research entries record "this repo is local-only" as a dated observation
  (`research/dependency-update-hygiene.md`, `research/source-available-licensing.md`).
  They are evidence and history, not authority (CLAUDE.md), so they are left as written;
  this ADR is where the posture now lives.
