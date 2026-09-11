# ADR 0026 — The Brief, the target, the outline, the sponsor read, and used-versus-unused research

- **Status:** Accepted
- **Date:** 2026-08-16
- **Phase:** Phase 4 of the long-video build-plan ledger (`docs/_archive/2026-09-11/long-video-project-buildplan-WORKING-2026-08-16.md`, archived 2026-09-11, §4d, §5.3, §7)
- **Builds on:** ADR 0023 (the project environment and its tree), ADR 0024 (Packaging — the record-ownership decision this one reapplies, and the FTC line this one pairs with), ADR 0025 (Deliverables), ADR 0015 (the speaking clock), ADR 0020 (exact Material-passage links), ADR 0008 (a capability ships with its complement)
- **Supersedes:** nothing. ADR 0011's explicit save, ADR 0012/0016's lifecycle, ADR 0013's containers and ADR 0021's packet engine are all untouched.

## The decision

Five small things, at the two ends of the pipeline that were still empty — the setup
before a script and the research discipline beside it:

1. **The Brief node is built.** Four optional plain fields: the one idea · who it's for ·
   what they should do · the angle. The one idea pins to the promise strip.
2. **A script can carry a runtime TARGET.** A goal in minutes becomes a word budget —
   `minutes × wpm × 0.85` — read out live against the words written. The pace is the
   Format's own speaking clock unless the writer sets their own.
3. **The outline says what a beat IS.** The tree's Sections rows — the outline since ADR
   0023 — now carry the section's ROLE as a plain qualifier, and a section's role became
   something the writer can set.
4. **"Sponsor read" is a role in the Video script Format,** declared as pack DATA and
   deliberately not seeded into a new script. Packaging states, as a plain fact, whether
   the script marks one.
5. **Materials say what has been USED and what has not,** derived from the links that
   already exist, and a source now carries two more light fields: the direct quotation
   and its rights.

Nothing here writes, ranks, scores or judges. No AI. Nothing gates writing.

## Where the records live, and why that is not a new decision

`StudioDocument.brief` and `StudioDocument.target`, both optional, both residue-free,
read through `briefOf` and `runtimeTargetOf`. This is ADR 0024's decision applied for the
third time rather than re-taken: **the writer types into these fields, so ⌘Z inside one
has to undo THAT and not an unrelated manuscript edit** — the shell claims ⌘Z in text
fields because the provider's ledger covers every field the writer types into. Document
ownership buys one undo route, the dirty mark, crash backup, explicit Save, History,
Cuts, Duplicate/Trash/Move and `.ktb` in one line, with no second persistence model.
ADR 0011 is untouched: there is still no autosave.

The Brief node is a PROJECT-tree row whose view acts on the OPEN document and names it,
exactly as Packaging does. **Whether a project holding several scripts should share one
brief is the same open owner question as project-level packaging**, and it is
deliberately not settled in passing.

## The Brief

**The fields are DATA** (`packs/briefProfiles.ts`, named by `ProjectType.briefProfileId`).
A brief is a bag of text keyed by field id; core knows no field name at all. A project
type that declares no brief profile shows no Brief node, the same rule an undeclared
packaging destination follows.

They are not invented. The creative brief has a settled canon — the IPA's *The Best Way
for a Client to Brief an Agency*, the Young & Rubicam Creative Work Plan, and Saatchi &
Saatchi's **single-minded proposition** — and each field carries the trade's own name for
it in its help line, so the borrowing is visible:

| Field | Plain label | The trade's name |
| --- | --- | --- |
| `key-message` | The one idea | single-minded proposition — "a single-minded brief contains only one key message" (IPA) |
| `audience` | Who it's for | target audience |
| `call-to-action` | What they should do | call to action (IPA: behavioural objective; Google ABCD: "Direction — ask them to take action") |
| `angle` | The angle | **journalism's** angle — the perspective a telling takes (Poynter) |

**"Angle" is a deliberate choice and is flagged here.** It is not a creative-brief field;
it is journalism's. The advertising brief's nearest field is *insight*, which asks a
different question — the audience truth, not the way in — so the two are not conflated.

**Three near-universal brief fields are deliberately left out:** OBJECTIVE (the IPA
reports it as the element most marketers and agencies rank critical), TONE OF VOICE and
MANDATORIES. This phase ships the four the build plan names, and a brief that asks for
seven things is a form to be cleared rather than a note to yourself. The omission is
recorded in the pack so it reads as a decision, not a gap; adding one later is a line of
data.

