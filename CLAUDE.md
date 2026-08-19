# Deewan — writing studio work (session launcher)

**First action every session:** read these three short current records:

1. [`docs/studio/HANDOFF.md`](docs/studio/HANDOFF.md) — orientation, constraints, and run commands.
2. [`docs/studio/NOW.md`](docs/studio/NOW.md) — current verified state and the next planned work.
3. [`docs/studio/FEATURE-REGISTER.md`](docs/studio/FEATURE-REGISTER.md) — permanent IDs and dispositions for recovered capabilities; use it before selecting or changing any recovered feature.

Then read only the authority relevant to the decision at hand: [`product/CHARTER.md`](docs/studio/product/CHARTER.md), [`decisions/`](docs/studio/decisions/), [`roadmap.md`](docs/studio/roadmap.md), and [`docs/README.md`](docs/README.md). `docs/studio/reference/` is useful evidence and history, not authority.

For future-studio ideation or feature reconciliation, the durable exploratory inventory is [`docs/studio/STUDIO-IDEA-ATLAS.md`](docs/studio/STUDIO-IDEA-ATLAS.md). It preserves candidates and merge decisions so they cannot disappear by omission, but it is not build authority and does not alter the current sequence.

_The former `docs/studio-vision/…` path is archived at `docs/_archive/2026-08-12/`._

## Current state (2026-08-18)

