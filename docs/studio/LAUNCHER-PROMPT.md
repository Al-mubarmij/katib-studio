# Launcher prompt — current Studio cold start

_Rewritten 2026-08-20 after F5 shipped (ADR 0048). The version before this one launched F5.
**Rewrite this file whenever a phase ships** — a launcher that describes last month's studio
is worse than none._

Paste everything inside the fence.

---

```text
# Katib Studio — next session

Read the session launcher first: CLAUDE.md → docs/studio/HANDOFF.md → docs/studio/NOW.md →
docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md.
HEAD should be the F5 commit and the tree should be clean. Verify that yourself
before believing this prompt: current files and Git truth outrank anything written here.

## Four rules that override everything else

**1. Do not improvise, and do not invent.**
If you are about to design a control, a layout, a mode, a message or a mechanism — stop.
Somebody has already solved it. Go and find out how, then follow that. Never invent a
pattern because it seems tidier, and never "improve" on a solved problem. If you genuinely
cannot find prior art, say so plainly and ask, rather than filling the gap with your own idea.

**2. Research is KEPT in this repo — check the corpus before any web search.**
`docs/studio/research/INDEX.md` catalogues the verified-conventions corpus (nine entries and
growing). Read it BEFORE searching the web; search only for what it lacks; write anything new
back as a corpus entry — sources named, date checked, honest verdict — **as findings land,
never batched for the end** (a crash killed a batched pass once already), and keep every
citable thing a pass surfaces, not only the answer it came for. Every research subagent's
brief must say this. The next phase's research is ALREADY DONE and in the corpus — re-deriving
it wastes the budget the build needs.

**3. Fix the ROOT. Never patch the instance.**
Ask: what rule, shape, data model or missing seam ALLOWED this? Change that. Then, wherever
you can, make it a guard that FAILS THE BUILD. Working examples in this repo:
`vocabulary.test.ts`, `patterns.test.ts` (which now also guards `<svg>` outside `icons.tsx`
and a second `role="toolbar"`), `colorContrast.test.ts`, `accessibleNames.test.tsx`, and the
`CommandAvailability` type. ADR 0046 is the whole argument. **Prove every guard by breaking
it**, and check how wide it actually reaches — F5 found a guard whose toolbar case rendered
every control disabled and asserted nothing, vacuously green.

**4. Check whether it was already decided, before you change it.**
If an ADR settled something on cited evidence, do not re-open it. Look first. If you think
the old decision is genuinely wrong, say so and ask — do not quietly overturn it. The next
phase has one known landmine of exactly this kind: ADR 0023's addendum carries a
"Reconsidered 2026-08-20, and left standing" entry about the dock's "Project" SECTION HEADER.
The owner's directive removes the project tree ROW — a different thing. The ADR must say
which it takes; if it takes the header too, it must overturn that entry explicitly.

## Verify, don't guess

Read HANDOFF.md working constraint 7 in full before you trust ANY browser check — SEVEN
measured harness blindnesses, which produced six false defects in F4 alone. The three that
bite first: coordinates are scaled wrong after `resize_window` (never resize before clicking;
after a resize, MEASURE with JavaScript only); `"Return"`/`"Down"` dispatch `key: ""` (use
canonical DOM key names); every synthetic key carries `event.code: ""` (no lettered shortcut
can fire normally — dispatch a KeyboardEvent with a real `code` and say so in the record).
Put a positive control beside every negative one, or it is not a finding. Fresh tab for the
final console check — hot reload retains stale errors.

## The work: the project-first shell (owner directives, 2026-08-20)

The owner adopted four directives in-session, recorded in `roadmap.md` (they take precedence
over F6, whose cuts C-042/C-043 they overlap; F6–F11's remainder stays planned):

1. **The Navigator roots at the project's children** — the project-name row goes (its fact
   lives in the project bar; ADR 0013). Obsidian 1.6.0 removed exactly this row.
2. **A document never lives outside a project** — "Writing" retires as a writer-facing place;
   `projectId` becomes required at the create seam; read-time migration, nothing rewritten.
3. **A project-first front door** replaces "Your documents" — create typed / open existing /
   add a `.ktb`; no greyed-out workspace; Resolve's Project Manager is the structural match.
4. **One type finished end-to-end** — the Long-video type renamed LABEL-ONLY; `project.blank`
   hidden from the menu but kept as the resolver fallback.

**All four are researched — corpus entries `startup-and-project-models.md`,
`platform-names-and-trademarks.md`, `containers-inboxes-and-migration.md` — and a phase-shape
proposal with exact file:line couplings is in the roadmap entry.** Proposed order (riskiest
last): tree → type → front door → required projectId. One commit each, or one phase commit if
the owner prefers; ask.

**Ask the owner FIRST about the type's label** — OPEN-QUESTIONS A2c: the owner prefers
"YouTube"; the survey found no tool naming a project type after a bare platform, bare
"YouTube" already means the Packaging destination, and Google's rule wants the adjective —
the research recommends "YouTube video". Whichever wins gets a vocabulary-table row in the
same commit.

**The boundary, and it is hard: this phase is the ONE thing in view.** Everything else —
F6–F11's remainder, the later bucket, sequenced Register rows, every other §A item — is
planning only, not standing implementation authorization. No `FR-U###` row moves until its own phase ships. Records that
must change are listed in the roadmap entry; ADR 0023, ADR 0007 (a STATED cut of the five
loose-document tiles, per ADR 0008) and `FR-U011`/`FR-U180` must all be named.

