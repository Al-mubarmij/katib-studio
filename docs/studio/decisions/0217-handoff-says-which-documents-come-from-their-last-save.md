# ADR 0217 — Hand off says which documents come from their last save

- **Status:** Accepted. Amended by ADR 0258 point 7 (2026-12-26): the folder also takes each page left open with unsaved words as it stands, so the header note no longer says every other document comes from its last save; the finding speaks only of words an earlier session left.
- **Date:** 2026-09-05
- **Numbering:** 0217, claimed on the `adr-numbers` ledger before this ADR was
  written (ADR 0185), so no other branch can hold it.
- **Authority:** the look pass on ADR 0211's landing page recorded a defect and left it
  unfixed on purpose —
  [`reference/landing-page-walkthrough-2026-09-05.md`](../reference/landing-page-walkthrough-2026-09-05.md),
  "What the look pass found and did NOT fix", first item. It states the reproduction and
  says the defect predates that unit. This is the unit that closes it.
- **Grounding:** reproduced in Chromium against a local build of `main` at `2933663`,
  written up in
  [`reference/handoff-unsaved-documents-walkthrough-2026-09-05.md`](../reference/handoff-unsaved-documents-walkthrough-2026-09-05.md).
- **Revises:** nothing. It narrows one sentence ADR 0027's view had grown and adds one
  finding to ADR 0036 §5's report. ADR 0011's save model is untouched, and this ADR is
  the reason it is untouched.

## The three questions, answered first

**Does it augment the writer?** Yes, and the load-bearing half is not the wording. Hand
off assembles every document except the open one from its LAST SAVE, and until now it
said nothing when a document had work newer than that. A writer who edited an asset,
moved to another one without saving, and handed the job over got a folder holding the
older text with no sign anywhere that it was older. The one case that ever surfaced —
a brand-new document, where the last save is empty — surfaced as a refusal that read as
a contradiction. Now the pane names each document it is about to take from its last save,
and names what to do about it.

**Does it follow the studio's soul?** Yes, and it is the reason the other fix was
refused. ADR 0011's save model is explicit save plus a crash backup that is *offered* on
open and **never silently applied**. Making the folder read the crash backup would apply
it silently, and would hand over words the document itself does not show. So the folder
still comes from the save; what changes is that the studio says so. It is also ADR 0047's
rule, in the place ADR 0047 was written for: a control either does what it says, or says
why it cannot.

**Is it verified and grounded?** Yes. The defect was reproduced in a real browser and the
fix was verified in the same one; the mechanism reused is the studio's own
(`readBackup(id).backedUpAt > updatedAt`, `StudioProvider.openDocument`), not a new test
of what "unsaved" means. Every claim below cites a file and a line.

## Context — what was actually on the screen

On a Campaign, typing into the Message and then deriving a second document from it
without saving, Hand off read:

> This document has edits you have not saved. The folder is made from what is on screen
> now, so those edits are in it.
>
> **Before you hand off** — Something here would stop the folder being written.
> Message — The manuscript has no written body text.

Both sentences were true and they were about different documents. "This document" was
the OPEN one; the Message came from the store, where it was still empty. Read together
they contradicted each other, and the writer was told a manuscript they had just typed
into had nothing in it.

The mechanism, in the code as it stood:

- `PublishView.tsx`'s scope effect skips the open document on purpose — *"Never the open
  one: props hold it LIVE"* — and loads every other one with `loadDocument`
  (`apps/studio/src/pages/editor/publish/PublishView.tsx:254`).
- `loadDocument` is `readDocument`, which is `repository.get(id)` and nothing else
  (`apps/studio/src/features/session/StudioProvider.tsx:1412`).
- Leaving a dirty document runs `protectVisibleWork`, which writes a crash backup and
  moves on (`StudioProvider.tsx:1484`). The repository is not written, so the store still
  holds the older document.
- The refusal itself is the engine's own, unchanged and correct about what it was given:
  `input.empty-manuscript`, `packages/core/src/deliverables.ts:526`.

So the folder really was made from the last save of every document but one, and the
header claimed the folder as a whole.

## Decision

**One sentence per document that the folder is about to take from its last save, said in
the report, before the findings it explains.** `publishPreflight` gains an
`editsNotSaved` option and a `'unsaved'` finding kind
(`packages/core/src/publish.ts`). Core stays pure: whether a document holds work newer
than its last save is a question about the studio's storage, so the caller decides it and
core says the sentence.

The sentence:

> This document has edits you have not saved, so the folder holds its last save. Open it,
> choose Restore, and save.

It is a statement and never a gate — `wouldRefuse` still turns only on a `'refusal'`, so
a writer may hand off with it showing. In a job of several documents the view's existing
rule prefixes it with the document's own title, so it reads
`Message — This document has edits you have not saved…`.

**The way out names all three steps, and that is not padding.** Leaving a dirty document
put its edits in the crash backup, so "open it and save" would write the empty last save
over them — the opposite of what the sentence promises. Opening offers them back
(`EditorPage.tsx:4372`'s restore banner) under exactly the condition that produced the
finding, so Restore is really on screen whenever a writer follows the line.

**The fact is read with the studio's own test.** `EditorPage.tsx`'s
`publishScopeDocuments` sets `editsNotSaved` from
`readBackup(doc.id)?.backedUpAt > doc.updatedAt` — the same comparison `openDocument`
uses to decide whether to offer a restore — and never for the open document, whose edits
reach the packet live. Reading the backup is not restoring it: nothing about the packet
changes, and ADR 0011's offer-never-apply rule is left exactly as it was.

**The header note says what is not saved.** With the open document alone unsaved it reads:

> This document has edits you have not saved. The folder takes it as it is on screen, so
> those edits are in it.

With another page left open and unsaved, "Some documents have edits you have not saved. The
folder takes them as they are on screen, so those edits are in it."

## What was refused

**Making the folder read the crash backup for the documents that are not open.** It
would put words in a handed-over folder that the document itself does not show, and it is
ADR 0011's silent restore under another name. The whole point of that ADR's backup is
that it is offered.

**Saving those documents from Hand off.** A Save the writer did not press is autosave
with a longer path to it, and there is no autosave (ADR 0011). It would also make Hand
off — a view that writes a folder — write to the store.

**Refusing over it.** The last save may be exactly what the writer means to hand over.
ADR 0036 §5's report states facts and never gates the button.

## Consequences

- A job whose other documents hold unsaved work now says so, per document, wherever that
  is true — not only in the one case where the last save was empty enough to trip a
  refusal.
- `PublishScopeDocument` gains a required `editsNotSaved`, so a future caller cannot
  under-report by forgetting it.
- The form did not change: no new control, no new surface, one more plain sentence in a
  list that already holds plain sentences. `PublishView.tsx`'s existing `Precedent:` line
  (InDesign's Preflight panel) still describes what is on screen.

## What this leaves open, on purpose

**The restore banner still says "from a previous session"** when the backup was written
seconds ago in this one (`EditorPage.tsx:4374`). It is the screen this ADR's sentence
sends the writer to, and its words are wrong for the within-session case. It is a defect
in the banner and not in Hand off, so it is recorded here rather than fixed in this unit.
No `OPEN-QUESTIONS` §B row: §B is inside 10 bytes of its budget and nothing there is
honestly archivable (CLAUDE.md, records rule).

**Leaving a dirty document is still silent.** The studio writes the crash backup and
moves on with no sign. Hand off is now honest about the consequence; the moment itself is
untouched, and changing it is an ADR 0011 question rather than a Hand off one.
