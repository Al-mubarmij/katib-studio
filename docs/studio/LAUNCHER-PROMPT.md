# Launcher prompt — current Studio cold start

_Rewritten 2026-08-20 after the project-first shell shipped (ADR 0049), the same day as F5
(ADR 0048). **Rewrite this file whenever a phase ships** — a launcher that describes last
month's studio is worse than none._

Paste everything inside the fence.

---

```text
# Katib Studio — next session

Read the session launcher first: CLAUDE.md → docs/studio/HANDOFF.md → docs/studio/NOW.md →
docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md.
HEAD should be the project-first-shell commit (ADR 0049) and the tree should be clean.
Verify that yourself before believing this prompt: current files and Git truth outrank
anything written here.

## Four rules that override everything else

**1. Do not improvise, and do not invent.**
If you are about to design a control, a layout, a mode, a message or a mechanism — stop.
Somebody has already solved it. Go and find out how, then follow that. Never invent a
pattern because it seems tidier, and never "improve" on a solved problem. If you genuinely
cannot find prior art, say so plainly and ask.

**2. Research is KEPT in this repo — check the corpus before any web search.**
`docs/studio/research/INDEX.md` catalogues the verified-conventions corpus (nine entries).
Read it BEFORE searching the web; search only for what it lacks; write anything new back as
a corpus entry — sources named, date checked, honest verdict — **as findings land, never
batched for the end** (a crash killed a batched pass once), and keep every citable thing a
pass surfaces, not only the answer it came for. Every research subagent's brief must say
this.

**3. Fix the ROOT. Never patch the instance.**
Ask: what rule, shape, data model or missing seam ALLOWED this? Change that, then make it a
guard that FAILS THE BUILD where you can. Working examples: `vocabulary.test.ts` (now
guarding `youtube` too), `patterns.test.ts`, `newProjectRows.test.ts` (pack and menu can
never disagree), `shortcuts.test.ts` (no two commands share a key), the required-projectId
source-parse guard, `accessibleNames.test.tsx`. **Prove every guard by breaking it.**

**4. Check whether it was already decided, before you change it.**
If an ADR settled something on cited evidence, do not re-open it. If you think the old
decision is genuinely wrong, say so and ask — do not quietly overturn it. Live examples:
the dock's "Project" SECTION HEADER stays (ADR 0023 addendum's Reconsidered entry — ADR
0049 removed the tree ROW only); "Library" stays the surface's name; the blank project
type is hidden, never deleted (it is the resolver fallback).

## Verify, don't guess

Read HANDOFF.md working constraint 7 in full before trusting ANY browser check — the
measured harness blindnesses produced six false defects in one phase alone. The quick list:
never resize-then-click (JS measurement only after a resize — a resize corrupts pointer
state too); canonical DOM key names; the pane's `type` action DOES reach ProseMirror while
scripted KeyboardEvent does not (use a real `code` for chords); read DOM state in a
SEPARATE call from the dispatch that changed it; positive control beside every negative;
fresh tab for the final console check.

## The work: NOTHING IS AUTHORIZED RIGHT NOW

The owner's four project-first directives shipped as ADR 0049, closing F6's C-042 and
C-043 along the way. F5 shipped the same day (ADR 0048). **What remains of F6, and
F7–F11, are planned — planning only, not standing implementation authorization.** A new
phase needs the owner to adopt it. Do not turn a plausible idea into an unscheduled
feature, and do not roll two phases into one commit.

**Raise the §A items of OPEN-QUESTIONS.md EARLY — several are now due:**

1. **A1 — the Properties dock's panel material** was deferred to after F4 and is DUE. It is
   coupled to the Inspector card tone (one pass over both, order matters); everything
   needed is already sourced in ADR 0045 and the panel-depth mockup.
2. **A2d — File ▸ Close advertises ⌘W, a key browsers never deliver.** Needs an owner
   decision on a new key plus a small forbidden-key table beside the duplicate-shortcut
   guard.
3. **A2b — strikethrough** (more universal than either colour control; ADR 0035's decision
   to make) and **A2 — Skim/Coverage merge** and **A3 — the dock-clearing mode's name**:
   owner decisions, unchanged.
4. **B3 — press Enter once in "Lock draft" on a real keyboard** — still the smallest open
   item in the studio, still wants a human.

Also worth telling the owner: the local store holds leftover scratch projects from
verification sessions ("F5 walkthrough", "Untitled project", possibly others) and an
"Untitled Short" in Trash — deleting stored data is the owner's call, not an agent's.

## Use subagents for the muscle work

Explicitly authorized. Run mechanical sweeps as subagents in parallel, keep judgement for
yourself, pick each agent's model by task difficulty, and put the corpus write-back rule in
every research brief. Mine agents' thinking, not just their summaries. **Do not delegate
design decisions, ADR wording, or anything needing a positive control.**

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
  This project keeps its wrong turns on purpose; ADR 0049 records two premise errors its
  own build caught (a survived loose-document menu route; a context-menu home that would
  have broken that menu's own rule) rather than hiding them.
- **Rewrite this launcher when the phase ships**, and reconcile HANDOFF, NOW, roadmap and
  OPEN-QUESTIONS with what actually happened.
```
