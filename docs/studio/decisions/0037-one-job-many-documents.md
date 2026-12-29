# 0037 — One job, many documents: the brief moves up, packaging moves down, and a short becomes a document

**Status:** Accepted (2026-08-18, owner) — N8 of the next build sequence, the last of it. §3 amended by ADR 0259 point 9 (2026-12-29): a type whose recipe says `oneFolder` has no folder for each document, and every type has `pages.html` once.

**Relates to:** ADR 0002 (packs are data) · ADR 0003 (one continuous editable page) · ADR 0004 (honest labelled values) · ADR 0008 (capabilities ship as pairs) · ADR 0011 (explicit save for the WRITING) · ADR 0012/0016 (`document.projectId` owns membership; `Project.documentIds` is validated order) · ADR 0013 (containers; one fact, one home; greyed never hidden) · ADR 0021 (the production packet engine, its Format↔set gate and its preflight) · ADR 0023 (a project is a workspace; typed projects as pack DATA; lossless read-time migration) · ADR 0024 (document-owned Packaging, and the undo-grain argument that chose it) · ADR 0025 (document-owned Deliverables; words, data and specs) · ADR 0026 (the Brief, document-owned) · ADR 0027 (File ▸ Hand off) · ADR 0030 (a Short's own title, cover line, caption and duration) · **ADR 0029 (one project is one video's job — this ADR is its build-out and adds no decision to it)**.

**Supersedes nothing.** It BUILDS what ADR 0029 already decided and scheduled here in as many words: *"The re-homing — moving the Brief, re-parenting the tree nodes, and Hand off's scope — is scheduled for N8 and must not be built before it."* Two earlier records are narrowly revised and both say so below: ADR 0024's home for a writer-typed record (§1), and ADR 0027's one-document Hand off (§3).

## Context

ADR 0029 answered D1: **a project is one video's JOB** — the script, plus what is cut from it — and named the consequence precisely. Four things sat at PROJECT level in the tree while their records were DOCUMENT-owned: Brief, Packaging, Deliverables, and Hand off, which acted on the open document. With one seeded document that is invisible. With two it is ambiguous, because clicking "Packaging" shows whichever document happens to be open and nothing says which.

N3 built the enforcement half (the Script row greys once a job holds one). This is the other half, and a fourth thing ADR 0023 had logged as deferred and ADR 0029 sequenced here: promoting a marked short into its own Short document.

## Decision

### §1 — The Brief belongs to the JOB

**One idea decides the video, and everything cut from it is the same video.** The brief moves from `StudioDocument.brief` to the project, and every document in the job inherits it. ADR 0029 called it "the only record genuinely in the wrong place"; this moves it.

**Where it lives.** `Project.metadata.brief` — the forward-compat bag every project-level fact this studio keeps already lives in (`projectTypeId`, `nameChosen`), for the reason `project.ts` gives there: a project written before the key existed simply has no key.

**The migration is a READ-TIME rule, so nothing on disk is rewritten.** `resolveProjectBrief` returns the project's own record if it has one, and otherwise the brief still sitting on its documents — the first one in the project's own order with something written in it, which is deterministic and is the writer's own visible order. That is exactly the shape ADR 0012 used for `projectId` (absent = the default project) and ADR 0023 for `projectTypeId` (absent = the plain type): a function, not a pass over the store, so it cannot be half-done and one deletion undoes it. **A project whose Brief is only looked at is never touched.**

**The first write LIFTS what was already there.** Typing into the Brief writes the RESOLVED record — the document's own fields plus the keystroke — so a project migrating on its first edit never loses lines the writer wrote before the move. The document's own `brief` key is deliberately left where it is: inert once the project has one, and what makes the move lossless in both directions.

**"Cleared" and "never written" stay different answers.** Once a project has a brief, emptying it stores an EMPTY record rather than deleting the key — otherwise the next read would fall back to a document and the brief the writer just cleared would come back.

**It is read from the DOCUMENTS, not from the library summaries,** and that is load-bearing rather than tidy: a summary carries no brief, so resolving from summaries would read "empty" for a project whose Script has one, and the writer's first keystroke would then lift that empty record over the top of it. The read happens once when the project changes and writes nothing.

