# Launcher prompt — current Studio cold start

_Rewritten 2026-08-20 after F6 shipped (ADR 0050), the third phase to land that day after
F5 (ADR 0048) and the project-first shell (ADR 0049). **Rewrite this file whenever a phase
ships** — a launcher that describes last month's studio is worse than none._

Paste everything inside the fence.

---

```text
# Katib Studio — next session

Read the session launcher first: CLAUDE.md → docs/studio/HANDOFF.md → docs/studio/NOW.md →
docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md.
HEAD should be the F6 commit (ADR 0050) and the tree should be clean.
Verify that yourself before believing this prompt: current files and Git truth outrank
anything written here.

## Five rules that override everything else

**1. The owner's live decisions outrank the written record.**
New in CLAUDE.md's working rules (2026-08-20), because old ADRs kept resurfacing and
overriding the owner's own edits. When the app at HEAD disagrees with a record, the FIRST
hypothesis is an owner decision — check `git log`/`git blame` for the divergence's origin
BEFORE touching anything. Accidental regression → fix it and say so. Anything else →
update the RECORD to match the app (dated owner-decision note in the owning ADR). Never
revert the app to match a document. Put this in every agent brief that touches existing
behavior.

**2. Do not improvise, and do not invent.**
If you are about to design a control, a layout, a mode, a message or a mechanism — stop.
Somebody has already solved it. Go and find out how, then follow that. If you genuinely
cannot find prior art, say so plainly and ask.

**3. Research is KEPT in this repo — check the corpus before any web search.**
`docs/studio/research/INDEX.md` catalogues the verified-conventions corpus (fifteen
entries after F6). Read it BEFORE searching the web; search only for what it lacks; write
anything new back as a corpus entry — sources named, date checked, honest verdict — **as
findings land, never batched for the end**, and keep every citable thing a pass surfaces,
not only the answer it came for. Every research subagent's brief must say this.

**4. Fix the ROOT. Never patch the instance.**
Ask: what rule, shape, data model or missing seam ALLOWED this? Change that, then make it
a guard that FAILS THE BUILD where you can. Working examples: `vocabulary.test.ts`,
`patterns.test.ts`, `shortcuts.test.ts`, `theFoldHasACue.test.ts` (any scrolling view must
answer the fold or write its exception), `fileMenuNamesAndGroups.test.ts` (hazard rows
stay fenced), `mainLandmarkAndBranchRows.test.tsx` (a seventh project view cannot ship
without a landmark name or a way back). **Prove every guard by breaking it.**

**5. Check whether it was already decided, before you change it.**
If an ADR settled something on cited evidence, do not re-open it. If you think the old
decision is genuinely wrong, say so and ask — do not quietly overturn it. (Rule 1 covers
the mirror case: if the OWNER already changed it, the record follows them.) Live examples:
Escape deliberately has no view-level meaning (ADR 0050 §2's ten-handler audit); the
Hand off control is a route, not a panel button, with the divergence recorded; `▸` in
path strings is a known, sourced debt (OPEN-QUESTIONS B7e) — do not "fix" it per-surface.

## Verify, don't guess

Read HANDOFF.md working constraint 7 in full before trusting ANY browser check — it now
records ~21 measured harness blindnesses and they produced six false defects in one phase
alone. The quick list: never resize-then-click; canonical DOM key names; the pane's `type`
action DOES reach ProseMirror while scripted KeyboardEvent does not; a real DOM Range +
`selectionchange` dispatch DOES reach it; read DOM state in a SEPARATE call from the
dispatch that changed it; the pane cannot press a control that auto-dismisses ≲15s; a
nested act() defers its flush; positive control beside every negative; fresh tab for the
final console check.

## The work: NOTHING IS AUTHORIZED RIGHT NOW

F6 shipped as ADR 0050 (2026-08-20), completing the production run's fix sequence through
F6. **F7–F11 are planned — planning only, not standing implementation authorization.** A
new phase needs the owner to adopt it. Do not turn a plausible idea into an unscheduled
feature, and do not roll two phases into one commit.

**Raise the §A items of OPEN-QUESTIONS.md EARLY — several are due:**

1. **A1 — the Properties dock's panel material** was deferred to after F4 and is DUE. It is
   coupled to the Inspector card tone (one pass over both, order matters); everything
   needed is already sourced in ADR 0045 and the panel-depth mockup.
2. **A3 — the dock-clearing mode's name** now has FIVE candidates with sources in
   `research/focus-and-distraction-free-modes.md` (the fifth: "Minimal", Ulysses' own
   shipped name). C-048 is built-ready the moment the owner picks.
3. **A2d — File ▸ Close advertises ⌘W, a key browsers never deliver**; **A2b —
   strikethrough**; **A2 — Skim/Coverage merge**: owner decisions, unchanged.
4. **B3 — press Enter once in "Lock draft" on a real keyboard** — still the smallest open
   item in the studio, still wants a human. And F6 left one of the same kind: **press
   "Make the folder" once** — it downloads a file, which an agent may not trigger; the
   placement and assembly are test-verified, the actual download is not.

Also worth telling the owner: the local store holds leftover scratch projects from
verification sessions — deleting stored data is the owner's call, not an agent's.

## Use subagents for the muscle work

Explicitly authorized. Run build steps SEQUENTIALLY when they share the working tree (two
agents editing at once corrupts each other's gate runs); research agents may run beside a
build agent only when they write solely under docs/studio/research/. Pick each agent's
model by task difficulty, put the corpus write-back rule AND the owner-decisions rule in
every brief, and mine agents' thinking, not just their summaries. **Do not delegate design
decisions, ADR wording, or anything needing a positive control.**

## Working rules

- One self-contained change in the working tree at a time. Commit when the gate is green —
  unasked, without waiting for approval. A `Stop` hook flags a dirty tree.
- Gate, in order: `pnpm -r typecheck` · `pnpm --filter @katib/core test` ·
  `pnpm --filter @katib/studio test` · `pnpm --filter @katib/studio lint` ·
  `pnpm --filter @katib/studio build` · `node tools/check-studio-feature-register.mjs` ·
  `pnpm run studio:a11y` · `git diff --check`
- Code and its records go in the SAME commit. An ADR for anything that revises a written rule.
- Write in plain, simple English — to the owner and in the records.
- If you get something wrong, correct it in the open and record what the mistake taught.
- **Rewrite this launcher when the phase ships**, and reconcile HANDOFF, NOW, roadmap and
  OPEN-QUESTIONS with what actually happened.
```