**Write the ADR as you go, not at the end** (CLAUDE.md working rule 9).

## Use subagents for the muscle work

Explicitly authorized, and asked for. Run mechanical sweeps as subagents in parallel, keep
judgement for yourself, and pick each agent's model by the task's difficulty. Good candidates:

- the depth-shift sweep: every `depth:` in `projectTreeModel.ts` and every test pinning
  levels/rows, with the exact new values;
- every literal "Long video" and every site coupled to `type.label` (the roadmap entry lists
  the known ones — verify it is complete);
- the front-door surface build-out from the corpus entry's verified conventions;
- a walkthrough agent for the fresh-browser acceptance (brief it on constraint 7, native
  viewport, EN+AR).

Brief each agent: codebase precedent first, one targeted check before building on uncertain
platform behaviour, corpus write-back for anything researched, report the mechanism PROVED
not the symptom assumed. Mine their thinking, not just their summaries. **Do not delegate
design decisions, ADR wording, or anything needing a positive control.**

## Waiting on the owner — raise these early

All in `docs/studio/OPEN-QUESTIONS.md` §A. Do not re-derive them.

1. **The type's label** (A2c) — blocks the phase's second commit; ask first.
2. **The Properties dock's panel material** (A1) — deferred to after F4, now due; coupled to
   the Inspector card tone.
3. **Strikethrough as a sixth mark** (A2b) — F5's research found it more universal than
   either colour control; it is ADR 0035's decision to make.
4. **Merging Skim and Coverage** (A2) and **the dock-clearing mode's name** (A3) — unchanged.

And one thing only a human can do: **press Enter once in "Lock draft" on a real keyboard**
(§B3) — this harness cannot perform implicit form submission.

## Working rules

- One self-contained change in the working tree at a time. Commit it when the gate is green —
  unasked, and without waiting for approval. A `Stop` hook flags a dirty tree.
- Gate, in order: `pnpm -r typecheck` · `pnpm --filter @katib/core test` ·
  `pnpm --filter @katib/studio test` · `pnpm --filter @katib/studio lint` ·
  `pnpm --filter @katib/studio build` · `node tools/check-studio-feature-register.mjs` ·
  `pnpm run studio:a11y` · `git diff --check`
- Code and its records go in the SAME commit. An ADR for anything that revises a written rule.
- Write in plain, simple English — to the owner and in the records.
- If you get something wrong, correct it in the open and record what the mistake taught. This
  project keeps its wrong turns on purpose; F5 kept several of its own (a first implementation
  that contradicted ADR 0047, a schema setting shipped under a false claim, a guard that
  asserted nothing) rather than hiding them.
- **Rewrite this launcher when the phase ships**, and reconcile HANDOFF, NOW, roadmap and
  OPEN-QUESTIONS with what actually happened.
```
