# ADR 0225 — Rename a term across the job

- **Status:** Accepted. Any words, not only a listed name, are found and changed across a project by Find in project, which lists them first, lets each be left out and has one Undo over every page (ADR 0258 point 13, 2026-12-27). What a rename passes over is listed, before it and after, with the reason; places in other capitals, and those on a page marked Final, may be ticked and change with the rest (ADR 0259 point 8, 2026-12-29).
- **Date:** 2026-09-11
- **Numbering:** 0225, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Builds on:** ADR 0186 (the list this act puts to work), ADR 0046 (one pattern, one
  implementation: the replacer and the list of places both already ship), ADR 0011 (the
  save model this is measured against), ADR 0013 (the containers), ADR 0193 (the
  on-demand read of every document in the job), ADR 0173 (the near-match this refuses).
- **Answers:** roadmap C0, instrument 4 of the copywriter's studio, and ADR 0186's own
  Limits, which said the job-wide load "is its own unit". This is that unit, for the
  rename. The mention index those Limits also name is still not built.
- **Grounding:** [`reference/c0-grounding-2026-09-11.md`](../reference/c0-grounding-2026-09-11.md)
  §4, over [`research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md`](../research/copywriting-discovery-reviewers-eye-and-adjacent-trades.md)
  F7.

## Context

Names and terms (ADR 0186) is the list of words this project spells its own way. Until
now the studio only read it: the checks stopped flagging a listed word, and the list went
out with the hand-off. Changing a word in it changed nothing in the writing, so a campaign
that renamed its product renamed it in one place and left every document saying the old
thing. The legal-drafting tools name that failure exactly: one document's term drifts
from its siblings.

## Decision

**The act.** On a term's own row in Names and terms the writer edits the word and presses
**Rename in every document**. Every document in the job is read, the old word is replaced
with the new one in every section title and body, and the writer is shown one row per
document that changed, with its count. Each row opens that document. The control is
offered only once the word differs from the one the documents still carry, and it never
renames a word to nothing.

**Exact match, the case included.** Find and replace defaults to case-insensitive,
which is right for hunting a phrase and wrong for a name: "Nimbus" and "nimbus" are two
spellings, and reading the second as the first is a near-match judgement. ADR 0186's
Limits refused near-match for the term-consistency check, because this studio has not
measured one (ADR 0173). Same refusal here. One capital is the sentence's rather than the
name's: a leading "The", "A" or "An" is small inside a sentence. "The Starter Box" therefore
changes "the Starter Box" too, and a new name that starts with an article is small there. The
name's own page counts the same places.

**Persistence, against ADR 0011.** ADR 0011 pins one thing: a durable checkpoint happens
only on an explicit `save()`, "no autosave burying checkpoints", and a crash backup is
offered and never silently applied. Both halves hold.

- The **open** document changes through the ordinary edit door, so one ⌘Z takes the whole
  sweep back and the manuscript stays dirty until the writer saves. Nothing is
  checkpointed behind them.
- Every **other** document in the job is read, changed and saved through the repository.
  That is not autosave: autosave is a checkpoint that happens on its own while somebody
  types. This one happens because the writer pressed a named control, on documents the
  studio then names back to them. It is also the only route a document nobody has open
  has, and it is the shape `renameDocument` and `setSequenceStep` already ship. Each of
  those documents also gets a restorable version, because ⌘Z cannot reach a document that
  is not open and History is the way back.

**The undo statement, said plainly.** A rename over eight documents is not one ⌘Z: undo
is per document. So the act says what happened after it happens, the way the Arabic
operations do. The line under the list reads: *Changed in 3 documents. Every one but the
document you have open is saved, so Undo takes back the open one only.*

**The list of places** is one row per document, with its count, each row opening that
document. It wears the shipped Findings row, this studio's form for a jumpable list of
places. It is computed on the press, shown, and gone: nothing about it is stored.

**The record.** Nothing new is declared. The entry keeps the word the writer typed, which
the list already wrote through, and the note is untouched.

**Availability** is the seam that already gates the page: a project type declares `terms`
in its `rootNodes` (ADR 0186), and the act lives on a row of that page. Universal on a
real condition, which is that the project keeps a list of its own words, and no second
declaration (ADR 0222 §7).

## Consequences

- One word carries one meaning across the job, and the writer sees where it moved.
- A document that is not open has its `updatedAt` moved, so Hand off takes it from a
  newer save.
- The core replacer is untouched. `replaceAll` already walked every title and body and
  already carried the writer's marks; the new core function is the job-wide caller.

## Stated limits

- **Exact match only.** A place where the writing spells the name differently is not
  found and not offered. That is ADR 0186's Limits again: near-match needs a measurement
  this studio has not made, and an unmeasured fuzzy matcher is what ADR 0173 refused.
- **No consistency check.** The act changes what the writer asks. It does not report a
  document that disagrees with the list.
- **No preview before it lands.** The list is shown after the change, not before it. The
  corpus records the capability and not the screen, so whether the real tools preview
  first is unchecked (`reference/c0-grounding-2026-09-11.md` §4 names it as the one thing
  a web check would need to see).
- **One jump per press.** Opening a document leaves the Names and terms page and takes
  the list with it. Holding the result in the editor shell instead would let it outlive
  the act and go stale, so it was not taken. If the browser pass finds one jump too thin,
  that is a decision of its own.
- **A crash backup is not rewritten.** A closed document whose backup is newer than its
  save has the SAVED body renamed and the backup left alone, so restoring it later brings
  the old word back there. ADR 0011 offers a backup and never applies it silently, and
  this act does not reach behind that offer.

## History

- 2026-09-11, the walkthrough: a word added on the same visit could never be renamed, because the "as the documents spell it" seed was taken at first draw, when the new row was blank, and the control stayed grey with no reason. The first spelling the field loses focus with is now the seed; the correction after it renames. One handler, one test.
