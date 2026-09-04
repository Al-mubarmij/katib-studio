# The copy deck — the first copywriting project type (spec for the owner, 2026-09-03)

_Part 3 of the copywriting studio's one solution ([`INDEX.md`](INDEX.md)). **Scope note,
2026-09-04.** The owner ruled on 2026-09-03 that this page on its own was too small: a
brief, a document and a hand-off folder make a text editor, not a studio. It stands as two
things the solution needs: the HAND-OFF chapter (the copy deck, what it holds, what the
studio already has for each part, unit by unit) and the PATTERN a type spec follows (a type as
data, part by part, each part naming its precedent and the shipped seam it reuses). Superseded
in it: the framing of the copy deck as the first project type on its own, and the four units as
the whole road; part 1's Campaign holds the deck as its hand-off. The tables and citations
stand._

_The owner opens this to approve, change or reject the first copywriting project type
before any code (roadmap row 0; the website's lesson, ADR 0151 addendum 2). After
approval the agent building unit 1 opens it and builds to it, nothing more. Every
claim about the trade cites `research/copywriting-deliverables-and-tools.md` (checked
2026-09-03); every claim about the studio cites a file and line at HEAD `2500509`._

## 1. The finding that decides the shape

A copywriter is engaged per project (a website, a campaign, one asset) and hands over
one document: the **copy deck**. A single Word file holds every piece of copy for that
project, laid out so the client can approve it and the designer can build from it
without asking what goes where (research §1, three practitioner sources agreeing).

So the first copywriting project type is the copy deck. A project is one client job.
Its one document is the deck. Its hand off is the deck plus the notes the designer
needs. Most members of the Copywriting family are then **sections of a deck**, not
separate projects: a campaign's deck holds its ads, its emails, its landing page. The
family members that need their own surface (ad slot matrices, naming galleries, email
sequences, brand voice) come after, each with its own spec.

What a deck holds, from the sources (research §1):

- a title page with the project, the client, the contact, the date, and a **version
  panel** ("01/07/2015 V1 (of 3)");
- front matter recapping the brief's objectives, tone and approach, and, on a revision,
  **prose notes on what changed**, which the trade prefers to track changes past the
  first draft;
- style notes for the project: terms, capitalisation, punctuation;
- common elements (headers, navigation, footers) written once;
- one entry per page or asset: the copy, and a **notes column** for the designer (for a
  web page also its URL, title tag, meta description and heading structure);
- "all about the words, not the design": the deck stays loosely coupled to the layout.

Nothing in the sources shows a variant gallery inside the deck, or a formal sign-off
field. Options are weighed before the deck; approval is a process, not a field.

## 2. What the studio already has for each part

| Deck part | Shipped today | Where |
|---|---|---|
| One project, one document, a Brief node, a hand off | the YouTube video type: seeds a Script, declares its brief, recipe and nodes as data | `packages/packs/src/projectTypes.ts:231`, `registry.ts:52` |
| The document's sections with roles and hints | the Newsletter format: prose surface, reading clock, slots with the trade's hints | `packages/packs/src/formats.ts:189` |
| The brief's front matter (objective, tone, mandatories) | the brief profile as data; its header already names objective, tone of voice and mandatories as the canon's fields left out for the video | `packages/packs/src/briefProfiles.ts:73`, `:130` |
| Headline options considered before the deck | Takes: alternates per section, one active | `packages/core/src/takes.ts:49` |
| The version panel | named saved versions with label and date | `packages/core/src/version.ts:11` |
| The deck as a Word file | File ▸ Export ▸ Microsoft Word, built from the same block model as PDF | `packages/core/src/export.ts:819`, `apps/studio/src/shared/exportDocx.ts` |
| The hand-off folder | a recipe as data: folders, items, what is out and what stays behind | `packages/packs/src/publishRecipes.ts:60`, `:385` |
| The deck as a document in the folder | the manuscript as Markdown, format-neutral | `packages/core/src/publish.ts:346` |
| The deck as one page with what hangs off each section | the hand-off page, format-neutral (ADR 0081) | `packages/core/src/publish.ts:454` |
| The brief, comments and research held back unless ticked | the three internal items | `packages/core/src/publish.ts:491`, `:501`, `:522` |
| No teleprompter, shot list or Shorts on a text document | gated on the format's surface and lanes | `packages/core/src/publish.ts:304`, ADR 0081, ADR 0149 phase 2b |

Missing: the type itself, its format, its brief profile, its recipe, and the designer's
notes column. Everything else is reuse.

## 3. The type, as data — unit 1

**Project type** `project.copy-deck`, modelled on `LONG_VIDEO_PROJECT_TYPE`
(`projectTypes.ts:231`):

- label **Copy deck** (see §6 for the naming call); blurb: "Every piece of copy for one
  client project, ready to approve and hand to a designer."
- documents: one seed, title "Copy deck", format `format.copy-deck`, landing;
  `singleDocumentFormatIds: ['format.copy-deck']` (one deck per job, as one script per
  video, ADR 0029).
- rootNodes `brief`, `documents`, `materials`; documentNodes `deliverables` only. No
  Packaging node: a deck has no publishing destination the studio knows, and an
  undeclared destination shows no node (`projectTypes.ts`, the `packagingProfileId` note).
- `briefProfileId: 'brief.copy-deck'`; `publishRecipeId: 'publish.copy-deck'`;
  `deliverablesProfileId` arrives with unit 2.

**Format** `format.copy-deck`, modelled on `NEWSLETTER_FORMAT` (`formats.ts:189`):

- family `copy`, label **Copy deck**, `lengthUnit: 'words'`, reading clock 240 with
  `READING_PACE_SOURCE`, `editorSurface: 'prose'`.
- slots, in the deck's own order, each hint transcribed from the sources:
  - `style` · **Style notes** · max 1 · "Terms, capitalisation and punctuation for this project."
  - `common` · **Common elements** · max 1 · "Headers, navigation and footers, written once."
  - `straplines` · **Straplines** · max 1 · `seed: false` · "Tagline options and the search phrases each page targets." (The sources call this "SEO keywords and straplines"; "Keywords" is already the Inspector's word for section threads, so the label avoids it. ADR 0039.)
  - `page` · **Page** · repeatable · "One page or one asset of the project: its copy. Notes for the designer go in its notes." (Unit 1 has no notes yet; the hint lands with unit 2.)
- `timelineLanes: ['takes']` (options per section; a deck has no story threads, promises or held beats). `previewLenses: ['preview.skim']`. `shipPresets: ['export.docx', 'export.pdf', 'export.markdown', 'export.plaintext']`: the deck is a Word file in the trade, and Word ships (ADR 0143). `repurposeTargets: []`. `deliverableSetIds: ['publish.copy-deck']`. No `reelCapable`, no `standaloneCreation`.

**Brief profile** `brief.copy-deck`, modelled on `LONG_VIDEO_BRIEF_PROFILE`
(`briefProfiles.ts:73`). The deck's front matter recaps "the brief's objectives, tone of
voice and brand personality" (research §1); the file's own header names objective, tone
of voice and mandatories as the IPA canon's fields the video left out. Six fields:

1. `objective` · **What this copy must do** · line · "The result the client wants from it. The IPA reports this as the field most marketers rank critical."
2. `key-message` · **The one idea** · block · the existing help text.
3. `audience` · **Who it's for** · block · the existing help text.
4. `call-to-action` · **What they should do** · line · the existing help text.
5. `tone-of-voice` · **Tone of voice** · line · "A few plain words: chatty, authoritative, formal. The deck repeats them in its front matter."
6. `mandatories` · **Must say, must not say** · block · "Words or claims that must appear, and the ones that never may. Agencies call these mandatories."

`promiseFieldId: 'key-message'`; no story spine.

**Hand-off recipe** `publish.copy-deck`, modelled on `LONG_VIDEO_PUBLISH_RECIPE`
(`publishRecipes.ts:60`), registered beside it and as a deliverable set
(`deliverables.ts:101`); the format must declare it or the engine refuses
(`packages/core/src/deliverables.ts:740`).

- label "Copy deck hand-off"; blurb "The copy for this project, ready to approve and build."
- folders: `01-copy-deck` "The copy deck" · `02-working-notes` "The writer's own material".
- items, out: **Copy deck** → `copy-deck.md` (`publish.script.master`) and
  `copy-deck.html` (`publish.deliverables.handoff`, one page, section by section, with
  what hangs off each). Items, internal: brief (job scope), comments, research, the
  same three artifacts the video uses. `neverIncluded`: cuts and versions, same reasons.
  No turnover presets: one recipient today.
- Not in the folder in unit 1: the Word file. The packet engine writes text; Word is
  bytes built in the app (ADR 0143). The writer exports Word from File ▸ Export. Putting
  it inside the folder is unit 3's question for the owner (§6).

**Registration and catalogs.** The format in `registry.ts:17`, the type in `:52`, the
profile in `briefProfiles.ts:130`, the recipe in `publishRecipes.ts:385`, the set in
`deliverables.ts:101`. The recipe's Arabic overlay in `publishRecipeVocab.ts` and the
type's Arabic label in the chrome catalog, both first-pass and flagged for the owner's
check like every Arabic string (HANDOFF).

**Guards.** Vocabulary (ADR 0039): "Copy deck", "Style notes", "Common elements",
"Straplines", "Page" are new rows; none is in the table today. Precedents (ADR 0046
addendum): unit 1 adds no surface file, only data. Feature register: no row moves; the
type is roadmap row 0. Records: NOW §2's table gains a row for the Copywriting family
when unit 1 lands. Reachability: this spec is linked from NOW §3 and roadmap row 0.

**Tests the unit must carry.** A project of the type creates with one landing "Copy
deck" and a Brief of six fields; File ▸ New project offers it; hand off assembles
`copy-deck.md` and `copy-deck.html` and refuses nothing; the video packet stays
byte-identical (`publish.test.ts`, as ADR 0081 proved); the deck shows no Shorts, no
teleprompter, no shot list, no spoken clock (the ADR 0149 phase 2b gates, exercised on
the new format); a real-browser run creates the type, writes a page, adds a take, saves
a version, exports Word, hands off.

## 4. The units after it, each its own spec line

- **Unit 2 · Notes for the designer.** The per-page notes column is the deck's most
  load-bearing convention (research §1; for a web page: URL, title tag, meta
  description, heading structure). It goes OUT with the deck, so it is not a comment
  (comments are the writer's own and stay behind). It is a deliverable in the seam ADR
  0025 built for "what the next person needs": a `deliverables.copy-deck` profile with
  one node, a per-section note record shaped like `ScreenNote`
  (`documentDeliverables.ts:141`) without the video's hold and position, and
  `designer-notes.csv` / `.html` in the recipe, the shape on-screen text already ships.
  Weighed and not taken: a field on `Section` like `intention`; it would keep the note
  inside the manuscript and out of the folder.
- **Unit 3 · The version panel and the Word file.** The deck's title page carries the
  version and date. The hand-off index (`publish.ts:1371`) states the deck's newest
  saved version and its date, read from `version.ts:11`. Whether the Word file joins the
  folder is the owner's call (§6); if yes, the packet engine learns to carry bytes.
- **Unit 4 · Asset limits as data.** Ad platforms are slot matrices with first-party caps
  (Google: 15 headlines of 30 characters, 4 descriptions of 90; LinkedIn: 70 and 150;
  Meta truncates past 125/40/30 rather than refusing; research §2.1–2.2). They land as
  page roles with cited hints, the way the newsletter's subject hint does
  (`formats.ts:189`), and a per-section character count that reuses the packaging
  counter's grapheme rule (ADR 0024 §3). Nothing blocks a keystroke (ADR 0026). Whether
  Arabic counts double on any platform could not be confirmed and is not assumed.
- **Later, named so they are not lost.** The ad-variant matrix (core reserves the `grid`
  surface), the naming and tagline gallery (`oneliners`), the email sequence, the brand
  voice object and its coherence graph. Each is its own discovery pass and spec.

## 5. Deliberately not in unit 1

The Word file inside the folder (unit 3). The notes column (unit 2). Any character
counter (unit 4). A Packaging node. A variant gallery: Takes already keep options. A
sign-off field: no source shows one. Arabic double-width counting: unconfirmed. A second
deck per project.

## 6. Three calls for the owner

1. **The name.** "Copy deck" for both the project type and its document, or a different
   word for the type ("Copywriting project")? The trade's own word for the artifact is
   copy deck; the type is the job it is made for.
2. **The Word file.** Does the hand-off folder need the `.docx` inside it from the
   start, or is File ▸ Export ▸ Word enough until unit 3? The folder carries the deck as
   Markdown and as a page either way.
3. **The first page.** Does a new deck start with one empty "Page" section, as a new
   newsletter starts with its slots, or empty? The sources give no rule; one page is the
   recommendation, so the deck is never a blank canvas.

Approve as is, change any line, or reject; the record of the answer is this file's next
dated section and the ADR that lands with unit 1.
