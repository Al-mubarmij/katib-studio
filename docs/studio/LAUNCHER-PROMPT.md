# Launcher prompt — current Studio cold start

First, read the records, in order: CLAUDE.md → docs/studio/HANDOFF.md →
docs/studio/NOW.md → docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md,
then docs/studio/roadmap.md's "The de-personalization pass". Verify HEAD and a clean
tree yourself before trusting this prompt — current files and Git truth outrank
anything written here.

## Where the last session ended (2026-08-21)

The owner's test-feedback pass ran end to end in one day. Shipped, each its own
gate-green commit with code and records together — verify against `git log`, never
against this list alone:

- The outline follows the scroll again (ADR 0023 dated correction), with two scroll-spy
  defects fixed at the root (`scrollSpy.ts`).
- The translations editor pairs source and target, per paragraph — the CAT/subtitle
  grid form (ADR 0053 addendum). The owner corrected the build three times live; the
  bar that came out of it is in CLAUDE.md's working rules.
- **The four declared tables** now guard what written rules never held:
  `vocabulary.test.ts` (words), `patterns.test.ts` (interactive patterns),
  `precedents.test.ts` (every surface names the real-world form it transcribes —
  ADR 0046 addendum), `standingProse.test.ts` (an undeclared standing note paragraph
  fails the build — ADR 0056). Respect all four; a stale exception fails on purpose.
- The materials chrome moved to the studio's own conventions (ADR 0040 addendum).
- Marked text answers the click (ADR 0054 + a same-day correction: chooser rows name
  the record's OWN kind, never its category — the owner found two identical rows
  within the hour). Closes the old B9 canvas-voice half and B7f.
- The floating selection bar is REMOVED (ADR 0055) — Docs' shape; every route
  capability-mapped and test-pinned. Do not re-add it on any spec.
- A header is a title, not an explainer (ADR 0056): "For {document}" and every standing
  blurb died; the helper-text census's 15 violations moved to Help or died; stale
  copy that still taught the removed bar was corrected including the tutorial seed.
- Text size, the writer's own (ADR 0057): View ▸ Text size, three steps on the type
  scale's own rungs; the material reader joined the reading scale.
- The docks joined the status-bar toggle cluster (ADR 0033 §3 addendum) — and then the
  owner moved the Navigator toggle to the bar's LEADING corner, an owner decision
  recorded in that addendum with its minority-family citation (Scrivener/Final Cut).
  The record already matches the app; do not "fix" it back.

## Nothing is in flight

The shorts regrouping (ADR 0059) LANDED this session — Batch A's first item is done: the
Shorts export view now shows its four per-short fields as their true 3+1 shape (hook with
the script; Title/Cover line/Caption grouped as a scoped-down Packaging), the "why four"
answer moved to Help, no labels renamed, the two collisions raised to OPEN-QUESTIONS §A5.
Before it, the delivery-per-row unit (ADR 0058) landed — B9 fully closed, B11 opened (the
packet's row-less shot CSV, a Batch B decision), roadmap #7 re-scoped to seeding alone. No
worktrees should exist; if `git worktree list` shows one anyway, it is stale residue —
inspect before removing.

## The next work: the Feature Register sweep, then the rest of Batch A

The shorts regrouping is shipped. Per `roadmap.md` (the authority), the end-to-end
sequence OPENS with the **Feature Register sweep** — walk every `FR-U###` row, classify it
needed-for-YouTube-end-to-end / later-product / retire-by-ADR, fanning the row-by-row code
verification out to subagents; the classifications land in the register itself with the
sweep's ADR. That is the ADR 0006 check-the-record-against-working-software step the rest
of the sequence rests on. After it, Batch A continues: roadmap #7 seed structure (its
empty-groups half already shipped with delivery-per-row), roadmap #8 the highlight/text
palette, the pronunciation re-grounding, and the owner's A4/A1 decisions.

## The adopted end-to-end sequence (roadmap.md, "Finishing YouTube end to end")

The owner adopted the full remaining sequence on 2026-08-21 — read it in `roadmap.md`,
it is the authority; the shape: **the Feature Register sweep first** (every `FR-U###`
row classified needed-for-YouTube-end-to-end / later-product / retire-by-ADR — fan the
row-by-row code verification out to subagents), then **Batch A** (shorts regroup shipped
(ADR 0059); then #7, #8, pronunciation, the A4/A1 decisions), **Batch B** (the packet-
revision pass: the three named Hand off holes, one builder bump), **Batch C** (the
chrome debt burn-down over §B's real defects), **Batch D** (emptying the precedents
exceptions table, surface by surface — the de-personalization pass finished
systematically), **Batch E** (the end-to-end acceptance run, EN + AR). **Use subagents
of appropriate models throughout** — research and mechanical muscle to smaller models,
core/canvas-delicate builds to the strongest, design decisions and ADR wording never
delegated, builds always in isolated worktrees. The owner's own planning docs
(bottom-panel field standard, Idea-Atlas cross-check, writer-clusters) remain ANALYSIS
— planning only, not standing implementation authorization — until a batch or the
owner names them.