**⌘Z in a brief field still undoes THE BRIEF.** This is the one thing ADR 0024 chose document-ownership to protect, and it is answered rather than re-argued: the shell claims ⌘Z inside every text field the writer types into, so a record edited in a field and kept OUT of the provider's ledger would make ⌘Z in the brief undo an unrelated manuscript edit. So the ledger was **widened** — `EditSnapshot` gains a `project` half beside its document, takes and cuts halves, with the same shared-reference cost and the same "only what moved is put back" rule. **ADR 0024 is narrowly revised, not overturned:** its argument stands and its conclusion still holds for packaging, deliverables, targets and transcripts; what changes is that a project-owned record is now *possible* because the ledger can carry one.

**Project state is written THROUGH immediately,** like the takes and the Cuts tray beside it in the same ledger and like every other project write in the studio (rename, order, shared materials). It does not mark the manuscript dirty, because it is not the manuscript. **ADR 0011's explicit-save contract for the WRITING is untouched, and there is still no autosave.**

### §2 — Packaging and Deliverables hang under each document

Their records were always document-owned (ADR 0024 chose it; ADR 0025 applied it again), so **this changes no record and no persistence shape at all** — it moves the ROW to where the thing it edits actually lives.

- `ProjectType.documentNodes` is new pack DATA, and `ProjectRootNodeId` **loses** `packaging` and `deliverables`. One fact, one home (ADR 0013): a type that could declare Packaging in two places would have two.
- A node appears only when the type declares BOTH the node and the profile behind it, so a row can never open onto something that does not exist here.
- Only the OPEN document draws its own records, which is the rule every other per-document group already followed and the reason ADR 0023 gave for it: a closed document's records are loaded state, not library summary.
- A per-document row NAMES its document in its action, and exactly one row may read as current — a Packaging view opened from the Script must not light the Short's Packaging row.

### §3 — Hand off gains a chosen scope

**Scrivener's compile group, applied here:** what you hand over is a chosen subtree of the project, not "whatever happens to be open". It is presented as **a checkbox with the size beside it**, which is the pattern this view already uses for its items and the one Premiere's Project Manager and Resolve's Media Management both use for the same decision — not a mode, not a dropdown, not a second dialog.

- **The default is the whole job.** A job of ONE document is byte-for-byte what ADR 0027 shipped, down to the folder layout — `{project}/01-script/…` — and the scope list is not shown at all, because a list of one is a question with no alternative.
- **With several, each document gets its own folder,** except in a Campaign's folder, where every file is at the root (ADR 0259 point 9). It is named after itself, and its own slug joins the leaf name after the project's: two documents in one job both produce a file called `{project}-shot-list.csv`, and R8's reason (files get forwarded on their own; folders get discarded) applies one level down. A title the slug cannot survive is named after its POSITION — `document-2` — never `project`, which reads inside a project folder as though that document were the project.
- **One index at the root.** A job has one front door. It names every document it was made from, heads each one's files, and counts documents rather than parts.
- **A job-level item is written ONCE.** `PublishItem.scope: 'job'` is new pack data and the brief was the first: two documents must not put two identical `brief.txt` files in the folder, nor say twice that one brief is being held back. It sits at the archive root under the job's own name.
- **Fail-closed still means the whole folder.** If any one document cannot be assembled, nothing at all is written and the refusal names the document it stopped on — a folder silently missing a document is worse than no folder.
- **ADR 0027 is narrowly revised:** Hand off no longer acts on the open document and names it; it acts on a chosen set and names each. Everything else in 0027 — what is out, what is internal, what is never included, the ASCII names, the index-and-manifest-in-one-file — is untouched.

**Two consequences of the job meeting ADR 0021 are answered here rather than worked around.** The engine requires the document's own Format to VOUCH for the set being assembled, so **every Format a Long-video job may hold declares that job's set**: a Short document really does have its own sections, packaging and deliverables and really does produce these files, so the declaration is true rather than a fiction, and the engine's guard keeps doing its real job. And **the report now sees that refusal before the button** — `publishPreflight` checks it in the engine's own words with the engine's own id, because a refusal the report cannot see is exactly the gap `FR-U059` exists to close.

### §4 — A marked short becomes its own Short document

The item ADR 0023 logged as deferred, in those words, and ADR 0029 sequenced here.

**It is a COPY, made once, on purpose, by the writer** — deliberately not a live projection. The moment the Short document exists it is an ordinary document the writer edits, and nothing keeps it in step with the section it came from; a document that silently rewrote itself when the script moved would make its own edits unsafe.

