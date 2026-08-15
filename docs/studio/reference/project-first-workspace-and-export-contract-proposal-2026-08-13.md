# Project-first workspace and export contract — owner proposal

_Recorded 2026-08-13 after owner discussion. This is a durable candidate contract and next-session decision gate. It does not silently supersede ADRs 0012, 0013, 0016, or 0021. A future implementation session must compare it against those decisions and current working software, adopt the aligned parts through a narrow ADR, and explicitly resolve any conflict before changing product behavior._

## Owner intent

The owner’s desired mental model is:

- Katib Studio always has one active Project.
- One `.ktb` represents one complete Project, not the whole Library and not one isolated document.
- A Project contains multiple documents, possibly of different Formats.
- Creating a blank document chooses its Format.
- Repurposing creates a new, editable document of a chosen target Format and records its relationship to the source document.
- A writer can still begin immediately without being forced through a Project setup ceremony.
- Project transfer, individual content export, production handoff, and whole-Library backup remain distinct promises.

## Recommendation in one sentence

**A Katib Project is one finishable, handoff-ready body of coordinated work; every document belongs to one, while Katib creates the simplest Project invisibly when the writer wants to begin immediately.**

## Why this is clearer than the current optional-Project model

Projects should not behave like optional folders placed around otherwise ownerless documents. Project ownership matters to shared Materials, document relationships, derived outputs, Production Packets, assets, history, Trash, and portable `.ktb` copies.

The clean invariant is:

> Every document has exactly one Project owner.

This does not require a mandatory setup wizard. The current `Writing` scope can become an ordinary automatically created Project, presented as **Quick Drafts** or **Inbox**. The writer can enter it in one click and may leave work there indefinitely.

This preserves both values:

1. No document or deliverable has ambiguous ownership.
2. Writing can start immediately.

## What a Project means to a writer

A Project is the smallest collection of work that shares a purpose and that the writer would naturally finish, hand off, archive, move, or delete together.

It is not defined rigidly as a topic, week, campaign, or objective. Any of those may describe a Project when they create one coordinated production effort.

Use two practical tests:

1. **Shared-context test:** do these documents need the same sources, audience, decisions, terminology, or production context?
2. **Shared-lifecycle test:** would the writer naturally hand off, archive, move, or delete them together?

If both answers are yes, the documents probably belong in one Project.

### Examples

| Work | Recommended boundary |
|---|---|
| One YouTube episode, three extracted Shorts, and its newsletter | One Project |
| A product-launch campaign across video, email, Instagram, and LinkedIn | One Project |
| Five unrelated posts made during the same week | Separate Projects or Quick Drafts; the week alone is not a meaningful boundary |
| An ongoing theme such as “AI education” | Usually too broad for one Project; later use a Collection, Series, or tag above Projects |
| A coordinated four-week series with one argument, source set, and handoff | One Project can be appropriate |
| One quick standalone social post | A lightweight Project created invisibly inside Quick Drafts |
| An ongoing show with unrelated episodes | Usually one Project per episode; the show or season can later group Projects |

The strongest rule is:

> A Project should be bounded enough to finish.

## Recommended Project contents

```text
Project
├── Brief
├── Documents
│   ├── Long video
│   ├── Short
│   ├── Newsletter
│   └── Other installed Formats
├── Shared Materials
├── Document relationships
├── Deliverables
├── History
└── Trash
```

### Project brief

The brief is short shared orientation, not another manuscript and not a bureaucratic form:

- purpose;
- intended audience;
- what the audience should understand, feel, or do;
- channels or intended Formats;
- deadline when relevant;
- important invariants that should stay consistent across outputs.

### Documents

Every document is a first-class editable piece with its own Format. A Short, Newsletter, or Long video may start from blank. No Format is required to originate from another Format.

### Shared Materials

Project research, links, interview notes, source records, terminology, and later assets or rights information live here when several documents need them. Document-private Materials may remain document-owned when they should not be shared.

### Document relationships

Katib should distinguish these relationships explicitly:

- **Independent:** created from blank.
- **Derived:** repurposed from another document.
- **Sibling:** shares a Project but did not derive from the other document.
- **Duplicate:** a new independent copy with recorded ancestry.
- **Branch:** an alternate direction from a known point in History.

Being in the same Project does not automatically mean one document came from another.

### Deliverables

Production Packets, editor handoffs, rendered scripts, source sheets, and channel-ready bundles belong in a Project-level Deliverables view. A Deliverable records exactly which documents and shared inputs it used.

## First-use journey

### Home

Katib opens to:

- Recent Projects;
- New Project;
- Open `.ktb`;
- Quick Draft.

