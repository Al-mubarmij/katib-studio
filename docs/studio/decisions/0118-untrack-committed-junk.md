# 0118 — The committed Playwright junk stops being tracked

**Status:** Accepted (2026-08-26). Unit 2 of the launch-hygiene phase (ADR 0116).
Grounded by [`../research/repo-hygiene-and-readme.md`](../research/repo-hygiene-and-readme.md)
(part b); build spec
[`../reference/launch-hygiene-grounding-2026-08-26.md`](../reference/launch-hygiene-grounding-2026-08-26.md) §2.

## Context

`app/e2e/.report/` and `app/e2e/.results/` — the legacy Deewan Web app's Playwright HTML
report and trace output, ~98 MB across 64 files including a 36 MB trace zip tracked twice
— were committed to git by accident. The `.gitignore` already ignores the differently
named `app/test-results/` and `app/playwright-report/` pair, so these two directories
were simply missed, not a deliberate choice (checked: the CI workflow's artifact upload
of `.report` is GitHub's ephemeral artifact mechanism, unrelated to git tracking). The
assessment (§8 item 6) names exactly this as part of what fails a diligence glance. The
two root-level recovery zips the assessment also named were ALREADY untracked and
`*.zip`-ignored before this phase — recorded here so nobody hunts for them.

## Decision

The standard pattern from Git's own docs, in one commit so the next test run cannot
re-add what was just removed: `git rm -r --cached app/e2e/.report app/e2e/.results`
(index only — the files stay on disk; the legacy app is out of scope but not deleted)
plus the two matching lines in `.gitignore`'s existing "Build / test artifacts" section.

**The honest caveat:** this stops CARRYING the junk forward; the ~98 MB of blobs remain
in git history. A full history rewrite (`git filter-repo`, GitHub's own currently
recommended tool — recorded in the corpus entry) is explicitly out of scope this phase
(ADR 0116 consequences) and would belong to the also-out-of-scope repo split if ever
done.

## Consequences

- A fresh checkout's tracked set no longer includes generated report/trace junk; the
  repository reads as source, not scratch.
- No guard beyond `.gitignore` itself — the ignore line IS the mechanism that prevents
  recurrence, and `git diff --check` already runs in the gate.
- History still holds the old blobs until an (unscheduled) rewrite; clone size is
  unchanged by this unit. Stated plainly so the diff between "tracked set" and "history"
  is never presented as smaller than it is.
