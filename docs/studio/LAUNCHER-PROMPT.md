# Launcher prompt — current Studio cold start

_Rewritten 2026-08-20 after F4 shipped (ADR 0047). The version before this one predated the
whole N1–N10 sequence and named work that shipped days ago; it was stale enough to mislead.
**Rewrite this file whenever a phase ships** — a launcher that describes last month's studio
is worse than none._

Paste everything inside the fence.

---

```text
# Katib Studio — next session

Read the session launcher first: CLAUDE.md → docs/studio/HANDOFF.md → docs/studio/NOW.md →
docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md.
HEAD should be the F4 fix-up commit and the tree should be clean. Verify that yourself
before believing this prompt: current files and Git truth outrank anything written here.

## Four rules that override everything else

**1. Do not improvise, and do not invent.**
If you are about to design a control, a layout, a mode, a message or a mechanism — stop.
Somebody has already solved it. Go and find out how, then follow that. Never invent a
pattern because it seems tidier, and never "improve" on a solved problem. If you genuinely
cannot find prior art, say so plainly and ask, rather than filling the gap with your own idea.

**2. When something is critical, or when something did not work — research it FIRST, quickly.**
This is exactly the moment the temptation to guess is strongest, and exactly the moment
guessing costs the most. A few minutes with Word, Docs, Scrivener, VS Code, Final Cut,
Premiere, Obsidian, Apple HIG, WAI-ARIA APG, IBM Carbon, Fluent or Material will nearly
always find the answer. Cite what you found in the record.
**Do not re-research what is already sourced in the repo — F5's research base is already
cited in FIX-PHASES.md, and re-deriving it wastes the budget the build needs.**
The last session was caught applying a pattern it had not checked (it made a tag input a
`<form>`; APG's combobox pattern gives Enter to the suggestion list, so that was wrong and
had to be reverted). Check BEFORE building, not after being asked.

**3. Fix the ROOT. Never patch the instance.**
Ask: what rule, shape, data model or missing seam ALLOWED this? Change that. Then, wherever
you can, make it a guard that FAILS THE BUILD. Working examples in this repo:
`vocabulary.test.ts`, `patterns.test.ts`, `colorContrast.test.ts`, `panelDepth.test.ts`,
`disabledSaysWhy.test.ts`, and the `CommandAvailability` type. ADR 0046 is the whole argument.
**And check how wide your guard actually is.** F4's type-level guard was real but did not
reach commands built by a contributor function, and its test only walked action rows and not
submenus — both holes were found in a browser AFTER the phase shipped. A guard that only
looks where you already looked is not guarding anything. **Prove every guard by breaking it.**

**4. Check whether it was already decided, before you change it.**
If an ADR settled something on cited evidence, do not re-open it. Look first. If you think
the old decision is genuinely wrong, say so and ask — do not quietly overturn it.

## Verify, don't guess — this is where the last session found the most

Read HANDOFF.md working constraint 7 in full before you trust ANY browser check. It now
records SEVEN measured blindnesses, because **six of F4's fifteen reported defects turned out
to be the harness rather than the studio.** The three that will bite you first:

- **Coordinates are scaled wrong after `resize_window` to an explicit size.** A click the
  tool reported at `(1005, 494)` arrived at the page as `(1072, 527)` — ×1.0667, exactly
  1536/1440 — and hit the wrong element. At the NATIVE viewport the same click landed exactly
  and worked. **The `ref` route is NOT immune.** So: never resize before clicking, re-measure
  immediately before each click, and confirm from the OUTCOME, never from the coordinate the
  tool reports back. This one fact explained a whole cluster of "the control ignores ordinary
  clicks" reports.
- **`"Return"` and `"Down"` dispatch `key: ""`.** Use canonical DOM key names only.
- **Every synthetic key carries `event.code: ""`**, so no lettered shortcut can ever fire,
  and the harness cannot perform implicit form submission at all.

Two READING traps that are not about keys or pixels: `element.innerText` falls back to
`textContent` on a non-rendered element (so a `display: none` subtree reads exactly like
"still in the reading order"), and page-reading tools truncate. **Pick a control string that
can ONLY be true of the thing you are testing.**

Evidence that survives here is a STATE CHECK: a value still in an input, an attribute that is
absent, a handler reporting `defaultPrevented === false`, a string missing from the source.
Evidence that does NOT survive: "it took too long", "nothing happened yet".
**Put a positive control beside every negative one, or it is not a finding.**
Use REAL clicks and keypresses, never scripted `.click()`.

## The work

**F5 — "The standard toolbar, and one icon language"** is the next authorized phase
(owner directives #2 and #3). Cuts C-053, C-054, C-055, C-076, plus the lens chip row.
Read its full section in
`docs/studio/reference/production-run-2026-08-18-review/FIX-PHASES.md` before touching
anything — **it is already researched and already measured**, including:

- the cited common core across Docs/Word/Pages/Scrivener/Notion/Craft, in order;
- why the lens chip row belongs in THIS phase and not before it (it does not fit the status
  bar with text labels — measured: 566px of chips into a 303px gap, a 263px shortfall — so it
  fits only as icon-only controls, which is what this phase exists to decide);
- why it joins the existing status-bar toggle cluster rather than becoming a seventh slot,
  so ADR 0013's six-slot budget is not broken and no ADR against it is needed.

**Ask the owner first whether to build F5 as written, or re-cut it. Do not start it silently.**
F4 was meaningfully smaller than its cut list once triaged; assume F5 might be too, and
triage with real clicks before building.

**The boundary, and it is hard: F5 is the ONE phase in view. Everything after it —
F6–F11, the roadmap's later bucket, the Feature Register's sequenced rows, and every §A
item in OPEN-QUESTIONS.md — is planning only, not standing implementation authorization.**
A phase needs the owner to adopt it, and no `FR-U###` row moves until its own phase ships.
Do not turn a plausible idea into an unscheduled feature, and do not roll a second phase
into this one's commit.

