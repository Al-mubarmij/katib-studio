# 0119 — The root README describes the product that lives here

**Status:** Accepted (2026-08-26). Unit 3 of the launch-hygiene phase (ADR 0116).
Grounded by [`../research/repo-hygiene-and-readme.md`](../research/repo-hygiene-and-readme.md)
(five real READMEs surveyed); build spec
[`../reference/launch-hygiene-grounding-2026-08-26.md`](../reference/launch-hygiene-grounding-2026-08-26.md) §3,
with the scope correction ADR 0116 records (the spec's "root README out of scope" line
was a misreading of the orchestrator's brief — the diligence glance the assessment names
is the repo root).

## Context

The root `README.md` described the legacy Deewan Web app — a different product — and had
not been touched since the repository's initial commit (checked with `git log`: no owner
edit is overwritten by changing it). The studio itself had no README anywhere. An
evaluator landing on this repo read about an "English-first web command centre" with an
API and fixtures, none of which is the product being shown (assessment §8 item 6).

## Decision

Two moves in one commit:

1. **The legacy README moves VERBATIM to `app/README.md`** (`git mv`, so history follows
   the file). Nothing is lost; the legacy tree now carries its own accurate README, which
   it never had.
2. **The root `README.md` becomes the studio's README**, transcribed from the researched
   common core of five real repos (Excalidraw, Joplin, Logseq, tldraw, Zed): a plain
   one-line what-it-is before anything else; run/build commands; the full gate, stated
   honestly; a repository-layout table that names the legacy tree for what it is rather
   than hiding it; a pointer to the records (HANDOFF → NOW → ADRs → roadmap → docs map)
   instead of reproducing them; **a Contributing section stating contributions are not
   currently accepted** (tldraw's own precedent — the one surveyed repo with exactly this
   posture); and **an explicit License section** (the survey found a dedicated License
   section in precisely the two repos with a non-default license — tldraw and Zed — which
   is this repo's case after ADR 0117). Register per the survey's plainest cohort
   (tldraw/Zed): matter-of-fact, no marketing adjectives.

**No screenshot** — per the spec's own recommendation: a capture is the owner's to stage,
not an agent's to invent (open to the owner adding one later).
**No separate `apps/studio/README.md`** — in a monorepo whose root README IS the studio's,
a second copy would only drift; the root file already carries the studio's run commands
and doc map. (Open to owner override if the studio ever splits into its own repo, where
the spec's per-app skeleton applies as written.)

## Consequences

- The first thing an evaluator reads now matches the product being evaluated; the legacy
  tree is labeled honestly instead of being the repo's face.
- The README states the gate and the records map, so it cannot silently drift from how
  the repo actually works without also being wrong about commands a reader will run —
  the cheapest kind of staleness to catch.
- No guard: prose content is not what this repo's guard suite covers (spec §3's own
  finding), and the gate's own commands appearing in the README keeps it self-checking
  in practice.
