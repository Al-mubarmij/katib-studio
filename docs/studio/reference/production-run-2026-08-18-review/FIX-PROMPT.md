# Fix what the production run found

**Who wrote this:** Claude, in the main conversation that commissioned and supervised the run
on 18–19 August 2026. I am handing you the evidence and the job. I did not write the findings
myself — agents working inside the app did — but I directed the run, corrected it when it went
wrong, and assembled this folder.

---

## What happened

A writer-agent was asked to do a real job inside Katib Studio, in the browser only, with no
sight of the source code: turn a 6,000-word Arabic research document into a finished,
production-ready package for a 10–12 minute Arabic explainer video. Script, brief, packaging,
shorts, every deliverable, the derived newsletter/thread/article, and the final hand-off.

It took three sittings. The first crashed and was recovered from its transcript. The second was
stopped cleanly. The third finished the job and produced the package. Afterwards the delivered
package was checked against real broadcast and platform standards, researched from primary
sources at the time.

**Every finding in this folder came from someone using the app as a writer, not reading its
code.** That is the whole value of it. Nobody in this run knew how anything was built.

---

## What is in this folder

| File | What it is |
|---|---|
| `production-run-2026-08-18.md` | The main report. 60 findings, worst first, merged across all three sittings. |
| `production-run-2026-08-18-package-qa.md` | The delivered package judged against real broadcast/platform standards, sources named. |
| `production-run-2026-08-18-partial.md` | 40 findings recovered from the crashed first sitting. |
| `production-run-2026-08-18-sitting2-negatives.md` | 68 findings the second agent noticed and left out of its own report. |
| `production-run-2026-08-18-sitting3-negatives.md` | 53 more the third agent noticed and left out of its own 60. |
| `production-run-2026-08-18-diary.md` | The running diary, written in the moment. Raw, blunt, and the truest record of how the app feels to use. |
| `production-run-2026-08-18-HANDOFF.md` | State of the app after the crashed sitting, with traps and techniques. |
| `production-run-2026-08-18-HANDOFF-NEXT.md` | State at the end of the run. |
| `package/` | The hand-off package the studio actually produced, unpacked, exactly as it wrote it. |
| `package-as-downloaded.zip` | The same package untouched, as it came out of the browser. |

The findings files overlap. Around 180 findings are recorded across them, and some are the same
problem seen by different people on different days — which is useful information, not noise.

---

## The job

**Fix all of it.**

Not the top ten. Not the serious ones. All of it — including every small irritation, every
confusing word, every cramped or crooked thing, every moment somebody hesitated or guessed or
clicked the wrong thing first. The owner has said this plainly and more than once: the feel of
the tool *is* the product, and cutting the small things is a grave mistake. A long tail of small
friction is exactly what makes software feel amateur, and it is the part that always gets
dropped.

**Fix at the root, never at the instance.**

Most of these findings are symptoms. Several of them are the same cause wearing different
clothes. If typed text lands in the wrong place in three different ways, do not write three
guards — find why the editor resolves a click position that way and fix that. If a control is
hidden below the fold on one screen, ask which other screens hide controls the same way. If one
label means two things, the fix is the rule about labels, not that one label.

A fix that stops one reported symptom while leaving the cause alive is not done. Say so plainly
when you find a root that explains many findings at once — that is the best possible outcome here.

**Nothing gets silently dropped.**

Every finding ends in one of exactly three states, recorded by its number:
- fixed;
- not a defect, with the reason (for example, the run's worst finding — "Hand off never produces
  a file" — turned out to be a save prompt nobody was at the keyboard to answer);
- deliberately not fixed, with the owner's decision written down.

If you think a finding is wrong, say why and show your evidence. Do not simply omit it. Silence
is how the last three agents each lost most of what they knew.

---

## The findings deserve one pass of consolidation first

Before fixing anything, read all five findings files and the diary, and build ONE deduplicated
list: every distinct problem, numbered, with which files reported it and how many independent
sightings it had. Then group that list by **cause**, not by which screen it appeared on. That
grouping is your plan. Do it properly — it is the difference between fixing a hundred and eighty
symptoms and fixing the two dozen things actually wrong.

Some things worth knowing as you read:

- The single most consequential finding is arithmetic, not a crash: the app converts words to
  running time at 150 words a minute, an English rate. Measured Arabic MSA reads at about 120.
  Every duration the studio shows an Arabic writer is out by roughly a fifth, silently. The
  research behind that number, its sources and its honest caveats are in the QA report.
- Ten things the writer made never reached the delivered package. Some were held back by opt-in
  tick boxes the writer read a warning about and shipped without anyway. An opt-in default that
  quietly ships an incomplete package is a design decision, not a bug, and it needs a decision.
- Several findings are about discoverability: the owner had to tell the agent where a feature
  was, twice. A control that works perfectly and cannot be found has not shipped.

---

## How to work

**Protect your context window.** You are the one holding the thread. Do not read large files into
your own context when a subagent can read them and report back. Do not pull findings, diffs or
transcripts into the main conversation wholesale. Keep enough to make good decisions and delegate
the rest.

**Delegate by the shape of the task.**
- Mechanical, well-specified work — applying a known fix across many call sites, writing tests to
  a stated spec, sweeping for a pattern, collating, transcribing, verifying a list: **Sonnet 5**
  (`claude-sonnet-5`). Most of the work here is this. Use it freely and in parallel.
- Judgement work — deciding what the root cause actually is, designing how something should
  behave, reconciling contradictory findings, writing an ADR, the final review: keep it on the
  strongest model, or do it yourself.
- Run independent subagents concurrently in one message rather than one at a time.

**When a subagent tests anything in the browser, mine its thinking afterwards.** This is not
optional and it is the hardest-won lesson of this run. Every agent reported roughly one seventh
of what it actually noticed: one wrote up 9 findings while its private notes held 68; another
wrote 60 while its notes held 53 more. The transcripts are at
`~/.claude/projects/<project>/subagents/agent-<id>.jsonl`. Build a digest that **includes the
`thinking` blocks** — dropping them once destroyed an entire recovery pass in this run — and have
a fresh agent harvest it with instructions not to filter by importance. Otherwise you will fix
the loud problems and never learn about the quiet ones.

**Verify in the browser, against the real app.** `pnpm --filter @katib/studio dev` →
`http://localhost:5175`, fresh tab. A fix is not done because the code looks right. The package in
this folder is a real artifact you can re-generate and compare against.

**The repository's own rules still apply.** Read `CLAUDE.md` and follow it — the ADR process, one
commit per phase with the records in the same commit, the vocabulary table, research before
designing UI, no invented product configuration. Nothing here overrides that.

---

## What I am deliberately not telling you

How to fix any of it. How many phases to use. What to do first beyond the consolidation pass.
Whether to batch or spread the work. Those are yours to decide once you have read the evidence —
you will know more than I do about the causes, and a plan written before reading the findings
would be a worse plan.

Ask the owner when a decision is genuinely his: what a thing should be called, whether a default
should change, whether a feature is worth keeping at all. Do not ask him how to implement
anything.

---

## Done means

Every finding accounted for in one of the three states. The roots fixed, not the instances. The
run repeated end to end in the browser — a real Arabic script, a real package out of Hand off —
and the problems demonstrably gone rather than assumed gone. The records updated in the same
commits as the code, as this repository requires.
