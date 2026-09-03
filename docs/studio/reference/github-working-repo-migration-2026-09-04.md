# Migrating to GitHub as the working repository — the runbook

_The operational half of [`../decisions/0160-github-is-the-working-repository.md`](../decisions/0160-github-is-the-working-repository.md),
which holds the reasoning and the evidence. This page is only what to run, in order.
Written 2026-09-04 against `990970d`._

**Everything here runs on the owner's machine.** No session can reach the local
repository, so no session can do any of it. The commit that carries this page has already
done the part that lives in files: the workflow, the Dependabot config, the ADR, and
CLAUDE.md's rewritten deploy section.

Paths below assume the local repository is at `~/Downloads/deewan-local`, as CLAUDE.md's
retired block had it. Substitute if it moved.

## The order, and why it is this order

Land the automation first, then switch repositories, then freeze the old one. That way
the acceptance test in step 3 runs against a repository that already has its own CI, and
nothing is frozen until after it has been proven unnecessary.

### 1. Flush the local repository, one last time

Make sure nothing local is unmirrored, using the refresh block exactly as it stood before
this commit removed it. Recover it with `git show HEAD~1:CLAUDE.md` on the new working
clone, or from the archive's own copy.

```
cd ~/Downloads/deewan-local
git status --porcelain          # must print nothing
# then the old CLAUDE.md refresh block, one last time
```

This is the last time that block is ever run.

### 2. Merge this pull request

It carries `.github/workflows/gate.yml`, so the gate begins running on every pull request
from the moment it lands. Merge it on GitHub. Do not apply it as a patch — applying it
locally and re-mirroring would rewrite its hash and defeat the point.

If the merge button is blocked because the gate check has not run yet, see §"If Actions
is disabled" below.

### 3. Make the GitHub clone the working repository

```
cd ~/Downloads
git clone git@github.com:al-mubarmij/katib-studio.git katib-studio
cd katib-studio
pnpm install --frozen-lockfile
pnpm -r typecheck \
  && pnpm --filter @katib/core test \
  && pnpm --filter @katib/studio test \
  && pnpm --filter @katib/studio lint \
  && pnpm --filter @katib/studio build \
  && pnpm --filter @katib/studio run size \
  && pnpm run studio:feature-register
```

**That gate run is the acceptance test for the whole migration.** It proves the new
working repository is complete without the old one. It was already run green from a clone
of GitHub in the session that wrote ADR 0160, so a failure here means something about the
machine, not the repository.

Check `wrangler whoami` in the new clone too, so the site channel is ready
(`cd apps/web && npx wrangler deploy`). Wrangler's auth is per machine, not per clone, so
this should already pass.

### 4. Merge the other four open pull requests

PRs #1–#5 were cut against the mirror and are all pure additions or small edits. Merge
them on GitHub in the order recorded for them, rebasing each on `main` after the previous
one lands. The `git format-patch` files attached to those threads become unnecessary the
moment step 3 is done — do not apply them.

### 5. Freeze the old repository so it can never push again

```
cd ~/Downloads/deewan-local
git remote -v                       # note what is there, in case it is ever needed
git remote remove origin
```

Then drop a note at its root so a future session or a future you cannot mistake it for
the live tree:

```
ARCHIVE — superseded 2026-09-04 by ~/Downloads/katib-studio
(github.com/al-mubarmij/katib-studio), which is the working repository (ADR 0160).
This tree keeps the unfiltered history and the legacy app/ and api/ trees.
Nothing is pushed from here. Nothing here is deleted.
```

Nothing is thrown away by this step. The archive keeps every file and every commit it had.

### 6. Protect `main` on the gate check

GitHub → the repository → **Settings → Branches → Add branch ruleset** (or "Add rule" on
the classic screen) targeting `main`:

- Require a pull request before merging.
- Require status checks to pass, and select **`gate`** — it appears in the list only
  after the workflow has run at least once, which step 2 accomplishes.
- Do not allow bypassing for administrators, unless the owner wants the escape hatch.

This step is what makes "the gate is green" a fact rather than a claim. Skipping it leaves
the workflow advisory.

### 7. Restore Dependabot's original, if it differs

`.github/dependabot.yml` is in this commit, written to ADR 0121's Decision §1 rather than
copied, because the original never reached GitHub and no session can read the archive.
Compare it once:

```
diff ~/Downloads/deewan-local/.github/dependabot.yml \
     ~/Downloads/katib-studio/.github/dependabot.yml
```

If they differ, the archive's copy is the original — take it, and say so in a commit.

Then turn Dependabot on: GitHub → **Settings → Code security → Dependabot** → enable
"Dependabot version updates" (private repositories need this switched on explicitly;
public ones do not). ADR 0121's record becomes true at that moment, for the first time.

### 8. Delete the merged branches

GitHub offers this on each merged pull request. Optionally set **Settings → General →
Automatically delete head branches** so it stops being a manual step.

## If Actions is disabled

A private repository can have Actions switched off, in which case `gate` never runs and no
check appears to protect `main` on. Turn it on at GitHub → the repository → **Settings →
Actions → General → Actions permissions** → "Allow all actions and reusable workflows".

The workflow needs **no secrets**. It checks out the repository, installs pnpm and Node,
and runs the eight gate commands — nothing that touches Cloudflare, npm publishing, or any
external account. If a run fails for a permissions reason rather than a test reason, it is
this setting, not a missing secret.

The Cloudflare Workers build that already comments on pull requests is a separate
integration and is unaffected by any of this.

## What this runbook does not do

It does not touch the product, the Cloudflare project, the domains, or the legacy trees.
It does not fix the parallel-thread collisions on `roadmap.md`, `NOW.md`,
`decisions/README.md` and the ADR number — ADR 0160's consequences name that as its own
unit. And it does not clean up the root `package.json`, which still declares
`"workspaces": ["app"]` for a directory this repository does not have.
