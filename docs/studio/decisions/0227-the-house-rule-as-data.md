# ADR 0227 — The house rule as data

- **Status:** Accepted
- **Date:** 2026-09-11
- **Numbering:** 0227, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0187 (the constraint rack and its posture), ADR 0192 (the craft
  drawer), ADR 0193 (findings that read the whole job), ADR 0037 (the brief moved up to
  the project), ADR 0186 (the project's own words, and the record with no migration),
  ADR 0039 (one word, one thing), ADR 0011 (explicit save), ADR 0004 (no scores),
  ADR 0002 (packs are data).
- **Answers:** roadmap C0, instrument 5 (ADR 0223 §1 item 5) and ADR 0223 §3 item 4.

## Context

A copywriter works to wording the brand has settled on: never "cheap", say "affordable",
because the price is the proof. The studio held the first half and neither of the others:
`avoid` (`craftInstruments.ts`) takes the writer's own word list and says where a word
appears, but it cannot say what to write instead, it cannot carry why, and it sits on one
document while the decision belongs to the job.

The form is recorded twice. Vale keeps one rule as a small record and a style as a folder
of them, reporting "a list of flagged spans with the rule that fired", never a score;
ASD-STE100 is the older, larger case of the same shape, checked mechanically against a
fixed list (`research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md`
F8, F20). The upkeep half is `research/copywriting-discovery-the-copywriters-day.md`
F22, whose living guide carries changes that "carry a date and the REASON for the change,
not just the new text", and F27, where the guide a client does not have is written small
inside the first job.

## Decision

**The record.** A fourth `ConstraintShape` row, `say-instead`, whose parameter is a list
of wording rules: the words to avoid, the word to say instead, and one line of reason,
plus the day the writer last changed it. The cost is the file's own: a row in
`CONSTRAINT_SHAPES`, a row in `craftCatalogue.ts`, a case in `checks.ts`. No new
`CheckId` — the check is the shipped `constraint`, whose content was always the writer's.
A hit lands in Findings on the exact span, in the Constraints group, saying the word, the
word to say instead and the reason, every noun of it quoted from the rule.

A fifth row, `review-list`, is the words to check (ADR 0257 VD-17): the same record with no
word to say instead, a check of its own, and a key of its own on the project. Rules of
both kinds can be copied from another project.

**Scope, and where it is kept.** A `ConstraintShape` now declares its scope. The three
shipped constraints are `document`; the wording rules are `job`, and live in the
project's forward-compat `metadata` bag beside the brief and the names and terms. A
job-scoped constraint is refused on a document and not read back from one, so the fact
has one home. There is **no read-time migration from documents**, and that is ADR 0186's
reasoning rather than ADR 0037's: the brief needed one because it was moving a record
that already existed, and no document has ever carried a wording rule.

**Persistence, against ADR 0011.** Nothing autosaves the manuscript. The rule is written
by the writer's own act in the rack, rides the edit ledger so one ⌘Z takes it back, and
is stored on the project the moment it changes — what a project fact has done since
ADR 0037, and not a checkpoint of the writing.

**Authoring.** In the Craft drawer's constraint rack, one field group per rule: the
words, the word to say instead, the reason. A `fieldset` with its own `legend`, and the
date it last changed as its `aria-describedby`, never a `title`. The date moves when the
writer moves a rule, never when the rack is opened. A rule with no word in it cannot
fire, so it is not stored; it waits in the panel, as an empty avoid-list already does.
Where it holds is one line in the constraint's own summary and is said nowhere else.

**Availability.** Declared per Format through `Format.checkIds`, exactly as the shipped
constraints are. Every Format ships `constraint` today, so this is universal on the real
condition and not on nothing (ADR 0222 §7): a Format that drops the check drops this too,
and the engine names no project type.

**The seeded rule.** `ProjectType` gains one declared list, `constraints`, because the
seed is a fact about the job and not about any document in it, and the type's existing
seam seeds documents only. The campaign seeds one rule: the certainty words, with the
reason that a certainty word needs a proof beside it. The writer can reword or delete it,
and a deleted seed does not come back — an emptied list is stored, which is why. The
video type seeds none. The English half holds no word the superlative check already
reports, since one word in two rows over one span is two homes for one fact; the Arabic
half is longer, because `ARABIC_SUPERLATIVES` is empty on purpose and a writer's own rule
is the studio's answer to that silence.

**What is out.** Level two, the brand object that carries rules between jobs, is not
here: it is M15's row and needs its own ADR and its own storage decision, since the
studio holds projects and documents and a brand is neither. The studio never judges
whether a proof exists or holds. The match is exact, the same posture `superlative` and
`avoid` take.

## Consequences

- A campaign opens under one rule it can edit; a video opens under none.
- A second job-scoped constraint is now a shape row and nothing else: the rack and the
  reader both learn the scope from the shape.
- `runChecks` takes the job's constraints as an input, the way it already takes the
  brief's words and the Format.

## Stated limits

- A plain word match, in both scripts, with the article and the attached prefixes the
  avoid-list already reads. It is not a morphological analyser: a plural the writer did
  not name is not matched, and the rule cannot see that the same word is fine in one
  sentence and wrong in the next.
- One list per job. Two brands in one project share one list, which is the same limit
  the brief and the names and terms have, and it is what level two answers.
- The English seed's silence about "best" and "number one" depends on the Format
  declaring `superlative`; a Format that drops that check reports neither.