**It is never a gate.** Every field is optional, an empty brief is a good brief, and
nothing refuses to open, write, package or hand off a script because of it. Nothing reads
a brief back to say whether the script "matches" it — that is the fake measure ADR 0004
forbids, and ADR 0024 already refused exactly it for titles (`FR-U142`).

## The target

`{ minutes, wpm? }` — two numbers, one optional, and "no target" is an **absent record**,
never a stored zero.

- **The budget is `minutes × wpm × 0.85`.** The 0.85 is a chosen allowance for the
  pauses, breaths and beats a read has and a page does not. It is a round number, said to
  be one, and the sentence that explains it rides with every place it shows (ADR 0004),
  in the same posture as `runtime.ts`'s per-kind factors — chosen, not fitted.
- **The pace is the Format's own speaking clock** (150 wpm for the video formats, ADR
  0015), overridable by the writer. It is stored only when overridden, so clearing it
  goes back to following the Format. Every timing tool that exists exposes this number;
  hardcoding it would be the invention.
- **How long the script currently plays is not recomputed** — it is the same
  `documentPlayableRuntimeMinutes` the status bar, the chapters and the shot list read.
- **It never gates anything.** No writing tool blocks at a target (Scrivener's Project
  Targets, Ulysses' Goals, GOV.UK's character count all refuse to), and neither does this.
  Going over is stated in words: "1,260 / 1,020 words · 240 over".
- **Homes:** the goal is SET in Properties ▸ Inspector, on the Document card beside the
  clocks; it is STATED in the status bar beside the length, which is where Scrivener and
  iA Writer both put theirs. The status bar already echoes the length the Inspector
  shows, so this is the existing convention, not a second home.

## The outline is the sections

The outline is not a new surface. It has been the tree's Sections rows since ADR 0023,
and it is a **projection of the real sections** — the rule Scrivener's Binder / Corkboard
/ Outliner all obey ("the three are always linked"), and the one Final Draft's Beat Board
breaks by keeping a second object that needs a sync step. Adding a beat is adding a
section; reordering the outline reorders the script, through the drag and the Move-up /
Move-down pair the binder already shipped.

What this phase adds is the one fact an outline was missing: **what each beat IS.** The
role shows as a plain qualifier beside the title — Scrivener shows Label and Status as
plain words in its Outliner — and only when the writer's title says something different,
so the outline never reads "Hook Hook" down the page. That is the same rule the
manuscript's own section marker already follows.

**A section's role became settable** (Properties ▸ Inspector, a plain `<select>` of the
Format's own slots plus "No role"). It had to: a Format can now declare a role that a new
script does not start with, and only the writer can say which beat that is. A role a
section holds but its Format no longer declares is kept as its own option rather than
silently dropped.

## The sponsor read

`SectionSlot.seed?: boolean` is new in core: `false` means "this Format knows this role,
but a new document does not start with one". Most videos have no sponsor, and seeding an
empty "Sponsor read" beat into every new script would be the studio deciding something
about the writer's video. Every slot written before this field is seeded, so no existing
Format changes.

**There is no standards body behind the label.** "Sponsor read" is accurate creator
vernacular; the citable industry term is the IAB Podcast Playbook's **host-read ad**, and
the genuinely standard vocabulary is the placement one (pre-roll / mid-roll / post-roll),
which this phase does not build. The label is the ledger's own word and the hint says
what the FTC requires.

**It pairs with ADR 0024's FTC line, and the pairing is factual, not a warning.**
Packaging states whether this script marks a sponsor read and names the sections. It never
blocks a publish, never scores anything, and never writes a disclosure for the writer. The
reason it says the disclosure belongs in the spoken words is the FTC's own: 16 CFR
255.0(f) requires a disclosure to be in the same modality as the claim, and *The
Endorsement Guides: What People Are Asking* answers our exact case — a disclosure in the
YouTube description "is not enough on its own because consumers can easily miss
disclosures in the video description".

## Used and unused research

This is Coverage read from the other end, and the two ship together (ADR 0008): Coverage
answers "does this section rest on a source?", usage answers "have I used this?". One
record, one union, de-duplicated the same way — a coarse Material↔Section link, or a fully
attached exact passage link (ADR 0020), into a section that is still in the document.

**The pattern is Final Cut Pro's, not a note-taking app's, and that is a finding worth
recording.** No reference manager or writing tool ships this: Zotero has declined it
repeatedly and its long-announced "Document Collections" never shipped; Scrivener,
Obsidian, Roam, DEVONthink, Notion, Ulysses, EndNote, Mendeley and Citavi have only the
POSITIVE half at best. The video editors have it and name it: Final Cut's browser filter
says **"Unused"** and its "Used Media Ranges" draws a line on the row; Resolve and Premiere
carry a Usage count. So this ships in that shape — a **filter** (All · Used · Unused), a
**per-row mark**, and a **count** — and it borrows Final Cut's word.

