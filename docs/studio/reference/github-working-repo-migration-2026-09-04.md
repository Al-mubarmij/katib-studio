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

### 3b. Bring in the material that still lives outside the repository

The owner asked on 2026-09-04 whether "the 360 and the visual" belong in the repository
too. Checked at `990970d`, the two halves have different answers.

**The visual is already here, in full.** `brand/identity/` carries all 24 SVG masters —
4 symbol (including `katib-symbol-reverse.svg` and `katib-symbol-accent-paper.svg`),
4 wordmark, 16 lockup — plus all 9 templates, `source/`, `standards/`, `manifest.json`,
`PROVENANCE.md` and `tools/build-identity.cjs`. Those counts match
`standards/ASSET-MANIFEST.md`'s own table exactly, and `tools/build-favicon-ico.mjs`
already reads `brand/identity/templates/favicon.svg` from the repository, which is why
the favicon builds. **Nothing needs copying.** Do not copy the masters over themselves.

Two things the manifest lists that are genuinely absent, and they are not equivalent:

- **The PNG exports** (`exports/png/…`) are DERIVED — `brand/identity/tools/build-identity.cjs`
  renders every one of them from the SVG templates with sharp. Source in the repository
  and exports regenerated on demand is the right shape, not a gap. `apps/web/public/`
  already carries the two the site actually serves. Leave them out.
- **`Katib-Studio-Visual-Identity.pdf` and `guidelines/pages/`** (the 15-page identity
  book) are listed in the manifest and exist nowhere in the repository. If they exist on
  the owner's machine they belong here, because a manifest that lists files which do not
  exist is a false record. If they were never produced, the manifest line is what should
  change.

**Correction, 2026-09-04, made while carrying this step out.** The second bullet was
written without reading `brand/identity/PROVENANCE.md`, which already answers it. That
file records, on the identity package's landing day, that `fonts/`, `exports/png/`,
`Katib-Studio-Visual-Identity.pdf` and `guidelines/` were left out **deliberately**, with
a reason for each: the fonts are an incomplete reference set that both apps already
vendor in full (`apps/studio/public/fonts/`, `apps/web/public/fonts/`), the PNG exports
are regenerable from the templates, and the identity book and its proof renders are
review artifacts rather than build inputs, the written standard being
`standards/KATIB-VISUAL-IDENTITY.md`. So the absences are recorded decisions, not a false
record: `standards/ASSET-MANIFEST.md` describes release 1.2 as the owner received it, and
`PROVENANCE.md` describes the subset this repository keeps. Nothing was copied.

The owner's identity bundle was checked against the repository the same day. Where the
two overlap they are byte-identical (`manifest.json`, `tools/build-identity.cjs` and
`standards/ASSET-MANIFEST.md` all compare equal), and the bundle's extra material is
exactly the four items `PROVENANCE.md` names. One consequence is worth writing down
rather than fixing here: `tools/build-identity.cjs` reads six font files from
`brand/identity/fonts/` by hard-coded path (lines 11-16) and also regenerates
`guidelines/pages/*.svg` and `guidelines/renders/*.png` (lines 399-407), so the rebuild
cannot run in a fresh clone until those six files are put back. The apps' vendored copies
are hashed subsets under different names, so they do not satisfy those paths as they are.

**The 360 documents are genuinely not here.** Nothing under `docs/` matches them. The
path recorded for them is `~/Downloads/KATIB-STUDIO-360/` — that came from a coordinator
note rather than from the owner directly, so correct it if it is wrong.

```
cd ~/Downloads/katib-studio
mkdir -p docs/studio/360
cp ~/Downloads/KATIB-STUDIO-360/*.md docs/studio/360/
```

**Then stop, before committing.** `docs/studio/**/*.md` is under the reachability guard
(ADR 0154 rule 5, `apps/studio/src/app/records-reachability.test.ts`): every markdown file
there must be reachable within two hops of an entry file. A folder of documents copied in
with no index **fails the gate**, one line per orphan. Two things make it pass, and both
are required:

1. Write `docs/studio/360/INDEX.md` — one line per document saying what it is. An
   `INDEX.md` counts as a root for everything it links, once it is itself reached.
2. Link that index from an entry file, so the index itself is reached. `NOW.md` §3 or
   `roadmap.md` are the natural homes; `CLAUDE.md` also counts.

Note the asymmetry: `brand/`'s own markdown is NOT under the guard, because the guard
walks `docs/studio` only. That is why `brand/identity/README.md` needs no registration.

Then gate and commit:

```
pnpm --filter @katib/studio test          # the reachability guard lives here
git add docs/studio/360 && git commit
```

**What the other guards say about these files.** None of them object. `size-limit` reads
only `apps/studio/dist/assets/*.js` and `*.css` (`apps/studio/.size-limit.json`), so
documents and SVGs never enter a budget unless they are imported into the studio bundle.
`tools/check-studio-feature-register.mjs` reads only `FEATURE-REGISTER.md`, `union.json`,
`roadmap.md` and `LAUNCHER-PROMPT.md`. `records.test.ts` budgets only NOW, HANDOFF,
`research/INDEX.md`, OPEN-QUESTIONS and `roadmap.md` — a new folder is unbudgeted. And
`.gitignore` excludes nothing that would silently drop a `.md` or `.svg`.

**On exposure:** the repository is private, so none of this is published by being
committed. The one thing to check before committing any document is whether it contains
credentials or a third party's material — git history is hard to redact after the fact
(`research/repo-hygiene-and-readme.md` records why).

If any 360 document is AUTHORITY — it decides what the studio does, rather than recording
context — then `docs/studio/360/` is the wrong home for that one: authority lives in
`product/CHARTER.md` and the ADRs, and changing the Charter takes an ADR that supersedes a
line in it (CLAUDE.md). Filing strategy as reference is safe; filing a decision as
reference hides it.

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
