# ADR 0159 — Every research entry records which model wrote it

- **Status:** Accepted
- **Date:** 2026-09-03
- **Authority:** owner, in conversation 2026-09-03. Reading the corpus rule in CLAUDE.md
  they asked, of the research already on disk, "is here research done by sonnet agents
  and how to ensure that", then told this session to add the provenance.

## The gap

The corpus rule (CLAUDE.md, Working rules, owner directive 2026-08-20) says an entry
states the convention, the named sources, the date checked and an honest verdict. It
never asked for the one fact the owner wanted: which model produced the entry.

Nothing else in the repository carries it either. A commit message names the phase and
its ADRs, not the model. `git blame` names the machine's git identity. `INDEX.md` gives a
one-line summary and a date. So for all 97 entries on disk at this commit, a reader who
wants to know whether a finding came from a careful pass or a cheap one has no way to
tell, and their only remedy is to re-buy the research — which is the exact cost the
corpus exists to avoid.

The reason it matters is already written down. CLAUDE.md's discovery-research rule (owner
directive, 2026-08-23) records a real failure: a teleprompter-options pass that was over
constrained returned the three controls named in its own brief and missed the rest of the
product. A weak model echoes its brief back. A reader who cannot see which model ran
cannot weigh that risk, and neither can the next session deciding whether to trust an
entry or check it again.

## Decision

1. **Every file in `docs/studio/research/` except `INDEX.md` carries one provenance line,
   inside its first six lines, under the title.** It takes one of two shapes:

   ```
   **Provenance:** <model> · <main session|subagent> · <YYYY-MM-DD>
   **Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).
   ```

2. **The second shape is frozen and belongs only to the 97 entries that predate this
   rule.** No model is recorded for them anywhere in the repository or in git, and
   inventing one would be worse than saying so (ADR 0004: a plainly labelled value, never
   a guess). The line says why the field is empty so a reader learns it in place.

3. **A new entry names its own model.** The guard refuses `not recorded` in the model
   field of the live shape, so the legacy sentence cannot be borrowed by new work.

4. **The guard is `apps/studio/src/app/research-provenance.test.ts`**, in the same
   posture as `records.test.ts` and `precedents.test.ts`: the rule is data in the test,
   and `LEGACY_ENTRY_COUNT` (97) freezes the legacy population so it can only fall, and
   only in a commit that genuinely learns a model for one of those entries.

5. **The brief for any research pass says the model must be named in the entry.**
   CLAUDE.md's research rule and its discovery-research rule both carry the sentence,
   since those are the two places a session reads before commissioning research.

## What this does not do

It does not prove the named model is the model that ran. A session writes its own
provenance line, the same way it writes its own `Precedent:` citation under ADR 0046's
addendum, and the same limit applies: the guard proves the claim is present and well
formed, and a person comparing the entry against what it claims is the only check on
whether it is true.

It does not decide which model may do which research. The existing rules already split
the two kinds — CLAUDE.md's batched-grounding rule allows a cheap-model subagent for
implementation grounding, where a real precedent is being mapped onto known code, and its
discovery rule governs the divergent passes where a weak model's echo is the named risk.
Whether discovery research should be restricted to a named model class is an owner
decision, and this record does not take it. What changes here is that the question can
now be answered from the entry rather than guessed.

## Consequence

97 entries gained the legacy line in this commit and nothing else about them changed. The
next research pass that lands writes its own model, role and date, and the count falls
only when someone genuinely recovers a model for an older entry.