The words the note-taking tools do have are deliberately NOT borrowed: "orphan",
"unlinked mentions", "unlinked references" and "unfiled" each already mean something about
a LINK GRAPH, and using one here would mislabel the feature.

It is derived from the links, never from a box the writer ticks — every shipped
implementation derives it, and every hand-maintained approximation is documented as
breaking the moment the writer forgets. It is presence, never a verdict (ADR 0004): the
panel says in plain words that unused is not a fault, because research that changed your
mind still did its work. Usage is scoped to the open script, as Final Cut scopes it to
the open project.

## What a source now records

Two optional, residue-free fields on `MaterialItem`, both borrowing standard names rather
than inventing them:

- **`quotation` — "Direct quotation"** (`FR-U166`): what the source actually said, word
  for word. Kept apart from the notes field, which is the writer's own working text and
  gets rewritten. Citavi's own type name is *direct quotation*, defined as copied word for
  word, and the same rule holds here: it is not tidied. Recording what was said is not
  checking whether it is true.
- **`rights` — "Rights"** (`FR-U250`): licence, permission, embargo, in the writer's own
  words. "Rights" is shared by Zotero, Dublin Core (`dcterms:rights`) and IPTC/XMP, whose
  fuller name — *rights usage terms* — is exactly what this holds: free-text licensing
  parameters. Free text on purpose: a machine-readable licence identifier is a different
  field and would imply the studio checks it. Nothing reads this to permit or refuse
  anything.

**Rights do not travel with a quote** (`FR-U251`) and the retained copy is not attached to
a quote card. Those remain unbuilt and are named in the Feature Register so the gap stays
visible.

## Not included (deliberately)

- The idea inbox and swipe file (`FR-U011`) — logged, still deferred by ADR 0023.
- Read-aloud, reader-state and formatting marks — logged by the ledger, not built.
- Session targets, deadlines, per-day figures and project-level targets. Scrivener has all
  of them; this ships the one number the ledger names.
- Any judgement of a brief against a script, of a title against a script (`FR-U142`), or
  of research against a draft. Used/unused is presence; it is not a "gap audit" verdict.
- Placement vocabulary for a sponsor read (pre-roll / mid-roll / post-roll), ad-length
  fields, and any disclosure the studio writes for the writer.
- A licence identifier, a rights validator, or anything that reads `rights` to allow or
  refuse an action.
- Brief fields beyond the four (objective, tone, mandatories) — a data change, not a code
  change, if they are ever wanted.

## Two defects found in the walkthrough, and fixed

1. **A role change never reached the canvas.** `canvasSignature` — the echo guard that
   stops the page rebuilding on its own edits — covered id, title and body but not the
   ROLE, which is drawn beside the heading as the section marker. So marking a sponsor
   read left the fingerprint unchanged, the patch was skipped, and the page kept the old
   marker. It could not happen while roles were fixed at creation. The role is now in the
   fingerprint, and both echo sites take it from the role-carrying snapshot; a section with
   no role reads identically to one written before roles existed.
2. **An Arabic section title sat behind the section tools.** `.ed-section-tools` is
   absolutely positioned over the heading's inline-end corner — which is exactly where an
   RTL title STARTS, so the writer could not see their own heading. The heading now keeps a
   standing gutter for the tools rather than one that appears with them, so a title never
   jumps when the caret enters the section.

## Consequences

- One more optional document field pair, and two more optional fields on a Material. Every
  one is residue-free and tolerantly read, so nothing on disk is rewritten and no document
  fails to open because of them. `.ktb` carries all of them through the same tolerant
  readers rather than a second, differently strict copy of the rules.
- `createDocument` filters on `seed`, so a Format may now declare roles a new document does
  not start with. The Production Packet's structure projection still reports the template
  as it did; `seed` is a document-creation fact, not a fact about a document's structure.
- The promise strip now shows three things (idea · title · hook), each read live from its
  own source and each bidi-isolated.
- The Feature Register moves `FR-U015`, `FR-U143`, `FR-U166`, `FR-U179`, `FR-U233` and
  `FR-U250` with their bounds stated, and leaves `FR-U011`, `FR-U142`, `FR-U251` and
  `FR-U059` exactly where they were.
