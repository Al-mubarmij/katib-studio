# ADR 0220 — The working repository is local again, and GitHub is the backup

- **Status:** Accepted (2026-09-05, owner directive). The owner's instruction for the
  session was, in order: pull GitHub's `main`, land the open pull requests locally by the
  merge queue's own handoff, run the full gate once, push `main`, and record that the
  working repository is local again and GitHub is the backup.
- **Date:** 2026-09-05
- **Numbering:** 0220, claimed on the `adr-numbers` ledger before this ADR was written
  (ADR 0185), so no other branch can hold it.
- **Supersedes:** ADR 0160 Decision 1 — GitHub as the working repository, the local
  repository frozen as an archive — and step 5 of its runbook, the freeze. ADR 0160's other
  decisions stand: the gate still runs in CI on every push and pull request, Dependabot
  stays, and a unit may still land as a branch and a pull request when a parallel thread
  needs one.
- **Extends:** ADR 0129 (its 2026-09-05 addendum re-measures the row that sums every chunk
  after this landing), ADR 0185 (the ledger stays; how a local unit claims is in §3 below).

## Context — what the day found

**The two histories were unrelated.** This repository's `main` stood at `740adaa`: 556
commits, the unfiltered tree with the legacy `app/`, `api/`, `spec/`, `stories/`,
`fixtures/`, `contracts/`, `architecture/` and `Caddyfile`. GitHub's `main` stood at
`a90866e`: 812 commits, the `git filter-repo` rewrite of the same 534 studio commits (ADR
0160 measured them) plus 278 commits made on GitHub since 2026-09-04. `git merge-base`
returned nothing. Checked before anything moved: this repository's `740adaa` and GitHub's
`990970d` carry the same tree on every path the old keep-list kept — an empty diff — so
nothing of the studio existed only here. Only the legacy trees did.

**The queue.** Eighteen pull requests were open, each a unit built in parallel on GitHub
and gated alone on its own branch, each behind `main` by one to seventy-nine commits.
`reference/merge-queue-handoff.md` (written at `a90866e`, removed at `e4cc96a` when the
queue emptied — it said of itself that it goes then) named the order, the stacked bases,
and the conflicts that recur with how each is settled.

**GitHub's `main` took a direct fast-forward push.** So either ADR 0160 §4's ruleset was
never added or it allows the owner's own pushes. This ADR relies on that.

## Decision

1. **`deewan-local` is the working repository again.** Its `main` is GitHub's history,
   adopted 2026-09-05 from `a90866e` and carried forward by the queue. The unfiltered
   history with the legacy trees is kept whole on the branch
   `archive/deewan-local-unfiltered-2026-09-05` (tip `740adaa`). Nothing is deleted
   anywhere, and none of it is on `main`.
2. **GitHub `Al-mubarmij/katib-studio` is the backup and the deploy source.** Every gated
   commit on local `main` is pushed as a fast-forward — `git push origin main`, never
   forced. Cloudflare builds app.katibstudio.com from that push, as it has since
   2026-08-31. `gate.yml` runs on the push too, as a second check; the record of a gated
   unit is the local gate the committing session ran (CLAUDE.md rule 2). The filter-repo
   block stays retired: there is one history now, and the remote's canonical path is the
   capitalised `Al-mubarmij`, which GitHub reported on the first push.
3. **A unit commits on `main` locally**, as CLAUDE.md rule 1 read before 2026-09-04. The
   ADR-number ledger stays exactly as ADR 0185 built it: a unit that writes an ADR claims
   its number from a branch named for the unit and merges to `main` after — `adr-number.mjs`
   refuses to claim from `main`, on purpose, and that is not changed. A branch and a pull
   request remain the right shape for a thread that runs beside another.
4. **The queue of 2026-09-05 was landed here**, in the handoff's order and by its rules:
   each branch took `main` by merge, never by rebase, on a local branch of the same name
   as its pull request; each then landed with `--no-ff`; the targeted checks ran per
   branch and the full gate once at the end. Two things the union failed that no branch
   failed alone, each fixed as its own `fix(studio)` commit: four craft-drawer credits
   called the AIDA and ACCA formulas "sequences" after ADR 0205 had reserved the word
   (`packages/core/src/copyScaffolds.ts`, label-only, ADR 0039), and the row that sums
   every JS chunk crossed its budget by 3.27 kB (ADR 0129's addendum, by its own method).

## What this does not do

- It does not bring back the mirror or the keep-list. One history, pushed as it is.
- It does not remove `gate.yml`, Dependabot, or the ledger.
- It does not decide branch protection. If the owner adds a ruleset to `main`, it has to
  allow the owner's own fast-forward pushes, or the deploy step in CLAUDE.md stops working.
- It does not close the eighteen pull requests by hand. Their head commits are ancestors
  of `main` now; what GitHub shows for each is GitHub's own reading, checked once below.

## Consequences

- **CLAUDE.md** changes in this commit: rule 1 says a unit commits on `main` again; the
  deploy section's "never push straight to `main`" bullet becomes the push that deploys;
  the closing line names both repositories and the archive branch.
- **The records moved during the landing, all verbatim**, as their byte budgets bound:
  nine `NOW.md` entries to `reference/now-archive-2026-09.md`, row 0 and the seam row of
  `roadmap.md` to `reference/roadmap-archive-2026-09.md` beside the mechanism rows ADR 0202
  had moved, and eight `research/INDEX.md` summaries into their own entries. Every C row
  the road carries is ticked in its own branch's words.
- **Stated limits.** (a) The archive is a branch, and a branch can be deleted with one
  command; it is named `archive/…` so nobody mistakes it for work. (b) "GitHub is the
  backup" holds only while every gated commit is pushed; nothing enforces the push beyond
  the Deploy section every session reads. (c) The ledger row for this ADR names the branch
  `claude/katib-working-repo-local-again`, which existed for the claim and the commit and
  was merged to `main` the same hour.