The loose global document list is no longer the primary mental model. Library search can still search across Projects.

### New Project

Ask for only:

1. Project name.
2. Optional purpose.
3. How the writer wants to start.

Starting choices:

- Long video;
- Short;
- Newsletter;
- Blank Project;
- Import existing writing.

Choosing a Format creates the first document and opens it immediately. Do not create a meaningless default document before its Format is known.

A Project template may create a default document because the template already declares the Format. Examples: **YouTube episode**, **Newsletter issue**, or later **Campaign**. Templates must remain data-driven rather than hardcoded into the shell.

### Quick Draft

Quick Draft creates a document in the automatic Quick Drafts Project. The writer selects the Format in one step and starts writing. No Project form appears.

This makes “every document belongs to a Project” an internal invariant rather than a burden placed on the writer.

## Inside an active Project

Only one Project is active in the Studio at a time. The Navigator gains a Project level while the manuscript remains central:

```text
PROJECT: Course Launch

Overview

DOCUMENTS
  Long video — Why this course exists
  Newsletter — Launch announcement
  Short — The central misconception
  Short — Before and after

MATERIALS
  Customer interviews
  Research report
  Product notes

DELIVERABLES
  Editor packet
  Launch package

TRASH
```

Opening another document should feel like opening another file in Scrivener, VS Code, or an Adobe Project—not like leaving the workspace and returning to a global Library.

## Adding a document

The `+` action beside Documents offers:

### New blank document

Choose a Format, then create an independent document.

### Repurpose an existing document

1. Choose the source document.
2. Choose the target Format.
3. Katib creates a new editable target document.
4. The source remains untouched.
5. The new document visibly records its source relationship.
6. Later source changes mark the derivative as potentially outdated.

Repurposing must never overwrite the source, must never be required, and must never silently rewrite an already edited derivative.

When the source changes, Katib should offer factual actions:

- compare with the source change;
- update selected portions;
- create a new proposal;
- acknowledge and keep the derivative unchanged.

### Import

Import TXT or Markdown now, and later supported formats such as DOCX, directly into the active Project.

## `.ktb`: what it is and who opens it

### User-facing answer

`.ktb` is Katib’s editable portable Project format. Katib Studio is the application that understands the complete Project—documents, relationships, Materials, History, Takes, Cuts, comments, and other Studio state.

Sending a `.ktb` to another Katib user is the equivalent of sending an editable Project copy.

### Technical clarification

The current `.ktb` v1 is structured JSON, so a text editor can inspect it. That does not make a text editor a useful `.ktb` application: it cannot interpret or safely edit the Project’s relationships and invariants. Future `.ktb` versions may become ZIP-based once binary assets arrive.

Katib should publish and version the `.ktb` schema so the format is not a secret lock-in mechanism. Other tools could support it later, but Katib is currently the authoritative consumer.

### Live work versus portable copy

In the browser architecture, the live working Project remains in Katib’s internal local database. `Open .ktb` safely adds and opens a Project copy; `Save Project Copy` writes a `.ktb`. The external file is not silently modified while the writer works.

A future desktop application may safely support a more literal open/save file experience. The user-facing mental model can still remain “open this Katib Project” without pretending the browser has a durable live file handle.

## Four separate export promises

Katib should not use one ambiguous **Export** command for four different jobs.

| Promise | Purpose | Recommended carrier | Primary recipient |
|---|---|---|---|
| Save Project Copy | Continue editing in Katib elsewhere | `.ktb` | Writer or Katib collaborator |
| Export Document | Use one document outside Katib | DOCX, PDF, HTML, Markdown, TXT, or format-specific output | Editor, publisher, teleprompter, or writer |
| Production Packet | Perform a particular production job | A recipient-specific ZIP/folder or read-only handoff view | Video editor, producer, publisher, etc. |
| Full Project Archive | Leave Katib with a complete human-readable record | ZIP folder with open formats and a manifest | Writer, organization, archivist |

Whole-Library backup is a fifth separate promise: it backs up every Project and must not be disguised as one Project `.ktb`.

## Best individual document formats

No single external format serves every production need. Export from one canonical document into several purpose-specific representations.

### DOCX — collaborative editing

Use DOCX when a human collaborator needs to edit, comment, or use tracked changes in Word, Google Docs, or compatible software. DOCX is an ISO-standardized Open XML package made of related document parts. It is the practical collaboration format, not the canonical Katib Project.

Katib’s later DOCX round-trip must preserve comments and stable ranges rather than flattening them silently.

### PDF — fixed reference and approval

Use a tagged, searchable PDF when layout and page references must remain stable. PDF is appropriate for “this is the approved reference version,” printing, review, or archive. It is poor for structured round-trip editing.