**What travels, and why each thing lands where it does:**

- **The words** — the marked section's title and body, verbatim. That is what carries the DURATION: the same words at the same clock give the same figure to the second, and a test asserts the two are equal rather than assuming it.
- **The hook**, when one is written, as the new document's FIRST beat, under the target Format's OWN opening slot — role and label together. "Cold open" is the Short Format's word (ADR 0002), and calling the beat "Hook" printed "COLD OPEN Hook" over the hook text and "Hook" again over the marked section, which is the duplication ADR 0026 refused in the outline. A short with no hook written gets no empty beat, which is why the no-hook duration is exact.
- **The title, the cover line and the caption** into the new document's own PACKAGING (ADR 0024) — the title as its chosen title candidate, the cover line as its chosen thumbnail-text candidate, the caption as its description. Each lands in the field of the same name and the same meaning, which is R9's own reason for adding the two fields in the first place.

**What does not travel, deliberately:** the script's brief (it is the JOB's, and the new document is in the same job, so it already has it — §1), its comments, its links to the job's materials, its held beats, its cuts and its versions. A promotion is not a duplicate — `duplicateDocument` is that, a different act with a different ancestry — and copying an anchored record onto words in a different document would make anchors pointing at nothing.

**Nothing is removed.** The marked short stays marked, its plan stays written, and the script is not touched at all.

**It does not leave the document you are in.** Every other "make a document" act in the studio lands you in the new one; this one READS the document you are looking at, and a writer making three shorts in a row does not want to be thrown into each. Landing elsewhere would also put unsaved script edits behind a crash backup for no reason the writer asked for. The new document appears in the tree and the notice offers the way to it.

**Where it came from is recorded** (`ancestry: { kind: 'short', … }`, naming the document AND the section), so the studio can say "already a document" beside a short that has one — **greyed, never hidden** (ADR 0013) — without storing anything on the script. It is read from the documents themselves, so deleting the Short document makes its section promotable again with nothing to clean up. A `.ktb` import re-points both ends at the imported copies' fresh ids, because otherwise the fact would silently go stale and the writer would make a second copy.

**Which Format it becomes is pack DATA** (`DeliverablesProfile.shortDocument`), so nothing in core or in the studio knows the id `format.short-video` by name, and a profile that declares none simply offers no promotion.

## Consequences

- `document.projectId` still owns membership and `Project.documentIds` is still validated order (ADR 0012/0016). `.ktb` carries the project record whole, so the job's brief travels with it.
- The tutorial project keeps its seeded brief on its Script document, and therefore demonstrates the read-forward path in the shipped product rather than only in a test.
- Ordinary content exports are unchanged. The Brief still never travels into one.

## Not included, deliberately

- **Project-level Packaging.** ADR 0029 answered it and the answer is no. This does not re-open it.
- **Project-shared Materials.** Decided and built since by ADR 0259 point 4, by this ADR's own read-time rule and without its lift: an older material is read as the project's from the page that stores it, and the first write does not move it.
- **A second brief anywhere.** A document cannot have its own brief that differs from the job's; the field on disk is inert residue, not a per-document override.
- **Keeping a promoted Short in step with its section.** Refused above, with the reason.
- **Any other project type gaining `documentNodes` or a `job`-scoped item.** Both fields exist; only the Long-video and tutorial types declare them.
- **Remembering the chosen scope between hand offs.** ADR 0027 already logged remembered tick choices as out; the document scope is the same posture.

## Addendum (2026-08-24) — the scope's grain, stated rather than implied

The 2026-08-24 boundary audit (ADR 0109 records pass) found §3 describes the Hand-off scope only in terms of documents and never states the refusals the old NOW boundary carried. Stated here so they cannot be lost: **the scope's unit is the DOCUMENT.** No per-SECTION scope, no per-DELIVERABLE scope, no per-FOLDER scope — the tick-list already governs items; a second, finer scope axis would give one fact two homes. And on promotion: **there is no "re-promote" action** — the greyed "already a document" row IS the whole mechanism, and a second copy of the same Short is never offered. (Per-recipient PRESETS, ADR 0103, are a named subset of the same tick-list, not a finer scope — consistent with, not an exception to, this rule.)
