# ADR 0029 — One project is one video's job

- **Status:** Accepted. One part is superseded: **ADR 0135** (2026-08-27) cut Duplicate, and with it the cap check that this ADR's addendum A2f added. D1 itself and the rest of this ADR stand. _(Supersession written back 2026-09-11, ADR 0221 rule 2.)_
- **Date:** 2026-08-17
- **Decision:** D1, approved by the owner on 2026-08-17 (`NOW.md`, "The owner's decisions, D1–D8")
- **Phase:** enforcement builds in **N3**; the re-homing builds in **N8** (`roadmap.md`)
- **Builds on:** ADR 0012/0016 (a document's `projectId` owns membership; `Project.documentIds` is validated order), ADR 0023 (a project is a workspace you open, typed projects as pack DATA), ADR 0024/0025/0026 (the document-owned Packaging, Deliverables and Brief records), ADR 0027 (Hand off acts on the open document)
- **Supersedes:** nothing. It **answers** a question ADR 0023 left open and `NOW.md` carried as "OPEN, with a recommendation" from 2026-08-16 to 2026-08-17.

## The question

ADR 0023 made a project a workspace with a tree, and gave the Long-video type one
seeded Script. It did not say whether a project may hold a **second** script, and the
tree was built as though it might: the node is called "Documents", `File ▸ Add
document` offers every Format, and promoting a marked short into its own Short
document was logged there as future work.

`NOW.md` carried the question in those words — *"does a project hold one script or
several?"* — with a researched recommendation attached and the plain note that it was
"Not built. Not authorized… needs its own ADR." The register's gap analysis classified
it as item 14: **the open decision itself**, not a missing feature.

## The decision

**A project is one video's JOB: the script, plus what is cut from it. Exactly one
Script per Long-video project. A follow-up video is a NEW project.**

Three parts, and they are separable:

1. **The script is one.** A Long-video project seeds exactly one Script and never
   offers a second. This is the part N3 builds.
2. **The job is wider than the script.** Shorts, a newsletter version and drafts are
   documents cut FROM that script and belong in the same project. `File ▸ Add
   document` keeps offering every other Format, unchanged.
3. **A follow-up video is a new project**, not a second script in this one.

## Why — the evidence, which was already on record

Every serious tool in this trade has at least two levels, and **the job is the upper
one**:

| Tool | Upper level (the job) | Lower level |
| --- | --- | --- |
| Final Cut Pro | library | project (one timeline) |
| Premiere Pro | Production | component project |
| DaVinci Resolve | project | timelines |
| Descript | project | compositions |
| Scrivener | project | documents |

Apple's own words are the clearest: a library is *"a self-contained unit of work such
as a production or a job"*, a project *"corresponds to an edited sequence in the
timeline"*, and one wedding's content *"can be used for many different types of
deliverables"*. **Final Draft's Vault is the most prescriptive and states this exact
recommendation**: a Project is *"a folder for all of your work on a specific piece,
regardless of format… 10 different drafts, images, video files, PDFs"*.

And a follow-up is always a new container. Apple: a library holds *"all the footage
for producing a single episode"*. Final Draft keeps one `.fdx` per episode with the
series bible as a separate **sibling** document.

**The cautionary tale runs the other way, and it decided the shape.** Adobe let the
Premiere project grow into the job, it got too heavy, and they pushed the whole
hierarchy down a level — *"what used to be a single .prproj file is now a Production
folder"*. Of the two failure modes, a container that is too big costs save and backup
time; a container that is too small costs search, and links that cannot cross the
boundary. **Nobody has a good fix for the second**, which is why the job — not the
script — is the container.

**What makes a wide container safe is not a smaller container.** Scrivener allows
many books in one project and answers the output question with a **compile group**: a
selectable subtree that becomes one output. Ulysses does the same from the other
side — a Project there *"is actually a standalone library"* that hides everything
else. Final Draft is the live example of the tension left deliberately unresolved:
the `.fdx` is one episode while the Beat Board inside it is documented as holding
*"the arc of a show season or even a series itself"* — **they did not force the two
scopes to match**, and neither does this.

## What follows from it, and when

Four things sit at PROJECT level in the tree today while their records are
DOCUMENT-owned: **Brief, Packaging, Deliverables** and **Hand off**, which acts on
the open document. With one seeded document that is invisible; with two it is
ambiguous, because clicking "Packaging" shows whichever document happens to be open
and nothing says which.

- **The Brief moves to the project.** One idea for the video, inherited by everything
  cut from it. It is the only record genuinely in the wrong place.
- **Packaging and Deliverables stay per document**, and are shown UNDER each document
  in the tree so the target is never ambiguous. A Short published to YouTube has its
  own title and its own edit needs; they are already in the right place, only in the
  wrong position in the tree. **The question "should Packaging be project-level?" is
  hereby answered, and the answer is no.**
- **Hand off gains a chosen scope** — the whole job, or one document. That is
  Scrivener's compile group applied here, not a new idea.

**Only part 1 builds now.** N3 (this sequence's authorized item) enforces the single
Script and nothing else. **The re-homing — moving the Brief, re-parenting the tree
nodes, and Hand off's scope — is scheduled for N8 and must not be built before it**;
moving the Brief is a persistence change and the tree changes with it.

## How the single Script is enforced (N3)

- **It is pack DATA, like everything else about a project type** (ADR 0002, ADR 0023).
  `ProjectType` gains `singleDocumentFormatIds` — the Formats a project of this type
  may hold at most one of. The Long-video type declares `format.long-video`; the blank
  type declares nothing, so a plain project is unaffected.
- **The row is GREYED, never hidden.** `File ▸ Add document ▸ Video script` stays in
  the menu and disables itself once the project holds a Script, which is the command
  registry's own rule for a command that does not apply (ADR 0013). Hiding it would
  make the writer wonder where it went; greying it says the limit exists.
- **Nothing on disk is rewritten and nothing is deleted.** A project that already
  holds two Scripts — which nothing in the shipped build prevented — keeps both, keeps
  working, and is simply not offered a third. This is ADR 0023's lossless-migration
  rule applied to a limit rather than to a node.
- **Seeding is unchanged.** The Long-video type already seeded exactly one Script;
  this makes the intent enforceable rather than accidental.

### Addendum — the third surface: Duplicate (A2f, 2026-08-20)

The enforcement above named ONE surface, `File ▸ Add document`. But **three** File-menu
acts make a document of a chosen Format, and all three have to obey the same limit.
`Move to` gained its greying when ADR 0049 §2 re-homed it (a destination that already
holds its Script is greyed with the Add row's sentence). **`Duplicate` was never put
behind the limit** and minted a second Script freely — the owner found one project
holding three `Video script` documents (`Script`, `Script (copy)`, and a renamed
duplicate), created by pressing Duplicate during the F6 acceptance walkthrough. This was
a plain gap in the N3 enforcement, not a new decision: the rule set above is unchanged,
and the fix simply extends it to the surface it always covered in spirit.

`File ▸ Duplicate` now greys when the open document's Format is at its project's
document limit, reading the **same `formatsAtLimit` seam the Add rows read** — against
the open document's own Format id, a new `formatId` companion to `formatLabel` on the
command context — and showing the Add row's own sentence, so the two can never drift to
two spellings. All three document-making surfaces now answer the one-Script question the
same way, from one seam. Because every route to Duplicate runs the registry command
(the menu bar, ⌘D, the command palette and the tree's right-click all check
`commandEnabled` before running), the four routes are covered at once with no per-surface
work. `apps/studio/src/app/oneScript.test.ts` proves Duplicate refuses exactly where Add
refuses — same state, same sentence — and stays enabled for a Format the project does not
cap (a Short, while the Script is at its limit). The stray documents already on the
owner's disk keep working and are the owner's to delete; nothing is rewritten. Closes
OPEN-QUESTIONS A2f.

**Dated note, 2026-08-27 (ADR 0135 — owner ruling, refines not reverses):** this ADR's
model stands, and its "no extra documents" reading is REFINED by `standaloneCreation`,
a per-Format pack flag: a project holds the script and the documents RELATED to the one
video's job, and an original Short (planned alongside the episode, shot with the video)
is related by production, not derivation — so the Short is the one Format still
creatable from scratch. The generic `File ▸ Add document ▸ <any format>` list this ADR's
enforcement section names is gone, and **Duplicate and Move to were cut outright — the
acts, every route — so the A2f addendum above and its `oneScript.test.ts` pins died with
Duplicate** (the `formatsAtLimit` seam itself lives on under the surviving "Add a Short"
row). Full record: ADR 0135.

## Consequences

- The tree, the records and `.ktb` are untouched by this ADR. `document.projectId`
  still owns membership and `Project.documentIds` is still validated order (ADR
  0012/0016).
- `File ▸ Add document` still offers every other Format inside a Long-video project,
  which is the point: the job is wider than the script.
- A writer who genuinely wants two scripts makes two projects, and the studio says so
  by greying one row rather than by refusing after the fact.

## Not included, deliberately

- **The re-homing itself.** The Brief stays document-owned until N8, and the tree keeps
  showing Packaging and Deliverables at project level until then.
- **A project-scoped Hand off.** It still acts on the open document and names it
  (ADR 0027); the chosen scope is N8's.
- **Promoting a marked short into its own Short document.** Logged as deferred by ADR
  0023 and sequenced into N8; N3 adds the per-short fields it will carry, not the
  promotion.
- **Project-shared Materials.** Still an open owner question, untouched here.
- **Any other project type gaining a limit.** The field exists; only the Long-video
  type declares one.
