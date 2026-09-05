# ADR 0185 — ADR numbers are claimed before the ADR is written, not guessed at the end

- **Status:** Accepted
- **Date:** 2026-09-04
- **Authority:** owner directive, 2026-09-04: *"ok now we don't have much time left see what we
  can do in parallel and do it"*. Running a dozen units at once is the instruction; this is the
  part of the repository that could not take it.
- **Grounding:** measured on this repository the same day — the collisions below come from
  `git ls-tree` over all 51 remote refs, and every claim about what this environment can push
  was tested rather than assumed (see **What the environment allows**).
- **Numbering:** 0185, the first number claimed on the `adr-numbers` ledger this ADR creates,
  so the mechanism bootstraps itself. 0175–0184 were held by nine units in flight at the time
  (PRs #40 through #49) and 0001–0174 plus 0178 are on `main`, so 0185 was the next free number
  rather than a gap. 0186 was claimed and released within the hour to prove the race path, and a
  second thread has since claimed it through the ledger — the first use of this by anyone else.

## Context

`docs/studio/decisions/` is an append-only numbered ledger, and the number is the citation
form: 10,516 `ADR NNNN` references stand across `apps/`, `packages/`, `docs/` and `tools/`.
Nothing about that is wrong. What broke is how a thread comes by its number.

The rule until today was to scan every remote ref with `git ls-tree` immediately before
committing and again before pushing, then take a number from a gap. It reduces collisions and
cannot prevent them, for one reason: **a number a thread has chosen but not yet pushed is
invisible to every scan.** A unit picks 0176 at 06:10, writes for two hours, and pushes at
08:15 into a repository where someone else pushed 0176 at 07:40. Both scans were honest and
both were correct when they ran.

The cost, measured on 2026-09-04: 0155, 0161, 0163, 0166, 0174, 0175 and 0176 all collided, PR
#45 was renumbered three times, and one renumber touches the filename, the heading, the
Numbering line, the row in `decisions/README.md` (label and link target), `NOW.md`,
`roadmap.md`, the open-questions rows, any `reference/` file and every `ADR NNNN` comment in
source and tests — followed by a re-gate. ADR 0170 took 27 files.

One collision was still live when this was written, and the new guard names it:

    ADR 0176 is on two different files:
      0208-the-slot-and-its-published-cap.md (origin/claude/katib-character-slots-2mrehk)
      0176-the-findings-offer-their-fix.md (origin/claude/katib-findings-dismiss-47lk9e,
                                            origin/claude/katib-findings-fix-1kkvpr)

## What the environment allows

The design turns on which git ref a Claude session can actually create, so it was tested, not
assumed. Against `github.com/al-mubarmij/katib-studio` through the session proxy:

| Operation | Result |
|---|---|
| `git push origin refs/tags/adr/0185` | **403** — tag pushes are refused |
| `POST /repos/…/git/refs` (create a tag or branch ref) | **403**, "Write access to this GitHub API path is not permitted" |
| `DELETE /repos/…/git/refs/…` and `git push --delete` | **403** — refs cannot be removed |
| `git push origin <sha>:refs/heads/<any-name>` | **allowed**, for any branch name |
| pushing a commit whose parent is behind the remote tip | **rejected**, `non-fast-forward` |

The last row is the whole mechanism. A branch push is a compare-and-swap: git accepts it only
when the ref still points where the pusher last read it. Two threads cannot both win.

The third row is why the ledger is one long-lived branch rather than one ref per number: a ref
per ADR could never be cleaned up.

## Decision

**An ADR number is claimed by pushing a row to the `adr-numbers` branch before the ADR is
written.** The claim is visible to every other thread the moment it is taken, which is the one
thing a scan could never do.

1. **`adr-numbers`** is an orphan branch carrying two files and no code: `ADR-NUMBERS.tsv`
   (`number`, `slug`, `branch`, `claimed`, `status`) and a README saying what it is. It never
   merges anywhere.
2. **`pnpm run studio:adr-claim <slug>`** (`tools/adr-number.mjs`) fetches origin, reads every
   number spent on `main`, on any branch and on the ledger, takes the highest plus one, writes
   the row with git plumbing so the working tree is never touched, and pushes. A rejected push
   means another thread got there first, so it re-reads and takes the next number, up to 25
   times. It prints the number, the filename and the Numbering line to paste.
   `release <number>` gives a number back; `list` prints the ledger.
3. **The number is now always the highest plus one, never a gap.** Under the old rule that was
   the mistake, because two threads doing it landed together. Under the ledger it is the safe
   choice, and a gap is the dangerous one: a hole may be a claim from a thread that has not
   pushed its branch yet.
4. **`pnpm run studio:adr-numbers`** (`tools/check-adr-numbers.mjs`) is a ninth gate step. Its
   tree half — filename against heading, no number twice, an index row per ADR, the index in
   numeric order, a Numbering line on every ADR from 0185 up — also runs inside the studio
   test suite (`adr-numbers.test.ts`) so a typo fails in seconds. Its refs half fails the build
   when a number stands on two different filenames anywhere across origin, naming both files
   and their branches, and when an ADR at 0185 or above is not claimed on the ledger by the
   branch carrying it. **A collision fails exactly one build: the branch that has to move.** The
   ledger says which that is — the branch whose claim is on record keeps the number and stays
   green with a note naming the other file. Every other build, `main`'s included, is told and
   passes, because nobody can renumber a file on a branch they must not touch.
5. **0185 is the floor.** Every number below it was assigned by hand, so a duplicate down there
   is reported and not failed. Nothing is renamed, no citation moves, and the 178 ADRs on `main`
   are untouched: the migration is the floor itself.

### The three questions

- **Does it augment the user?** Indirectly and materially. Every hour spent renumbering an ADR
  across 27 files is an hour not spent on the studio, and the owner's instruction that day was
  to run everything in parallel. This is what makes parallel cheap.
- **Does it follow the studio's soul and purpose?** It is the studio's own habit applied to the
  studio's own records: ADR 0046 found that written rules did not hold here and executable ones
  did, and this replaces a written scanning rule with a mechanism plus a guard. It changes no
  product surface and no bundle.
- **Is it verified and grounded?** Every claim in the table above was run against this
  repository. The ledger exists, holds 0185, and refused a stale second claim with
  `! [rejected] … (non-fast-forward)` while leaving the ledger unchanged.

## Why not the alternatives

- **A collision-free identity — a date, a branch slug, a hash — with the sequential number
  assigned at merge.** It prevents collisions and costs more than it saves. The number is the
  citation form in 10,516 places, so an ADR authored under a draft id has to be renumbered on
  the way in, which is today's renumber moved onto the merge operator and paid on *every* ADR
  instead of only on collisions. It also breaks `decisions/README.md`'s own rule that a decision
  is numbered in order and never renumbered, and it makes the id in a merged pull request differ
  from the id on `main`.
- **Keeping the scan and adding a duplicate guard across remote refs.** It detects and does not
  prevent: the guard fires after the work is written, which is exactly when renumbering is
  expensive. It is kept, as the backstop in point 4, not as the mechanism.
- **A number-per-ref claim (one tag or one branch per ADR).** Tag pushes are refused here, and
  refs cannot be deleted, so an abandoned claim would be permanent litter.
- **Claiming on `main`.** `main` moves through pull requests and a merge queue, so a claim would
  take minutes to become visible, which is the window the whole problem lives in.

## The first collision it caught was its own

Ten minutes after this branch was pushed, `claude/katib-names-and-terms-kkrpb5` pushed
`0185-the-words-this-project-spells-its-own-way.md`, numbered by hand under the old rule. The
gate's ninth step failed and named both files and both branches. The ledger said 0185 was
claimed by this branch, so that thread ran the claim tool, took 0186, and renamed its file. No
scan, no negotiation, and nothing for anyone to adjudicate: the record already said who held it.

That failure is also what produced the arbitration rule in point 4. The guard's first draft
failed both parties symmetrically, which turned a branch that had done everything right red for
a push it was not allowed to touch.

## Addendum, 2026-09-04: a collision fails one build, not every build

The guard shipped failing any build that could see a duplicate at or above the floor. Two
branches colliding on 0190 therefore also reddens `main` and every unrelated branch, and on
`main` that is unfixable: `main` carries one file and cannot renumber the other. A red gate
there blocks every later merge for something no one can resolve on it.

Reproduced against this repository with a scratch ref carrying a second 0186 while the real
0186 sat on another branch: the shipped guard exited 1 on `main`, and the corrected one prints
the same two filenames as a note and exits 0. A duplicate is now this build's failure only when
this ref carries one of the colliding files and the ledger does not say the number is its own.

`--no-fetch` was added at the same time, so the refs half can be run against the refs already
present. CI fetches in its own step, and it is what makes this behaviour testable.

## Consequences

- A thread's first act on an ADR is `pnpm run studio:adr-claim <slug>`, before it writes a word.
  The claim needs the network; the guard does not.
- One more branch exists in the repository, holding no code. Cloudflare may attempt a preview
  build of it and fail, since it carries no `package.json`; nothing watches non-pull-request
  branch builds.
- The gate is nine commands, not eight. `CLAUDE.md`, `README.md` and `.github/workflows/gate.yml`
  all say nine.
- Two probe branches, `adr-claim-probe` and `claude/adr-cas-probe`, remain at `main`'s tip from
  testing what this environment permits. Deleting a ref is refused through the proxy, so they
  need one click in GitHub's branch list.

## Limits, stated

- **The ledger is only as good as the claim.** A thread that writes an ADR without claiming is
  caught by the gate rather than prevented, and it is caught only from 0185 up.
- **A claim needs the network.** Offline, a thread cannot take a number, and should not invent
  one.
- **Numbers 0175 to 0184 are outside this.** They were claimed by hand on branches that were
  open when the ledger was created, and the ledger sees them because the claim tool also reads
  every branch's `decisions/` listing. Their collisions are reported, not failed, and the live
  0176 contest is resolved on the branches themselves: PR #43 keeps 0176 and PR #45 claims a new
  number.
- **This does not order the sequence.** Two units can still land out of order, so 0186 may reach
  `main` before 0185. Nothing depends on that ordering; the README index is sorted by number.

## Addendum, 2026-09-05 — a stacked base's ADR is not this branch's to claim

PR #45 renumbered its ADR from 0176 to 0208 to end the collision this ADR's last limit
names. PR #78 is stacked on #45's branch, so the moment it merged that base in, it carried
`0208-the-slot-and-its-published-cap.md` — an ADR at or above `FLOOR` that is on this
branch and not yet on `main`. The claim check read that as a skipped claim and failed a
branch with nothing to fix.

The gap was always there; it had never fired, because every stacked base until now carried
numbers below `FLOOR`, where the guard exempts everything. So the check now asks one more
question before it fails: does the ledger name a claiming branch whose tip this branch has
already merged? If it does, the ADR arrived by merge and belongs to that branch, and the
build says so as a note instead of a failure.

The test is deliberately narrow — `git merge-base --is-ancestor origin/<claimant> HEAD`,
and only after the ledger has named `<claimant>`. A number nobody claimed still fails, and
a number claimed by a branch this one has not merged still fails. What it stops is a
stacked PR going red for its base's bookkeeping.

**Limit, stated:** it reads the merged base from the ledger row, not from the pull
request's declared base branch, because the guard runs offline as well as in CI and has no
GitHub API. A stacked branch that carries a base's ADR *without* merging that base — a
cherry-pick, say — is still failed, and correctly so: nothing proves where the file came
from.