For long-term archival exports, PDF/A is the preservation-oriented PDF family. Accessibility still requires correct tagging, reading order, fonts, and Unicode mappings; merely using a `.pdf` extension proves none of those qualities.

### HTML — immediately readable packet index

Use a self-contained HTML index as the front door of a Production Packet or Full Project Archive. It opens in ordinary browsers, supports navigation, bidi text, tables, and links, and can explain what every included file is for.

HTML should not be the only copy of the content; pair it with durable data and document formats.

### Markdown and UTF-8 plain text — durable textual escape hatch

Use Markdown for readable structured text that remains useful without Katib. Use UTF-8 TXT for autocue, simple ingestion, and maximum textual portability.

These formats cannot carry all Katib semantics by themselves, so the archive also needs a manifest and relationship data.

### CSV — production lists

Use UTF-8 CSV with a header row for simple tabular handoffs such as Reels, source lists, chapters, cues, or asset registers. CSV has a registered `text/csv` media type and broad spreadsheet support.

CSV should carry stable IDs in addition to human labels. Because applications interpret CSV details differently, Katib must quote fields correctly, declare UTF-8, prevent spreadsheet-formula injection, and also provide a human-readable HTML view.

An optional XLSX can later present richer formatting or several sheets, but CSV remains the simpler durable interchange copy.

### JSON — machine-readable manifest, not the main human handoff

Use versioned JSON for manifests, stable IDs, relationships, provenance receipts, and checksums. Do not make a producer read raw JSON to understand the packet.

### WebVTT and SRT — only after real timing exists

WebVTT is a W3C timed-text format for captions, subtitles, chapters, descriptions, and other time-aligned metadata. SRT remains widely accepted by video tools and platforms.

Katib must not generate either format with invented timestamps. Before recorded timing exists, export an untimed transcript or caption draft clearly labeled as untimed. Once real audio or confirmed scene timing exists, generate WebVTT and SRT from the same timing records.

### Original assets

Images, audio, video, fonts, and other binary assets should travel in their original formats when rights allow. Generated proxies or previews never replace the protected original.

## Recommended Production Packet

A Production Packet is not “the whole Project.” It is the smallest recipient-specific bundle that enables a real job.

Example for a future long-video editor:

```text
Project-Name_editor-packet_2026-08-13.zip
├── 00-START-HERE.html
├── 01-script
│   ├── master-script.docx
│   ├── reference-script.pdf
│   └── autocue.txt
├── 02-editorial
│   ├── structure.html
│   ├── reels.csv
│   └── held-beats.csv
├── 03-sources
│   ├── source-sheet.html
│   └── sources.csv
├── 04-assets
│   └── original files when included and permitted
├── 05-captions
│   ├── captions.vtt only when real timings exist
│   └── captions.srt only when real timings exist
├── manifest.json
└── freshness-receipt.json
```

The actual first packet must be decided with one real recipient. The example above is a candidate, not an accepted recipe.

### `00-START-HERE.html`

This is the human front door. It states:

- Project and packet name;
- intended recipient and job;
- generation time;
- source documents used;
- whether the packet is current or known to be outdated inside Katib;
- warnings and limitations;
- links to every artifact;
- runtime method disclosure when runtime proxies are included;
- explicit statement that source links record writer-supplied provenance, not factual verification.

### Manifest and freshness receipt

`manifest.json` lists files, stable artifact IDs, MIME types, checksums, and the packet-definition revision.

`freshness-receipt.json` records which canonical Katib inputs created the packet. Katib uses its retained receipt to detect later changes. A downloaded ZIP cannot update itself after leaving Katib; its embedded receipt proves its generation basis but does not magically warn the external recipient after the source changes.

## Recommended Full Project Archive

The Full Project Archive exists to prevent lock-in and preserve a readable record outside Katib. It is separate from `.ktb` because its goal is human and general-tool readability rather than perfect Katib editing round-trip.

```text
Project-Name_full-archive_2026-08-13.zip
├── 00-README.html
├── project
│   ├── brief.html
│   ├── brief.md
│   └── project.json
├── documents
│   ├── long-video-title
│   │   ├── document.docx
│   │   ├── document.pdf
│   │   ├── document.md
│   │   └── metadata.json
│   └── newsletter-title
│       └── ...
├── materials
│   ├── materials.html
│   ├── materials.csv
│   └── originals when available and permitted
├── relationships
│   ├── document-relationships.json
│   ├── source-links.json
│   └── readable-map.html
├── history
│   └── optional version snapshots in open text plus metadata
├── deliverables
│   └── generated packets selected for inclusion
├── assets
│   └── protected originals and clearly labeled derivatives
└── manifest.json
```