**Write the ADR as you go, not at the end** (CLAUDE.md working rule 9). The tail of records
after the code works is exactly where the next thing starts and the commit does not happen.

## Use subagents for the muscle work

This is explicitly authorized, and asked for. **Run the mechanical sweeps as Sonnet subagents,
in parallel, and keep the judgement for yourself.** Good candidates in F5:

- inventory every one-off SVG in `apps/studio/src` and `packages/ui/src` — file, line, what it
  depicts, its size, whether it has a title/`aria-hidden`, and which are duplicates of each
  other. That list is what the shared icon set gets built from.
- sweep every interactive control for a missing accessible name (C-076), reporting file, line
  and the control's current markup.
- read the six lens chips and the status bar and report their exact measured geometry at
  three window widths.
- find every place a formatting action can be triggered today (menu, selection bar, shortcut,
  context menu) so the new toolbar can be built from the ONE command registry rather than
  becoming a second wiring seam.

Brief each agent the way you would want to be briefed: **codebase precedent first, one
targeted check before building on any uncertain platform behaviour, no over-research, and
report the mechanism you PROVED rather than the symptom you assumed.** Agents report a small
fraction of what they notice, so mine their thinking, not just their summary.
**Do not delegate design decisions, ADR wording, or anything needing a positive control** —
those are yours.

## Waiting on the owner — raise these early

All three now live in `docs/studio/OPEN-QUESTIONS.md` §A. Read it; do not re-derive them.

1. **The Properties dock's panel material is due** — the owner deferred it to after F4, and
   F4 has shipped. It is COUPLED to the Inspector card tone and the order matters; ADR 0045
   already measured ten published systems and drew both treatments in the studio's own tokens.
2. **Merging Skim and Coverage** — proposed with its Scrivener Outliner precedent, unsequenced.
3. **The dock-clearing mode's name** — four candidates with sources in FIX-PHASES.md's F6
   section; whatever wins must clear `vocabulary.test.ts` first.

And one thing only a human can do, the smallest open item in the studio:
**press Enter once in "Lock draft" on a real keyboard** (OPEN-QUESTIONS.md §B3) — this
harness cannot perform implicit form submission, so that behaviour is shipped unverified.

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
  project keeps its wrong turns on purpose; a clean record that hides one is worth less.
  F4 kept three of its own: a mis-confirmed structural defect, a wrongly-applied form pattern,
  and a guard that was narrower than its own ADR claimed.
- **Rewrite this launcher when the phase ships**, and reconcile HANDOFF, NOW, roadmap and
  OPEN-QUESTIONS with what actually happened.
```