Katib Studio is the writing tool; Deewan’s show/analytics work remains a separate later product (ADR 0001). The current editor is the single ProseMirror-backed continuous canvas: Stage 4 of ADR 0014 was accepted in `58519ab`. The current checkpoint includes the completed bounded archive/Timeline/search/import/version-comparison run described in [`NOW.md`](docs/studio/NOW.md), the project environment (ADR 0023), **Packaging** (ADR 0024), **Deliverables** (ADR 0025), **Phase 4 — Brief · targets · outline · sponsor · used-vs-unused research** (ADR 0026) and **Phase 5 — File ▸ Hand off** (ADR 0027), which completes the build-plan ledger. Verify the live branch and HEAD before making Git claims. Held Beats is already shipped; do not automatically continue into Spark, Worry Ledger, or later craft instruments. Phases 0–5 of the ledger are all shipped history. On **2026-08-17 the owner adopted a next build sequence, N1–N8**, into [`roadmap.md`](docs/studio/roadmap.md), with the decisions D1–D8 and the live stop boundary in [`NOW.md`](docs/studio/NOW.md). **N1 — A smooth page, and the marks ladder (ADR 0028), N2 — The left dock, finished (ADR 0023's addendum), N3 — Shorts speak one language (ADR 0030, with ADR 0029 answering D1), N4 — The research dock (ADR 0031 for the read-beside pane, ADR 0032 for D6), N5 — Studio chrome (ADR 0033), N6 — Help and Preferences (ADR 0034), N7 — The read and the record (ADR 0035 for D3's formatting marks, ADR 0036 for the phase) and N8 — One job, many documents (ADR 0037) have all shipped and are browser-accepted, and so has N9 — One script, many outputs (ADR 0038), the item the owner adopted after the sequence: `File ▸ New from Script` seeds a newsletter, a thread or an article from the script's own words through the revived `Format.repurposeTargets`, stamps the source and its saved version at copy time, and — in the same commit, as ADR 0008 requires — states on the derived document's page whether that script has been SAVED since, with no automatic update anywhere. Then **N10 — Fixed at the root (ADR 0039)** shipped as a FIX PASS, not a feature phase: reserved writer-facing words became a declared TABLE after N9's own `Thread` Format collided with the Inspector's `Threads` lane (the root being that ADR 0030's guard was written for one word), that lane was renamed **Keywords** on four tools' evidence, and five silent CSS-token failures, a heading rule that existed only by accident of naming, an empty fallback project shelf and the Cuts tray's restore position were each fixed at the rule rather than the instance. THE N1–N8 SEQUENCE IS COMPLETE, N9 SHIPPED AFTER IT, N10 FIXED WHAT AN OWNER-LED LOOK FOUND, AND NOTHING AFTER N10 IS AUTHORIZED** — the roadmap's later bucket is named so nothing is lost and schedules nothing; a new phase needs the owner to adopt it, written up only after the record is checked against working software (ADR 0006). Anything the Feature Register still sequences needs its own authorization, and **no `FR-U###` row moves until its phase ships**. All three of Phase 5's questions are settled — the action is named **Hand off** (label-only); no-break spaces in pasted writing are **deferred**, not to be normalised without their own ADR; and **one project = one video's job with exactly one Script** (D1), written as ADR 0029, whose enforcement shipped in N3 and whose re-homing shipped in N8 under ADR 0037 — the Brief now belongs to the PROJECT (a read-time migration; nothing on disk is rewritten until the writer types), Packaging and Deliverables hang under each document, Hand off has a chosen scope, and a marked short can become its own Short document. D1 is closed. `Section.body` is still one plain, undecorated string: N7's formatting marks are spans BESIDE it (ADR 0035), which is why Find, the concordance and every count were untouched — and why N9's seeded copy carries the writer's formatting safely, since the string it spans is copied unchanged.

## Working rules

- Follow the written plan. Confirm work is the next planned item; do not silently add features. For recovered capabilities, update the Feature Register and the owning roadmap/NOW/ADR record together and run `pnpm run studio:feature-register`.
- Research familiar, established patterns before designing a UI. Do not hardcode product configuration: formats and packs remain data (ADR 0002).
- **One word, one thing (ADR 0039).** Reserved writer-facing words are DATA in `apps/studio/src/app/vocabulary.test.ts`: each row names the word, its ONE meaning, and where that meaning lives. Adding a Format, a lens or any writer-facing noun means checking that table; a second meaning for a word already in it fails the build. A rename is label-only — ids, fields and classes never move — and needs broader-than-one-user evidence (D8).
- The workspace law is ADR 0013: Navigator · Canvas/Lenses · Inspector · Shelf · Deliverables. One fact has one home; container budgets and the command registry are binding unless an ADR changes them.
- Non-modal: the page is one continuous editable document; direct reversible manipulation beats ceremony (ADR 0003).
- No fake scores, color verdicts, or trademarked frameworks. Status must be a plainly labeled value (ADR 0004).
- Craft and AI are optional, pull-only, and post-hoc. Content supports English and Arabic with real bidi.
- Do not add planning records before the existing record has been checked against working software (ADR 0006).

### Work ends with a commit — always, without being asked

**When a piece of work is green and verified, COMMIT IT. Do not wait to be asked, do not wait for the owner to approve it, and never start anything else on top of an uncommitted change.**

This is written down because it kept not happening. `NOW.md` and the Feature Register both say a row moves *"in the same commit as its roadmap/NOW/ADR counterpart"* — they assume a commit, and nothing ever instructed one, so phases piled up: `0e43d9b` carries **N3, N4 and N5 together**, and N6 and N7 sat uncommitted until the owner asked twice. A phase that is not committed has no `git` identity, which breaks the one thing these records depend on — "verify the live branch and HEAD before making Git claims" is impossible when the work is only in the working tree.

**The rule, concretely:**

1. **One commit per phase**, on `main` (this repository is local-only and every phase commit in its history is on `main` — do not open a branch for a phase unless the owner asks).
2. **Commit only when the whole gate is green**, in this order, and paste nothing into the record until it is: `pnpm -r typecheck` · `pnpm --filter @katib/core test` · `pnpm --filter @katib/studio test` · `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` · `pnpm run studio:feature-register` · `git diff --check`.
3. **The code and its records go in the SAME commit** — the ADR(s), `roadmap.md`, `NOW.md`, `HANDOFF.md`, the walkthrough in `reference/`, and any `FR-U###` row that moved. That is what the "same commit" wording in `NOW.md` has always meant.
4. **The message names the phase and its ADRs**: `feat(studio): N7 — the read and the record (ADR 0035, ADR 0036)`. A fix-up pass after a review uses `fix(studio):` and names what it closed.
5. **Never bundle two phases.** If two are somehow pending, say so plainly and commit them separately where the diff allows it; where it does not, say that too rather than presenting one commit as one phase.

**The four rules added on 2026-08-20, because the section above kept failing anyway.** The owner asked why uncommitted work piles up in every single conversation. Reading the rule as it stood explains it, and each of these closes one of the reasons:

6. **A "phase" is not the only unit that commits.** The rule above only names a boundary for planned roadmap rows, so anything else — a regression fix, an owner-directed change, a look-and-feel pass, a records correction — had no stated boundary and simply accumulated. **Any self-contained change that stands on its own and passes the gate is a unit, and it commits.** Most work is this kind, not a phase.
7. **Approval is not a precondition for committing.** "Browser-accepted" above means *you* verified it in a fresh tab — not that the owner has looked at it and blessed it. Holding green, verified work while waiting for the owner to review is the single largest source of the pile-up: the owner reviews for hours across several turns, and the tree grows the whole time. **Commit it, then let the owner reject it.** If they do, revert it as its own commit and say so. A history that shows a wrong turn and its reversal is honest and cheap; this project already prefers that (ADR 0045 records an improvised false start rather than hiding it). A tree full of unlanded work is neither.
8. **One change in the working tree at a time.** Never begin a second change — and never launch an agent onto one — while a first sits uncommitted. When two changes share a file, splitting them afterwards is genuinely error-prone: it produced `8c856f5` and `856b766`, two fix-forward commits for a botched `git add -p`, and on 2026-08-20 it forced a hunk-level split of `editor.css` between a depth change and a menu fix. If two things genuinely must run at once, the second one gets its **own git worktree**, not a share of this tree.
9. **Write the records as the work happens, not at the end.** The gate plus the ADR plus `NOW.md`/`HANDOFF.md`/`roadmap.md` is a long tail after the code works, and that tail is the window where the next thing starts. Draft the record while building; then the commit is one step, not six.

## Run it

- Studio: `pnpm --filter @katib/studio dev` → `http://localhost:5175`.
- Checks: `pnpm --filter @katib/studio typecheck`, `pnpm --filter @katib/studio lint`, `pnpm --filter @katib/studio test`, and `pnpm --filter @katib/core test`.
- Do not run a root `npm install`; the Studio workspace uses pnpm. The legacy Deewan `app/` has its own npm setup and is out of scope.
- Verify browser work in a fresh tab; a hot-reloaded tab can retain stale errors.

The repository is local-only. Studio decisions live in `docs/studio/decisions/NNNN`; separate Deewan/show decisions use `DEV-D-0xx` in `docs/DEVIATIONS.md`.
