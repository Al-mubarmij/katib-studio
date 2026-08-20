# Launcher prompt — current Studio cold start

_Rewritten 2026-08-20 after **#3, estimated position along the script, shipped** (ADR 0051) —
the fourth build of the owner-directed de-personalization pass (after #1 timing pace, ADR
0042 addendum; #2 the colour picker, ADR 0048 addendum; and strikethrough as the sixth mark,
ADR 0035 addendum). **Rewrite this file whenever a phase ships** — a launcher that describes
last week's studio is worse than none._

Paste everything inside the fence.

---

```text
# Katib Studio — next session

First, read the records, in order: CLAUDE.md → docs/studio/HANDOFF.md →
docs/studio/NOW.md → docs/studio/FEATURE-REGISTER.md → docs/studio/OPEN-QUESTIONS.md,
then docs/studio/roadmap.md's section "The de-personalization pass".
Verify HEAD and a clean tree yourself before trusting this prompt — current files and Git
truth outrank anything written here.

## The work: continue the de-personalization pass (owner-directed 2026-08-20)

A re-grounding of six studio features that had drifted toward one person's workflow. The
six items, their settled direction, and the build order live in roadmap.md under "The
de-personalization pass" — READ IT; do not re-argue what's decided. Shipped so far
(verify hashes yourself via git log — they are deliberately not pinned here):
  - A2f — File ▸ Duplicate obeys the one-Script rule (ADR 0029 addendum).
  - The six audits, in the research corpus.
  - #1 Timing pace-consistency (ADR 0042 addendum) — "WPM is hardcoded" was
    mostly wrong; two surfaces had drifted, re-threaded from one value + a whole-tree guard.
  - #2 Colour picker → standard swatch grid (ADR 0048 addendum), browser-verified.
  - Strikethrough as the 6th mark (ADR 0035 addendum) — a value-less span like B/I/U,
    rendered as the semantic <s> (never <del>: it removes nothing, so the struck words stay
    counted/clocked/spoken — the difference from a Cut, and why the old "struck = cut"
    exclusion did not hold). Line-through voice on the marks ladder; NO keyboard chord
    (none is universal); closed OPEN-QUESTIONS A2b. Its shortcut is the only piece left,
    deferred to the owner (reframed A2b).
  - #3 Estimated position on the script (ADR 0051) — a labelled "~4:10" front time (broadcast
    rundown convention) on each marked short, in the Shorts lens and the Inspector. The
    cumulative-start derivation was lifted out of derivedChapters into one core primitive
    (frontTimes) reused by both, so a short's position equals its own YouTube chapter start;
    labelled "~" (error accrues down the list), section-spine only. Browser-verified. The
    shorts-CSV column and a per-section position are named as deferred.

Next, in order — each its own ADR + gate-green commit:
  - #4 Shot list → anchored passages on the existing ScreenNote anchor substrate. THIS IS NEXT.
  - #5 Quote card / on-screen text — REFRAMED (see roadmap): a citation of an OUTSIDE voice,
    its own words, pinned by a highlighted position; the 3-way "card shows" chooser is CUT.
  - #6 Captions + translation — REFRAMED: CUT the transcript feature; captions derive from
    the script; add translations aligned by section. Supersedes ADR 0036 §3.
  - Roadmap-later — planning only, not standing implementation authorization; needs owner
    adoption: project-type expansion; the fiction multipliers.
The reframes were verified consistent with HEAD; the structures they depend on are intact.
The de-personalization items #3–#6 above ARE authorized (owner-directed, in roadmap); the
roadmap-later bucket is not — a new phase beyond the pass needs the owner to adopt it.

## Five rules that override everything (the owner should not have to repeat these)

1. Design for the audience and the STANDARD, not for one user — CLAUDE.md's working rule
   of that name. The owner is one user, not the spec; their OWN suggestions are inputs
   weighed against the standard and the studio's goal, recommend what's genuinely best.
2. Visuals are static template FRAMES that follow the standard look (feel real), never
   invented/dynamic/finished, with slots. The studio SHOWS how something will look.
3. The studio is PRE-PRODUCTION — it ends at Hand off, before the shoot. A feature needing
   the finished video is out of place (that's why the transcript is being cut).
4. Verify where the studio stands and what serves the goal BEFORE designing — don't guess,
   improvise, or polish a request into something fancier. Fix the ROOT, hardcode nothing.
5. Do NOT create new files for notes/records — principles in CLAUDE.md, sequence in
   roadmap.md, status in NOW.md, decisions in the ADRs. A new parallel doc is fragmentation.
   Research is KEPT: check docs/studio/research/INDEX.md before any web search; write
   findings back there.

The owner's live decisions outrank the written record (CLAUDE.md working rule): when the app
at HEAD disagrees with a record, the FIRST hypothesis is an owner decision — check
git log/blame for the divergence's origin BEFORE touching anything; update the RECORD to
match the app, never the reverse. Put this in every agent brief that touches existing behavior.

## Verify, don't guess

Read HANDOFF.md working constraint 7 in full before trusting any browser check — ~21
measured harness blindnesses (self-resizing viewport → click drift, no animation clock,
synthetic keys don't reach ProseMirror, etc.). Browser-verify visual changes YOURSELF via
DOM reads + a screenshot (the reliable route), not by asking the owner. There's a
studio-verify dev config on port 5176 that avoids colliding with another chat's server.

## Working rules

- One self-contained change in the tree at a time; commit when the gate is green — unasked.
  A Stop hook flags a dirty tree; a dirty tree from a running background agent is not yours
  to commit — say so and hold.
- Gate, in order: pnpm -r typecheck · pnpm --filter @katib/core test ·
  pnpm --filter @katib/studio test · pnpm --filter @katib/studio lint ·
  pnpm --filter @katib/studio build · node tools/check-studio-feature-register.mjs ·
  pnpm run studio:a11y · git diff --check. Code and its records go in the SAME commit.
- Subagents are authorized for muscle work: sequential on the shared tree (or a worktree),
  research agents may run beside a build agent only if they write solely under
  docs/studio/research/. Put the owner-decisions rule and the corpus rule in every brief.
  Do NOT delegate design decisions, ADR wording, or the reframes.
- Write in plain, simple English — to the owner and in the records.
- Rewrite this launcher when work ships; reconcile HANDOFF, NOW and roadmap with reality.
```
