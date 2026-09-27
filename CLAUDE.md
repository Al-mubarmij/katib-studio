# Katib Studio — session law

Katib Studio is a bilingual, multi-format writing studio (`docs/studio/product/CHARTER.md`). Deewan, the show-analytics product, is a separate later product (ADR 0009). The editor is one continuous ProseMirror page (ADR 0014). The YouTube video is the first project type, never the product (ADR 0154).

The `SessionStart` hook prints `docs/studio/NOW.md` whole, the last ten lines of `docs/studio/LOG.md`, HEAD, the tree state and the owner-queue titles. That print is the session start; do not re-read those files. Everything else is opened at the moment the table below names.

## The record, one file per level (ADR 0221)

| Level | File | Owns | Read when |
|---|---|---|---|
| 0 | `docs/studio/product/CHARTER.md` | the vision and every principle | for a principle |
| 1 | `docs/studio/roadmap.md` | sequence and priority: one ranked table, a state per row | before a build |
| 2 | `docs/studio/NOW.md` | the destination, the gap, the active row and its stop line | printed by the hook |
| 3 | `docs/studio/LOG.md` | one line per landing, deviation, fix, records change, refusal, ruling | before a git claim or a record |
| 4 | `docs/studio/decisions/` | one decision per ADR; the Decision section is always current | when a row or a code comment names it |
| 5 | `docs/studio/FEATURE-REGISTER.md` · `open-questions/A-*.md`, `B-*.md` · `research/INDEX.md` | recovered capabilities · what waits on the owner · what was left open · what was researched | before touching a recovered feature · titles printed at start · before hand-off · before any web search |
| 6 | `docs/studio/reference/` | evidence: groundings, walkthroughs, assessments, archives; never authority | only when a row or an ADR names the file |
| law | this file · `docs/studio/HANDOFF.md` | the table, the rules, commit, deploy · constraints and four checklists | auto-loaded · at each moment (`/checklist build|feature|handoff|record`) |

Ten rules of the record (ADR 0221 §2): one fact, one home, the others point. Supersession is written back into the old ADR's Status. The Decision section is rewritten to the current state; addenda are history. Every record has a byte budget or an index row (`records.test.ts`); over budget means move lines to the log or the archive, never thin the writing or raise a budget. The active unit has one name, the row id in NOW §3. A deviation is a row state and a log line. A contradiction is fixed by rewriting the loser in the same commit; a third statement is never added. No new top-level record without an ADR (a census guard fails on one). Research lands as evidence and enters the plan only through an ADR. A rule for sessions is an ADR or a HANDOFF line, never a paragraph here.

## Working rules, each owned by an ADR

- Follow the active row. Work outside it is a `deviated` log line and a row state, never a silent feature (ADR 0006, ADR 0222 §1).
- The owner's live decisions outrank the record. When the app and a record disagree, `git blame` first; if the owner changed it, update the record to match the app, never the app to match a document; if ambiguous, ask once with the evidence (ADR 0222 §2). Every brief that touches existing behaviour carries this.
- Design for the broad audience and the standard, never for the owner or the video type. Visuals are static template frames. Every type ends at its hand-off. Verify where the studio stands before designing. A studio is instruments the writer operates, not forms (ADR 0222 §3).
- Research once: read `docs/studio/research/INDEX.md` before any web search, keep everything a pass surfaces, write to disk as it lands, one provenance line per entry (ADR 0159, ADR 0222 §4).
- Ground a whole phase in one batched pass, persisted as a committed reference spec, then build from it (ADR 0222 §5). Discovery research finds unknowns: constrain its method and quality, never its conclusions (ADR 0222 §6).
- Feature availability is data per project type, declared at the pack seam, never hardcoded (ADR 0002, ADR 0222 §7).
- One word, one thing (ADR 0039, `vocabulary.test.ts`). One pattern, one implementation, a11y at strict with no rule off (ADR 0046, `patterns.test.ts`). One surface, one named precedent (ADR 0046 addendum, `precedents.test.ts`).
- Non-modal, one continuous page (ADR 0003). No fake scores, no trademarked frameworks (ADR 0004). Packs and formats are data (ADR 0002). Craft and AI are pull-only and post-hoc. No autosave in a writer's own project; a shared project saves as it changes (ADR 0011, ADR 0236).
- Every writer-facing or public string, and every record the owner reads, is checked against `docs/studio/reference/ai-writing-signs.md`: say the one thing, once, plainly (ADR 0222 §8).
- An ADR's number is claimed before it is written: `pnpm run studio:adr-claim <slug>` from the unit's branch; take the number it gives (ADR 0185).
- Agents: Opus 5.5 takes the hard units, Sonnet the grounding, the easier units and the muscle, each from a pinned brief that carries the owner's principles; the main session orchestrates, writes law and ADRs, runs the gate, lands each unit on `main`, deploys. Parallel agents only on disjoint files. An agent commits only on its own branch, never drives the Browser pane or the dev server, and runs its unit's real-browser checks until they pass (ADR 0222 §9, ADR 0246).

## Work ends with a commit

Any self-contained change that passes the gate is a unit and commits, unasked, before anything else begins. Approval is not a precondition; the owner rejects a landed commit by revert (ADR 0220, ADR 0222 §9). One unit, one commit, on `main`, code and records together: the ADR, the roadmap row's state, NOW §3, the log line, the walkthrough. Message: `feat(studio): C4 — the strings sheet (ADR 0212)`; a fix `fix(studio): …`. Never two units in one commit. The gate, in this order, green before the commit:

`pnpm -r typecheck` · `pnpm --filter @katib/core test` · `pnpm --filter @katib/share test` · `pnpm --filter @katib/studio test` · `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` · `pnpm --filter @katib/studio run size` · `pnpm run studio:feature-register` · `pnpm run studio:adr-numbers` · `git diff --check`

Run the studio suite alone, to a log file, and read its exit code; it times out under load. A `Stop` hook (`.claude/settings.json`) exits 2 on a dirty tree; a `PostToolUse` hook runs the a11y guards after any write under `apps/studio` or `packages/ui`.

## Deploy

The app, app.katibstudio.com: `git push origin main`, a fast-forward, never forced. Cloudflare builds from `main` in about two minutes; poll the site until the new asset serves. The site, katibstudio.com: `pnpm --filter @katib/web run gate` green, then `cd apps/web && npx wrangler deploy`; the `cd` is load-bearing, a root deploy ships the app without the phone wall (ADR 0151). The relay for the two links, share.katibstudio.com: `cd apps/share && npx wrangler deploy`, then `node apps/share/scripts/smoke.mjs wss://share.katibstudio.com https://app.katibstudio.com` must exit 0 (ADR 0235). This repository is the working one; GitHub `Al-mubarmij/katib-studio` is the backup and the deploy source (ADR 0220). If GitHub's `main` is ahead, fetch and fast-forward first; if a push is refused, stop and diagnose.

## Run

`pnpm --filter @katib/studio dev` → `http://localhost:5175`. Checks: `pnpm --filter @katib/studio typecheck | lint | test`, `pnpm --filter @katib/core test`. Never a root `npm install`; the legacy `app/` is out of scope. Verify in a fresh tab; a hot-reloaded tab keeps stale errors. Verify the branch and HEAD with `git log` before any git claim. The unfiltered history is the branch `archive/deewan-local-unfiltered-2026-09-05`; the old `docs/studio-vision/` is at `docs/_archive/2026-08-12/`.
