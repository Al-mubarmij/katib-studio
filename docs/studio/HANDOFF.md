# Handoff — the constraints, and the four checklists

Katib Studio is a local-first, multi-format writing studio for English and Arabic (ADR 0009). This file holds what binds every unit and the checklist for each of the four moments a session meets. The record's hierarchy is in `CLAUDE.md` (ADR 0221). State is never here: the active unit is `NOW.md` §3, what shipped is `LOG.md`.

## Constraints

1. Follow the active roadmap row. A plausible idea that is not a row becomes a row, an owner question or a left-open row, never a feature (ADR 0222 §1).
2. Before any design work, write down the established pattern, its layout and its words, from published UI and UX sources (design systems, galleries of real screens, UX research), then copy that record word for word; an element no source gives is cut, never guessed (ADR 0237); never hardcode format or product configuration (ADR 0002, ADR 0222 §4).
3. ADR 0013 is the workspace law as amended by ADR 0023: Canvas and Lenses, Inspector for current-selection facts, Shelf for time and sequence instruments, Deliverables for export. One fact gets one home. Container budgets bind; the command registry is the one wiring seam.
4. The canvas is one continuous editable page; every panel stays reachable; no mode gates a capability (ADR 0003).
5. Honest labeled values, never fake scores or colour verdicts (ADR 0004). Craft and AI are pull-only and post-hoc. No autosave in a signed-out writer's own project on the desk; a project on the account, and any project on a phone, saves as it changes (ADR 0011, ADR 0236, ADR 0247, ADR 0248). Packs and formats are data (ADR 0002). One word, one thing (ADR 0039). Visuals are static template frames (ADR 0025).
6. Every project type ends at Hand off, where its writing job ends. A feature that needs the finished work is out of place (ADR 0222 §3).
7. Desktop stays untouched by any mobile unit: touch behaviour behind `@media (pointer: coarse)`, layout behind a width breakpoint (and the tablet's bars behind a coarse first pointer, ADR 0247 point 8), touch additive to the mouse path; verify at a real 375 px coarse-pointer viewport in a fresh tab. The mobile editing unit carries a standing real-device obligation: typing with a mark toggled on is verified on a real Android device with the stock keyboard, because ProseMirror's documented composition bugs sit on marks and emulation does not reproduce IME timing (ADR 0110).
8. Know what each verification surface is blind to. The Browser pane and jsdom have a measured list of blind spots (scaled coordinates after a resize, key names that are not DOM key names, no `event.code`, no form submission, no animation clock, `innerText` on hidden subtrees, and more); six of F4's fifteen reported defects were this list (ADR 0047 §6). Read [`reference/browser-harness-blindness.md`](reference/browser-harness-blindness.md) before driving the pane. Evidence is a state check, never "it took too long"; a positive control sits beside every negative one or the finding is not a finding.
9. Every writer-facing Arabic string in the packs and chrome catalogues is a first-pass professional-MSA translation that needs the owner's native-speaker verification (ADRs 0101, 0102; open-questions A12).
10. Delegated build agents never drive the Browser pane or start the dev server; they run their unit's real-browser checks on a port of their own until they pass (ADR 0246). They take one whole writer's job, never half of one, and write to disk as they go. A hung agent's worktree is salvaged, not rebuilt. macOS has no `timeout`; use `gtimeout` or none (ADR 0222 §9).
10a. This Mac has 8 GB. At most two agents run at once, and only one of them runs browser checks at a time. An agent runs only the test files its change touches, with `--maxWorkers=2`; the full studio suite is the main session's, run alone. After a crash or a stopped agent, stop any test run or browser it left behind (parent process 1) before starting new work. The app went down on 2026-10-16 with its processes at 120% of memory and an 11-hour-old test run still holding 1.2 GB.
10b. Jev (TypeSafe), the owner's yes/no classifier, is a session tool for reading many pieces at once: `cd ~/Downloads/tandem && .venv/bin/python scripts/jevq.py code "<one narrow statement>" <paths> --top 15` ranks every function or section by how well it fits (3,210 pieces of the studio in two minutes for six cents); `lines` and `sents` do the same for a log or a page. It triages and finds; a person or a test confirms. It never scores the writer's work (ADR 0004).

## Before a build

1. NOW §3 names the row you are about to build, by id, and `roadmap.md` shows it `active`. If not, this is a deviation before it starts: stop and say so.
2. The row's ADR is read, and its Decision section is the current state (ADR 0221 rule 3).
3. `research/INDEX.md` is read for the feature's precedent; the grounding spec in `reference/` is named in the row or the ADR (ADR 0222 §4, §5).
4. The pack seam that will carry the feature as data is named (ADR 0222 §7).
5. The `vocabulary.test.ts`, `patterns.test.ts` and `precedents.test.ts` tables are checked for every new noun, control and surface (ADR 0039, ADR 0046).
6. The brief hands over the pattern record (ADR 0237), cites ADR 0222 §2, §3 and §8 by number, names the writer's job in one sentence, and lists the on-screen checks the builder writes first and runs until they pass (ADR 0246); no Browser pane, no dev server, no commit, write as you go.
7. Every "Kept" row in the records the brief hands over is checked against their sources, and every word the job puts on screen has a record (ADR 0246 §4).
8. The working tree is clean; a parallel agent gets its own worktree.
8a. Every agent is launched as the project's `studio` type (`.claude/agents/studio.md`), or `studio-muscle` for mechanical work, never a generic type: the type carries the owner's principles, so no agent starts without them (the owner, 2026-09-26: "this is for every agent"). A change to the principles is made in both files in the same commit.
9. The ADR number is claimed if the unit will write one (ADR 0185).
10. A route, page or asset added to a host takes that host's header set from its one home (`pageSecurityHeaders.ts`, `apps/web/deploy/headers.mjs`, `apps/studio/public/_headers`), never a copy; a response that serves a member's bytes carries the file set (ADR 0254).

## Before touching a recovered feature

1. Its row in [`FEATURE-REGISTER.md`](FEATURE-REGISTER.md) is read: identity, bucket, disposition.
2. Its owning ADR is read; if the code at HEAD and the ADR disagree, `git blame` first (ADR 0222 §2).
3. The change is inside the active row, or it is a `fixed` unit of its own that stands alone and commits alone.
4. The register row, the ADR and the log line move in the same commit; `pnpm run studio:feature-register` is green.

## Before hand-off (a unit lands, or a session ends)

1. The full gate is green, run in CLAUDE.md's order, the studio suite alone to a log with its exit code read, and the unit's own real-browser checks green in three engines (ADR 0246 §5).
1a. Arabic is proved, not assumed (the owner, 2026-12-30: “ensure they never happen again”). Every text and field the unit adds or touches was tried in Arabic, with a Latin name and a price in it, and in a line too long for its room: it stands on the right, is cut at its end and breaks between words (ADR 0243 point 6); a box takes ٢٥; a search takes أ for ا; a file that leaves was opened and read. A fault that is mended leaves a test that fails when it comes back. A new screen has a step in the walk that measures every screen in Arabic (`e2e/arabicEverywhere.spec.ts`, `phone-` and `tablet-`), and its line in `e2e/arabicScreens.ts`.
2. The row's state is updated in `roadmap.md`; NOW §3 names the next row; `LOG.md` has the line: date, row, kind, what, ADR, commit.
3. The ADR's Decision section says what shipped; anything left is a `B` row or a `remains` cell, never a sentence in prose.
4. Anything that needs the owner is an `A` row, raised in the reply, not left in chat.
5. The walkthrough, if the unit has one, is in `reference/` and cited from the ADR.
6. Committed on `main` with the message shape in CLAUDE.md; pushed; the deploy verified when app or site changed. A unit with a migration goes out in the order of the restore runbook, part 1: migration, server, app.
7. The reply to the owner leads with what landed and what deviated, in plain words, and names the row.

## Before writing a record

1. The fact has one home (ADR 0221 rule 1): a principle in the Charter, a constraint here, a decision in an ADR, a sequence in the roadmap, a state in NOW, a landing in the log. Point from anywhere else.
2. A changed decision rewrites the Decision section and appends a dated history line below (rule 3). A new ADR that supersedes an old one writes the old one's Status the same commit (rule 2).
3. A contradiction found is fixed by rewriting the losing file in the same commit (rule 7).
4. The file's budget in `records.test.ts` holds; over budget, lines move to the log or the archive verbatim.
5. A new file under `docs/studio/` has a reader and a link from the file that reader opens, or it is not written (ADR 0154 rule 5). A new top-level record needs an ADR (rule 8).
6. Research lands as an entry with a provenance line and an index row; its findings enter the plan only through an ADR (rule 9).
7. The prose is checked against `reference/ai-writing-signs.md` (ADR 0222 §8).

## Run and verify

- Studio: `pnpm --filter @katib/studio dev` → `http://localhost:5175`. Production bundle: `pnpm --filter @katib/studio build` → `apps/studio/dist/` (PWA files plus `_headers`/`_redirects`, ADR 0120); serve it with `pnpm --filter @katib/studio preview`.
- Public site (ADR 0151, `apps/web`): `pnpm --filter @katib/web dev`; its gate is `pnpm --filter @katib/web run gate`. `… run test:a11y` and `… run cwv` start browsers and are per-phase, never per-commit; `… run shots` and `… run og` produce the real assets.
- Targeted checks: `pnpm --filter @katib/studio typecheck`, `lint`, `test`; `pnpm --filter @katib/core test`.
- ADR numbers: `pnpm run studio:adr-claim <slug>` claims; `pnpm run studio:adr-numbers` is the gate's ninth step; `node tools/adr-number.mjs list` prints the ledger (ADR 0185).
- Real-browser acceptance, per-phase and pre-release: `pnpm run studio:e2e`, Playwright over Chromium, Firefox, WebKit and a Pixel 7 profile (ADR 0126). PWA-only: `pnpm --filter @katib/studio exec playwright test e2e/pwa.spec.ts` (ADR 0162).
- Never a root `npm install`; the Studio uses pnpm. Verify in a fresh tab.