Recommended properties:

- deterministic folder and file ordering;
- collision-safe filenames while retaining stable IDs in manifests;
- UTF-8 everywhere text is used;
- correct Arabic/bidi preservation;
- checksums for every file;
- no hidden dependency on Katib to read the README, documents, lists, or assets;
- explicit omissions when private Materials, History, or licensed assets are excluded;
- no claim that the archive can round-trip all state back into Katib. Use `.ktb` for that promise.

## How the full journey fits together

```text
Create/Open Project
        ↓
Choose or create a document Format
        ↓
Write and connect Materials, comments, Reels, and other records
        ↓
Optionally create blank sibling documents or derived documents
        ↓
Save normal work inside Katib
        ↓
Choose the needed outward promise
        ├── Save Project Copy (.ktb)
        ├── Export one Document
        ├── Build a recipient-specific Production Packet
        └── Export a human-readable Full Project Archive
```

## Compatibility with current decisions

### Aligned

- ADR 0012 and ADR 0016 already define one `.ktb` as one selected Project copy.
- Documents remain the editable atom.
- Formats remain equal starting points and data-driven.
- Repurposing remains optional.
- Project copy, content export, Deliverables, and whole-Library backup remain distinct.
- Project-shared dependencies cannot be silently leaked, copied, or orphaned.
- ADR 0013 already gives Deliverables a full view rather than another panel.
- ADR 0021’s recipient-neutral packet foundation can support declared inputs, deterministic assembly, preflight, and freshness without choosing the first recipient prematurely.

### Requires an explicit decision

The current lifecycle decision says `Writing` is a permanent optional default scope and Projects are never a setup gate. This proposal keeps the no-gate experience but changes the ownership invariant:

> `Writing` becomes an automatic real Project rather than a non-Project scope.

That is a meaningful contract change and requires a narrow ADR before implementation.

The following also require product decisions:

- Project-level versus document-private Materials;
- Project Brief fields and lifecycle;
- Project template system;
- document relationship model for derivation and branching;
- whether derived documents copy source content, propose mapped content, or begin with a reviewable draft;
- Deliverable receipt ownership and lifecycle through Duplicate, Trash, Move, `.ktb`, and Full Project Archive;
- first Production Packet recipient, job, artifacts, container, and warning/block rules;
- whether Full Project Archive includes all History and private Materials by default or asks explicitly.

## Next-session decision and implementation brief

The next session must not treat this file as automatic permission to rewrite the application. It should:

1. Reconfirm Git state and preserve unrelated concurrent work.
2. Compare this proposal with ADRs 0012, 0013, 0016, 0021, current Project UI, `.ktb` behavior, and the recipient-neutral packet foundation.
3. Audit the writer journey in the running product: Home → Project → document creation → Project-scoped navigation → Project copy/export.
4. Decide whether the invariant **every document belongs to one Project, with Quick Drafts as an automatic Project** is better and fully aligned.
5. If accepted, write a narrow ADR superseding only ADR 0016’s non-Project `Writing` scope—not the proven archive and lifecycle safety contracts.
6. Sequence implementation rather than attempting one risky rewrite:
   - Project-scoped Home and active-Project routing;
   - automatic Quick Drafts Project migration;
   - Project Navigator and Project-scoped New/Import;
   - explicit document relationships and Repurpose flow;
   - `.ktb` labels/journey review;
   - individual export matrix;
   - Full Project Archive contract;
   - first real recipient Production Packet.
7. Require migration, dirty-state, Duplicate, Move, Trash, `.ktb`, Arabic/bidi, keyboard, responsive, and recovery evidence before changing the canonical roadmap status.

## Stop rule

Do not call the Project-first model, Full Project Archive, or Production Packet complete merely because the types or serializers exist. Completion requires a writer-visible journey, lifecycle evidence, and—for the Production Packet—one real recipient successfully using the handoff for its intended job.

## External format references

- Microsoft’s Open XML documentation explains that a Word-processing document is an ISO/IEC 29500 package of related parts: <https://learn.microsoft.com/en-us/office/open-xml/general/how-to-create-a-package>
- The W3C WebVTT specification defines timed text for captions, subtitles, chapters, descriptions, and other time-aligned metadata: <https://www.w3.org/TR/webvtt1/>
- RFC 4180 documents the commonly implemented CSV structure and registers `text/csv`: <https://www.rfc-editor.org/info/rfc4180/>
- The Library of Congress describes high-quality PDF as a preferred textual delivery format and PDF/A as the preservation-oriented family: <https://www.loc.gov/preservation/digital/formats/fdd/fdd000030.shtml>