## Standing queue and open decisions (do not start these unbidden)

- **Waiting on the owner (§A, raise early):** A4 — Direct quotation (cutting it breaks
  ADR 0052's quote-card pull, its sole data source) and Rights (zero consumers); A1 —
  the Properties dock material pass (due since F4; coupled with the card tone, one pass
  over both); A2b strikethrough chord; A2d a live key for File ▸ Close; A2e the
  one-script tree qualifiers; A3 the dock-clearing mode's name.
- **Later bucket:** the pronunciation build (corpus entry `pronunciation-guides.md` is
  complete — entry form confirmed, terms unanchored, prompter never reads them; open
  decisions listed in the entry); languages picked from a list instead of free text
  (needs language data in packs); roadmap #7 seed-structure (NOTE: its folded-in
  empty-shot-groups half ships with ADR 0058 — re-scope #7 to the seeding itself) and
  #8 the highlight/text palette (`toolbars-and-formatting-controls.md`, fourth pass).

## The method for any owner finding (unchanged, every time)

1. REPRODUCE it in the running app first. 2. CORPUS FIRST (`research/INDEX.md` — 20+
entries now; web only for what it lacks, findings written back as they land). 3. Fix
the ROOT, not the instance. 4. Be CONSISTENT with the studio's own patterns — the four
tables are the registries. 5. Never PERSONALIZE — the owner's suggestions are inputs
against the standard, and they have said so themselves; but a decision the owner makes
WITH the evidence in hand is an owner decision: record it and follow it (the Navigator
corner is the model). 6. One self-contained fix = one gate-green commit, code +
records together.

## Process rules this pass earned (the owner should never repeat these)

- **Transcribe, never compose.** A surface's form comes from a named, LOOKED-AT
  precedent (open the real product or its published screenshots first). If a string or
  control is not already shipped in the studio or transcribed from a checked precedent,
  it does not ship. The precedent and standing-prose tables enforce the claim's
  existence; only a look proves it true.
- **Build agents work in isolated worktrees** (`isolation: worktree`), never on the
  shared tree — the owner's live dev server (port 5175) runs from the main checkout
  and MUST NOT show half-built work. Landing flow: diff → apply on main → full gate →
  own fresh-tab verification → ONE commit (code + ADR + NOW/HANDOFF together) → remove
  the worktree. Reconcile label/state seams that moved on main since the worktree
  branched — the compiler and the gate catch them.
- **Briefs pin the FORM, not just data rules** — form left to taste is how inventing
  happens. Put the owner-decisions rule, the corpus rule and the no-new-strings bar in
  every brief. Mine agent reports honestly; they flag real things (a refused wrong
  instruction is a feature, not a fault).
- Research agents may run beside builds but write ONLY under `docs/studio/research/`;
  their entries commit as their own docs commits or with the work they informed.

## Verify, don't guess

Read HANDOFF.md working constraint 7 IN FULL before trusting any browser check (~22
measured blindnesses). New this pass: **IntersectionObserver delivery starves in the
frameless preview pane until a screenshot forces a frame** — take one, then read state
in a later call. The `studio-verify` preview (port 5176) serves the MAIN tree — a
worktree needs its own vite on a free port. Evidence that survives is a state check
with a positive control beside it.

## Working rules

- One self-contained change in the tree at a time; commit when the gate is green —
  unasked. The Stop hook flags a dirty tree; a dirty tree belonging to a RUNNING agent
  is not yours to commit — say so and hold.
- Gate, in order: `pnpm -r typecheck` · `pnpm --filter @katib/core test` ·
  `pnpm --filter @katib/studio test -- --maxWorkers=3` (flakes at full parallelism) ·
  `pnpm --filter @katib/studio lint` · `pnpm --filter @katib/studio build` ·
  `node tools/check-studio-feature-register.mjs` · `pnpm run studio:a11y` ·
  `git diff --check`. Code and records in the SAME commit. A PostToolUse hook runs
  a11y checks per write — mid-edit failures are normal, end-state failures are yours.
- The owner commits their own docs in parallel sessions — expect interleaved history;
  never touch or reinterpret their commits.
- Write in plain, simple English — to the owner and in the records.
- Rewrite this launcher when work ships; reconcile HANDOFF, NOW and the roadmap with
  reality.
